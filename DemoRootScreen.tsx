// App.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Root entry point of the app.
// This file sets up all the global providers and defines the navigation stack.
// Every screen in the app is registered here.
// ─────────────────────────────────────────────────────────────────────────────

// Optimizes native screen rendering performance — must be called before anything else
import { enableScreens } from 'react-native-screens';
enableScreens();

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// ✅ ADD THIS IMPORT
import { NetworkProvider } from '@/network/services/NetworkProvider';

// Global theme context — provides light/dark mode and design tokens to the whole app
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

// Banner context — manages the state for showing/hiding banner notifications globally
import { BannerProvider } from '@/components/common/Banner/BannerContext';

// BannerHost — the actual UI layer that renders banners on top of everything
import { BannerHost } from '@/components/common/Banner/BannerNotification';

// ── Example Screens ──────────────────────────────────────────────────────────
import ButtonExample from '@/components/common/Buttons/ButtonExample';
import SegmentControlExample from '@/components/common/SegmentControl/SegmentControlExample';
import DropdownExample from '@/components/common/DropDown/DropdownExample';
import TextFieldExample from '@/components/common/TextField/TextFieldExample';
import DividerExample from '@/components/common/CustomDivider/DividerExample';
import ShimmerExample from '@/components/common/Shimmer/ShimmerExample';
import BannerExample from '@/components/common/Banner/BannerUsage';
import CustomAlertPopupExample from '@/components/common/CustomAlertPopup/CustomAlertPopupExample';
import ToastExample from '@/components/common/Toast/ToastExample';

// ── New Component Examples ────────────────────────────────────────────────────
import AvatarExample from '@/components/common/Avatar/AvatarExample';
import BadgeExample from '@/components/common/Badge/BadgeExample';
import CheckboxExample from '@/components/common/Checkbox/CheckboxExample';
import RadioButtonExample from '@/components/common/RadioButton/RadioButtonExample';
import SwitchExample from '@/components/common/Switch/SwitchExample';
import EmptyStateExample from '@/components/common/EmptyView/EmptyStateExample';
import BottomSheetExample from '@/components/common/BottomSheet/BottomSheetExample';
import ListItemExample from '@/components/common/ListItem/ListItemExample';
import ChipExample from '@/components/common/Chip/ChipExample';
import ProgressBarExample from '@/components/common/ProgressBar/ProgressBarExample';
import SearchBarExample from '@/components/common/SearchBar/SearchBarExample';
import AccordionExample from '@/components/common/Accordion/AccordionExample';

// Home screen — lists all available component examples for easy navigation
import HomeScreen2 from '@/components/demoEntry/DemoEntry';
import LoginScreen from '@/features/auth/screens/LoginScreen';



// ─────────────────────────────────────────────────────────────────────────────
// Navigation type definitions
export type RootStackParamList = {
  Home: undefined;
  ButtonExample: undefined;
  SegmentControlExample: undefined;
  DropdownExample: undefined;
  TextFieldExample: undefined;
  DividerExample: undefined;
  ShimmerExample: undefined;
  BannerExample: undefined;
  CustomAlertPopupExample: undefined;
  ToastExample: undefined;
  AvatarExample: undefined;
  BadgeExample: undefined;
  CheckboxExample: undefined;
  RadioButtonExample: undefined;
  SwitchExample: undefined;
  EmptyStateExample: undefined;
  BottomSheetExample: undefined;
  ListItemExample: undefined;
  ChipExample: undefined;
  ProgressBarExample: undefined;
  SearchBarExample: undefined;
  AccordionExample: undefined;
};

// Creates a typed stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// ─────────────────────────────────────────────────────────────────────────────
// DemoRootScreen — the root component that wraps the entire application
// ─────────────────────────────────────────────────────────────────────────────
export default function DemoRootScreen() {
  return (
    // ✅ NetworkProvider MUST be outermost
    <NetworkProvider
      onNoInternet={(message: string) => {
        console.log('No internet:', message);
      }}
    >
      <SafeAreaProvider>

        {/* ThemeProvider: Makes theme values (colors, fonts, spacing) available
            to every component in the app via useTheme() hook */}
        <ThemeProvider>

          {/* BannerProvider: Manages banner notification state globally.
              Any screen can trigger a banner using the useBanner() hook */}
          <BannerProvider>

            {/* AppContent: Separates theme-dependent components to ensure
                useTheme() hook is called after ThemeProvider */}
            <AppContent />

              {/* Your app goes here — all screens have access to React Query hooks */}
      {/* <LoginScreen onLoginSuccess={() => console.log('Login success — navigate to home')} /> */}

          </BannerProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </NetworkProvider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AppContent — theme-aware portion of the app
// ─────────────────────────────────────────────────────────────────────────────
function AppContent() {
  const { isDark, colors } = useTheme();

  return (
    <NavigationContainer>

      {/* StatusBar updates based on current theme */}
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.bgBase}
      />

      {/* Stack Navigator: manages screen transitions */}
      <Stack.Navigator initialRouteName="Home">

        <Stack.Screen name="Home" component={HomeScreen2} />
        <Stack.Screen name="ButtonExample" component={ButtonExample} />
        <Stack.Screen name="SegmentControlExample" component={SegmentControlExample} />
        <Stack.Screen name="DropdownExample" component={DropdownExample} />
        <Stack.Screen name="TextFieldExample" component={TextFieldExample} />
        <Stack.Screen name="DividerExample" component={DividerExample} />
        <Stack.Screen name="ShimmerExample" component={ShimmerExample} />
        <Stack.Screen name="BannerExample" component={BannerExample} />
        <Stack.Screen name="CustomAlertPopupExample" component={CustomAlertPopupExample} />
        <Stack.Screen name="ToastExample" component={ToastExample} />
        <Stack.Screen name="AvatarExample" component={AvatarExample} />
        <Stack.Screen name="BadgeExample" component={BadgeExample} />
        <Stack.Screen name="CheckboxExample" component={CheckboxExample} />
        <Stack.Screen name="RadioButtonExample" component={RadioButtonExample} />
        <Stack.Screen name="SwitchExample" component={SwitchExample} />
        <Stack.Screen name="EmptyStateExample" component={EmptyStateExample} />
        <Stack.Screen name="BottomSheetExample" component={BottomSheetExample} />
        <Stack.Screen name="ListItemExample" component={ListItemExample} />
        <Stack.Screen name="ChipExample" component={ChipExample} />
        <Stack.Screen name="ProgressBarExample" component={ProgressBarExample} />
        <Stack.Screen name="SearchBarExample" component={SearchBarExample} />
        <Stack.Screen name="AccordionExample" component={AccordionExample} />

      </Stack.Navigator>

      <BannerHost />

    </NavigationContainer>
  );
}


