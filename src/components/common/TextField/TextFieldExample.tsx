import React, { useState, useCallback } from "react";
import {
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Switch,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Text, XStack, YStack } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";
import { Icons, Images, Fonts, Animations } from '@/assets';
import CustomTextField from "./TextField/CustomTextField";
import OTPInput from "./Otp/OTPInput";
import CustomTextArea from "./TextArea/CustomTextArea";

export default function TextFieldExample() {
    const { colors, isDark, toggle } = useTheme();

    // ── TextField states ───────────────────────────────────────────────────────
    // Each state is kept separate so examples are fully independent from one another.
    // Default variant fields
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail]       = useState("");
    const [dateString, setDateString] = useState("");

    // Outlined variant fields
    const [name, setName]                     = useState("");
    const [outlinedPassword, setOutlinedPassword] = useState("");
    const [outlinedDate, setOutlinedDate]     = useState("");
    const [outlinedEmail, setOutlinedEmail]   = useState("");
    const [phone, setPhone]                   = useState("");

    // ── Input filter demo states ───────────────────────────────────────────────
    // Each field demonstrates a different inputFilter mode or allowedChars configuration
    const [firstName, setFirstName]           = useState("");
    const [age, setAge]                       = useState("");
    const [slug, setSlug]                     = useState("");
    const [displayName, setDisplayName]       = useState("");
    const [twitterHandle, setTwitterHandle]   = useState("");
    const [websiteSlug, setWebsiteSlug]       = useState("");
    const [hexColor, setHexColor]             = useState("");
    const [filterEmail, setFilterEmail]       = useState("");
    const [filterPhone, setFilterPhone]       = useState("");
    const [noSpaceField, setNoSpaceField]     = useState("");

    // ── OTP states ─────────────────────────────────────────────────────────────
    const [otp4, setOtp4] = useState(""); // 4-digit code
    const [otp6, setOtp6] = useState(""); // 6-digit code

    // ── TextArea states ────────────────────────────────────────────────────────
    const [bio, setBio]           = useState("");
    const [notes, setNotes]       = useState("");
    const [feedback, setFeedback] = useState("");

    // Date change handlers are memoized to avoid recreating functions on every render
    const handleDateChange = useCallback((d: Date) => setDateString(d.toLocaleDateString()), []);
    const handleOutlinedDateChange = useCallback((d: Date) => setOutlinedDate(d.toLocaleDateString()), []);

    return (
        <SafeAreaProvider>
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
                {/* KeyboardAvoidingView shifts the scroll view up when the keyboard appears
                    so the focused input is never hidden behind the keyboard */}
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
                >
                    {/* keyboardShouldPersistTaps="handled" lets the user tap another field
                        without first needing to manually dismiss the keyboard */}
                    <ScrollView
                        contentContainerStyle={{ alignItems: "center", paddingVertical: 20, paddingHorizontal: 16, flexGrow: 1 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >

                        {/* Header row: screen title + dark/light mode toggle for live theme preview */}
                        <XStack alignItems="center" justifyContent="space-between" width="100%" paddingHorizontal="5%" marginBottom={8}>
                            <Text fontSize={20} fontWeight="700" color={colors.textPrimary}>
                                TextField Examples
                            </Text>
                            <Switch
                                value={isDark}
                                onValueChange={toggle}
                                thumbColor={colors.primary}
                                trackColor={{ false: colors.border, true: colors.bgHighlight }}
                            />
                        </XStack>

                        {/* ── Section: Input Filters ─────────────────────────────────────────
                            Each field demonstrates one inputFilter mode.
                            The filterLabel above each field shows the mode name and what it allows. */}
                        <Text fontSize={20} fontWeight="700" alignSelf="flex-start" marginLeft="5%" marginTop={16} marginBottom={8} color={colors.textPrimary}>
                            🔒 Input Filters
                        </Text>

                        {/* alphabetsOnly — strips digits and all symbols on every keystroke */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            alphabetsOnly — only A-Z / a-z
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="First Name"
                            value={firstName}
                            onChangeText={setFirstName}
                            inputFilter="alphabetsOnly"
                            supportingText="Letters only — digits & symbols blocked"
                        />

                        {/* digitsOnly — strips letters and symbols, useful for numeric-only inputs */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            digitsOnly — only 0-9
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Age"
                            value={age}
                            onChangeText={setAge}
                            inputFilter="digitsOnly"
                            keyboardType="numeric"
                            supportingText="Numbers only — letters & symbols blocked"
                        />

                        {/* alphanumeric — letters and digits only, no spaces or symbols */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            alphanumeric — letters + digits, no symbols
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Username / Slug"
                            value={slug}
                            onChangeText={setSlug}
                            inputFilter="alphanumeric"
                            autoCapitalize="none"
                            supportingText="Letters and digits only — symbols blocked"
                        />

                        {/* alphanumericWithSpaces — like alphanumeric but allows single spaces */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            alphanumericWithSpaces — letters + digits + spaces
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Display Name"
                            value={displayName}
                            onChangeText={setDisplayName}
                            inputFilter="alphanumericWithSpaces"
                            supportingText="Letters, digits, spaces only"
                        />

                        {/* allowedChars with a custom whitelist — letters, digits, underscore only.
                            Ideal for social media handles that follow a strict character set. */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            allowedChars: letters, digits, _ (Twitter / Instagram handle)
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="@Handle"
                            value={twitterHandle}
                            onChangeText={setTwitterHandle}
                            inputFilter="allowedChars"
                            allowedChars="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_"
                            autoCapitalize="none"
                            supportingText="Only letters, digits, and _ allowed"
                        />

                        {/* allowedChars with a lowercase + hyphen whitelist — ideal for URL slugs */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            allowedChars: letters, digits, - (URL slug)
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="URL Slug"
                            value={websiteSlug}
                            onChangeText={setWebsiteSlug}
                            inputFilter="allowedChars"
                            allowedChars="abcdefghijklmnopqrstuvwxyz0123456789-"
                            autoCapitalize="none"
                            supportingText="Only lowercase letters, digits, and - allowed"
                        />

                        {/* custom with a per-character regex — only hex characters pass through */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            custom regex — hex chars only (0-9, a-f, A-F)
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Hex Color Code"
                            value={hexColor}
                            onChangeText={setHexColor}
                            inputFilter="custom"
                            customFilterRegex={/[0-9a-fA-F]/}
                            autoCapitalize="none"
                            supportingText="Only hex characters allowed (e.g. FF5733)"
                        />

                        {/* emailChars — allows the character set used in valid email addresses */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            emailChars — valid email characters
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Email"
                            value={filterEmail}
                            onChangeText={setFilterEmail}
                            inputFilter="emailChars"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            supportingText="Allows letters, digits, @  .  _  +  -  %"
                        />

                        {/* phoneChars — allows digits and the symbols commonly used in phone numbers */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            phoneChars — digits + +, -, (, ), space
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="Phone Number"
                            value={filterPhone}
                            onChangeText={setFilterPhone}
                            inputFilter="phoneChars"
                            keyboardType="phone-pad"
                            supportingText="Allows digits and  +  -  (  )  space"
                        />

                        {/* noSpaces — allows any character except whitespace; good for passwords or tokens */}
                        <Text fontSize={12} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginTop={12} marginBottom={2} color={colors.textSecondary}>
                            noSpaces — any char except whitespace
                        </Text>
                        <CustomTextField
                            variant="outlined"
                            label="No-Space Field"
                            value={noSpaceField}
                            onChangeText={setNoSpaceField}
                            inputFilter="noSpaces"
                            autoCapitalize="none"
                            supportingText="Spaces are blocked — useful for passwords, tokens"
                        />

                        {/* ── Section: Default Variant ───────────────────────────────────────
                            The default variant uses an underline-style bordered field with no label. */}

                        {/* Username with a left icon */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                placeholder="Username"
                                value={username}
                                onChangeText={setUsername}
                                leftIcon={Images.userSolid}
                            />
                        </YStack>

                        {/* secureTextEntry — eye/eye-off toggle icon appears automatically on the right */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                placeholder="Password"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </YStack>

                        {/* showCalendar — field is read-only; tapping opens the date picker modal */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                placeholder="Select Date"
                                value={dateString}
                                onDateChange={handleDateChange}
                                showCalendar
                            />
                        </YStack>

                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                placeholder="Email"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                leftIcon={Images.userSolid}
                            />
                        </YStack>

                        {/* disabled — field is non-interactive with a hardcoded value for display only */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                placeholder="Username"
                                value="john_doe"
                                disabled
                                iconTintColor={colors.primary}
                                leftIcon={Images.userSolid}
                            />
                        </YStack>

                        {/* ── Section: Outlined Variant ──────────────────────────────────────
                            The outlined variant has a bordered box, a floating animated label,
                            and optional supporting text shown below the field. */}

                        {/* Basic outlined field with a floating label and supporting hint text */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Full Name"
                                value={name}
                                onChangeText={setName}
                                supportingText="As it appears on your ID"
                            />
                        </YStack>

                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Password"
                                value={outlinedPassword}
                                onChangeText={setOutlinedPassword}
                                secureTextEntry
                                supportingText="Min 8 characters"
                            />
                        </YStack>

                        {/* error state — border and label turn red when the condition is met */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Phone Number"
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                                error={phone.length > 0 && phone.length < 10}
                                errorText="Enter a valid 10-digit number"
                                supportingText="Include country code"
                            />
                        </YStack>

                        {/* showCalendar on the outlined variant — label still floats on selection */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Date of Birth"
                                value={outlinedDate}
                                onDateChange={handleOutlinedDateChange}
                                showCalendar
                                supportingText="DD/MM/YYYY"
                            />
                        </YStack>

                        {/* iconTintColor overrides the default theme icon tint for this field only */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Email Address"
                                value={outlinedEmail}
                                onChangeText={setOutlinedEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                leftIcon={Images.userSolid}
                                iconTintColor={colors.primary}
                                supportingText="We'll never share your email"
                            />
                        </YStack>

                        {/* disabled outlined — field is grayed out and cannot be interacted with */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextField
                                variant="outlined"
                                label="Account ID"
                                value="USR-00492"
                                disabled
                                supportingText="Cannot be changed"
                            />
                        </YStack>

                        {/* ── Section: OTP Inputs ────────────────────────────────────────────
                            Each box is a separate TextInput. Focus auto-advances on entry
                            and moves back on Backspace. */}
                        <Text fontSize={20} fontWeight="700" alignSelf="flex-start" marginLeft="5%" marginTop={16} marginBottom={8} color={colors.textPrimary}>
                            OTP Inputs
                        </Text>

                        {/* 4-digit OTP — common for short numeric codes */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <Text fontSize={14} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginBottom={8} color={colors.textSecondary}>
                                Enter 4-Digit OTP
                            </Text>
                            <OTPInput
                                length={4}
                                value={otp4}
                                onChangeText={setOtp4}
                                boxBorderColor={colors.border}
                                boxBorderColorFocused={colors.borderFocus}
                                boxBorderColorFilled={colors.primary}
                                textColor={colors.textPrimary}
                                boxBackgroundColor={colors.bgInput}
                            />
                            {/* Live readout for development — shows current OTP value or placeholder dashes */}
                            <Text fontSize={12} marginTop={8} color={colors.textSecondary}>
                                Code: {otp4 || "____"}
                            </Text>
                        </YStack>

                        {/* 6-digit OTP — common for auth apps and SMS codes */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <Text fontSize={14} fontWeight="600" alignSelf="flex-start" marginLeft="5%" marginBottom={8} color={colors.textSecondary}>
                                Enter 6-Digit OTP
                            </Text>
                            <OTPInput
                                length={6}
                                value={otp6}
                                onChangeText={setOtp6}
                                boxBorderColor={colors.border}
                                boxBorderColorFocused={colors.borderFocus}
                                boxBorderColorFilled={colors.primary}
                                textColor={colors.textPrimary}
                                boxBackgroundColor={colors.bgInput}
                            />
                            <Text fontSize={12} marginTop={8} color={colors.textSecondary}>
                                Code: {otp6 || "______"}
                            </Text>
                        </YStack>

                        {/* ── Section: Text Areas ────────────────────────────────────────────
                            Multi-line inputs with an optional character counter. */}
                        <Text fontSize={20} fontWeight="700" alignSelf="flex-start" marginLeft="5%" marginTop={16} marginBottom={8} color={colors.textPrimary}>
                            Text Areas
                        </Text>

                        {/* Default text area — no label, character counter shown bottom-right */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextArea
                                placeholder="Write your bio..."
                                value={bio}
                                onChangeText={setBio}
                                numberOfLines={4}
                                maxLength={200}
                            />
                        </YStack>

                        {/* Outlined text area with floating label and supporting text */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextArea
                                variant="outlined"
                                label="Additional Notes"
                                value={notes}
                                onChangeText={setNotes}
                                numberOfLines={5}
                                maxLength={300}
                                supportingText="Optional — add any extra details"
                            />
                        </YStack>

                        {/* Outlined text area with error state — triggers when content is too short */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomTextArea
                                variant="outlined"
                                label="Feedback"
                                value={feedback}
                                onChangeText={setFeedback}
                                numberOfLines={6}
                                maxLength={500}
                                error={feedback.length > 0 && feedback.length < 20}
                                errorText="Please provide at least 20 characters"
                                supportingText="Tell us what you think"
                            />
                        </YStack>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}