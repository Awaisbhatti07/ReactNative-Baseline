# Network Layer — Complete Reference

This document covers the full network layer: architecture, request flow, error handling, session management, environment config, and step-by-step examples for adding new API calls. Anyone reading this should be able to understand the entire system and add new endpoints without touching existing files.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Request Flow — End to End](#2-request-flow--end-to-end)
3. [File Structure](#3-file-structure)
4. [Environment Configuration](#4-environment-configuration)
5. [Session Management](#5-session-management)
6. [StoreManager — Entry Point for All API Calls](#6-storemanager--entry-point-for-all-api-calls)
7. [apiClient — HTTP Methods](#7-apiclient--http-methods)
8. [axiosInstance — Interceptors](#8-axiosinstance--interceptors)
9. [Error System](#9-error-system)
10. [Network Events Bus](#10-network-events-bus)
11. [React Query Hooks — useGet / usePost / useMultipartPost](#11-react-query-hooks--useget--usepost--usemultipartpost)
12. [Internet Reachability](#12-internet-reachability)
13. [Mock Mode — Local Development](#13-mock-mode--local-development)
14. [Full Example — Login API](#14-full-example--login-api)
15. [Full Example — Contract Detail API](#15-full-example--contract-detail-api)
16. [How To — Add a New API Endpoint](#16-how-to--add-a-new-api-endpoint)
17. [Error Handling Reference](#17-error-handling-reference)
18. [Session Expiry and Logout Flow](#18-session-expiry-and-logout-flow)

---

## 1. Architecture Overview

The network layer has four layers stacked on top of each other. Feature code only ever touches the top layer.

```
┌─────────────────────────────────────────────────────────┐
│  Feature code                                           │
│  useLogin, useContractDetail, usePost(...)               │  ← you write this
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  React Query hooks  (useGet / usePost / useMultipartPost)│
│  network/hooks/useApi.ts                                 │  ← caching, loading, error state
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  StoreManager  (network/services/storeManager.ts)        │
│  Routes to real API or local JSON mock                   │  ← mock/remote switch
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  apiClient  (network/services/apiClient.ts)              │
│  Builds URLs, stamps metadata, delegates to axios        │  ← URL building
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│  axiosInstance  (network/services/axiosInstance.ts)      │
│  Interceptors: auth headers, error handling, unwrapping  │  ← do not touch from features
└─────────────────────────────────────────────────────────┘
```

---

## 2. Request Flow — End to End

### Outgoing request

```
Feature calls StoreManager.post(endpoint, body)
    │
    ▼
StoreManager checks dataMode
    ├─ 'local'  → loadLocalMock() → returns ApiResponse<T> from JSON file
    └─ 'remote' → apiClient.post()
                      │
                      ▼
                  buildURL() → baseURL + servicePath + endpoint
                  buildRequestConfig() → stamps metadata (timeout policy)
                      │
                      ▼
                  axiosInstance.post()
                      │
                      ▼
                  REQUEST INTERCEPTOR
                    1. Block if device is offline (notify bus, reject)
                    2. Inject _context header from Zustand store
                    3. Apply timeout from metadata (standard 60s / limited 15s)
                      │
                      ▼
                  HTTP request sent to server
```

### Incoming response (success path)

```
Server responds HTTP 200
    │
    ▼
RESPONSE INTERCEPTOR (success handler)
    1. Refresh _context from response headers (sliding session)
    2. Refresh _authToken if server sent a new one
    3. Check if response is a server envelope (has 'statusCode' field)
       ├─ Not an envelope (SignalR, plain text) → pass through
       └─ Is an envelope:
           ├─ statusCode = 400 → SESSION EXPIRED → logout + fire events → reject
           ├─ statusCode ≠ 200 → business error → reject with NetworkError
           └─ statusCode = 200 → unwrap → return ApiResponse<T>
    │
    ▼
StoreManager returns ApiResponse<T>
    │
    ▼
React Query stores result in cache
    │
    ▼
Component re-renders with { data, isLoading: false, isError: false }
```

### Incoming response (error path)

```
Request fails (network, SSL, timeout, HTTP 4xx/5xx)
    │
    ▼
RESPONSE INTERCEPTOR (error handler)
    ├─ Pre-check rejection (our own NO_INTERNET) → pass through immediately
    ├─ SSL pinning failure (ERR_CANCELED / -999 / cert pin fail) → buildSSLError()
    ├─ Request timeout (ECONNABORTED) → buildNetworkError(1001)
    ├─ Android OS SSL error (SSLHandshakeException etc.) → buildSSLError(true)
    ├─ DNS failure / no internet Layer 2 (UnknownHostException / iOS Network Error)
    │       → notify bus → buildNetworkError(600)
    ├─ Connection refused (ECONNREFUSED) → buildNetworkError()
    └─ HTTP error (401, 404, 500, etc.)
        ├─ 401 → clear session + fire events → buildNetworkError(401)
        └─ others → buildNetworkError(statusCode)
    │
    ▼
React Query stores error
    │
    ▼
Component re-renders with { isError: true, error: NetworkError }
    │
    ▼
Hook's onError callback fires
    ├─ isGloballyHandledError(error) = true  → do nothing (UI already shown by NetworkEventHandler)
    └─ isGloballyHandledError(error) = false → show inline error to user
```

---

## 3. File Structure

```
src/network/
├── NetworkEventHandler.tsx       ← mounts in App.tsx; shows error popups and toasts
│
├── config/
│   └── env.config.ts             ← DEV / QA / UAT / PRODUCTION configs
│
├── hooks/
│   └── useApi.ts                 ← useGet, usePost, useMultipartPost
│
├── mocks/
│   └── LoginJson.json            ← local mock data for login
│
├── services/
│   ├── NetworkProvider.tsx       ← wraps app; inits SSL pinning, hydrates session
│   ├── apiClient.ts              ← URL builder + HTTP methods
│   ├── axiosInstance.ts          ← request/response interceptors
│   ├── queryClient.ts            ← React Query cache config
│   └── storeManager.ts           ← mock/remote router (use this in features)
│
├── store/
│   └── sessionStore.ts           ← Zustand: context, authToken, baseURL, isLoggedIn
│
├── types/
│   └── network.types.ts          ← all TypeScript types for the network layer
│
└── utils/
    ├── networkEvents.ts          ← event bus (EventEmitter3)
    └── reachability.ts           ← NetInfo wrapper for real connectivity check
```

**Rule:** Feature code imports from `StoreManager`, `useApi`, and `sessionStore` only. It never imports from `apiClient` or `axiosInstance` directly.

---

## 4. Environment Configuration

All environment configs are in `network/config/env.config.ts`. Change `CURRENT_ENV` to switch:

```ts
const CURRENT_ENV: Environment = 'DEV'; // 'DEV' | 'QA' | 'UAT' | 'PRODUCTION'
```

For CI/CD pipelines, replace the line with:

```ts
const CURRENT_ENV = (process.env.APP_ENV as Environment) ?? 'DEV';
```

### Config fields

| Field | Description |
|---|---|
| `baseURL` | Server root URL |
| `servicePath` | Path prefix appended after baseURL — e.g. `/MACNT/api/` |
| `signalRBaseURL` | Separate base URL used for SignalR / real-time endpoints |
| `requestTimeout` | Default timeout in ms (60 000 = 60 s) |
| `limitedRequestTimeout` | Shorter timeout for quick calls (15 000 = 15 s) |
| `sslPinningEnabled` | `false` in DEV (allows tunnels), `true` in QA/UAT/PROD |
| `sslPinningCerts` | Array of Base64 SHA-256 SPKI hashes — provide at least two |
| `enableRequestLogging` | Logs URL + body + response to Metro. Always `false` in PRODUCTION |

### URL assembly

Every API call assembles the URL as:

```
baseURL  +  servicePath  +  endpoint
https://ntademoapp01.netsoltech.com  +  /MACNT/api/  +  login/login
→ https://ntademoapp01.netsoltech.com/MACNT/api/login/login
```

Trailing and leading slashes are normalised automatically by `apiClient.buildURL()`.

---

## 5. Session Management

The session is stored in two places for security:

| Data | Storage | Why |
|---|---|---|
| `context` (session token) | MMKV | Synchronous reads — no async flash on launch |
| `authToken` (HMAC token) | MMKV | Same reason |
| `baseURL` | Keychain | Sensitive — can differ per region / environment |

### Token lifecycle

```
App launch
  → hydrate() reads MMKV + Keychain
  → INITIAL_CONTEXT is sent on the first request (before login)

Login response
  → interceptor reads _context from response headers → setContext()
  → interceptor reads _authToken from response headers → setAuthToken()

Every subsequent request
  → interceptor injects stored _context automatically

Session expiry (server returns statusCode 400 in HTTP 200)
  → interceptor clears session → fires EVENT_SESSION_EXPIRED + EVENT_LOGOUT
  → NetworkEventHandler shows "Session Expired" popup
  → User taps OK → onNavigateToLogin() → NavigationService.resetToAuth()

Manual logout
  → useLogoutConfirm() → fires EVENT_LOGOUT
  → NetworkEventHandler shows "Signed Out" popup
  → User taps OK → store.logout() → RootNavigator switches to Auth
```

### Accessing session state in a component

```ts
import { useSessionStore, selectIsLoggedIn } from '@/network/store/sessionStore';

// Efficient — only re-renders when isLoggedIn changes
const isLoggedIn = useSessionStore(selectIsLoggedIn);

// Available selectors
selectContext      // current _context token
selectAuthToken    // current _authToken
selectBaseURL      // current server URL
selectIsLoggedIn   // boolean
selectLogout       // logout() action
selectSetBaseURL   // setBaseURL() action (for region switching)
```

---

## 6. StoreManager — Entry Point for All API Calls

`StoreManager` is the **only** class feature code should call. It routes to either the real API or a local mock.

```ts
import { StoreManager } from '@/network/services/storeManager';

// GET
const response = await StoreManager.get<MyType>(Endpoints.SomeFeature.getList);

// POST
const response = await StoreManager.post<MyType>(Endpoints.Auth.login, { username, password });

// POST with mock override
const response = await StoreManager.post<LoginData>(
  Endpoints.Auth.login,
  { username, password },
  { localFileName: 'LoginJSON' }, // loads LoginJson.json in local mode
);

// SignalR GET
const response = await StoreManager.getSignalR<MyType>(Endpoints.Live.feed);

// File upload
const response = await StoreManager.multipartPost<UploadResult>(
  Endpoints.Profile.uploadPhoto,
  { fields: { userId: '123' }, files: [{ fieldName: 'photo', uri, fileName, mimeType }] },
  (percent) => setUploadProgress(percent),
);
```

### Switching to mock mode

```ts
import { StoreManager } from '@/network/services/storeManager';
import { DATA_MODE } from '@/constants/constants';

// At app startup (e.g. in App.tsx, for development only)
if (__DEV__) {
  StoreManager.setDataMode(DATA_MODE.local);
}
```

---

## 7. apiClient — HTTP Methods

`apiClient` is called by `StoreManager`. You should not use it directly in feature code — it has no mock support.

| Method | Use for |
|---|---|
| `apiClient.get(endpoint, options)` | Read data, no server state change |
| `apiClient.post(endpoint, body, options)` | Send data, create/update/action |
| `apiClient.getSignalR(endpoint, options)` | Real-time / live-feed GET (uses signalRBaseURL) |
| `apiClient.multipartPost(endpoint, options, onProgress)` | File uploads |

### RequestOptions

```ts
interface RequestOptions {
  timeoutPolicy?:    'standard' | 'limited'; // default 'standard' (60s)
  queryParams?:      { name: string; value: string }[]; // appended as ?key=value
  useSignalRBaseURL?: boolean;
  signal?:           AbortSignal; // for manual cancellation
}
```

---

## 8. axiosInstance — Interceptors

You never call `axiosInstance` from feature code. Understanding what it does helps with debugging.

### Request interceptor — runs before every call

1. **Internet check** — calls `internetReachability.isInternetAvailable()`. If offline, fires `EVENT_NO_INTERNET` and rejects immediately with `NetworkError { type: 'NO_INTERNET' }`. No timeout wait.
2. **Inject `_context`** — reads the current context from Zustand and sets the `_context` request header.
3. **Apply timeout** — reads `metadata.timeoutPolicy` stamped by `apiClient` and applies the correct timeout value from `AppConfig`.

### Response interceptor (success)

1. **Refresh `_context`** — if the response headers contain a new `_context`, updates Zustand and MMKV (sliding session).
2. **Refresh `_authToken`** — if the response headers contain a new `_authToken`, updates Zustand and MMKV.
3. **Envelope detection** — checks for `statusCode` field in the response body.
4. **Session expiry** — if `envelope.statusCode === 400`, fires `EVENT_SESSION_EXPIRED` + `EVENT_LOGOUT`, calls `store.logout()`, and rejects.
5. **Business error** — if `statusCode` is not 200 or 201, rejects with a `NetworkError`.
6. **Unwrap** — converts the raw envelope into a clean `ApiResponse<T>` for the caller.

### Response interceptor (error)

Handles and classifies every possible failure mode:

| Condition | NetworkError type | Globally handled? |
|---|---|---|
| Device offline (pre-check) | `NO_INTERNET` | ✅ Yes |
| SSL pinning failure (iOS/Android) | `SSL_PINNING_FAILURE` | ❌ No |
| Android OS cert error | `SSL_CERT_ERROR` | ❌ No |
| Request timeout | `TIMEOUT` | ❌ No |
| DNS failure / no WAN | `NO_INTERNET` | ✅ Yes |
| Connection refused | `UNKNOWN` | ❌ No |
| HTTP 401 | `UNAUTHORIZED` | ✅ Yes |
| HTTP 404 | `NOT_FOUND` | ❌ No |
| HTTP 500 | `SERVER_ERROR` | ❌ No |

---

## 9. Error System

All errors in the network layer are `NetworkError` objects:

```ts
interface NetworkError {
  type:           NetworkErrorType; // 'NO_INTERNET' | 'UNAUTHORIZED' | 'NOT_FOUND' | ...
  message:        string;           // human-readable, safe to show in the UI
  statusCode?:    number;
  originalError?: unknown;          // raw Axios error, for debugging
}
```

### Globally handled vs inline errors

Some errors are handled globally by `NetworkEventHandler` (toast or popup). Your hook's `onError` should check and skip those:

```ts
import { isGloballyHandledError } from '@/constants/errorCodes';

onError: (error) => {
  if (isGloballyHandledError(error as NetworkError)) return; // already handled
  // show inline error — e.g. form validation message
  showToast({ label: (error as NetworkError).message });
}
```

`isGloballyHandledError` returns `true` for:
- `SESSION_EXPIRED` — handled by NetworkEventHandler popup
- `UNAUTHORIZED` — handled by NetworkEventHandler popup
- `NO_INTERNET` — handled by NetworkEventHandler toast

### All error types

| Type | Cause |
|---|---|
| `NO_INTERNET` | Device offline before or during request |
| `SSL_PINNING_FAILURE` | App's pinned cert hash didn't match server |
| `SSL_CERT_ERROR` | Android OS rejected the server's cert chain |
| `SESSION_EXPIRED` | Server returned statusCode 400 in HTTP 200 |
| `UNAUTHORIZED` | HTTP 401 |
| `NOT_FOUND` | HTTP 404 |
| `SERVER_ERROR` | HTTP 500 |
| `BAD_GATEWAY` | HTTP 502 |
| `SERVICE_UNAVAILABLE` | HTTP 503 |
| `GATEWAY_TIMEOUT` | HTTP 504 |
| `TIMEOUT` | Request exceeded timeout (statusCode 1001) |
| `GENERAL_EXCEPTION` | HTTP 400 (app-level, server message available) |
| `UNKNOWN` | Anything else |

---

## 10. Network Events Bus

`networkEvents` is an app-wide EventEmitter. Axios interceptors fire events here instead of touching UI directly. `NetworkEventHandler` subscribes and shows the appropriate UI.

```ts
import { networkEvents } from '@/network/utils/networkEvents';
import { EVENT_LOGOUT, EVENT_SESSION_EXPIRED, EVENT_NO_INTERNET } from '@/constants/events';

// Subscribe
networkEvents.on(EVENT_LOGOUT, ({ message }) => {
  // react to logout
});

// Always clean up on unmount
return () => networkEvents.off(EVENT_LOGOUT, handler);
```

### Events

| Event constant | Fired when | Payload |
|---|---|---|
| `EVENT_NO_INTERNET` | Device offline before/during request | `{ message: string }` |
| `EVENT_SESSION_EXPIRED` | Server returned statusCode 400 in HTTP 200 | `{ message: string }` |
| `EVENT_LOGOUT` | HTTP 401 or manual logout triggered | `{ message: string }` |

### NetworkEventHandler

Mounted once inside `<ThemeProvider>` in `App.tsx`. Subscribes to all three events and shows:

- `EVENT_NO_INTERNET` → warning **toast** (auto-dismisses, non-blocking)
- `EVENT_SESSION_EXPIRED` → error **popup** (blocks until user taps OK → navigates to Login)
- `EVENT_LOGOUT` → error **popup** (blocks until user taps OK → calls `store.logout()`)

```tsx
// In App.tsx
<NetworkEventHandler
  onNavigateToLogin={() => NavigationService.resetToAuth()}
/>
```

---

## 11. React Query Hooks — useGet / usePost / useMultipartPost

All three hooks live in `network/hooks/useApi.ts` and route through `StoreManager`.

### useGet — fetching data

```ts
const { data, isLoading, isError, error, refetch } = useGet<MyType>({
  queryKey:     ['myFeature', someId],  // unique cache key — refetches when this changes
  endpoint:     Endpoints.MyFeature.getList,
  options:      { queryParams: [{ name: 'page', value: '1' }] },
  queryOptions: {
    enabled:     !!someId,              // only fetch if someId exists
    staleTime:   60_000,                // override default 30s stale time
    onError:     (error) => { ... },
  },
});
```

### usePost — sending data

```ts
const { mutate, mutateAsync, isPending, isError, error } = usePost<ResponseType, BodyType>({
  endpoint: Endpoints.Auth.login,
  options:  { localFileName: 'LoginJSON' }, // optional mock override
  mutationOptions: {
    onSuccess: (response) => {
      // response is ApiResponse<ResponseType>
      // response.data → your typed payload
    },
    onError: (error) => {
      if (isGloballyHandledError(error as NetworkError)) return;
      showInlineError((error as NetworkError).message);
    },
  },
});

// Call it
mutate({ username: 'user@example.com', password: 'secret' });

// Or with async/await
try {
  const response = await mutateAsync({ username, password });
} catch (error) { ... }
```

### useMultipartPost — file uploads

```ts
const { mutate, isPending } = useMultipartPost<UploadResult>({
  endpoint:   Endpoints.Profile.uploadPhoto,
  onProgress: (percent) => setProgress(percent), // 0–100
  mutationOptions: {
    onSuccess: (response) => console.log('Uploaded:', response.data),
    onError:   (error)    => console.error(error),
  },
});

mutate({
  fields: { userId: '123', type: 'avatar' },
  files: [{
    fieldName: 'photo',
    uri:       imageUri,
    fileName:  'avatar.jpg',
    mimeType:  'image/jpeg',
  }],
});
```

---

## 12. Internet Reachability

`internetReachability` uses `@react-native-community/netinfo` with real WAN checking (Google's generate_204 endpoint) to avoid false positives on Android.

The listener is started by `NetworkProvider` and stopped on unmount. You don't need to interact with it in feature code — the Axios request interceptor calls `isInternetAvailable()` before every request automatically.

---

## 13. Mock Mode — Local Development

To develop without a server, enable local mode:

```ts
// In App.tsx or a dev toggle screen
StoreManager.setDataMode(DATA_MODE.local);
```

Each API call must specify which mock file to load:

```ts
StoreManager.post(Endpoints.Auth.login, body, { localFileName: 'LoginJSON' });
```

### Adding a new mock

1. Add the JSON file to `src/network/mocks/YourFeature.json`
2. Register it in `storeManager.ts` (static require — Metro limitation):

```ts
const MockRegistry: Record<string, unknown> = {
  LoginJSON:      require('@/network/mocks/LoginJson.json'),
  ContractsJSON:  require('@/network/mocks/ContractsJSON.json'), // ← add
};
```

3. Pass `localFileName: 'ContractsJSON'` in your `StoreManager` call.

Mock responses are wrapped in the same `ApiResponse<T>` shape with a 1 second simulated delay.

---

## 14. Full Example — Login API

This example shows the complete implementation of the login feature across all four layers.

### Step 1 — Endpoint is already registered in `endpoints.ts`

```ts
export const Endpoints = {
  Auth: {
    login: 'login/login',
    ...
  },
};
```

### Step 2 — Response model in `features/auth/models/auth.models.ts`

```ts
export interface LoginRequestBody {
  userName:         string;
  password:         string;
  deviceToken?:     string;
  deviceType?:      string;
  languageCode?:    string;
}

export interface LoginData {
  Contracts:          Contract[];
  companyId:          string;
  BalanceAmount:      number;
  BusinessPartnerId:  string;
  CurrentDue:         number;
  PaidAmount:         number;
  TotalOutstanding:   number;
  userName:           string;
  languageCode:       string;
  changePassword:     boolean;
  profilePictureUrl:  string;
  fireBaseSenderId:   string;
}
```

### Step 3 — Service function in `features/auth/services/loginService.ts`

```ts
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints }    from '@/constants/endpoints';
import type { LoginRequestBody, LoginData } from '../models/auth.models';
import type { ApiResponse } from '@/network/types/network.types';

export async function loginService(
  body: LoginRequestBody,
): Promise<ApiResponse<LoginData>> {
  return StoreManager.post<LoginData>(
    Endpoints.Auth.login,
    body as Record<string, unknown>,
    { localFileName: 'LoginJSON' }, // uses mock in local mode
  );
}
```

### Step 4 — Feature hook in `features/auth/hooks/useLogin.ts`

```ts
import { useMutation }     from '@tanstack/react-query';
import { useSessionStore } from '@/network/store/sessionStore';
import { loginService }    from '../services/loginService';
import { isGloballyHandledError, NetworkError } from '@/constants/errorCodes';
import type { LoginRequestBody, LoginData } from '../models/auth.models';

export function useLogin() {
  const setLoggedIn = useSessionStore((s) => s.setLoggedIn);

  return useMutation({
    mutationFn: (body: LoginRequestBody) => loginService(body),

    onSuccess: (response) => {
      const data: LoginData = response.data;
      // Store whatever the app needs from the login response
      console.log('Logged in as:', data.userName);
      // Flip isLoggedIn → RootNavigator switches to App automatically
      setLoggedIn(true);
    },

    onError: (error) => {
      // SESSION_EXPIRED, UNAUTHORIZED, NO_INTERNET are shown globally — skip
      if (isGloballyHandledError(error as NetworkError)) return;
      // Show inline error for everything else (wrong password, account locked, etc.)
      const message = (error as NetworkError).message;
      console.error('Login failed:', message);
      // e.g. showToast({ label: message })
    },
  });
}
```

### Step 5 — Use in the screen

```tsx
import { useLogin } from '../hooks/useLogin';

export default function LoginScreen() {
  const { mutate: login, isPending, isError, error } = useLogin();

  const handleSubmit = () => {
    login({
      userName:     'user@example.com',
      password:     'mypassword',
      deviceType:   'android',
      languageCode: 'en',
    });
  };

  return (
    <>
      <CustomButton
        title={isPending ? 'Signing in...' : 'Sign In'}
        onPress={handleSubmit}
        disabled={isPending}
      />
      {isError && (
        <Text>{(error as NetworkError).message}</Text>
      )}
    </>
  );
}
```

---

## 15. Full Example — Contract Detail API

This example shows a POST request that fetches a resource (the server uses POST for all calls).

### Step 1 — Endpoint is already registered

```ts
export const Endpoints = {
  Contract: {
    getLPContractDetail: 'Contract/getLPContractDetail',
  },
};
```

### Step 2 — Model in `features/home/models/home.models.ts`

```ts
export interface ContractDetailRequestBody {
  contractId:        string;
  BusinessPartnerId: string;
  path:              string;
}

export interface AssetDetail {
  AssetId:    string;
  AssetModel: string;
  AssetMake:  string;
  AssetYear:  number;
}

export interface ContractDetailData {
  ContractId:       string;
  ContractSts:      string;
  ContractTrm:      number;
  DUEAMT:           number;
  FinanceAmt:       number;
  OverDueAmount:    number;
  CanPay:           boolean;
  PaymentMessage:   string;
  IsPaymentBlock:   boolean;
  assetDetail:      AssetDetail[];
  // ... other fields
}
```

### Step 3 — Service in `features/home/services/getContractDetailService.ts`

```ts
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints }    from '@/constants/endpoints';
import type { ContractDetailRequestBody, ContractDetailData } from '../models/home.models';
import type { ApiResponse } from '@/network/types/network.types';

export async function getContractDetailService(
  body: ContractDetailRequestBody,
): Promise<ApiResponse<ContractDetailData>> {
  return StoreManager.post<ContractDetailData>(
    Endpoints.Contract.getLPContractDetail,
    body as Record<string, unknown>,
  );
}
```

### Step 4 — Hook in `features/home/hooks/useContractDetail.ts`

```ts
import { useMutation }        from '@tanstack/react-query';
import { getContractDetailService } from '../services/getContractDetailService';
import { isGloballyHandledError, NetworkError } from '@/constants/errorCodes';
import type { ContractDetailRequestBody, ContractDetailData } from '../models/home.models';

export function useContractDetail() {
  return useMutation({
    mutationFn: (body: ContractDetailRequestBody) => getContractDetailService(body),

    onSuccess: (response) => {
      const detail: ContractDetailData = response.data;
      console.log('Contract:', detail.ContractId, 'Due:', detail.DUEAMT);
    },

    onError: (error) => {
      if (isGloballyHandledError(error as NetworkError)) return;
      console.error('Failed to load contract:', (error as NetworkError).message);
    },
  });
}
```

### Step 5 — Use in the screen

```tsx
import { useContractDetail } from '../hooks/useContractDetail';

export default function ContractDetailScreen({ route }: HomeStackScreenProps<'ContractDetail'>) {
  const { contractId, businessPartnerId } = route.params;
  const { mutate: loadDetail, isPending, data, isError } = useContractDetail();

  useEffect(() => {
    loadDetail({
      contractId,
      BusinessPartnerId: businessPartnerId,
      path:              'detail',
    });
  }, [contractId]);

  if (isPending) return <Shimmer />;
  if (isError)   return <ErrorView />;

  const detail = data?.data;
  return (
    <Text>Contract: {detail?.ContractId} | Due: {detail?.DUEAMT}</Text>
  );
}
```

---

## 16. How To — Add a New API Endpoint

Follow these steps to add any new endpoint. Only the first two files are always new — the rest follow the same pattern as existing features.

### Step 1 — Register the endpoint in `constants/endpoints.ts`

```ts
export const Endpoints = {
  Auth:     { ... },
  Contract: { ... },
  Payment: {               // ← new group
    initiate:   'Payment/Initiate',
    getHistory: 'Payment/GetHistory',
  },
} as const;
```

### Step 2 — Define request / response models

```ts
// src/features/payment/models/payment.models.ts
export interface InitiatePaymentBody {
  contractId:  string;
  amount:      number;
  paymentMode: 'card' | 'bank';
}

export interface PaymentResult {
  transactionId: string;
  status:        'pending' | 'success' | 'failed';
  message:       string;
}
```

### Step 3 — Create a service function

```ts
// src/features/payment/services/initiatePaymentService.ts
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints }    from '@/constants/endpoints';
import type { InitiatePaymentBody, PaymentResult } from '../models/payment.models';

export const initiatePaymentService = (body: InitiatePaymentBody) =>
  StoreManager.post<PaymentResult>(
    Endpoints.Payment.initiate,
    body as Record<string, unknown>,
  );
```

### Step 4 — Create a hook

```ts
// src/features/payment/hooks/useInitiatePayment.ts
import { useMutation }     from '@tanstack/react-query';
import { initiatePaymentService } from '../services/initiatePaymentService';
import { isGloballyHandledError, NetworkError } from '@/constants/errorCodes';

export function useInitiatePayment(onSuccess?: (transactionId: string) => void) {
  return useMutation({
    mutationFn: initiatePaymentService,
    onSuccess:  (res) => onSuccess?.(res.data.transactionId),
    onError:    (error) => {
      if (isGloballyHandledError(error as NetworkError)) return;
      // show inline error
    },
  });
}
```

### Step 5 — Use it in the screen

```tsx
const { mutate: pay, isPending } = useInitiatePayment(
  (txId) => navigation.navigate('PaymentConfirmation', { transactionId: txId }),
);

<CustomButton
  title={isPending ? 'Processing...' : 'Pay Now'}
  onPress={() => pay({ contractId, amount, paymentMode: 'card' })}
/>
```

---

## 17. Error Handling Reference

### The golden rule

```ts
onError: (error) => {
  // Step 1: skip if already handled globally (session expired, 401, no internet)
  if (isGloballyHandledError(error as NetworkError)) return;

  // Step 2: show something inline for everything else
  const message = (error as NetworkError).message;
  showToast({ label: message });
},
```

### Handling specific error types

```ts
import { NetworkError } from '@/constants/errorCodes';

onError: (error) => {
  const netError = error as NetworkError;

  switch (netError.type) {
    case 'GENERAL_EXCEPTION':
      // HTTP 400 — server's message is user-facing (wrong password, validation failed, etc.)
      setFormError(netError.message);
      break;

    case 'NOT_FOUND':
      // Resource doesn't exist
      showToast({ label: 'Item not found.' });
      break;

    case 'SERVER_ERROR':
    case 'BAD_GATEWAY':
    case 'SERVICE_UNAVAILABLE':
      // Server-side problem — show a generic message
      showToast({ label: 'Something went wrong. Please try again.' });
      break;

    case 'TIMEOUT':
      showToast({ label: 'Request timed out. Check your connection.' });
      break;

    case 'SSL_PINNING_FAILURE':
    case 'SSL_CERT_ERROR':
      // Security failure — show a specific message and optionally force an update
      showToast({ label: netError.message });
      break;

    case 'NO_INTERNET':
    case 'SESSION_EXPIRED':
    case 'UNAUTHORIZED':
      // Globally handled — do nothing
      break;

    default:
      showToast({ label: 'An unexpected error occurred.' });
  }
},
```

---

## 18. Session Expiry and Logout Flow

### Session expiry (server-initiated)

```
Request sent → Server returns HTTP 200 with body { statusCode: 400, message: "..." }
    │
    ▼
axiosInstance response interceptor detects statusCode === 400
    │
    ├─ store.logout()  → clears MMKV, sets isLoggedIn = false
    ├─ networkEvents.notifySessionExpired(message)
    └─ networkEvents.notifyLogout(message)
    │
    ▼
NetworkEventHandler receives EVENT_SESSION_EXPIRED
    │
    ▼
Shows "Session Expired" popup (blocks interaction)
    │
User taps OK
    │
    ▼
onNavigateToLogin() → NavigationService.resetToAuth()
```

### Manual logout (user-initiated)

```ts
// In any screen — Settings, Profile, side drawer, etc.
import { useLogoutConfirm } from '@/network/services/NetworkProvider';

const confirmLogout = useLogoutConfirm();

// Just call it — the popup and cleanup are handled automatically
<CustomButton title="Log Out" onPress={confirmLogout} />
```

```
confirmLogout()
    │
    ▼
networkEvents.notifyLogout('Manual logout requested')
    │
    ▼
NetworkEventHandler receives EVENT_LOGOUT
    │
    ▼
Shows "Signed Out" popup
    │
User taps OK
    │
    ▼
store.logout() → isLoggedIn = false
    │
    ▼
RootNavigator detects change → switches to Auth stack automatically
```

### Why there is no manual navigate() call on logout

`store.logout()` sets `isLoggedIn = false` in Zustand. `RootNavigator` subscribes to that value and unmounts the `App` screen, mounting `Auth` automatically. Calling `NavigationService.resetToAuth()` at the same moment would throw `"The action RESET was not handled by any navigator"` because `Auth` isn't mounted yet. The reactive approach is the correct one.
