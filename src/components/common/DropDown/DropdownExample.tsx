import React, { useState } from "react";
import { ScrollView, Switch } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Text, XStack, YStack } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";
import { Icons, Images, Fonts, Animations } from '@/assets';
import CustomDropdown, { DropdownItem } from "../DropDown/CustomDropdown";

// ─────────────────────────────────────────────
// Extended item types
// ─────────────────────────────────────────────

// DropdownItem only requires id and text. We extend it with domain-specific fields
// (code, level) so we can access them after the user makes a selection.
interface Country extends DropdownItem { code: string; }
interface Skill   extends DropdownItem { level: "beginner" | "intermediate" | "expert"; }

// ─────────────────────────────────────────────
// Sample data
// ─────────────────────────────────────────────

const COUNTRIES: Country[] = [
  { id: 1,  text: "United States",        code: "US" },
  { id: 2,  text: "United Kingdom",       code: "GB" },
  { id: 3,  text: "Canada",               code: "CA" },
  { id: 4,  text: "Australia",            code: "AU" },
  { id: 5,  text: "Germany",              code: "DE" },
  { id: 6,  text: "Japan",                code: "JP" },
  { id: 7,  text: "France",              code: "FR" },
  { id: 8,  text: "Italy",                code: "IT" },
  { id: 9,  text: "Spain",                code: "ES" },
  { id: 10, text: "Brazil",               code: "BR" },
  { id: 11, text: "India",                code: "IN" },
  { id: 12, text: "China",                code: "CN" },
  { id: 13, text: "South Korea",          code: "KR" },
  { id: 14, text: "Mexico",               code: "MX" },
  { id: 15, text: "Netherlands",          code: "NL" },
  { id: 16, text: "Sweden",               code: "SE" },
  { id: 17, text: "Norway",               code: "NO" },
  { id: 18, text: "Switzerland",          code: "CH" },
  { id: 19, text: "New Zealand",          code: "NZ" },
  { id: 20, text: "South Africa",         code: "ZA" },
  { id: 21, text: "Argentina",            code: "AR" },
  { id: 22, text: "Portugal",             code: "PT" },
  { id: 23, text: "United Arab Emirates", code: "AE" },
  { id: 24, text: "Saudi Arabia",         code: "SA" },
  { id: 25, text: "Turkey",               code: "TR" },
];

const SKILLS: Skill[] = [
  { id: "ts",     text: "TypeScript",   level: "expert"       },
  { id: "rn",     text: "React Native", level: "expert"       },
  { id: "py",     text: "Python",       level: "intermediate" },
  { id: "go",     text: "Go",           level: "beginner"     },
  { id: "rust",   text: "Rust",         level: "beginner"     },
  { id: "swift",  text: "Swift",        level: "intermediate" },
  { id: "kotlin", text: "Kotlin",       level: "intermediate" },
  { id: "java",   text: "Java",         level: "expert"       },
  { id: "docker", text: "Docker",       level: "intermediate" },
  { id: "aws",    text: "AWS",          level: "intermediate" },
  { id: "figma",  text: "Figma",        level: "expert"       },
];

// ─────────────────────────────────────────────
// Example Screen
// ─────────────────────────────────────────────

export default function DropdownExample() {
  const { colors, isDark, toggle } = useTheme();

  // Each dropdown variant manages its own controlled state independently.
  // Cast to the extended type after selection so you can access the extra fields (e.g. .code).
  const [country1, setCountry1] = useState<Country | null>(null); // example 1 — default
  const [country2, setCountry2] = useState<Country | null>(null); // example 2 — with row icon
  const [country3, setCountry3] = useState<Country | null>(null); // example 3 — search disabled
  const [skills,   setSkills]   = useState<Skill[]>([]);          // example 4 — multi-select

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView
          style={{ flex: 1, backgroundColor: colors.bgBase }}
          contentContainerStyle={{ paddingVertical: 24, paddingBottom: 80 }}
        >

          {/* Header row with title and a dark/light mode toggle for live theme preview */}
          <XStack alignItems="center" justifyContent="space-between" paddingHorizontal="5%" marginBottom={16}>
            <Text fontSize={22} fontWeight="700" color={colors.textPrimary}>
              Dropdown Examples
            </Text>
            <Switch
              value={isDark}
              onValueChange={toggle}
              thumbColor={colors.primary}
              trackColor={{ false: colors.border, true: colors.bgHighlight }}
            />
          </XStack>

          {/* ── Example 1 ─────────────────────────────────────────────────────
              Minimal setup — no color props passed, all colors resolved from theme.
              This is the recommended starting point for most use cases. */}
          <Text fontSize={13} fontWeight="600" marginLeft="5%" marginBottom={2} marginTop={8} color={colors.textSecondary}>
            1 · Default (theme colors)
          </Text>
          <CustomDropdown
            placeholder="Select country"
            items={COUNTRIES}
            selectedItem={country1}
            onSelectItem={(item) => setCountry1(item as Country)}
            onClear={() => setCountry1(null)}
            clearable
            searchPlaceholder="Type to filter…"
          />

          {/* ── Example 2 ─────────────────────────────────────────────────────
              Adds an icon to every row via rowIcon + rowIconPosition.
              rowIconTintColor overrides the theme default — here set to error red
              purely for demonstration purposes. */}
          <Text fontSize={13} fontWeight="600" marginLeft="5%" marginBottom={2} marginTop={8} color={colors.textSecondary}>
            2 · With row icon
          </Text>
          <CustomDropdown
            placeholder="Select country"
            items={COUNTRIES}
            selectedItem={country2}
            onSelectItem={(item) => setCountry2(item as Country)}
            onClear={() => setCountry2(null)}
            clearable
            rowIcon={Images.calendar}
            rowIconPosition="left"
            rowIconTintColor={colors.error}
            searchPlaceholder="Search countries…"
          />

          {/* ── Example 3 ─────────────────────────────────────────────────────
              searchable={false} hides the search bar entirely.
              Useful for short, well-known lists where filtering adds no value. */}
          <Text fontSize={13} fontWeight="600" marginLeft="5%" marginBottom={2} marginTop={8} color={colors.textSecondary}>
            3 · Search disabled
          </Text>
          <CustomDropdown
            placeholder="Select country"
            items={COUNTRIES}
            selectedItem={country3}
            onSelectItem={(item) => setCountry3(item as Country)}
            onClear={() => setCountry3(null)}
            clearable
            searchable={false}
          />

          {/* ── Example 4 ─────────────────────────────────────────────────────
              multiSelect mode — rows show checkboxes and a Done button appears
              at the bottom showing the count of selected items.
              onSelectItems receives the full updated array on every toggle. */}
          <Text fontSize={13} fontWeight="600" marginLeft="5%" marginBottom={2} marginTop={8} color={colors.textSecondary}>
            4 · Multi-select
          </Text>
          <CustomDropdown
            placeholder="Select skills"
            items={SKILLS}
            multiSelect
            selectedItems={skills}
            onSelectItems={(items) => setSkills(items as Skill[])}
            clearable
            dropdownMaxHeight={320}
            searchPlaceholder="Filter skills…"
          />

          {/* ── Debug panel ───────────────────────────────────────────────────
              Shows the current state of all four dropdowns in real time.
              Remove this in production — it's only here to verify selections. */}
          <YStack margin="5%" marginTop={32} borderRadius={10} padding={16} borderWidth={1} backgroundColor={colors.bgCard} borderColor={colors.border}>
            <Text fontSize={13} fontWeight="700" marginBottom={8} color={colors.textPrimary}>
              Current selections
            </Text>
            <Text fontSize={13} marginBottom={4} color={colors.textSecondary}>
              Default: {country1 ? `${country1.text} (${country1.code})` : "none"}
            </Text>
            <Text fontSize={13} marginBottom={4} color={colors.textSecondary}>
              Row icon: {country2 ? `${country2.text} (${country2.code})` : "none"}
            </Text>
            <Text fontSize={13} marginBottom={4} color={colors.textSecondary}>
              No search: {country3 ? `${country3.text} (${country3.code})` : "none"}
            </Text>
            <Text fontSize={13} marginBottom={4} color={colors.textSecondary}>
              Skills: {skills.length === 0 ? "none" : skills.map((s) => s.text).join(", ")}
            </Text>
          </YStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}