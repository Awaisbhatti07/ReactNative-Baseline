# Navigation — Complete Reference

This document covers every part of the navigation system: how screens are structured, how flows work, how to type-safely navigate anywhere, and how to add new screens, tabs, or side-menu items.

---

## Table of Contents

1. [Navigator Tree](#1-navigator-tree)
2. [File Structure](#2-file-structure)
3. [Route Phases — Splash / Auth / App](#3-route-phases--splash--auth--app)
4. [Auth Flow](#4-auth-flow)
5. [App Shell — Header and Side Drawer](#5-app-shell--header-and-side-drawer)
6. [Bottom Tab Navigation](#6-bottom-tab-navigation)
7. [Full-Screen Routes Above Tabs](#7-full-screen-routes-above-tabs)
8. [ContractDetail — Two Presentations](#8-contractdetail--two-presentations)
9. [Type System](#9-type-system)
10. [Typed Navigation Hooks](#10-typed-navigation-hooks)
11. [NavigationService — Outside Components](#11-navigationservice--outside-components)
12. [Header Configuration](#12-header-configuration)
13. [Side Drawer Menu](#13-side-drawer-menu)
14. [How To — Add a Screen](#14-how-to--add-a-screen)
15. [How To — Add a Bottom Tab](#15-how-to--add-a-bottom-tab)
16. [How To — Add a Side Menu Item](#16-how-to--add-a-side-menu-item)
17. [Common Patterns & Gotchas](#17-common-patterns--gotchas)

---

## 1. Navigator Tree

```
RootNavigator  (NativeStack)
├── Splash                              ← loading screen while session hydrates
├── Auth  (NativeStack)
│   ├── Login
│   ├── Register
│   ├── ForgotPassword
│   ├── OTP        { destination, purpose }
│   └── ResetPassword  { destination }
└── App  (NativeStack)
    ├── MainTabs  (BottomTabs)          ← tab bar VISIBLE on all screens below
    │   ├── HomeTab  (NativeStack)
    │   │   ├── Home
    │   │   └── ContractDetail  { contractId, businessPartnerId }
    │   ├── ProfileTab  (NativeStack)
    │   │   └── Profile
    │   └── SettingsTab  (NativeStack)
    │       └── Settings
    ├── Notifications                   ← tab bar HIDDEN
    ├── SearchResults  { query }        ← tab bar HIDDEN
    ├── Modal  { title, content }       ← tab bar HIDDEN
    ├── ContractDetailFullScreen        ← full-screen push, tab bar HIDDEN
    └── ContractDetailModal             ← slides up as modal sheet, tab bar HIDDEN
```

**Key rule:** Any screen registered inside a tab stack shows the bottom tab bar. Any screen registered directly on the App stack (above `MainTabs`) hides the tab bar.

---

## 2. File Structure

```
src/navigation/
├── types.ts                  ← ALL param lists, screen props, typed hooks
├── RootNavigator.tsx         ← decides Splash / Auth / App based on session
├── AuthNavigator.tsx         ← pre-login screens
├── AppNavigator.tsx          ← post-login screens + tab shell
├── MainTabNavigator.tsx      ← bottom tab bar
├── TabStacks.tsx             ← one NativeStack per tab
├── NavigationService.ts      ← imperative navigation (for use outside components)
└── drawer/
    ├── index.ts              ← barrel export for everything in this folder
    ├── AppShell.tsx          ← wraps tab content with header + drawer
    ├── AppHeader.tsx         ← persistent top header
    ├── HeaderContext.tsx     ← per-screen header configuration system
    ├── DrawerContext.tsx     ← open/close state and animation value
    └── SideDrawer.tsx        ← sliding side-menu panel
```

**Single source of truth:** `types.ts` owns every route name and param shape. Edit it first whenever you add or change a route.

---

## 3. Route Phases — Splash / Auth / App

`RootNavigator` is a single `NativeStack` with conditional screens. Only one screen is mounted at any time — there is no flash of the wrong screen.

```
App launch
    │
    ▼
Splash shown immediately
    │
    ├─ store.hydrate() runs (reads MMKV + Keychain)
    ├─ Zustand fires its first state change
    ├─ Remaining time tops up to 1 500 ms minimum
    │
    ▼
isReady = true
    │
    ├─ isLoggedIn = false  →  Auth stack (Login)
    └─ isLoggedIn = true   →  App stack  (MainTabs / Home)
```

**Login:** `useLogin` sets `isLoggedIn = true` in Zustand. `RootNavigator` is subscribed and switches to the `App` screen automatically. No `navigate()` or `reset()` call is needed.

**Logout / session expiry:** `store.logout()` sets `isLoggedIn = false`. `RootNavigator` switches back to `Auth` automatically.

> **Never** call `NavigationService.resetToApp()` right after login or `resetToAuth()` right after logout in the normal flow. The target screen hasn't mounted yet and the action will throw `"The action RESET was not handled by any navigator"`. Those methods only exist for edge cases like deep-link handling.

---

## 4. Auth Flow

```
Login  ──────────────────────────────────────►  success → isLoggedIn = true → App
  │
  ├──► Register ──► OTP (purpose: 'register')
  │
  └──► ForgotPassword ──► OTP (purpose: 'forgotPassword') ──► ResetPassword { destination }
```

### Navigating in auth screens

```ts
// Any auth screen
import { useAuthNavigation } from '@/navigation/types';

const navigation = useAuthNavigation();

// Go to Register
navigation.navigate('Register');

// Go to OTP after entering email
navigation.navigate('OTP', {
  destination: 'user@example.com',
  purpose: 'forgotPassword',
});

// Go to ResetPassword after code verified
navigation.navigate('ResetPassword', { destination: 'user@example.com' });

// Go back
navigation.goBack();
```

### OTP screen — swipe-back disabled

The OTP screen has `gestureEnabled: false`. Users must complete code entry; they cannot swipe back accidentally.

---

## 5. App Shell — Header and Side Drawer

Every tab screen is wrapped by `AppShell`, which provides:
- `AppHeader` — persistent top bar (title, hamburger button, right icon)
- `SideDrawer` — sliding side-menu panel
- `DrawerContext` — shared open/close state
- `HeaderContext` — per-screen header config

```
AppShell
├── AppHeader           ← fixed at top, owns the status-bar inset
└── Content area
    ├── MainTabNavigator (children)
    └── SideDrawer      ← absolute-positioned inside content area (overlay mode)
```

**Safe area:** `AppHeader` handles `insets.top`, so screens inside the content area must **not** include `'top'` in their `SafeAreaView` edges. They still need `'bottom'` for the tab bar.

```tsx
// Correct — in any tab screen
<CustomSafeAreaView edges={['bottom']}>
  ...
</CustomSafeAreaView>
```

### Drawer modes

Change `DRAWER_MODE` in `AppShell.tsx` with one line:

```ts
const DRAWER_MODE: 'push' | 'overlay' = 'overlay';
//  'overlay' → drawer floats over content, header stays fixed
//  'push'    → entire content block (header + children) shifts right
```

---

## 6. Bottom Tab Navigation

Three tabs are registered in `MainTabNavigator.tsx` and their stacks are defined in `TabStacks.tsx`.

### Switching between tabs

```ts
import { useTabNavigation } from '@/navigation/types';

const navigation = useTabNavigation();

// Switch to a different tab (resets that tab's back stack if already on it)
navigation.navigate('ProfileTab');
navigation.navigate('SettingsTab');
```

### Navigating within a tab

Each tab has its own independent stack. Navigating within a tab does **not** affect the other tabs' back stacks.

```ts
import { useHomeNavigation } from '@/navigation/types';

const navigation = useHomeNavigation();

// Push a screen within the Home tab (tab bar stays visible)
navigation.navigate('ContractDetail', {
  contractId:        '000053',
  businessPartnerId: '3931003',
});

// Go back within the tab
navigation.goBack();
```

### Tab configuration

Each tab's label and icon emoji are defined in `MainTabNavigator.tsx`:

```ts
const TAB_CONFIG: Record<keyof TabParamList, { label: string; emoji: string }> = {
  HomeTab:     { label: 'Home',     emoji: '⌂' },
  ProfileTab:  { label: 'Profile',  emoji: '◉' },
  SettingsTab: { label: 'Settings', emoji: '⚙' },
};
```

---

## 7. Full-Screen Routes Above Tabs

These routes are registered directly on the App stack. When any of them is pushed, the bottom tab bar disappears.

| Route | Params | Animation |
|---|---|---|
| `Notifications` | none | slide from right |
| `SearchResults` | `{ query: string }` | slide from right |
| `Modal` | `{ title: string; content: string }` | slides up (modal) |
| `ContractDetailFullScreen` | `{ contractId, businessPartnerId }` | slide from right |
| `ContractDetailModal` | `{ contractId, businessPartnerId }` | slides up (modal) |

### Navigating from inside a tab to a full-screen route

```ts
import { useAppNavigation } from '@/navigation/types';

const navigation = useAppNavigation();

// Navigate to full-screen (tab bar disappears)
navigation.navigate('Notifications');

navigation.navigate('SearchResults', { query: 'dealer' });

navigation.navigate('Modal', {
  title:   'Help',
  content: 'Here is some helpful information.',
});
```

---

## 8. ContractDetail — Two Presentations

`ContractDetailScreen` is registered under **three** route names so the caller decides how it is presented:

| Route name | Where registered | Tab bar | Animation |
|---|---|---|---|
| `ContractDetail` | HomeTabStack | ✅ visible | slide from right |
| `ContractDetailFullScreen` | AppStack | ❌ hidden | slide from right |
| `ContractDetailModal` | AppStack | ❌ hidden | slides up |

```ts
// Inside the Home tab — tab bar stays
const homeNav = useHomeNavigation();
homeNav.navigate('ContractDetail', { contractId: '000053', businessPartnerId: '3931003' });

// Full-screen push from anywhere — tab bar gone
const appNav = useAppNavigation();
appNav.navigate('ContractDetailFullScreen', { contractId: '000053', businessPartnerId: '3931003' });

// Modal sheet from anywhere — tab bar gone, slides up
appNav.navigate('ContractDetailModal', { contractId: '000053', businessPartnerId: '3931003' });
```

The same `ContractDetailScreen` component handles all three — it reads `route.params` regardless of how it was opened.

---

## 9. Type System

All types live in `src/navigation/types.ts`.

### Param lists

```ts
// Every route and its required params
type RootStackParamList = { Splash: undefined; Auth: ...; App: ...; };
type AuthStackParamList = { Login: undefined; OTP: { destination: string; purpose: ... }; ... };
type AppStackParamList  = { MainTabs: ...; Notifications: undefined; SearchResults: { query: string }; ... };
type TabParamList       = { HomeTab: ...; ProfileTab: ...; SettingsTab: ...; };
type HomeStackParamList = { Home: undefined; ContractDetail: { contractId: string; businessPartnerId: string }; };
```

### Screen props

Use these in your screen components to get typed `navigation` and `route` props:

```ts
import type { HomeStackScreenProps } from '@/navigation/types';

// In a screen component
export default function ContractDetailScreen({
  navigation,
  route,
}: HomeStackScreenProps<'ContractDetail'>) {
  const { contractId, businessPartnerId } = route.params;
  // navigation is fully typed for the HomeStack + parent navigators
}
```

| Props type | Use in |
|---|---|
| `AuthScreenProps<'Login'>` | Any Auth stack screen |
| `AppScreenProps<'Notifications'>` | App-level screens (above tabs) |
| `HomeStackScreenProps<'ContractDetail'>` | Home tab screens |
| `ProfileStackScreenProps<'Profile'>` | Profile tab screens |
| `SettingsStackScreenProps<'Settings'>` | Settings tab screens |

---

## 10. Typed Navigation Hooks

Always use the **most specific** hook for your location in the tree. This gives you autocomplete for every reachable route.

| Hook | Use in |
|---|---|
| `useAuthNavigation()` | Any Auth screen |
| `useAppNavigation()` | Any App screen (above or inside tabs) |
| `useTabNavigation()` | Tab bar-level actions |
| `useHomeNavigation()` | Screens inside the Home tab stack |
| `useProfileNavigation()` | Screens inside the Profile tab stack |
| `useSettingsNavigation()` | Screens inside the Settings tab stack |
| `useRootNavigation()` | Root-level only (rarely needed) |

```ts
// Example: from inside HomeScreen
import { useHomeNavigation, useAppNavigation } from '@/navigation/types';

function HomeScreen() {
  const homeNav = useHomeNavigation(); // for navigating within the Home tab
  const appNav  = useAppNavigation();  // for navigating above the tabs

  const openDetail = () =>
    homeNav.navigate('ContractDetail', { contractId: '000053', businessPartnerId: '3931003' });

  const openNotifications = () =>
    appNav.navigate('Notifications');
}
```

---

## 11. NavigationService — Outside Components

`NavigationService` provides imperative navigation for code that runs outside the React tree — Axios interceptors, Zustand actions, push notification handlers.

```ts
import { NavigationService } from '@/navigation/NavigationService';

// Navigate to any root-level route
NavigationService.navigate('App');

// Go back
NavigationService.goBack();

// Replace current screen (no back entry added)
NavigationService.replace('Login');

// Get the name of the currently active screen (for analytics)
const route = NavigationService.getCurrentRoute(); // e.g. 'Home'

// Reset history stack — only call AFTER the target screen is already mounted
NavigationService.resetToAuth(); // lands on Auth, clears history
NavigationService.resetToApp();  // lands on App, clears history
```

> `resetToAuth()` and `resetToApp()` are for edge cases only (e.g. deep links, forced logout from a background service). For the normal login/logout flow, rely on Zustand — `RootNavigator` reacts automatically.

---

## 12. Header Configuration

Every screen can configure the shared `AppHeader` by calling `useHeaderConfig()` at the top of the component. The hook uses `useFocusEffect` internally, so the header always reflects the currently focused screen — including when navigating back.

```ts
import { useHeaderConfig } from '@/navigation/drawer';

// Standard screen with menu button and notification bell
useHeaderConfig({
  title:          'Dashboard',
  showMenuButton: true,
  rightIcon:      'notifications',
});

// Detail screen — no menu button, no right icon
useHeaderConfig({
  title:          'Contract Detail',
  showMenuButton: false,
  rightIcon:      'none',
});

// Custom right icon action
useHeaderConfig({
  title:          'My Screen',
  showMenuButton: true,
  rightIcon:      'more',
  onRightPress:   () => console.log('more pressed'),
});

// Hide the header entirely (screen takes full height)
useHeaderConfig({ visible: false });
```

### HeaderOptions

| Field | Type | Default | Description |
|---|---|---|---|
| `visible` | `boolean` | `true` | Shows or hides the entire header |
| `title` | `string` | `''` | Center label text |
| `showMenuButton` | `boolean` | `true` | Shows/hides the ☰ hamburger button |
| `rightIcon` | `'notifications' \| 'more' \| 'none'` | `'notifications'` | Right-side icon |
| `onRightPress` | `() => void` | — | Custom handler (overrides default navigation) |

---

## 13. Side Drawer Menu

The side drawer is defined in `SideDrawer.tsx`. It has three section types:

- **Flat** — items rendered directly, no expand/collapse
- **Collapsible** — a group with a header that toggles children in/out
- **Bottom** — the Logout button, always visible at the bottom

### Menu data structure

```ts
const DRAWER_SECTIONS: DrawerSection[] = [
  {
    kind: 'flat',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: '⊞', target: 'HomeTab' },
    ],
  },
  {
    kind:      'collapsible',
    id:        'requests',
    title:     'Requests',
    titleIcon: '📋',
    children: [
      { id: 'my-contracts', label: 'My Contracts', icon: '📄', target: 'HomeTab' },
    ],
  },
];
```

Each `MenuItem` has:

| Field | Description |
|---|---|
| `id` | Unique string — tracks which item is active |
| `label` | Display text |
| `icon` | Emoji icon character |
| `target` | Route name — must exist in `TabParamList` or `AppStackParamList` |
| `params` | Required for routes that need params (e.g. `SearchResults`, `Modal`) |

Navigation uses `CommonActions.navigate` which bubbles up the full navigator tree — the drawer can reach any screen regardless of nesting.

---

## 14. How To — Add a Screen

### Step 1 — Add to the correct ParamList in `types.ts`

```ts
// Example: adding an "AccountStatement" screen to the Home tab
export type HomeStackParamList = {
  Home:              undefined;
  ContractDetail:    { contractId: string; businessPartnerId: string };
  AccountStatement:  { contractId: string }; // ← add this
};
```

### Step 2 — Create the screen component

```ts
// src/features/home/screens/AccountStatementScreen.tsx
import { useHeaderConfig } from '@/navigation/drawer';
import type { HomeStackScreenProps } from '@/navigation/types';

export default function AccountStatementScreen({
  route,
}: HomeStackScreenProps<'AccountStatement'>) {
  const { contractId } = route.params;

  useHeaderConfig({
    title:          'Account Statement',
    showMenuButton: false,
    rightIcon:      'none',
  });

  return ( /* your UI */ );
}
```

### Step 3 — Register it in the correct stack (`TabStacks.tsx`)

```tsx
import AccountStatementScreen from '@/features/home/screens/AccountStatementScreen';

export function HomeTabStack() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <HomeStack.Screen name="Home"             component={HomeScreen} />
      <HomeStack.Screen name="ContractDetail"   component={ContractDetailScreen} />
      <HomeStack.Screen name="AccountStatement" component={AccountStatementScreen} /> {/* ← add */}
    </HomeStack.Navigator>
  );
}
```

### Step 4 — Navigate to it

```ts
const navigation = useHomeNavigation();
navigation.navigate('AccountStatement', { contractId: '000053' });
```

---

## 15. How To — Add a Bottom Tab

### Step 1 — Add to `TabParamList` in `types.ts`

```ts
export type TabParamList = {
  HomeTab:     NavigatorScreenParams<HomeStackParamList>;
  ProfileTab:  NavigatorScreenParams<ProfileStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
  ReportsTab:  NavigatorScreenParams<ReportsStackParamList>; // ← add
};

// Also add the new stack's param list
export type ReportsStackParamList = {
  Reports: undefined;
};
```

### Step 2 — Add screen props types

```ts
export type ReportsStackScreenProps<T extends keyof ReportsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<ReportsStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<TabParamList>,
      NativeStackScreenProps<RootStackParamList>
    >
  >;
```

### Step 3 — Add a typed navigation hook

```ts
export function useReportsNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<ReportsStackParamList>,
      CompositeNavigationProp<
        BottomTabNavigationProp<TabParamList>,
        NativeStackNavigationProp<RootStackParamList>
      >
    >
  >();
}
```

### Step 4 — Create the tab stack in `TabStacks.tsx`

```tsx
import ReportsScreen from '@/features/reports/screens/ReportsScreen';

const ReportsStack = createNativeStackNavigator<ReportsStackParamList>();

export function ReportsTabStack() {
  return (
    <ReportsStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <ReportsStack.Screen name="Reports" component={ReportsScreen} />
    </ReportsStack.Navigator>
  );
}
```

### Step 5 — Register in `MainTabNavigator.tsx`

```ts
// Add config entry
const TAB_CONFIG: Record<keyof TabParamList, { label: string; emoji: string }> = {
  HomeTab:     { label: 'Home',     emoji: '⌂' },
  ProfileTab:  { label: 'Profile',  emoji: '◉' },
  SettingsTab: { label: 'Settings', emoji: '⚙' },
  ReportsTab:  { label: 'Reports',  emoji: '📊' }, // ← add
};

// Add the Tab.Screen
<Tab.Screen name="ReportsTab" component={ReportsTabStack} />
```

---

## 16. How To — Add a Side Menu Item

Open `SideDrawer.tsx` and edit `DRAWER_SECTIONS`.

### Add to an existing flat section

```ts
{
  kind: 'flat',
  items: [
    { id: 'dashboard',    label: 'Dashboard',    icon: '⊞', target: 'HomeTab' },
    { id: 'reports',      label: 'Reports',      icon: '📊', target: 'ReportsTab' }, // ← add
    { id: 'notifications', label: 'Notifications', icon: '🔔', target: 'Notifications' },
  ],
},
```

### Add to an existing collapsible group

```ts
{
  kind:      'collapsible',
  id:        'requests',
  title:     'Requests',
  titleIcon: '📋',
  children: [
    { id: 'my-contracts',  label: 'My Contracts',  icon: '📄', target: 'HomeTab' },
    { id: 'statements',    label: 'Statements',    icon: '📊', target: 'ReportsTab' }, // ← add
    { id: 'settings',      label: 'Settings',      icon: '⚙',  target: 'SettingsTab' },
  ],
},
```

### Add a new collapsible group

```ts
{
  kind:      'collapsible',
  id:        'support',
  title:     'Support',
  titleIcon: '🛟',
  children: [
    {
      id:     'faq',
      label:  'Help / FAQs',
      icon:   '?',
      target: 'Modal',
      params: { title: 'FAQs', content: 'Frequently asked questions.' },
    },
    {
      id:     'contact',
      label:  'Contact Us',
      icon:   '✉',
      target: 'SearchResults',
      params: { query: 'contact' },
    },
  ],
},
```

> **Params are required** for routes that declare them. `SearchResults` requires `{ query: string }` and `Modal` requires `{ title: string; content: string }`. Omitting params crashes the navigator.

---

## 17. Common Patterns & Gotchas

### Navigating from a drawer item to a tab screen

The side drawer uses `CommonActions.navigate` which bubbles up the navigator tree automatically — it reaches any screen regardless of which nested navigator owns it.

```ts
// Inside SideDrawer — this works even though the drawer is inside AppShell,
// not directly inside the tab navigator
navigationRef.dispatch(
  CommonActions.navigate({ name: 'HomeTab' })
);
```

### Back navigation from a full-screen route

When navigating from a full-screen route (above the tab bar) back to a tab, use `goBack()` — React Navigation handles unwinding the stack correctly.

```ts
navigation.goBack(); // returns to wherever the user was, tab bar reappears
```

### Screen props vs navigation hooks

- Use **screen props** (`route`, `navigation`) when you need `route.params` — they are injected by the navigator and are always in sync.
- Use **typed hooks** (`useHomeNavigation()` etc.) when you only need to navigate and don't need `route.params`.

```ts
// Need params → use screen props
function ContractDetailScreen({ route }: HomeStackScreenProps<'ContractDetail'>) {
  const { contractId } = route.params; // ✅
}

// Only navigating → use hook
function SomeButton() {
  const nav = useHomeNavigation();
  return <Button onPress={() => nav.navigate('ContractDetail', { contractId: '1', businessPartnerId: '2' })} />;
}
```

### Header config race condition

Always use `useHeaderConfig()` — never `useEffect` — to configure the header. `useHeaderConfig` uses `useFocusEffect` internally which fires correctly on back-navigation. A plain `useEffect` would only fire on mount, leaving the header showing the previous screen's title when navigating back.

```ts
// ✅ Correct
useHeaderConfig({ title: 'Home', showMenuButton: true, rightIcon: 'notifications' });

// ❌ Wrong — header gets stuck on back-navigation
useEffect(() => { setOptions({ title: 'Home' }); }, []);
```

### Adding a screen that needs no tab bar

Register it directly on the App stack in `AppNavigator.tsx`, not inside any tab stack. That is the only way to hide the tab bar.

```tsx
// AppNavigator.tsx
<Stack.Screen
  name="PaymentFlow"
  component={PaymentFlowScreen}
  options={{ animation: 'slide_from_right' }}
/>
```

And add it to `AppStackParamList` in `types.ts`:

```ts
export type AppStackParamList = {
  ...
  PaymentFlow: { contractId: string; amount: number };
};
```
