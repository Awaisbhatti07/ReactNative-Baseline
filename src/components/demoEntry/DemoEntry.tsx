import React from 'react';
import {
  ScrollView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../DemoRootScreen';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button'
import { useTheme } from '@/theme/ThemeContext';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Home'
>;

type Props = {
  navigation: NavigationProp;
};

export default function DemoEntry({ navigation }: Props) {

  const { colors } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.bgBase }}
      >
        <ScrollView contentContainerStyle={{ justifyContent: "center", alignItems: "center", paddingVertical: 20, gap: 16 }}>

          <CustomButton
            title="Go to Custom Buttons"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ButtonExample')}
          />

          <CustomButton
            title="Go to Segment Control"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('SegmentControlExample')}
          />

          <CustomButton
            title="Go to DropDown Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('DropdownExample')}
          />

          <CustomButton
            title="Go to TextField Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('TextFieldExample')}
          />

          <CustomButton
            title="Go to Shimmer Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ShimmerExample')}
          />

          <CustomButton
            title="Go to Divider Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('DividerExample')}
          />

          <CustomButton
            title="Go to Banner Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('BannerExample')}
          />

          <CustomButton
            title="Go to CustomAlert popup Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('CustomAlertPopupExample')}
          />

          <CustomButton
            title="Go to Toast Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ToastExample')}
          />

          <CustomButton
            title="Go to Avatar Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('AvatarExample')}
          />

          <CustomButton
            title="Go to Badge Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('BadgeExample')}
          />

          <CustomButton
            title="Go to Checkbox Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('CheckboxExample')}
          />

          <CustomButton
            title="Go to RadioButton Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('RadioButtonExample')}
          />

          <CustomButton
            title="Go to Switch Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('SwitchExample')}
          />

          <CustomButton
            title="Go to EmptyState Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('EmptyStateExample')}
          />

          <CustomButton
            title="Go to BottomSheet Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('BottomSheetExample')}
          />

          <CustomButton
            title="Go to ListItem Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ListItemExample')}
          />

          <CustomButton
            title="Go to Chip Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ChipExample')}
          />

          <CustomButton
            title="Go to ProgressBar Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('ProgressBarExample')}
          />

          <CustomButton
            title="Go to SearchBar Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('SearchBarExample')}
          />

          <CustomButton
            title="Go to Accordion Example"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={300}
            onPress={() => navigation.navigate('AccordionExample')}
          />

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}