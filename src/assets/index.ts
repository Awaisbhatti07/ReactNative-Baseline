/**
 * ================================================
 *  ASSET MANAGER
 *  Usage: import { Icons, Images, Fonts, Animations } from '@/assets'
 * ================================================
 */

// ─── ICONS (PNG / SVG) ────────────────────────────────────────────────────────
export const Icons = {
  success: require('./icons/success.png'),
  error: require('./icons/error.png'),
  expand: require('./icons/expand.png'),
  collapse: require('./icons/collapse.png')  
} as const;

// ─── IMAGES (PNG / JPG / WEBP / GIF) ─────────────────────────────────────────
export const Images = {
  eye: require('./images/eye.png'),
  eyeOff: require('./images/eye-off.png'),
  arrowDown: require('./images/arrow-down.png'),
  calendar: require('./images/calendar.png'),
  email: require('./images/email.png'),
  userSolid: require('./images/user-solid.png'),
} as const;

// ─── ANIMATIONS (Lottie JSON) ─────────────────────────────────────────────────
// npm install lottie-react-native
// Usage: <LottieView source={Animations.loading} autoPlay loop />
export const Animations = {
  //   loading:    require('./animations/loading.json'),
  //   success:    require('./animations/success.json'),
  //   error:      require('./animations/error.json'),
} as const;

// ─── FONTS ───────────────────────────────────────────────────────────────────
// react-native.config.js mein fonts ka path dena hoga
// then: npx react-native-assetbanners
export const Fonts = {
  black: 'Poppins-Black',
  blackItalic: 'Poppins-BlackItalic',

  bold: 'Poppins-Bold',
  boldItalic: 'Poppins-BoldItalic',

  extraBold: 'Poppins-ExtraBold',
  extraBoldItalic: 'Poppins-ExtraBoldItalic',

  extraLight: 'Poppins-ExtraLight',
  extraLightItalic: 'Poppins-ExtraLightItalic',

  light: 'Poppins-Light',
  lightItalic: 'Poppins-LightItalic',

  medium: 'Poppins-Medium',
  mediumItalic: 'Poppins-MediumItalic',

  regular: 'Poppins-Regular',

  semiBold: 'Poppins-SemiBold',
  semiBoldItalic: 'Poppins-SemiBoldItalic',

  thin: 'Poppins-Thin',
  thinItalic: 'Poppins-ThinItalic',

  italic: 'Poppins-Italic',
} as const;