/**
 * @format
 */

import '@/network/utils/reachability'; // The import triggers NetInfo.configure() for Internet Reachability.

import { AppRegistry } from 'react-native';
import App from './App';
import DemoRootScreen from './DemoRootScreen'
import LoginScreen from './src/features/auth/screens/LoginScreen'
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
