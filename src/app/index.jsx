import { FONT_SIZE } from "../constants/typography";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../components/AppText";
import { AuthBackground, GradientButton } from "../components/AuthUI";
import { hasCompletedOnboarding } from "../services/onboardingStorage";

const Index = () => {
  const [attempt, setAttempt] = useState(0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const routeFromOnboardingStatus = async () => {
      try {
        const hasCompleted = await hasCompletedOnboarding();
        if (isMounted) {
          router.replace(hasCompleted ? "/login" : "/onboarding");
        }
      } catch (error) {
        console.error("Unable to read onboarding completion:", error);
        if (isMounted) {
          setLoadError(true);
        }
      }
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadError(false);
    void routeFromOnboardingStatus();

    return () => {
      isMounted = false;
    };
  }, [attempt]);

  return (
    <AuthBackground>
      <SafeAreaView style={styles.safeArea}>
        {loadError ? (
          <View style={styles.errorContent}>
            <AppText accessibilityRole="alert" style={styles.errorText}>
              We could not load your onboarding status. Please try again.
            </AppText>
            <GradientButton
              title="Try again"
              onPress={() => setAttempt((currentAttempt) => currentAttempt + 1)}
            />
          </View>
        ) : (
          <ActivityIndicator
            accessibilityLabel="Loading"
            color="#20B7AD"
            size="large"
          />
        )}
      </SafeAreaView>
    </AuthBackground>
  );
};

export default Index;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContent: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  errorText: {
    marginBottom: 20,
    color: "#646678",
    fontSize: FONT_SIZE.title,
    textAlign: "center",
  },
});
