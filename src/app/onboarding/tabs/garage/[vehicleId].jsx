import { FONT_SIZE } from "../../../../constants/typography";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState, useSyncExternalStore } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";
import ArrowLeftIcon from "../../../../../assets/Icons/ArrowLeft";
import AppText from "../../../../components/AppText";
import BottomSheet from "../../../../components/BottomSheet";
import {
  getVehicles,
  removeVehicle,
  subscribeToVehicles,
} from "../../../../services/vehicles";
import { fetchHomeDashboard } from "../../../../services/homeDashboard";
import RecentActivity from "../../../../components/RecentActivity";
import ReminderCard from "../../../../components/ReminderCard";
import QuickActionsFab, {
  VEHICLE_QUICK_ACTIONS,
} from "../../../../components/QuickActionsFab";

const VehicleDetails = () => {
  const { vehicleId: requestedVehicleId } = useLocalSearchParams();
  const vehicleId = Array.isArray(requestedVehicleId)
    ? requestedVehicleId[0]
    : requestedVehicleId;
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const found = vehicles.find((item) => item.id === vehicleId);
  const [removingVehicle, setRemovingVehicle] = useState(null);
  const vehicle =
    found ??
    (removingVehicle?.id === vehicleId ? removingVehicle : undefined);
  const vehicleName = vehicle?.name;
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [reminderStatus, setReminderStatus] = useState({});
  const [activityError, setActivityError] = useState(null);

  const resolveReminder = useCallback((reminder, status) => {
    setReminderStatus((current) => ({ ...current, [reminder.id]: status }));
  }, []);

  const dismissReminder = useCallback((reminder) => {
    setReminderStatus((current) => ({
      ...current,
      [reminder.id]: "dismissed",
    }));
  }, []);

  const shareDetails = () => {
    setOptionsOpen(false);

    const lines = [
      vehicle.registration
        ? `${vehicle.name} (${vehicle.registration})`
        : vehicle.name,
      `Type: ${vehicle.type}`,
      vehicle.monthlySpend && `This month: ${vehicle.monthlySpend}`,
      vehicle.mileage && `Avg. mileage: ${vehicle.mileage}`,
      vehicle.distance && `Total distance: ${vehicle.distance}`,
    ].filter(Boolean);

    Share.share({ message: lines.join("\n") });
  };

  const confirmRemove = () => {
    setOptionsOpen(false);

    Alert.alert(
      "Remove vehicle?",
      `${vehicle.name} will be removed from your garage. This can't be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setRemovingVehicle(vehicle);
            router.back();
            removeVehicle(vehicle.id);
          },
        },
      ],
    );
  };

  useFocusEffect(
    useCallback(() => {
      if (!vehicleName) return;

      let isCurrent = true;

      fetchHomeDashboard()
        .then((data) => {
          if (isCurrent) {
            setReminders(data.reminders ?? []);
            setActivities(
              data.activities.filter(
                (activity) => activity.vehicleName === vehicleName,
              ),
            );
            setActivityError(null);
          }
        })
        .catch((error) => {
          if (isCurrent) setActivityError(error);
        });

      return () => {
        isCurrent = false;
      };
    }, [vehicleName]),
  );

  if (!vehicle) {
    return (
      <View style={styles.notFound}>
        <AppText style={styles.notFoundTitle}>Vehicle not found</AppText>
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <AppText style={styles.backLink}>Back to Garage</AppText>
        </Pressable>
      </View>
    );
  }

  const recentActivities = [...activities]
    .sort(
      (first, second) =>
        new Date(second.createdAt) - new Date(first.createdAt),
    )
    .slice(0, 3);
  const reminder = reminders
    .filter((item) => item.vehicleName === vehicle.name)
    .filter((item) => reminderStatus[item.id] !== "dismissed")
    .sort(
      (first, second) =>
        new Date(first.scheduledAt) - new Date(second.scheduledAt),
    )[0];

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Garage"
            hitSlop={10}
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <ArrowLeftIcon width={24} height={24} color="#22242E" />
          </Pressable>
          <AppText style={styles.headerTitle}>Vehicle Details</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Vehicle options"
            hitSlop={10}
            onPress={() => setOptionsOpen(true)}
            style={[styles.headerButton, styles.moreButton]}
          >
            <AppText style={styles.moreDots}>⋮</AppText>
          </Pressable>
        </View>

        <View style={styles.vehicleHero}>
          <View style={styles.heroImageWrap}>
            <Image
              source={vehicle.image}
              resizeMode="contain"
              style={styles.heroImage}
            />
          </View>
          <View style={styles.heroInfo}>
            <AppText numberOfLines={1} style={styles.vehicleName}>
              {vehicle.name}
            </AppText>
            <AppText style={styles.registration}>
              {vehicle.registration}
            </AppText>
            <View style={styles.typePill}>
              <AppText style={styles.typeLabel}>{vehicle.type}</AppText>
            </View>
          </View>
          <View style={styles.editBadge}>
            <AppText style={styles.editIcon}>⌁</AppText>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatCard
            icon="◉"
            iconColor="#20A261"
            title={vehicle.mileage}
            subtitle="Avg. Mileage"
          />
          <StatCard
            icon="⟍"
            iconColor="#29966A"
            title={vehicle.distance}
            subtitle="Total Distance"
          />
          <StatCard
            icon="▤"
            iconColor="#E7AA16"
            title={vehicle.monthlySpend}
            subtitle="This Month"
          />
        </View>

        <ReminderCard
          reminder={reminder}
          status={reminder ? reminderStatus[reminder.id] : undefined}
          onComplete={(item) => resolveReminder(item, "done")}
          onSnooze={(item) => resolveReminder(item, "snoozed")}
          onDismissed={() => reminder && dismissReminder(reminder)}
        />

        {activityError ? (
          <AppText style={styles.activityMessage}>
            Couldn’t load this vehicle’s activity.
          </AppText>
        ) : (
          <RecentActivity
            activities={recentActivities}
            onViewAll={() => router.navigate("/onboarding/tabs/insights")}
          />
        )}
      </ScrollView>
      <QuickActionsFab
        actions={VEHICLE_QUICK_ACTIONS}
        vehicleId={vehicle.id}
      />

      <BottomSheet
        visible={optionsOpen}
        title="Vehicle options"
        onClose={() => setOptionsOpen(false)}
        backdropColor="rgba(0, 0, 0, 0.32)"
        sheetBackgroundColor="#F1F1F3"
      >
        <Pressable
          accessibilityRole="button"
          onPress={shareDetails}
          style={styles.option}
        >
          <AppText style={styles.optionIcon}>↗</AppText>
          <View style={styles.optionText}>
            <AppText style={styles.optionTitle}>Share Details</AppText>
            <AppText style={styles.optionHint}>
              Send this vehicle&apos;s summary to someone
            </AppText>
          </View>
        </Pressable>

        <View style={styles.optionDivider} />

        <Pressable
          accessibilityRole="button"
          onPress={confirmRemove}
          style={styles.option}
        >
          <AppText style={[styles.optionIcon, styles.dangerText]}>🗑</AppText>
          <View style={styles.optionText}>
            <AppText style={[styles.optionTitle, styles.dangerText]}>
              Remove Vehicle
            </AppText>
            <AppText style={styles.optionHint}>
              Added by mistake? Take it out of your garage
            </AppText>
          </View>
        </Pressable>
      </BottomSheet>
    </View>
  );
};

const StatCard = ({ icon, iconColor, title, subtitle }) => (
  <View style={styles.statCard}>
    <AppText style={[styles.statIcon, { color: iconColor }]}>{icon}</AppText>
    <AppText numberOfLines={1} adjustsFontSizeToFit style={styles.statTitle}>
      {title}
    </AppText>
    <AppText numberOfLines={1} style={styles.statSubtitle}>
      {subtitle}
    </AppText>
  </View>
);

export default VehicleDetails;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: FONT_SIZE.page,
    lineHeight: 28,
    fontWeight: "700",
    color: "#171923",
  },
  moreButton: {
    backgroundColor: "rgba(255,255,255,0.75)",
  },
  moreDots: {
    fontSize: FONT_SIZE.page,
    color: "#272936",
  },
  vehicleHero: {
    minHeight: 140,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 10,
  },
  heroImageWrap: {
    width: "43%",
    height: 124,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: "#F5F0FF",
  },
  heroImage: {
    width: "100%",
    height: 108,
  },
  heroInfo: {
    flex: 1,
    minWidth: 0,
    marginLeft: 13,
  },
  vehicleName: {
    fontSize: FONT_SIZE.section,
    lineHeight: 24,
    fontWeight: "700",
    color: "#171923",
  },
  registration: {
    marginTop: 2,
    fontSize: FONT_SIZE.secondary,
    lineHeight: 19,
    color: "#6E7180",
  },
  typePill: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: "#EEE8FF",
  },
  typeLabel: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#5834B5",
  },
  editBadge: {
    position: "absolute",
    top: 16,
    right: 0,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    elevation: 2,
  },
  editIcon: {
    fontSize: FONT_SIZE.page,
    color: "#7437D1",
    transform: [{ rotate: "45deg" }],
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 3,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 83,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "#EFEDF4",
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#545060",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  statIcon: {
    marginBottom: 1,
    fontSize: FONT_SIZE.page,
    lineHeight: 23,
    fontWeight: "700",
  },
  statTitle: {
    maxWidth: "100%",
    fontSize: FONT_SIZE.secondary,
    lineHeight: 18,
    fontWeight: "700",
    color: "#242631",
  },
  statSubtitle: {
    marginTop: 1,
    fontSize: FONT_SIZE.micro,
    lineHeight: 14,
    color: "#727583",
  },
  activityMessage: {
    paddingVertical: 20,
    fontSize: FONT_SIZE.caption,
    textAlign: "center",
    color: "#777A87",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  optionIcon: {
    width: 32,
    fontSize: FONT_SIZE.page,
    lineHeight: 26,
    textAlign: "center",
    color: "#5834B5",
  },
  optionText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },
  optionTitle: {
    fontSize: FONT_SIZE.action,
    lineHeight: 22,
    fontWeight: "600",
    color: "#171923",
  },
  optionHint: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#6E7180",
  },
  optionDivider: {
    height: 1,
    backgroundColor: "#EEEEF3",
  },
  dangerText: {
    color: "#D92D20",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  notFoundTitle: {
    marginBottom: 8,
    fontSize: FONT_SIZE.section,
    fontWeight: "700",
    color: "#272936",
  },
  backLink: {
    fontSize: FONT_SIZE.body,
    fontWeight: "600",
    color: "#7437D1",
  },
});