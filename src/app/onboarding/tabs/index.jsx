import { FONT_SIZE } from "../../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import AppText from "../../../components/AppText";
import GradientText, {
  BRAND_GRADIENT_COLORS as NAME_GRADIENT,
} from "../../../components/GradientText";
import NotificationBell from "../../../components/NotificationBell";
import RecentActivity from "../../../components/RecentActivity";
import ReminderCard from "../../../components/ReminderCard";
import VehicleOverview, {
  ALL_VEHICLES_ID,
} from "../../../components/VehicleOverview";
import { fetchHomeDashboard } from "../../../services/homeDashboard";
import { getVehicles, subscribeToVehicles } from "../../../services/vehicles";

const MAX_ACTIVITIES = 5;
const RESULT_VISIBLE_MS = 500; // how long the green confirmation stays
const FAB_RETURN_DELAY = 500; // ms of stillness before the + button returns

const QUICK_ACTIONS = [
  {
    id: "expense",
    label: "Add Expense",
    icon: require("../../../../assets/images/Fuel_Pump.png"),
    color: "#DCD5FF",
  },
  {
    id: "vehicle",
    label: "Add Vehicle",
    icon: require("../../../../assets/images/Garage_Icon.png"),
    color: "#E7EEFF",
  },
  {
    id: "service",
    label: "Log Service",
    icon: require("../../../../assets/images/Repair_Gear.png"),
    color: "#C4F2E9",
  },
  {
    id: "odometer",
    label: "Update Km",
    color: "#FFF0C2",
  },
];

const MENU_MAX_WIDTH = 290;
const MENU_PADDING = 12;
const MENU_BORDER = 1;
const TILE_GAP = 10;
const SCREEN_EDGE_GAP = 20;

// Dark layer behind the menu. Lighter: lower the last number. Darker: raise it.
const DIM_COLOR = "rgba(10, 12, 28, 0.32)";
// Uses React Native's own filter: Android 12+ with the New Architecture.
// Elsewhere the background is only dimmed. Higher = blurrier.
const BLUR_RADIUS = 6;

const Home = () => {
  const [dashboard, setDashboard] = useState(null);
  const [dashboardError, setDashboardError] = useState(null);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);

  // "all" shows every vehicle; otherwise the id of one vehicle.
  const [selectedVehicleId, setSelectedVehicleId] = useState(ALL_VEHICLES_ID);
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null;

  // "All" only counts vehicles that still exist, so a removed vehicle's
  // reminders and activity disappear with it.
  const vehicleNames = new Set(vehicles.map((vehicle) => vehicle.name));
  const belongsToSelection = (item) =>
    selectedVehicle
      ? item.vehicleName === selectedVehicle.name
      : vehicleNames.has(item.vehicleName);

  // Reminder id -> "done" | "snoozed" (showing green) | "dismissed" (gone).
  const [reminderStatus, setReminderStatus] = useState({});

  const resolveReminder = (reminder, status) =>
    setReminderStatus((current) => ({ ...current, [reminder.id]: status }));

  // Called once the green card has shrunk away.
  const dismissReminder = (reminder) =>
    setReminderStatus((current) => ({ ...current, [reminder.id]: "dismissed" }));

  // One reminder card per reminder, earliest first.
  const reminders = (
    dashboard?.reminders ?? (dashboard?.reminder ? [dashboard.reminder] : [])
  )
    .filter(belongsToSelection)
    .filter((reminder) => reminderStatus[reminder.id] !== "dismissed")
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  // Newest first, at most five.
  const activities = (dashboard?.activities ?? [])
    .filter(belongsToSelection)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, MAX_ACTIVITIES);
  const [actionMenuProgress] = useState(() => new Animated.Value(0));

  const { width: screenWidth } = useWindowDimensions();

  const addButtonRef = useRef(null);
  // Where the + button is on screen. Set only while the menu layer is mounted.
  const [anchor, setAnchor] = useState(null);

  // 1 = + button showing, 0 = tucked away while scrolling.
  const [fabVisibility] = useState(() => new Animated.Value(1));
  const fabTimer = useRef(null);
  const fabShown = useRef(true);
  const [fabTappable, setFabTappable] = useState(true); // false while hidden

  const setFabShown = (shown) => {
    if (fabShown.current === shown) return;
    fabShown.current = shown;
    setFabTappable(shown);
    Animated.timing(fabVisibility, {
      toValue: shown ? 1 : 0,
      duration: shown ? 250 : 180,
      useNativeDriver: true,
    }).start();
  };

  // Every scroll event hides the button and restarts the wait.
  const handleScroll = () => {
    setFabShown(false);
    clearTimeout(fabTimer.current);
    fabTimer.current = setTimeout(
      () => setFabShown(true),
      FAB_RETURN_DELAY,
    );
  };

  useEffect(() => () => clearTimeout(fabTimer.current), []);

  const fabOpacity = fabVisibility;
  const fabTranslateY = fabVisibility.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });
  const fabScale = fabVisibility.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  const openMenu = () => {
    addButtonRef.current?.measureInWindow((x, y, width, height) => {
      // Android measures from below the status bar, but the Modal starts
      // at the very top of the screen, so add that height back.
      const offset =
        Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0;
      setAnchor({ x, y: y + offset, width, height });
      setIsActionMenuOpen(true);
    });
  };

  const closeMenu = () => setIsActionMenuOpen(false);

  useEffect(() => {
    Animated.timing(actionMenuProgress, {
      toValue: isActionMenuOpen ? 1 : 0,
      duration: 300,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      // Remove the layer only after the closing animation.
      if (finished && !isActionMenuOpen) setAnchor(null);
    });
  }, [actionMenuProgress, isActionMenuOpen]);

  // The whole plus turns together: at 135 degrees it reads as an x.
  const iconRotation = actionMenuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "135deg"],
  });

  // The menu grows out of the + button and shrinks back into it.
  const menuScale = actionMenuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });
  const menuTranslateY = actionMenuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  const menuWidth = Math.min(
    MENU_MAX_WIDTH,
    screenWidth - SCREEN_EDGE_GAP * 2,
  );

  const tileWidth = Math.floor(
    (
      menuWidth -
      MENU_PADDING * 2 -
      MENU_BORDER * 2 -
      TILE_GAP
    ) / 2,
  );

  const userName = "Nithilesh";
  const firstName = userName.trim().split(/\s+/)[0] ?? "";

  const formattedDate = new Date()
    .toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
    })
    .replace(",", "");

  const handleQuickAction = (actionId) => {
    // Remove the layer at once so it doesn't linger over the next screen.
    setIsActionMenuOpen(false);
    setAnchor(null);
    actionMenuProgress.setValue(0);

    const selectedVehicleParams =
      selectedVehicle && { vehicleId: selectedVehicle.id };

    if (actionId === "expense") {
      router.push(
        selectedVehicleParams
          ? {
              pathname: "/onboarding/add-fuel",
              params: selectedVehicleParams,
            }
          : "/onboarding/add-fuel",
      );
    } else if (actionId === "vehicle") {
      router.push("/onboarding/add-vehicle");
    } else if (actionId === "service") {
      router.push(
        selectedVehicleParams
          ? {
              pathname: "/onboarding/add-service",
              params: selectedVehicleParams,
            }
          : "/onboarding/add-service",
      );
    } else if (actionId === "odometer") {
      router.push(
        selectedVehicleParams
          ? {
              pathname: "/onboarding/update-km",
              params: selectedVehicleParams,
            }
          : "/onboarding/update-km",
      );
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;

      fetchHomeDashboard()
        .then((data) => {
          if (isCurrent) {
            setDashboard(data);
            setDashboardError(null);
          }
        })
        .catch((error) => {
          if (isCurrent) {
            setDashboardError(error);
          }
        });

      return () => {
        isCurrent = false;
      };
    }, []),
  );

  return (
    <View style={styles.container}>
      {/* Dashboard content */}
      <View
        collapsable={false}
        style={[styles.content, anchor && styles.contentBlurred]}
      >
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.greetingSection}>
            <LinearGradient
              colors={["#E6E0FF", "#D9F8EC", "#FFFFFF"]}
              locations={[0, 0.55, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />

            <LinearGradient
              colors={["rgba(255,255,255,0)", "#FFFFFF"]}
              locations={[0, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.bottomFade}
              pointerEvents="none"
            />

            <View style={styles.greetingHeader}>
              <AppText style={styles.dateText}>
                {formattedDate}
              </AppText>

              <AppText
                style={styles.greetingText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {firstName ? (
                  <>
                    Hello,{" "}
                    <GradientText
                      text={`${firstName}!`}
                      style={styles.greetingName}
                    />
                  </>
                ) : (
                  "Hello!"
                )}
              </AppText>
            </View>

            {/* Part of the header, so it scrolls away with it */}
            <NotificationBell style={styles.bell} />
          </View>

          <View style={styles.vehicleSection}>
            <VehicleOverview
              selectedId={selectedVehicleId}
              onSelect={setSelectedVehicleId}
            />

            {dashboardError ? (
              <AppText style={styles.dataMessage}>
                Couldn’t load reminders and activity. Please try
                again later.
              </AppText>
            ) : dashboard ? (
              <>
                {reminders.map((reminder) => (
                  <ReminderCard
                    key={reminder.id}
                    reminder={reminder}
                    status={reminderStatus[reminder.id]}
                    resultMs={RESULT_VISIBLE_MS}
                    onDismissed={() => dismissReminder(reminder)}
                    onComplete={(item) => resolveReminder(item, "done")}
                    onSnooze={(item) => resolveReminder(item, "snoozed")}
                  />
                ))}
                <RecentActivity
                  activities={activities}
                  onViewAll={() => router.navigate("/onboarding/tabs/insights")}
                />
              </>
            ) : (
              <AppText style={styles.dataMessage}>
                Loading dashboard...
              </AppText>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Floating + button */}
      {dashboard && !dashboardError ? (
        <View
          ref={addButtonRef}
          collapsable={false}
          // Hidden while the Modal draws its own copy, so only one shows.
          style={[styles.addButtonSlot, anchor && styles.hidden]}
        >
          {/* The animation sits inside the slot so the measured position stays put */}
          <Animated.View
            pointerEvents={fabTappable ? "auto" : "none"}
            style={{
              opacity: fabOpacity,
              transform: [{ translateY: fabTranslateY }, { scale: fabScale }],
            }}
          >
            <AddButton
              label="Open quick actions"
              rotation={iconRotation}
              onPress={openMenu}
            />
          </Animated.View>
        </View>
      ) : null}

      {/* A Modal covers the tab bar and header too, so nothing behind is tappable */}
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
            {/* Blurred, dimmed background (tap to close) */}
            <Animated.View
              style={[StyleSheet.absoluteFill, { opacity: actionMenuProgress }]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close quick actions"
                onPress={closeMenu}
                style={[StyleSheet.absoluteFill, styles.backdrop]}
              />
            </Animated.View>

            {/* Quick action menu, just above the button */}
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
                    opacity: actionMenuProgress,
                    transform: [
                      { translateY: menuTranslateY },
                      { scale: menuScale },
                    ],
                  },
                ]}
              >
                {QUICK_ACTIONS.map((action) => (
                  <Pressable
                    key={action.id}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    onPress={() => handleQuickAction(action.id)}
                    style={[
                      styles.actionItem,
                      {
                        width: tileWidth,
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
                        <AppText style={styles.odometerIconText}>
                          km
                        </AppText>
                      )}
                    </View>

                    <AppText style={styles.actionLabel}>
                      {action.label}
                    </AppText>
                  </Pressable>
                ))}
              </Animated.View>
            </View>

            {/* Same button, drawn above the blur */}
            <View
              style={[
                styles.modalButtonSlot,
                { left: anchor.x, top: anchor.y },
              ]}
            >
              <AddButton
                label="Close quick actions"
                rotation={iconRotation}
                onPress={closeMenu}
              />
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
};

const AddButton = ({ label, rotation, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={styles.addButton}
    hitSlop={8}
  >
    <LinearGradient
      colors={NAME_GRADIENT}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.addButtonGradient}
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

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
  },

  bell: {
    position: "absolute",
    top: 24,
    right: 20,
  },

  contentBlurred: {
    filter: [{ blur: BLUR_RADIUS }],
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 10,
    backgroundColor: "transparent",
  },

  // Floating action buttons
  addButtonSlot: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
  },

  hidden: {
    opacity: 0,
  },

  modalButtonSlot: {
    position: "absolute",
    width: 56,
    height: 56,
  },

  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    elevation: 5,
    shadowColor: "#333333",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
  },

  addButtonGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
  },

  backdrop: {
    backgroundColor: DIM_COLOR,
  },

  // Quick-action menu above the backdrop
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

  // Plus / close icon bars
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

  // Plus icon
  plusIcon: {
    width: 20,
    height: 20,
  },

  // Greeting section
  greetingSection: {
    marginHorizontal: -16,
    marginTop: -18,
    paddingHorizontal: 16,
    paddingTop: 18,
    overflow: "visible",
  },

  greetingHeader: {
    paddingTop: 10,
    paddingBottom: 20,
  },

  bottomFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 45,
  },

  dateText: {
    marginBottom: 8,
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "600",
    color: "#9A9EAA",
  },

  greetingText: {
    fontSize: FONT_SIZE.display,
    lineHeight: 48,
    fontWeight: "600",
    letterSpacing: -1.5,
    color: "#242424",
  },

  greetingName: {
    fontWeight: "700",
  },

  dataMessage: {
    marginTop: 14,
    fontSize: FONT_SIZE.secondary,
    lineHeight: 20,
    color: "#777777",
  },
});