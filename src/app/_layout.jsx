import { FONT_SIZE } from "../constants/typography";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as Updates from "expo-updates";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../components/AppText";
import { BRAND_GRADIENT_COLORS } from "../components/GradientText";

SplashScreen.preventAutoHideAsync()

const RootLayout = () => {
  const pathname = usePathname()
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState(null)
  const updateCheckInProgress = useRef(false)
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  })

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync()
    }
  }, [fontsLoaded, fontError])

  useEffect(() => {
    if (
      !fontsLoaded ||
      __DEV__ ||
      Platform.OS === "web" ||
      !Updates.isEnabled
    ) {
      return
    }

    let isMounted = true
    let updateFound = false

    const checkForUpdate = async () => {
      if (updateFound || updateCheckInProgress.current) {
        return
      }

      updateCheckInProgress.current = true

      try {
        const result = await Updates.checkForUpdateAsync()
        if (isMounted && result.isAvailable) {
          updateFound = true
          setUpdateAvailable(true)
        }
      } catch (error) {
        console.warn("Could not check for an OTA update:", error)
      } finally {
        updateCheckInProgress.current = false
      }
    }

    void checkForUpdate()
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void checkForUpdate()
      }
    })

    return () => {
      isMounted = false
      subscription.remove()
    }
  }, [fontsLoaded])

  const applyUpdate = async () => {
    setIsUpdating(true)
    setUpdateError(null)

    try {
      const result = await Updates.fetchUpdateAsync()
      if (!result.isNew) {
        setUpdateError("The update could not be downloaded. Please try again.")
        return
      }

      await Updates.reloadAsync()
    } catch (error) {
      console.warn("Could not apply the OTA update:", error)
      setUpdateError("The update failed to install. Please try again.")
    } finally {
      setIsUpdating(false)
    }
  }

  if (fontError) {
    throw fontError
  }

  if (!fontsLoaded) {
    return null
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      {pathname === "/onboarding/tabs" && (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={["#ECEAFF", "#F3F1FF", "#FFFFFF"]}
            locations={[0, 0.5, 1]}
            start={{ x: 0.9, y: 0 }}
            end={{ x: 0.1, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 380,
            }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(218, 255, 247, 0.85)",
              "rgba(218, 255, 247, 0.35)",
              "rgba(218, 255, 247, 0)",
            ]}
            locations={[0, 0.4, 1]}
            start={{ x: 0, y: 0.45 }}
            end={{ x: 1, y: 0.45 }}
            style={{
              position: "absolute",
              top: 48,
              left: 0,
              right: 0,
              height: 230,
            }}
          />
        </>
      )}
      <SafeAreaView
        edges={["top"]}
        style={{ flex: 1, backgroundColor: "transparent" }}
      >
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" },
          }}
        >
          <Stack.Screen
            name="index"
            options={{ title: "index" }}
          ></Stack.Screen>
          <Stack.Screen name="onboarding"></Stack.Screen>
        </Stack>
      </SafeAreaView>
      <Modal
        visible={updateAvailable}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isUpdating) {
            setUpdateAvailable(false)
          }
        }}
      >
        <View style={styles.updateOverlay}>
          <View accessibilityViewIsModal style={styles.updateCard}>
            <AppText style={styles.updateTitle}>Update available</AppText>
            <AppText style={styles.updateMessage}>
              A new version of Juno is ready. Update now to get the latest
              features.
            </AppText>

            {updateError ? (
              <AppText accessibilityRole="alert" style={styles.updateError}>
                {updateError}
              </AppText>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Update and restart the app"
              disabled={isUpdating}
              onPress={applyUpdate}
              style={styles.updateButton}
            >
              <LinearGradient
                colors={BRAND_GRADIENT_COLORS}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.updateButtonGradient}
              >
                {isUpdating ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <AppText style={styles.updateButtonText}>
                    Update and restart
                  </AppText>
                )}
              </LinearGradient>
            </Pressable>

            {!isUpdating ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setUpdateAvailable(false)}
                style={styles.updateLaterButton}
              >
                <AppText style={styles.updateLaterText}>Later</AppText>
              </Pressable>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  )
}

export default RootLayout

const styles = StyleSheet.create({
  updateOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(10, 12, 28, 0.48)",
  },
  updateCard: {
    alignItems: "center",
    padding: 24,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  updateTitle: {
    marginBottom: 8,
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "700",
    color: "#202020",
    textAlign: "center",
  },
  updateMessage: {
    marginBottom: 20,
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    color: "#686B75",
    textAlign: "center",
  },
  updateError: {
    marginBottom: 16,
    fontSize: FONT_SIZE.secondary,
    lineHeight: 19,
    color: "#B42318",
    textAlign: "center",
  },
  updateButton: {
    width: "100%",
    minHeight: 48,
    borderRadius: 24,
    overflow: "hidden",
  },
  updateButtonGradient: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  updateButtonText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  updateLaterButton: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  updateLaterText: {
    fontSize: FONT_SIZE.action,
    lineHeight: 20,
    fontWeight: "600",
    color: "#686B75",
  },
})
