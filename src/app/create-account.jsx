import { FONT_SIZE } from "../constants/typography";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../components/AppText";
import {
  AuthBackground,
  BrandLogo,
  GradientButton,
  GoogleIcon,
} from "../components/AuthUI";
import GradientText from "../components/GradientText";

const CreateAccount = () => {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [feedback, setFeedback] = useState("")

  const submitAccount = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setFeedback("Complete all fields to continue.")
      return
    }

    if (password.length < 8) {
      setFeedback("Use a password with at least 8 characters.")
      return
    }

    if (password !== confirmPassword) {
      setFeedback("Passwords don't match. Check both fields and try again.")
      return
    }

    router.replace("/login")
  }

  return (
    <AuthBackground>
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <BrandLogo centered />
            <View style={styles.heading}>
              <AppText style={styles.title}>
                Create your <GradientText text="account" />
              </AppText>
              <AppText style={styles.subtitle}>
                Start taking better care of every ride.
              </AppText>
            </View>

            <View style={styles.form}>
              <View style={styles.inputWrap}>
                <TextInput
                  accessibilityLabel="Full name"
                  autoCapitalize="words"
                  autoComplete="name"
                  onChangeText={(value) => {
                    setName(value)
                    setFeedback("")
                  }}
                  placeholder="Full Name"
                  placeholderTextColor="#999CAD"
                  returnKeyType="next"
                  style={styles.input}
                  value={name}
                />
              </View>

              <View style={styles.inputWrap}>
                <TextInput
                  accessibilityLabel="Email address"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  onChangeText={(value) => {
                    setEmail(value)
                    setFeedback("")
                  }}
                  placeholder="Email Address"
                  placeholderTextColor="#999CAD"
                  returnKeyType="next"
                  style={styles.input}
                  value={email}
                />
              </View>

              <View style={styles.inputWrap}>
                <TextInput
                  accessibilityLabel="Password"
                  autoCapitalize="none"
                  autoComplete="new-password"
                  onChangeText={(value) => {
                    setPassword(value)
                    setFeedback("")
                  }}
                  placeholder="Password (at least 8 characters)"
                  placeholderTextColor="#999CAD"
                  returnKeyType="next"
                  secureTextEntry={!isPasswordVisible}
                  style={styles.input}
                  value={password}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isPasswordVisible ? "Hide password" : "Show password"
                  }
                  onPress={() => setIsPasswordVisible((visible) => !visible)}
                  hitSlop={8}
                >
                  <AppText style={styles.showPassword}>
                    {isPasswordVisible ? "Hide" : "Show"}
                  </AppText>
                </Pressable>
              </View>

              <View style={styles.inputWrap}>
                <TextInput
                  accessibilityLabel="Confirm password"
                  autoCapitalize="none"
                  onChangeText={(value) => {
                    setConfirmPassword(value)
                    setFeedback("")
                  }}
                  onSubmitEditing={submitAccount}
                  placeholder="Confirm Password"
                  placeholderTextColor="#999CAD"
                  returnKeyType="done"
                  secureTextEntry={!isPasswordVisible}
                  style={styles.input}
                  value={confirmPassword}
                />
              </View>
            </View>

            {feedback ? (
              <AppText accessibilityRole="alert" style={styles.feedback}>
                {feedback}
              </AppText>
            ) : null}

            <AppText style={styles.terms}>
              By creating an account, you agree to our{" "}
              <AppText style={styles.termsHighlight}>Terms of Service</AppText>{" "}
              and{" "}
              <AppText style={styles.termsHighlight}>Privacy Policy</AppText>.
            </AppText>

            <GradientButton title="Create Account" onPress={submitAccount} />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <AppText style={styles.dividerText}>or sign up with</AppText>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sign up with Google"
                onPress={() =>
                  setFeedback(
                    "Google sign-up will be available after authentication is connected.",
                  )
                }
                style={styles.socialButton}
              >
                <GoogleIcon />
              </Pressable>
            </View>

            <View style={styles.loginRow}>
              <AppText style={styles.loginPrompt}>
                Already have an account?
              </AppText>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.replace("/login")}
                hitSlop={8}
              >
                <AppText style={styles.loginLink}>Login</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  )
}

export default CreateAccount

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
  },
  heading: {
    marginTop: 30,
    marginBottom: 22,
  },
  title: {
    fontSize: FONT_SIZE.display,
    lineHeight: 48,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: "#252638",
  },
  subtitle: {
    marginTop: 4,
    fontSize: FONT_SIZE.body,
    lineHeight: 24,
    color: "#696C7E",
  },
  form: {
    gap: 12,
  },
  inputWrap: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#D9DDEB",
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.82)",
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingVertical: 0,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: FONT_SIZE.title,
    color: "#252638",
  },
  showPassword: {
    marginLeft: 8,
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#777B8F",
  },
  feedback: {
    marginTop: 12,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
  },
  terms: {
    marginTop: 18,
    marginBottom: 20,
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    color: "#777B8D",
  },
  termsHighlight: {
    fontWeight: "600",
    color: "#8538E8",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7F0",
  },
  dividerText: {
    fontSize: FONT_SIZE.caption,
    color: "#777B8D",
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 14,
  },
  socialButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E1E4EF",
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#7D83A5",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
    marginTop: 26,
  },
  loginPrompt: {
    fontSize: FONT_SIZE.body,
    fontWeight: 600,
    color: "#737789",
  },
  loginLink: {
    fontSize: FONT_SIZE.body,
    fontWeight: "600",
    color: "#8538E8",
  },
})
