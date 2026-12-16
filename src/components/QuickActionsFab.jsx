import { FONT_SIZE } from "../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import AppText from "./AppText";
import { BRAND_GRADIENT_COLORS } from "./GradientText";

const QUICK_ACTIONS = [
  {
    id: "expense",
    label: "Add Expense",
    icon: require("../../assets/images/Fuel_Pump.png"),
    color: "#DCD5FF",
  },
  {
    id: "vehicle",
    label: "Add Vehicle",
    icon: require("../../assets/images/Garage_Icon.png"),
    color: "#E7EEFF",
  },
  {
    id: "service",
    label: "Log Service",
    icon: require("../../assets/images/Repair_Gear.png"),
    color: "#C4F2E9",
  },
  {
    id: "odometer",
    label: "Update Km",
    color: "#FFF0C2",
  },
];

export const VEHICLE_QUICK_ACTIONS = QUICK_ACTIONS.filter(
  (action) => action.id !== "vehicle",
).map((action) =>
  action.id === "expense" ? { ...action, fullWidth: true } : action,
);

const MENU_MAX_WIDTH = 290;
const MENU_PADDING = 12;
const MENU_BORDER = 1;
const TILE_GAP = 10;

const QuickActionsFab = ({
  actions = QUICK_ACTIONS,
  vehicleId,
}) => {
  const [anchor, setAnchor] = useState(null);
  const [menuProgress] = useState(() => new Animated.Value(0));
  const buttonRef = useRef(null);
  const { width: screenWidth } = useWindowDimensions();

  useEffect(() => {
    Animated.timing(menuProgress, {
      toValue: anchor ? 1 : 0,
      duration: 300,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anchor, menuProgress]);

  const openMenu = () => {
    buttonRef.current?.measureInWindow((x, y, width, height) => {
      const offset =
        Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0;
      setAnchor({ x, y: y + offset, width, height });
    });
  };

  const closeMenu = () => setAnchor(null);

  const handleAction = (actionId) => {
    closeMenu();
    if (actionId === "expense") {
      router.push(
        vehicleId
          ? {
              pathname: "/onboarding/add-fuel",
              params: { vehicleId },
            }
          : "/onboarding/add-fuel",
      );
    }
    if (actionId === "vehicle") router.push("/onboarding/add-vehicle");
    if (actionId === "service" && vehicleId) {
      router.push({
        pathname: "/onboarding/add-service",
        params: { vehicleId },
      });
    }
    if (actionId === "service" && !vehicleId) {
      router.push("/onboarding/add-service");
    }
    if (actionId === "odometer") {
      router.push(
        vehicleId
          ? {
              pathname: "/onboarding/update-km",
              params: { vehicleId },
            }
          : "/onboarding/update-km",
      );
    }
  };

  const menuWidth = Math.min(MENU_MAX_WIDTH, screenWidth - 40);
  const menuContentWidth =
    menuWidth - MENU_PADDING * 2 - MENU_BORDER * 2;
  const tileWidth = Math.floor(
    (menuContentWidth - TILE_GAP) / 2,
  );
  const iconRotation = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "135deg"],
  });
  const menuScale = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });
  const menuTranslateY = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  return (
    <>
      <View
        ref={buttonRef}
        collapsable={false}
        style={[styles.buttonSlot, anchor && styles.hidden]}
      >
        <ActionButton
          label="Open quick actions"
          rotation={iconRotation}
          onPress={openMenu}
        />
      </View>

      <Modal
        visible={anchor !== null}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="none"
        onRequestClose={closeMenu}
      >
        {anchor ? (
          <View style={StyleSheet.absoluteFill}>
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { opacity: menuProgress },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close quick actions"
                onPress={closeMenu}
                style={[StyleSheet.absoluteFill, styles.backdrop]}
              />
            </Animated.View>

            <View
              pointerEvents="box-none"
              style={[
                styles.menuArea,
                { width: anchor.x + anchor.width, height: anchor.y - 12 },
              ]}
            >
              <Animated.View
                accessibilityViewIsModal
                style={[
                  styles.actionMenu,
                  {
                    width: menuWidth,
                    opacity: menuProgress,
                    transform: [
                      { translateY: menuTranslateY },
                      { scale: menuScale },
                    ],
                  },
                ]}
              >
                {actions.map((action) => (
                  <Pressable
                    key={action.id}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    onPress={() => handleAction(action.id)}
                    style={[
                      styles.actionItem,
                      action.fullWidth && styles.actionItemHorizontal,
                      {
                        width: action.fullWidth ? menuContentWidth : tileWidth,
                        backgroundColor: action.color,
                      },
                    ]}
                  >
                    <View style={styles.actionIconChip}>
                      {action.icon ? (
                        <Image
                          source={action.icon}
                          style={styles.actionIcon}
                        />
                      ) : (
                        <AppText style={styles.odometerIconText}>km</AppText>
                      )}
                    </View>
                    <AppText
                      style={[
                        styles.actionLabel,
                        action.fullWidth && styles.actionLabelHorizontal,
                      ]}
                    >
                      {action.label}
                    </AppText>
                  </Pressable>
                ))}
              </Animated.View>
            </View>

            <View
              style={[
                styles.modalButtonSlot,
                { left: anchor.x, top: anchor.y },
              ]}
            >
              <ActionButton
                label="Close quick actions"
                rotation={iconRotation}
                onPress={closeMenu}
              />
            </View>
          </View>
        ) : null}
      </Modal>
    </>
  );
};

const ActionButton = ({ label, rotation, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={styles.actionButton}
    hitSlop={8}
  >
    <LinearGradient
      colors={BRAND_GRADIENT_COLORS}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.buttonGradient}
    >
      <Animated.View
        style={[styles.plusIcon, { transform: [{ rotate: rotation }] }]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <View style={styles.plusBar} />
        <View style={[styles.plusBar, styles.plusBarVertical]} />
      </Animated.View>
    </LinearGradient>
  </Pressable>
);

export default QuickActionsFab;

const styles = StyleSheet.create({
  buttonSlot: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    zIndex: 2,
  },
  hidden: {
    opacity: 0,
  },
  modalButtonSlot: {
    position: "absolute",
    width: 56,
    height: 56,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    elevation: 5,
    shadowColor: "#333333",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
  },
  buttonGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
  },
  backdrop: {
    backgroundColor: "rgba(10, 12, 28, 0.32)",
  },
  menuArea: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },
  actionMenu: {
    transformOrigin: "bottom right",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: TILE_GAP,
    padding: MENU_PADDING,
    borderWidth: MENU_BORDER,
    borderColor: "#A6B9F4",
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    elevation: 12,
    shadowColor: "#5A6380",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  actionItem: {
    height: 104,
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 20,
  },
  actionItemHorizontal: {
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 12,
  },
  actionIconChip: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  actionIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  odometerIconText: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 16,
    fontWeight: "700",
    color: "#D49516",
  },
  actionLabel: {
    fontSize: FONT_SIZE.action,
    lineHeight: 20,
    fontWeight: "600",
    color: "#202020",
  },
  actionLabelHorizontal: {
    flex: 1,
  },
  plusBar: {
    position: "absolute",
    left: -1,
    top: 8.5,
    width: 22,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#FFFFFF",
  },
  plusBarVertical: {
    transform: [{ rotate: "90deg" }],
  },
  plusIcon: {
    width: 20,
    height: 20,
  },
});
