npm install react@18.2.0 react-native@0.71.19
rm -rf node_modules package-lock.json

# NFSComponents-ReactNative
Creating All React-native Components in this Repo

// First Create react-native.config.js file for fonts
// Then create Src Folder set assets and fonts copy font to particular fonts folder

// Then set tsconfig.json File
// Then update babel.config.js file

// Then call npx react-native-asset for auto asset link in android and ios
// For babel call npm install --save-dev babel-plugin-module-resolver -> after bumble updates

// Now project is setup now install other libraries that is used in this project


# NFSComponents-ReactNative Libraries Guide Used in Project
🧭 Navigation Libraries
npm install @react-navigation/native              # Core navigation container
npm install @react-navigation/native-stack       # Stack navigation (push/pop screens)
npm install @react-navigation/bottom-tabs        # Bottom tab navigation
npm install @react-native-masked-view/masked-view # Required dependency for navigation transitions
npm install react-native-screens                 # Native screen optimization for navigation
npm install react-native-safe-area-context       # Handles safe areas (notch, status bar spacing)

👉 These handle all routing, stacks, tabs, and performance optimization.

🌐 Network & API
npm install axios                               # API calls / HTTP requests

👉 Used for backend communication and network checking.

🗂 State Management & Data
npm install zustand                             # Global state management (lightweight Redux alternative)
npm install @tanstack/react-query               # Server state management (API caching, fetching, syncing)
npm install eventemitter3                       # Event-based communication between modules

👉 Zustand = app state
👉 React Query = API state
👉 EventEmitter = internal events

🔐 Security & Storage
npm install react-native-keychain               # Secure storage (tokens, passwords)
npm install react-native-mmkv                   # Fast local storage (better than AsyncStorage)
npm install react-native-ssl-public-key-pinning # SSL pinning for API security

👉 These protect user data and secure API communication.

🎨 UI & Components
npm install @react-native-community/datetimepicker   # Native date/time picker
npm install react-native-modal-datetime-picker       # Enhanced modal date picker UI
npm install react-native-linear-gradient             # Gradient backgrounds

👉 UI related reusable components.

⚙ Core React Native
npm install react-native-nitro-modules             # Turbo/native module performance layer
