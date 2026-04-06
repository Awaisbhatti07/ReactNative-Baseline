// npm install --save-dev babel-plugin-module-resolver

// PNG, JPG, GIF, WEBP
declare module '*.png' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module '*.jpg' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module '*.jpeg' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module '*.gif' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module '*.webp' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}

// SVG (react-native-svg-transformer use karo)
declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

// Lottie Animations
declare module '*.json' {
  const value: object;
  export default value;
}

// Fonts
declare module '*.ttf' {
  const value: string;
  export default value;
}
declare module '*.otf' {
  const value: string;
  export default value;
}
