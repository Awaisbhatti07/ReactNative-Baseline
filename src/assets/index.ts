/**
 * assets/index.ts
 * Barrel export for all app assets — icons, images, and fonts.
 */

export const Icons = {
  collapse: require('./icons/collapse.png'),
  error: require('./icons/error.png'),
  expand: require('./icons/expand.png'),
  success: require('./icons/success.png'),
} as const;

export const Images = {
  arrowDown: require('./images/arrow-down.png'),
  calendar: require('./images/calendar.png'),
  email: require('./images/email.png'),
  eyeOff: require('./images/eye-off.png'),
  eye: require('./images/eye.png'),
  userSolid: require('./images/user-solid.png'),
} as const;

export const Fonts = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
  light: 'Poppins-Light',
  thin: 'Poppins-Thin',
  extraBold: 'Poppins-ExtraBold',
  extraLight: 'Poppins-ExtraLight',
  black: 'Poppins-Black',
} as const;
