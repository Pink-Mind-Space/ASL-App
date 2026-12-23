import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton, TextButton } from "../components/Button";
import { color, font, radius, space } from "../theme";

/** Visual only: nothing typed here is checked, stored or sent, and no account is created. */
export default function SignUpScreen() {
  const [mode, setMode] = useState<"signUp" | "signIn">("signUp");
  const isSignUp = mode === "signUp";

  const openDashboard = () => {
    router.dismissAll();
    router.replace("/home");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(400)}>
            <Text style={styles.title}>{isSignUp ? "Create your account" : "Welcome back"}</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(400)} layout={LinearTransition} style={styles.form}>
            {isSignUp && (
              <Animated.View entering={FadeIn} exiting={FadeOut}>
                <Field label="Name" autoComplete="name" textContentType="name" />
              </Animated.View>
            )}
            <Field label="Email" autoComplete="email" textContentType="emailAddress" keyboardType="email-address" autoCapitalize="none" />
            <Field
              key={mode}
              label="Password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              textContentType={isSignUp ? "newPassword" : "password"}
              autoCapitalize="none"
              secureTextEntry
            />
            <PrimaryButton label={isSignUp ? "Sign up" : "Sign in"} onPress={openDashboard} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)} layout={LinearTransition} style={styles.providers}>
            <Text style={styles.or}>or</Text>
            <ProviderButton icon="google" label="Continue with Google" onPress={openDashboard} />
            <ProviderButton icon="apple" label="Continue with Apple" onPress={openDashboard} />
            <TextButton
              label={isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
              onPress={() => setMode(isSignUp ? "signIn" : "signUp")}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, ...input }: { label: string } & TextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.inputFocused]}
      />
    </View>
  );
}

function ProviderButton({ icon, label, onPress }: { icon: "google" | "apple"; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.provider, pressed && styles.pressed]}>
      <FontAwesome name={icon} size={20} color={color.text} />
      <Text style={styles.providerText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: color.app },
  container: { flexGrow: 1, justifyContent: "center", padding: space[6], width: "100%", maxWidth: 480, alignSelf: "center" },
  title: { ...font.display, marginBottom: space[8] },
  form: { gap: space[4] },
  label: { ...font.caption, fontFamily: "Inter_600SemiBold", color: color.text, marginBottom: space[2] },
  input: {
    ...font.copy,
    minHeight: 56,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: color.card,
    paddingHorizontal: space[5],
    outlineWidth: 0,
  },
  inputFocused: { borderColor: color.action },
  providers: { marginTop: space[5], gap: space[3] },
  or: { ...font.caption, color: color.text, textAlign: "center" },
  provider: {
    minHeight: 56,
    flexDirection: "row",
    gap: space[3],
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: color.card,
  },
  pressed: { opacity: 0.7 },
  providerText: { ...font.body },
});
