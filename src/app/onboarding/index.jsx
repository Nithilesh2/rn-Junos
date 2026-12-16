import { FONT_SIZE } from "../../constants/typography";
import { router } from "expo-router";
import { useState } from "react";
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppText from "../../components/AppText";
import { markOnboardingComplete } from "../../services/onboardingStorage";
import {
  AuthBackground,
  BrandLogo,
  GradientButton,
} from "../../components/AuthUI";
import GradientText from "../../components/GradientText";

const PAGE_COUNT = 3
const ONBOARDING_IMAGES = [
  require("../../../assets/images/onboarding_1.png"),
  require("../../../assets/images/onboarding_2.png"),
  require("../../../assets/images/onboarding_3.png"),
]
const IMAGE_PLACEHOLDER =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj["

const Onboarding = () => {
  const [page, setPage] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const isImageFirst = page % 2 === 1

  const finishOnboarding = async () => {
    if (isSaving) {
      return
    }

    setIsSaving(true)
    setSaveError(false)

    try {
      await markOnboardingComplete()
    } catch (error) {
      console.error("Unable to save onboarding completion:", error)
      setSaveError(true)
      setIsSaving(false)
      return
    }

    router.replace("/login")
  }

  const illustration = (
    <View key="illustration" style={styles.illustration}>
      <Image
        source={ONBOARDING_IMAGES[page]}
        contentFit="contain"
        cachePolicy="memory-disk"
        priority="high"
        placeholder={{ blurhash: IMAGE_PLACEHOLDER }}
        placeholderContentFit="contain"
        transition={180}
        style={styles.illustrationImage}
        accessibilityLabel={`Onboarding illustration ${page + 1}`}
      />
    </View>
  )

  const copy = (
    <View key="copy" style={styles.copy}>
      {page === 0 ? (
        <>
          <AppText style={styles.title}>
            One place for{"\n"}all{" "}
            <GradientText text="your vehicles" style={styles.titleHighlight} />
          </AppText>
          <AppText style={styles.description}>
            Manage your bikes, scooters and cars with ease.
          </AppText>
        </>
      ) : page === 1 ? (
        <>
          <AppText style={styles.title}>
            Track Fuel,{"\n"}
            <GradientText
              text="Expenses & Service"
              style={styles.titleHighlight}
            />
          </AppText>
          <AppText style={styles.description}>
            Log fuel fill-ups, maintenance and every vehicle expense in seconds.
          </AppText>
        </>
      ) : (
        <>
          <AppText style={styles.title}>
            Get Insights &{"\n"}Never Miss a{" "}
            <GradientText text="Reminder" style={styles.titleHighlight} />
          </AppText>
          <AppText style={styles.description}>
            Understand your vehicle’s performance and stay ahead on service,
            insurance and more.
          </AppText>
        </>
      )}
    </View>
  )

  return (
    <AuthBackground>
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            disabled={isSaving}
            onPress={finishOnboarding}
            hitSlop={10}
            style={styles.skipButton}
          >
            <AppText style={styles.skipText}>Skip</AppText>
          </Pressable>
          {page === 0 ? (
            <View style={styles.logoSlot}>
              <BrandLogo centered />
            </View>
          ) : null}
        </View>

        <View style={styles.content}>
          {isImageFirst ? illustration : copy}
          {isImageFirst ? copy : illustration}
        </View>

        <View style={styles.footer}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Onboarding page ${page + 1} of ${PAGE_COUNT}`}
            style={styles.pagination}
          >
            {Array.from({ length: PAGE_COUNT }, (_, index) => (
              <View
                key={index}
                style={[styles.pageDot, page === index && styles.activePageDot]}
              />
            ))}
          </View>
          {saveError ? (
            <AppText accessibilityRole="alert" style={styles.saveError}>
              Could not save your onboarding progress. Please try again.
            </AppText>
          ) : null}
          <View style={styles.footerButton}>
            <GradientButton
              title={
                isSaving
                  ? "Saving..."
                  : page === PAGE_COUNT - 1
                    ? "Get Started"
                    : "Next"
              }
              trailing={page === null}
              disabled={isSaving}
              onPress={() => {
                if (page === PAGE_COUNT - 1) {
                  finishOnboarding()
                } else {
                  setPage((currentPage) => currentPage + 1)
                }
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    </AuthBackground>
  )
}

export default Onboarding

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    minHeight: 104,
    alignItems: "center",
  },
  logoSlot: {
    marginTop: 64,
  },
  skipButton: {
    position: "absolute",
    top: 10,
    right: 30,
    paddingVertical: 10,
    paddingLeft: 16,
  },
  skipText: {
    fontSize: FONT_SIZE.action,
    fontWeight: "600",
    color: "#252638",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  illustration: {
    flex: 1,
    minHeight: 235,
    maxHeight: 340,
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationImage: {
    width: "95%",
    height: "95%",
    maxWidth: 430,
  },
  copy: {
    paddingTop: 14,
    paddingBottom: 8,
  },
  title: {
    fontSize: FONT_SIZE.display,
    lineHeight: 48,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: "#28293A",
  },
  titleHighlight: {
    fontWeight: "700",
  },
  description: {
    maxWidth: 350,
    marginTop: 9,
    fontSize: FONT_SIZE.section,
    lineHeight: 24,
    color: "#646678",
    fontWeight: 500,
  },
  footer: {
    paddingTop: 12,
    paddingBottom: 12,
  },
  footerButton: {
    alignItems: "center",
  },
  saveError: {
    marginBottom: 12,
    paddingHorizontal: 20,
    color: "#B42318",
    fontSize: FONT_SIZE.secondary,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 22,
  },
  pageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#D4D9E5",
  },
  activePageDot: {
    backgroundColor: "#20B7AD",
  },
})
