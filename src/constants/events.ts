// events.ts

// Event names broadcast via networkEvents (the app-wide event bus).
// Screens can subscribe to these to react to network-level state changes.
export const EVENT_NO_INTERNET   = 'EVENT_NO_INTERNET';    // Device has no connectivity
export const EVENT_LOGOUT        = 'EVENT_LOGOUT';          // Server forced a logout
export const EVENT_SESSION_EXPIRED = 'EVENT_SESSION_EXPIRED'; // Server returned code 400