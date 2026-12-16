import { FONT_SIZE } from "../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import ArrowLeftIcon from "../../assets/Icons/ArrowLeft";
import AppText from "./AppText";
import { GradientButton } from "./AuthUI";

const VehicleActionLayout = ({
  title,
  subtitle,
  heroImage,
  heroVisual,
  buttonTitle,
  disabled,
  onSubmit,
  children,
}) => (
  <KeyboardAvoidingView
    style={styles.screen}
    behavior={Platform.OS === "ios" ? "padding" : "height"}
  >
    <LinearGradient
      colors={["#F1EDFF", "#FAFBFF", "#FFFFFF"]}
      locations={[0, 0.55, 1]}
      start={{ x: 0.9, y: 0 }}
      end={{ x: 0.1, y: 1 }}
      style={styles.background}
    />
    <View style={styles.headerContainer}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={12}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeftIcon width={23} height={23} color="#242434" />
        </Pressable>
        <AppText style={styles.headerTitle}>{title}</AppText>
        <View style={styles.headerSpacer} />
      </View>
    </View>

    <ScrollView
      style={styles.formScroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <AppText style={styles.subtitle}>{subtitle}</AppText>
        </View>
        {heroImage ? (
          <Image
            source={heroImage}
            resizeMode="contain"
            style={styles.heroImage}
          />
        ) : (
          heroVisual
        )}
      </View>

      {children}
    </ScrollView>

    <View style={styles.footer}>
      <GradientButton
        title={buttonTitle}
        onPress={onSubmit}
        disabled={disabled}
      />
    </View>
  </KeyboardAvoidingView>
);

export default VehicleActionLayout;

export const VehicleFormField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
  multiline = false,
  maxLength,
  required = false,
}) => (
  <View style={styles.field}>
    <View style={styles.fieldLabelRow}>
      <AppText style={styles.fieldLabel}>{label}</AppText>
      {required ? <AppText style={styles.requiredMarker}>*</AppText> : null}
    </View>
    <View style={[styles.inputWrap, multiline && styles.multilineWrap]}>
      <TextInput
        accessibilityLabel={required ? `${label}, required` : label}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9698A6"
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
      />
    </View>
  </View>
);

export const VehicleDateField = ({
  label,
  value,
  onChangeText,
  required = false,
}) => {
  const inputRefs = useRef([]);
  const parts = value ? value.split("/") : ["", "", ""];
  while (parts.length < 3) parts.push("");

  const updatePart = (index, input) => {
    const part = input.replace(/\D/g, "").slice(0, index === 2 ? 4 : 2);
    const nextParts = [...parts];
    nextParts[index] = part;
    onChangeText(nextParts.join("/"));

    const maxLength = index === 2 ? 4 : 2;
    if (part.length === maxLength && index < 2) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <AppText style={styles.fieldLabel}>{label}</AppText>
        {required ? <AppText style={styles.requiredMarker}>*</AppText> : null}
      </View>
      <View style={[styles.inputWrap, styles.dateInputWrap]}>
        {[0, 1, 2].map((index) => (
          <View key={index} style={styles.dateSegment}>
            <View style={styles.datePartWrap}>
              <TextInput
                ref={(input) => {
                  inputRefs.current[index] = input;
                }}
                accessibilityLabel={`${label} ${["day", "month", "year"][index]}`}
                autoCapitalize="none"
                keyboardType="number-pad"
                maxLength={index === 2 ? 4 : 2}
                onChangeText={(input) => updatePart(index, input)}
                onKeyPress={({ nativeEvent }) => {
                  if (
                    nativeEvent.key === "Backspace" &&
                    !parts[index] &&
                    index > 0
                  ) {
                    inputRefs.current[index - 1]?.focus();
                  }
                }}
                placeholder={["DD", "MM", "YYYY"][index]}
                placeholderTextColor="#9698A6"
                style={[styles.input, styles.datePartInput]}
                value={parts[index]}
              />
            </View>
            {index < 2 ? (
              <AppText style={styles.dateSeparator}>/</AppText>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
};

const REGISTRATION_SEGMENTS = [
  { accessibilityLabel: "State code", keyboardType: "default", maxLength: 2, pattern: /[^A-Z]/g, width: 34 },
  { accessibilityLabel: "Registration district number", keyboardType: "number-pad", maxLength: 2, pattern: /\D/g, width: 34 },
  { accessibilityLabel: "Registration series letters", keyboardType: "default", maxLength: 2, pattern: /[^A-Z]/g, width: 34 },
  { accessibilityLabel: "Vehicle registration number", keyboardType: "number-pad", maxLength: 4, pattern: /\D/g, width: 54 },
];

export const VehicleRegistrationField = ({
  segments,
  onChangeSegment,
}) => {
  const inputRefs = useRef([]);

  const updateSegment = (index, input) => {
    const segment = REGISTRATION_SEGMENTS[index];
    const value = input
      .toUpperCase()
      .replace(segment.pattern, "")
      .slice(0, segment.maxLength);
    onChangeSegment(index, value);

    if (value.length === segment.maxLength && index < segments.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <AppText style={styles.fieldLabel}>Registration Number</AppText>
        <AppText style={styles.requiredMarker}>*</AppText>
      </View>
      <View style={[styles.inputWrap, styles.registrationInputWrap]}>
        {segments.map((value, index) => {
          const segment = REGISTRATION_SEGMENTS[index];
          return (
            <View key={segment.accessibilityLabel} style={styles.registrationGroup}>
              <TextInput
                ref={(input) => {
                  inputRefs.current[index] = input;
                }}
                accessibilityLabel={segment.accessibilityLabel}
                autoCapitalize="characters"
                keyboardType={segment.keyboardType}
                maxLength={segment.maxLength}
                onChangeText={(input) => updateSegment(index, input)}
                onKeyPress={({ nativeEvent }) => {
                  if (
                    nativeEvent.key === "Backspace" &&
                    !value &&
                    index > 0
                  ) {
                    inputRefs.current[index - 1]?.focus();
                  }
                }}
                placeholder={["TS", "02", "QX", "1234"][index]}
                placeholderTextColor="#9698A6"
                style={[
                  styles.input,
                  styles.registrationPartInput,
                  { width: segment.width },
                ]}
                value={value}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 260,
  },
  headerContainer: {
    paddingHorizontal: 20,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  formScroll: {
    flex: 1,
  },
  header: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 36,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: FONT_SIZE.section,
    lineHeight: 34,
    fontWeight: "600",
    color: "#161616",
    marginTop: 10,
  },
  headerSpacer: {
    width: 36,
  },
  hero: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  heroText: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  subtitle: {
    marginTop: 2,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#626577",
  },
  heroImage: {
    width: 112,
    height: 94,
  },
  footer: {
    paddingTop: 10,
    paddingBottom: 18,
    backgroundColor: "rgba(255,255,255,0.96)",
  },
  field: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "600",
    color: "#333545",
  },
  fieldLabelRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  requiredMarker: {
    marginLeft: 3,
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "700",
    color: "#B42318",
  },
  inputWrap: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#ECEAF2",
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    elevation: 1,
    shadowColor: "#6E6885",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  input: {
    minHeight: 42,
    paddingVertical: 8,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: FONT_SIZE.secondary,
    color: "#272936",
  },
  dateInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  datePartWrap: {
    flex: 1,
  },
  dateSegment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  dateSeparator: {
    marginHorizontal: 2,
    fontSize: FONT_SIZE.secondary,
    lineHeight: 18,
    color: "#737584",
  },
  datePartInput: {
    textAlign: "center",
    paddingHorizontal: 2,
  },
  registrationInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
  },
  registrationGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  registrationPartInput: {
    textAlign: "center",
    paddingHorizontal: 1,
  },
  multilineWrap: {
    minHeight: 74,
  },
  multilineInput: {
    minHeight: 70,
    textAlignVertical: "top",
  },
});
