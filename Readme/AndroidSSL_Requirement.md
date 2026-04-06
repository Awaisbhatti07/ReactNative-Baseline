# Android SSL Fix — NFSComponents React Native

## The Problem

API calls worked on iOS but failed on Android with:

```
Status: undefined | Network Error
Login failed: UNKNOWN An unexpected error occurred.
```

**Root Cause (confirmed via deep debug):**
```
java.security.cert.CertPathValidatorException: 
Trust anchor for certification path not found.
```

The server (`ntademoapp01.netsoltech.com`) does not send the full GoDaddy intermediate certificate chain. Android is stricter than iOS — it will not fill in missing intermediates automatically, so it rejects the connection entirely.

---

## Why iOS Works But Android Doesn't

| Platform | Behavior |
|----------|----------|
| iOS | Automatically fetches missing intermediate certs from the web |
| Android | Requires the full chain to be present — rejects if any link is missing |

This is why the exact same code works on iOS simulator but fails on Android device/emulator.

---

## The Fix

### Step 1 — Create the raw folder and download the server certificate

```bash
mkdir -p android/app/src/main/res/raw

openssl s_client -connect ntademoapp01.netsoltech.com:443 -showcerts 2>/dev/null | \
awk '/-----BEGIN CERTIFICATE-----/,/-----END CERTIFICATE-----/' \
> android/app/src/main/res/raw/netsoltech_chain.pem
```

Verify it worked:
```bash
cat android/app/src/main/res/raw/netsoltech_chain.pem | head -5
# Should show: -----BEGIN CERTIFICATE-----
```

---

### Step 2 — Create `network_security_config.xml`

Path: `android/app/src/main/res/xml/network_security_config.xml`

```bash
mkdir -p android/app/src/main/res/xml

cat > android/app/src/main/res/xml/network_security_config.xml << 'EOF'
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
            <certificates src="@raw/netsoltech_chain" />
        </trust-anchors>
    </base-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">ntademoapp01.netsoltech.com</domain>
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
            <certificates src="@raw/netsoltech_chain" />
        </trust-anchors>
    </domain-config>
</network-security-config>
EOF
```

---

### Step 3 — Update `AndroidManifest.xml`

Make sure your `<application>` tag has both of these attributes:

```xml
<application
  android:usesCleartextTraffic="true"
  android:networkSecurityConfig="@xml/network_security_config"
  ...>
```

> ⚠️ The placeholder `${usesCleartextTraffic}` must be replaced with `"true"` — if it resolves to `false` it blocks all traffic.

---

### Step 4 — Clean rebuild and fresh install

```bash
# Uninstall old app (important — Android caches old manifest)
adb uninstall com.nfscomponents

# Clean build
cd android && ./gradlew clean && cd ..

# Fresh run
npx react-native run-android
```

---

## How to Debug This Next Time

Add this to the top of your error interceptor in `axiosInstance.ts`:

```ts
(error: AxiosError) => {
  if (__DEV__) {
    console.error('[DEEP DEBUG] error.code:', error.code);
    console.error('[DEEP DEBUG] error.message:', error.message);
    console.error('[DEEP DEBUG] error.response:', error.response);
    console.error('[DEEP DEBUG] error.request:', error.request?._response); // ← This shows the Java exception
    console.error('[DEEP DEBUG] Full error:', JSON.stringify(error, null, 2));
  }
  // ... rest of handler
```

The key line is `error.request?._response` — on Android this exposes the underlying Java exception which tells you exactly what went wrong (SSL, DNS, firewall, etc.).

---

## Important Maintenance Notes

### Certificate Expiry
The current certificate expires: **May 31, 2026**

When it expires, re-run Step 1 to download the new cert and rebuild.

### For Production Builds
Remove `<certificates src="user" />` from the config — it allows user-installed certificates which is a security risk in production.

### Long-Term Fix
Ask the server team to configure the server to send the **full certificate chain** including the GoDaddy G2 intermediate. Once fixed server-side, the bundled cert file is no longer needed.

You can verify the server chain with:
```bash
openssl s_client -connect ntademoapp01.netsoltech.com:443 -showcerts 2>&1 | grep "Certificate chain"
```

---

## Other Things We Ruled Out

| Suspected Cause | Result |
|----------------|--------|
| Metro not running | ❌ Not the issue — `adb devices` showed device connected |
| NetInfo returning false | ❌ Not the issue — both `isConnected` and `isInternetReachable` were true |
| SSL Pinning enabled | ❌ Not the issue — `sslPinningEnabled: false` in DEV config |
| QuickCrypto HMAC crash | ❌ Not the issue — login uses `authTokenPolicy: 'exclude'`, crypto never runs |
| Firewall blocking emulator IP | ❌ Not the issue — same error on physical device with real IP |
| Wrong BASE_URL | ❌ Not the issue — URL was correct in all logs |
| `${usesCleartextTraffic}` placeholder | ⚠️ Partial issue — was not resolving correctly, fixed by hardcoding `"true"` |
| **Missing intermediate SSL cert chain** | ✅ **THE ACTUAL CAUSE** |
