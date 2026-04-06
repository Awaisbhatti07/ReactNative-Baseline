/*

import { DEVICE_TYPE, IS_TABLET, IS_PHONE, SCREEN_WIDTH } from './device.config';

console.log('Running on:', DEVICE_TYPE); // 'PHONE' or 'TABLET'

if (IS_TABLET) {
  // render tablet layout
} else {
  // render phone layout
}

*/

import { Dimensions, Platform } from 'react-native';

// ─── Device Types ─────────────────────────────────────────────────────────────
export type DeviceType = 'PHONE' | 'TABLET';

// ─── Detect device type based on screen width and platform ───────────────────
const { width, height } = Dimensions.get('window');
const screenWidth = Math.min(width, height);  // account for orientation
const screenHeight = Math.max(width, height);

export const DEVICE_TYPE: DeviceType =
  Platform.OS === 'ios'
    ? screenWidth >= 768
      ? 'TABLET'
      : 'PHONE'
    : screenWidth >= 600 // Android tablet heuristic
    ? 'TABLET'
    : 'PHONE';

// ─── Helper flags ───────────────────────────────────────────────────────────
export const IS_TABLET = DEVICE_TYPE === 'TABLET';
export const IS_PHONE = DEVICE_TYPE === 'PHONE';

// ─── Export screen dimensions too if needed ────────────────────────────────
export const SCREEN_WIDTH = screenWidth;
export const SCREEN_HEIGHT = screenHeight;