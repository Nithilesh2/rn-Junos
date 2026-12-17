import { FONT_SIZE } from "../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import AppText from "./AppText";
import { BRAND_GRADIENT_COLORS } from "./GradientText";

export const AuthBackground = ({ children }) => (
  <View style={styles.background}>
    <LinearGradient
      colors={["#F1EDFF", "#FAFBFF", "#EAFBF7"]}
      locations={[0, 0.58, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
    <View pointerEvents="none" style={styles.topGlow} />
    <View pointerEvents="none" style={styles.bottomGlow} />
    {children}
  </View>
)

export const BrandLogo = ({ centered = false }) => (
  <View style={[styles.logo, centered && styles.centeredLogo]}>
    <View style={styles.logoMark}>
      <View style={[styles.logoTile, styles.logoTileBack]} />
      <LinearGradient
        colors={BRAND_GRADIENT_COLORS}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={[styles.logoTile, styles.logoTileFront]}
      />
    </View>
    <AppText style={styles.logoText}>Juno</AppText>
  </View>
)

export const GradientButton = ({ title, trailing, onPress, disabled }) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    onPress={onPress}
    style={[styles.button, disabled && styles.buttonDisabled]}
  >
    <LinearGradient
      colors={BRAND_GRADIENT_COLORS}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.buttonGradient}
    >
      <AppText style={styles.buttonText}>{title}</AppText>
    </LinearGradient>
  </Pressable>
)

export const GoogleIcon = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path
      fill="#FFC107"
      d="M43.611 20.083H42V20H24v8h11.303C33.653 32.657 29.225 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
    />
    <Path
      fill="#FF3D00"
      d="M6.306 14.691l6.571 4.819C14.46 15.108 18.756 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.366 4.337-17.694 10.691z"
    />
    <Path
      fill="#4CAF50"
      d="M24 44c5.166 0 9.86-1.977 13.409-5.197l-6.19-5.238C29.24 35.091 26.715 36 24 36c-5.202 0-9.609-3.317-11.279-7.946l-6.52 5.025C9.505 39.556 16.227 44 24 44z"
    />
    <Path
      fill="#1976D2"
      d="M43.611 20.083H42V20H24v8h11.303a12.02 12.02 0 0 1-4.084 5.565l6.19 5.238C36.972 39.182 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
    />
  </Svg>
)

const styles = StyleSheet.create({
  background: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: "#F8F9FF",
  },
  topGlow: {
    position: "absolute",
    top: -115,
    right: -85,
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: "rgba(81, 219, 194, 0.13)",
  },
  bottomGlow: {
    position: "absolute",
    left: -120,
    bottom: -155,
    width: 310,
    height: 310,
    borderRadius: 155,
    backgroundColor: "rgba(154, 119, 255, 0.11)",
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  centeredLogo: {
    alignSelf: "center",
  },
  logoMark: {
    width: 29,
    height: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTile: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 6,
    transform: [{ skewY: "-16deg" }],
  },
  logoTileBack: {
    top: 2,
    right: 0,
    backgroundColor: "#43CFB7",
  },
  logoTileFront: {
    left: 1,
    bottom: 1,
    opacity: 0.92,
  },
  logoText: {
    fontSize: FONT_SIZE.brand,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: -1,
    color: "#222434",
  },
  button: {
    minHeight: 52,
    borderRadius: 24,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#6958CC",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    width: "94%",
    alignSelf: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 4,
  },
  buttonText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
})
