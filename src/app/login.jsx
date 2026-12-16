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
import MailIcon from "../../assets/Icons/Mail";
import PasswordIcon from "../../assets/Icons/Password";
import AppText from "../components/AppText";
import {
  AuthBackground,
  BrandLogo,
  GradientButton,
  GoogleIcon,
} from "../components/AuthUI";
import GradientText from "../components/GradientText";

const Login = () => {
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [feedback, setFeedback] = useState("")

  const submitLogin = () => {
    router.replace("/onboarding/tabs")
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
                Welcome <GradientText text="back!" style={styles.highlight} />
              </AppText>
              <AppText style={styles.subtitle}>
                Login to continue managing your vehicles.
              </AppText>
            </View>

            <View style={styles.form}>
              <View style={styles.inputWrap}>
                <View style={styles.fieldIcon}>
                  <MailIcon width={18} height={18} color="#7A8097" />
                </View>
                <TextInput
                  accessibilityLabel="Email or mobile number"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  onChangeText={(value) => {
                    setIdentifier(value)
                    setFeedback("")
                  }}
                  placeholder="Email or Mobile Number"
                  placeholderTextColor="#999CAD"
                  returnKeyType="next"
                  style={styles.input}
                  value={identifier}
                />
              </View>

              <View style={styles.inputWrap}>
                <View style={styles.fieldIcon}>
                  <PasswordIcon width={18} height={18} color="#7A8097" />
                </View>
                <TextInput
                  accessibilityLabel="Password"
                  autoCapitalize="none"
                  autoComplete="current-password"
                  onChangeText={(value) => {
                    setPassword(value)
                    setFeedback("")
                  }}
                  onSubmitEditing={submitLogin}
                  placeholder="Password"
                  placeholderTextColor="#999CAD"
                  returnKeyType="done"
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
            </View>

            {feedback ? (
              <AppText accessibilityRole="alert" style={styles.feedback}>
                {feedback}
              </AppText>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setFeedback(
                  "Password reset will be available after authentication is connected.",
                )
              }
              style={styles.forgotButton}
            >
              <AppText style={styles.forgotText}>Forgot Password?</AppText>
            </Pressable>

            <GradientButton title="Login" trailing="→" onPress={submitLogin} />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <AppText style={styles.dividerText}>or continue with</AppText>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Continue with Google"
                onPress={() =>
                  setFeedback(
                    "Google sign-in will be available after authentication is connected.",
                  )
                }
                style={styles.socialButton}
              >
                <GoogleIcon />
              </Pressable>
            </View>

            <View style={styles.signUpRow}>
              <AppText style={styles.signUpPrompt}>New to Juno?</AppText>
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push("/create-account")}
                hitSlop={8}
              >
                <AppText style={styles.signUpLink}>Create an account</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  )
}

export default Login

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
    marginTop: 32,
    marginBottom: 24,
  },
  title: {
    fontSize: FONT_SIZE.display,
    lineHeight: 48,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: "#252638",
  },
  highlight: {
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 4,
    fontSize: FONT_SIZE.action,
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
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#D9DDEB",
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.82)",
  },
  fieldIcon: {
    width: 25,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: FONT_SIZE.body,
    fontWeight: "600",
    color: "#777B8F",
  },
  forgotButton: {
    alignSelf: "flex-end",
    paddingVertical: 12,
    marginBottom: 10,
  },
  forgotText: {
    fontSize: FONT_SIZE.body,
    fontWeight: "600",
    color: "#8538E8",
  },
  feedback: {
    marginTop: 10,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#B42318",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 25,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7F0",
  },
  dividerText: {
    fontSize: FONT_SIZE.body,
    fontWeight: 600,
    color: "#777B8D",
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 18,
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
  signUpRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
    marginTop: 26,
  },
  signUpPrompt: {
    fontSize: FONT_SIZE.body,
    fontWeight: 600,
    color: "#737789",
  },
  signUpLink: {
    fontSize: FONT_SIZE.body,
    fontWeight: "600",
    color: "#8538E8",
  },
})
