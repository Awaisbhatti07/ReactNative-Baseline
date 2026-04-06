# Network Layer Guide - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [How API Calls Work](#how-api-calls-work)
4. [Token Management](#token-management)
5. [Base Models and Data Flow](#base-models-and-data-flow)
6. [Request Flow Example](#request-flow-example)
7. [Usage Examples](#usage-examples)
8. [Best Practices](#best-practices)

---

## Overview

This network layer implements a robust, secure HTTP client for React Native with:
- ✅ Automatic session management
- ✅ Token-based authentication with HMAC signing
- ✅ API envelope unwrapping (clean data access)
- ✅ SSL certificate pinning (production security)
- ✅ Offline detection and error handling
- ✅ CSRF protection for POST requests

### Key Files

```
src/
├── services/
│   ├── apiClient.ts         # High-level API methods (get, post, multipartPost)
│   ├── axiosInstance.ts     # Axios config + interceptors
│   └── storeManager.ts      # Local/remote data routing
├── store/
│   └── sessionStore.ts      # Zustand store for session state
├── types/
│   └── network.types.ts     # TypeScript interfaces
└── features/
    └── auth/
        ├── services/
        │   └── auth.service.ts    # API service layer
        └── models/
            └── auth.models.ts     # Request/response models
```

---

## Architecture

### Layer Structure

```
┌─────────────────────────────────────┐
│   Component (LoginScreen.tsx)      │  ← UI Layer
└────────────┬────────────────────────┘
             │ uses hook
┌────────────▼────────────────────────┐
│   Hook (useLogin.ts)                │  ← React Query Hook
│   - Mutation management             │
│   - Loading/error states            │
└────────────┬────────────────────────┘
             │ calls service
┌────────────▼────────────────────────┐
│   Service (auth.service.ts)         │  ← Business Logic
│   - Endpoint definition             │
│   - Request body construction       │
│   - Auth policy configuration       │
└────────────┬────────────────────────┘
             │ uses StoreManager
┌────────────▼────────────────────────┐
│   StoreManager (storeManager.ts)    │  ← Data Source Router
│   - Routes to local/remote          │
└─────┬──────────────────────┬────────┘
      │                      │
      │ remote               │ local
      ▼                      ▼
┌─────────────┐       ┌──────────────┐
│  apiClient  │       │  Local JSON  │
└─────┬───────┘       └──────────────┘
      │
      ▼
┌───────────────────────────────────────┐
│   axiosInstance.ts                    │  ← HTTP Client
│   Request Interceptor:                │
│   1. Check internet                   │
│   2. Attach _context                  │
│   3. Attach signed _authToken         │
│   4. Attach X-CSRF-Token              │
│                                       │
│   Response Interceptor:               │
│   1. Extract new _context/_authToken  │
│   2. Unwrap API envelope              │
│   3. Handle session expiry            │
│   4. Return clean ApiResponse<T>      │
└───────────────────────────────────────┘
```

---

## How API Calls Work

### 1. Making a Request

```typescript
// Component calls hook
const { mutate: login } = useLogin();
login({ userName: 'john@example.com', password: 'secret' });

// Hook calls service
const response = await loginService(userName, password);

// Service calls StoreManager
return StoreManager.post<LoginData>(endpoint, body, options);

// StoreManager routes to apiClient (if remote) or local JSON (if local)
return apiClient.post<LoginData>(endpoint, body, options);
```

### 2. Request Interceptor Flow

When `apiClient.post()` is called, the request goes through:

```
┌──────────────────────────────────────┐
│ REQUEST INTERCEPTOR                  │
│ (axiosInstance.ts lines 112-172)    │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 1. Internet Check                    │
│    - Verify network connectivity     │
│    - Fail fast if offline            │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 2. Attach _context Header            │
│    - Get from sessionStore           │
│    - Initially: INITIAL_CONTEXT      │
│    - After login: updated per request│
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 3. Attach _authToken Header          │
│    - Only if authTokenPolicy=include │
│    - HMAC sign: token + endpoint     │
│    - Never sent raw                  │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 4. Attach X-CSRF-Token (if POST)     │
│    - Only if auditInfo present       │
│    - Hash: screenToken + ScreenId    │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 5. Send HTTP Request                 │
└──────────────────────────────────────┘
```

### 3. Response Interceptor Flow

When server responds, the response goes through:

```
┌──────────────────────────────────────┐
│ RESPONSE INTERCEPTOR                 │
│ (axiosInstance.ts lines 175-298)    │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 1. Extract Headers                   │
│    - Read _context from headers      │
│    - Read _authtoken from headers    │
│    - Store both in sessionStore      │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 2. Detect Envelope Format            │
│    - Check for 'statusCode' + 'data' │
│    - Non-envelope: pass through      │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 3. Handle Session Expiry             │
│    - Check: statusCode === 400      │
│    - Trigger: logout + redirect      │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 4. Handle Business Errors            │
│    - Check: statusCode != 200/500    │
│    - Throw: NetworkError             │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ 5. Unwrap Envelope                   │
│    - Extract: data, message, key     │
│    - Return: ApiResponse<T>          │
└──────────────────────────────────────┘
```

---

## Token Management

### How Tokens Are Stored

```typescript
// sessionStore.ts manages three types of tokens:

1. _context (Session Identifier)
   - Location: AsyncStorage (fast access)
   - Used for: Every request as session ID
   - Flow: Server sends new value → store updates → next request uses new value

2. _authToken (Authentication Token)
   - Location: Keychain (secure) + AsyncStorage (backup)
   - Used for: Authenticated requests (HMAC-signed)
   - Flow: Login response → store in Keychain → sign before each request

3. screensTokenMap (CSRF Tokens)
   - Location: In-memory only (Zustand state)
   - Used for: POST requests with audit info
   - Flow: Set per screen → used to generate X-CSRF-Token header
```

### Token Flow During Login

```
┌─────────────────────────────────────────────────┐
│ 1. App Launch                                   │
│    sessionStore.hydrate()                       │
│    ├─ Load context from AsyncStorage            │
│    ├─ Load authToken from Keychain              │
│    └─ If none found: use INITIAL_CONTEXT        │
└─────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ 2. Login Request                                │
│    POST /api/login/login                        │
│    Headers:                                     │
│    ├─ _context: INITIAL_CONTEXT                 │
│    └─ NO _authToken (authTokenPolicy=exclude)  │
└─────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ 3. Login Response                               │
│    HTTP 200 OK                                  │
│    Headers:                                     │
│    ├─ _context: "new-context-value"            │
│    └─ _authtoken: "new-auth-token"             │
│    Body:                                        │
│    └─ { statusCode: 200, data: {...} }         │
└─────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ 4. Response Interceptor                         │
│    sessionStore.setContext(newContext)          │
│    sessionStore.setAuthToken(newAuthToken)      │
│    ├─ Save context to AsyncStorage              │
│    └─ Save authToken to Keychain                │
└─────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────┐
│ 5. Next Request (authenticated)                 │
│    GET /api/user/profile                        │
│    Headers:                                     │
│    ├─ _context: "new-context-value"            │
│    └─ _authToken: HMAC(token, "/user/profile") │
└─────────────────────────────────────────────────┘
```

### How Auth Token Is Used in Headers

The auth token is **NEVER** sent raw. It's always HMAC-signed with the endpoint path:

```typescript
// Request Interceptor (axiosInstance.ts lines 136-141)

const authTokenPolicy = meta?.authTokenPolicy ?? 'include';
if (authTokenPolicy === 'include' && store.authToken) {
  const endpointPath = meta?.endpointPath ?? config.url ?? '';
  const lastSegment = extractLastSegment(endpointPath);  // "login" from "/api/login"
  const signedToken = generateActionAuth(lastSegment, store.authToken);  // HMAC signature
  config.headers.set(HEADER_AUTH_TOKEN, signedToken);
}
```

**Example:**
```
Endpoint: /api/user/profile
Auth Token (stored): abc123xyz
Last Segment: "profile"
Signed Token: HMAC-SHA256("profile", "abc123xyz") = "signed-value"

Request Header:
_authToken: "signed-value"  ← This is sent, NOT "abc123xyz"
```

This prevents:
- Token replay attacks (different endpoints = different signatures)
- Token interception (raw token never transmitted)

---

## Base Models and Data Flow

### Server Response Format (API Envelope)

Every server response is wrapped in this format:

```json
{
  "statusCode": 200,
  "message": "Request completed successfully",
  "errorMsg": "Request completed successfully",
  "localizedKey": "ALM-10060",
  "data": {
    // Actual payload here
    "userName": "john@example.com",
    "companyId": 123,
    "Contracts": [...]
  }
}
```

### Response Interceptor Unwraps Envelope

The interceptor transforms this into a clean `ApiResponse<T>`:

```typescript
// BEFORE (raw server response):
{
  statusCode: 200,
  message: "Success",
  errorMsg: "Request completed",
  localizedKey: "ALM-10060",
  data: { userName: "john", companyId: 123 }
}

// AFTER (what your code receives):
ApiResponse<LoginData> = {
  data: { userName: "john", companyId: 123 },  // Type-safe LoginData
  message: "Success",
  localizedKey: "ALM-10060",
  statusCode: 200,
  httpStatus: 200,
  headers: { _context: "...", _authtoken: "..." }
}
```

### Writing Data Models

Models define the shape of request bodies and response data:

```typescript
// features/auth/models/auth.models.ts

// ─── Request Model ───────────────────────────────────
// Defines what you send to the server
export interface LoginRequest {
  userName: string;
  password: string;
  userType: string;
  clientType: string;
  clientId: string;
  clientSecret: string;
  clientVersion: string;
  path: string;
}

// ─── Response Data Model ─────────────────────────────
// Defines what's inside response.data
export interface LoginData {
  Contracts: Contract[];
  companyId: number;
  userName: string;
  languageCode: string;
  profilePictureUrl: string;
  // ... other fields
}

// ─── Nested Models ───────────────────────────────────
export interface Contract {
  BalanceAmount: number;
  ContractNumber: string;
  ContractSTS: string;
  // ... other fields
}
```

### Using Models in Services

```typescript
// features/auth/services/auth.service.ts

import type { ApiResponse } from '@/types/network.types';
import type { LoginRequest, LoginData } from '../models/auth.models';

export async function loginService(
  userName: string,
  password: string,
): Promise<ApiResponse<LoginData>> {  // Return type specifies the data shape
  
  const body: LoginRequest = {  // Request body typed
    userName,
    password,
    userType: 'account_web',
    clientType: 'account_web',
    clientId: 'terminator',
    clientSecret: 'HastaLaVista',
    clientVersion: '1',
    path: 'api/login/login',
  };

  // StoreManager.post<LoginData> ensures response.data is type-safe
  return StoreManager.post<LoginData>(
    Endpoints.Auth.login,
    body as unknown as Record<string, unknown>,
    { authTokenPolicy: 'exclude' }
  );
}
```

### Accessing Data in Components

```typescript
// features/auth/hooks/useLogin.ts
import { useMutation } from '@tanstack/react-query';
import { loginService } from '../services/auth.service';
import type { LoginData } from '../models/auth.models';

export function useLogin() {
  return useMutation({
    mutationFn: ({ userName, password }: { userName: string; password: string }) =>
      loginService(userName, password),
    
    onSuccess: (response) => {
      // response: ApiResponse<LoginData>
      // response.data: LoginData (fully typed!)
      
      console.log(response.data.userName);        // Type-safe access
      console.log(response.data.companyId);       // TypeScript knows these exist
      console.log(response.message);              // Success message from server
      console.log(response.localizedKey);         // i18n key
    },
  });
}

// Component usage:
const { mutate: login, isLoading } = useLogin();
login({ userName: 'john@example.com', password: 'secret' });
```

---

## Request Flow Example

Let's trace a complete login request:

### 1. User Action

```typescript
// LoginScreen.tsx
const { mutate: login } = useLogin();

const handleLogin = () => {
  login({
    userName: 'john@example.com',
    password: 'secret123'
  });
};
```

### 2. Hook Layer

```typescript
// hooks/useLogin.ts
import { useMutation } from '@tanstack/react-query';
import { loginService } from '../services/auth.service';

export function useLogin() {
  return useMutation({
    mutationFn: ({ userName, password }) => loginService(userName, password),
    onSuccess: (response) => {
      // response.data contains LoginData
      sessionStore.setLoggedIn(true);
    },
  });
}
```

### 3. Service Layer

```typescript
// services/auth.service.ts
export async function loginService(userName: string, password: string) {
  const body = buildLoginRequest(userName, password);
  
  return StoreManager.post<LoginData>(
    Endpoints.Auth.login,  // "/api/login/login"
    body,
    {
      authTokenPolicy: 'exclude',  // No token needed for login
      localFileName: 'LoginJSON',  // Mock file for local mode
    }
  );
}
```

### 4. StoreManager Routes Request

```typescript
// storeManager.ts
export class StoreManager {
  static async post<T>(endpoint: string, body: any, options: StoreManagerOptions) {
    if (this.dataMode === 'local') {
      // Load from JSON file in src/mocks/
      return loadLocalJSON<T>(options.localFileName);
    } else {
      // Make real API call
      return apiClient.post<T>(endpoint, body, options.requestOptions);
    }
  }
}
```

### 5. API Client Sends Request

```typescript
// apiClient.ts
async post<T>(endpoint: string, body: Record<string, unknown>, options: RequestOptions) {
  const url = buildURL(endpoint);  // "https://api.example.com/v1/api/login/login"
  const config = buildConfig(endpoint, options);
  
  // This triggers the request interceptor
  const response = await axiosInstance.post<ApiResponse<T>>(url, body, config);
  return response.data;  // Already unwrapped by response interceptor
}
```

### 6. Request Interceptor Prepares Request

```typescript
// axiosInstance.ts - Request Interceptor

// Check internet
const isOnline = await internetReachability.isInternetAvailable();
if (!isOnline) throw new Error('No internet');

// Attach _context
config.headers.set('_context', sessionStore.getState().context);
// Value: INITIAL_CONTEXT (before login)

// Skip _authToken (authTokenPolicy = 'exclude')
// No token attached for login request

// Send request
```

### 7. Server Processes and Responds

```http
POST /v1/api/login/login HTTP/1.1
Host: api.example.com
Content-Type: application/json
_context: INITIAL_CONTEXT

{
  "userName": "john@example.com",
  "password": "secret123",
  "userType": "account_web",
  ...
}

HTTP/1.1 200 OK
Content-Type: application/json
_context: new-context-value
_authtoken: new-auth-token-value

{
  "statusCode": 200,
  "message": "Login successful",
  "localizedKey": "ALM-10060",
  "data": {
    "userName": "john@example.com",
    "companyId": 123,
    "Contracts": [...]
  }
}
```

### 8. Response Interceptor Processes Response

```typescript
// axiosInstance.ts - Response Interceptor

// 1. Extract headers
const newContext = responseHeaders['_context'];       // "new-context-value"
const newAuthToken = responseHeaders['_authtoken'];   // "new-auth-token-value"

// 2. Store tokens
sessionStore.setContext(newContext);     // Save to AsyncStorage
sessionStore.setAuthToken(newAuthToken); // Save to Keychain

// 3. Detect envelope
const isEnvelope = 'statusCode' in response.data && 'data' in response.data;  // true

// 4. Check for success
const isSuccess = response.data.statusCode === 200;  // true

// 5. Unwrap envelope
const apiResponse: ApiResponse<LoginData> = {
  data: response.data.data,              // LoginData object
  message: response.data.message,        // "Login successful"
  localizedKey: response.data.localizedKey,  // "ALM-10060"
  statusCode: 200,
  httpStatus: 200,
  headers: responseHeaders
};

// Return unwrapped response
response.data = apiResponse;
return response;
```

### 9. Hook Receives Clean Response

```typescript
// useLogin.ts - onSuccess callback
onSuccess: (response) => {
  // response: ApiResponse<LoginData>
  console.log(response.data.userName);     // "john@example.com"
  console.log(response.data.companyId);    // 123
  console.log(response.message);           // "Login successful"
  
  sessionStore.setLoggedIn(true);
  // Navigate to home screen
}
```

---

## Usage Examples

### Example 1: Simple GET Request

```typescript
// Service
export async function getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
  return apiClient.get<UserProfile>(`/user/profile`, {
    queryParams: [{ name: 'userId', value: userId }],
    authTokenPolicy: 'include',  // Default, can be omitted
  });
}

// Hook
export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(userId),
  });
}

// Component
const { data, isLoading } = useUserProfile('123');
if (data) {
  console.log(data.data.userName);  // Type-safe access
}
```

### Example 2: POST with CSRF Token

```typescript
// Service
export async function updateProfile(
  profileData: UpdateProfileRequest
): Promise<ApiResponse<ProfileData>> {
  return apiClient.post<ProfileData>('/user/update-profile', profileData, {
    authTokenPolicy: 'include',
    auditInfo: {
      ScreenId: 'PROFILE_SCREEN',  // Triggers CSRF token generation
      Action: 'UPDATE',
    },
  });
}
```

### Example 3: File Upload

```typescript
// Service
export async function uploadProfilePhoto(
  userId: string,
  photoUri: string
): Promise<ApiResponse<UploadResult>> {
  return apiClient.multipartPost<UploadResult>(
    '/user/upload-photo',
    {
      fields: { userId },
      files: [{
        fieldName: 'photo',
        uri: photoUri,
        fileName: 'profile.jpg',
        mimeType: 'image/jpeg',
      }],
    },
    (percent) => console.log(`Upload: ${percent}%`)  // Progress callback
  );
}
```

### Example 4: Multiple Files Upload

```typescript
// Service
export async function uploadVehiclePhotos(
  vehicleId: string,
  frontPhotoUri: string,
  backPhotoUri: string
): Promise<ApiResponse<UploadResult>> {
  return apiClient.multipartPost<UploadResult>(
    '/vehicle/upload-photos',
    {
      fields: { vehicleId },
      files: [
        {
          fieldName: 'frontPhoto',
          uri: frontPhotoUri,
          fileName: 'front.jpg',
          mimeType: 'image/jpeg',
        },
        {
          fieldName: 'backPhoto',
          uri: backPhotoUri,
          fileName: 'back.jpg',
          mimeType: 'image/jpeg',
        },
      ],
    }
  );
}
```

---

## Best Practices

### 1. Always Define Models First

```typescript
// ✅ GOOD: Type-safe throughout
interface UserRequest { userId: string; }
interface UserData { name: string; email: string; }

const response = await apiClient.get<UserData>('/user', ...);
console.log(response.data.name);  // TypeScript knows this exists

// ❌ BAD: No type safety
const response = await apiClient.get('/user', ...);
console.log(response.data.name);  // Might not exist at runtime
```

### 2. Use Services to Encapsulate API Logic

```typescript
// ✅ GOOD: All API logic in service
// features/user/services/user.service.ts
export async function getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
  return apiClient.get<UserProfile>('/user/profile', {
    queryParams: [{ name: 'userId', value: userId }],
  });
}

// Component just calls the service
const response = await getUserProfile('123');

// ❌ BAD: API logic scattered in components
const response = await apiClient.get('/user/profile', {
  queryParams: [{ name: 'userId', value: '123' }],
});
```

### 3. Handle Errors Gracefully

```typescript
// ✅ GOOD: Structured error handling
try {
  const response = await loginService(userName, password);
  sessionStore.setLoggedIn(true);
} catch (error) {
  if (error instanceof NetworkError) {
    if (error.type === 'sessionExpired') {
      // Already handled by interceptor (logout called)
      showToast('Session expired, please login again');
    } else if (error.type === 'httpError') {
      showToast(`Error: ${error.message}`);
    } else if (error.type === 'networkError') {
      showToast('No internet connection');
    }
  }
}
```

### 4. Use React Query for Data Management

```typescript
// ✅ GOOD: React Query handles caching, refetching, loading states
export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(userId),
    staleTime: 5 * 60 * 1000,  // 5 minutes
  });
}

// Component
const { data, isLoading, error } = useUserProfile('123');

// ❌ BAD: Manual state management
const [profile, setProfile] = useState(null);
const [loading, setLoading] = useState(false);

useEffect(() => {
  setLoading(true);
  getUserProfile('123')
    .then(setProfile)
    .finally(() => setLoading(false));
}, []);
```

### 5. Leverage StoreManager for Testing

```typescript
// Switch to local mode for development/testing
StoreManager.setDataMode('local');

// Now all API calls return mock data from src/mocks/
const response = await loginService('test', 'test');
// Returns data from src/mocks/LoginJSON.json

// Switch back to remote for production
StoreManager.setDataMode('remote');
```

### 6. Use Optimized Selectors

```typescript
// ✅ GOOD: Component only re-renders when isLoggedIn changes
const isLoggedIn = useSessionStore(selectIsLoggedIn);

// ❌ BAD: Component re-renders on ANY store change
const { isLoggedIn, context, authToken } = useSessionStore();
```

### 7. Initialize Session Store on App Launch

```typescript
// App.tsx
function App() {
  useEffect(() => {
    // Restore session from storage
    useSessionStore.getState().hydrate();
  }, []);

  return <AppNavigator />;
}
```

---

## Summary

**How It Works:**
1. Component → Hook → Service → StoreManager → apiClient → axiosInstance
2. Request Interceptor adds headers (_context, _authToken, X-CSRF-Token)
3. Server responds with envelope + updated tokens in headers
4. Response Interceptor extracts tokens, unwraps envelope, handles errors
5. Clean ApiResponse<T> returned to component

**Token Storage:**
- `_context`: AsyncStorage (session ID, updated per request)
- `_authToken`: Keychain (auth token, HMAC-signed before use)
- `screensTokenMap`: In-memory (CSRF tokens per screen)

**Models:**
- Define request interfaces (what you send)
- Define response data interfaces (what's in response.data)
- Services use these types for type-safe API calls
- Components receive fully typed responses

**Best Practices:**
- Always define models first
- Use services to encapsulate API logic
- Use React Query for data management
- Handle errors with try-catch
- Use StoreManager.setDataMode('local') for testing
- Initialize sessionStore.hydrate() on app launch