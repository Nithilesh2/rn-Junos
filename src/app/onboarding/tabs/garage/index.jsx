import { FONT_SIZE } from "../../../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import AppText from "../../../../components/AppText";
import { BrandLogo } from "../../../../components/AuthUI";
import BottomSheet from "../../../../components/BottomSheet";
import { BRAND_GRADIENT_COLORS } from "../../../../components/GradientText";
import NotificationBell from "../../../../components/NotificationBell";
import {
  getVehicles,
  subscribeToVehicles,
} from "../../../../services/vehicles";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "Bike", label: "Bike", icon: "🏍" },
  { id: "Scooter", label: "Scooter", icon: "🛵" },
  { id: "Car", label: "Car", icon: "🚘" },
];

const VEHICLE_ORDER = { car: 0, bike: 1, scooter: 2 };

// First number in a value like "₹12,400", "48.2 km/l" or "1,200 km".
const toNumber = (value) => {
  if (value === undefined || value === null) return null;
  const match = String(value).replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : null;
};

// Overdue services come first when sorting by next service.
const serviceDistance = (vehicle) =>
  /overdue/i.test(String(vehicle.serviceDue ?? ""))
    ? -Infinity
    : toNumber(vehicle.serviceDue);

// Vehicles with no value always go last.
const byNumber = (getValue, direction) => (first, second) => {
  const a = getValue(first);
  const b = getValue(second);

  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (a === b) return 0;
  return direction === "desc" ? b - a : a - b;
};

const SORT_OPTIONS = [
  { id: "default", label: "Default order", short: null },
  {
    id: "expense-desc",
    label: "Expense: High to Low",
    short: "Expense (High to Low)",
    compare: byNumber((v) => toNumber(v.monthlySpend), "desc"),
  },
  {
    id: "expense-asc",
    label: "Expense: Low to High",
    short: "Expense (Low to High)",
    compare: byNumber((v) => toNumber(v.monthlySpend), "asc"),
  },
  {
    id: "mileage-desc",
    label: "Mileage: High to Low",
    short: "Mileage (High to Low)",
    compare: byNumber((v) => toNumber(v.mileage), "desc"),
  },
  {
    id: "mileage-asc",
    label: "Mileage: Low to High",
    short: "Mileage (Low to High)",
    compare: byNumber((v) => toNumber(v.mileage), "asc"),
  },
  {
    id: "service",
    label: "Next Service: Earliest",
    short: "Next Service",
    compare: byNumber(serviceDistance, "asc"),
  },
  {
    id: "name-asc",
    label: "Vehicle Name: A to Z",
    short: "Name (A to Z)",
    compare: (a, b) => a.name.localeCompare(b.name),
  },
  {
    id: "name-desc",
    label: "Vehicle Name: Z to A",
    short: "Name (Z to A)",
    compare: (a, b) => b.name.localeCompare(a.name),
  },
];

const Garage = () => {
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortId, setSortId] = useState("default");
  const [sortOpen, setSortOpen] = useState(false);

  const sortOption = SORT_OPTIONS.find((option) => option.id === sortId);

  const visibleVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = vehicles
      .filter((vehicle) => {
        const matchesType =
          selectedFilter === "all" || vehicle.type === selectedFilter;
        const matchesSearch =
          !query ||
          vehicle.name.toLowerCase().includes(query) ||
          vehicle.registration?.toLowerCase().includes(query);
        return matchesType && matchesSearch;
      })
      .sort(
        (first, second) =>
          (VEHICLE_ORDER[first.id] ?? -1) -
          (VEHICLE_ORDER[second.id] ?? -1),
      );

    return sortOption.compare ? list.sort(sortOption.compare) : list;
  }, [searchTerm, selectedFilter, sortOption, vehicles]);

  const openVehicle = (vehicle) => {
    router.push({
      pathname: "/onboarding/tabs/garage/[vehicleId]",
      params: { vehicleId: vehicle.id },
    });
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F1EEFF", "#F8F7FF", "#FFFFFF"]}
        locations={[0, 0.62, 1]}
        start={{ x: 0.9, y: 0 }}
        end={{ x: 0.1, y: 1 }}
        style={styles.background}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        style={styles.vehicleScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <BrandLogo />
          <NotificationBell />
        </View>

        <AppText style={styles.heading}>Garage</AppText>
        <AppText style={styles.subheading}>Your vehicles, all in one place.</AppText>

        <View style={styles.searchBox}>
          <View style={styles.searchIcon}>
            <View style={styles.searchLens} />
            <View style={styles.searchHandle} />
          </View>
          <TextInput
            accessibilityLabel="Search vehicles"
            onChangeText={setSearchTerm}
            placeholder="Search by name or registration"
            placeholderTextColor="#8A8D98"
            returnKeyType="search"
            style={styles.searchInput}
            value={searchTerm}
          />
          {searchTerm ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={() => setSearchTerm("")}
            >
              <AppText style={styles.clearSearch}>×</AppText>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          contentContainerStyle={styles.filters}
          showsHorizontalScrollIndicator={false}
        >
          {FILTERS.map((filter) => {
            const selected = filter.id === selectedFilter;
            const count =
              filter.id === "all"
                ? vehicles.length
                : vehicles.filter((vehicle) => vehicle.type === filter.id)
                    .length;

            return (
              <Pressable
                key={filter.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setSelectedFilter(filter.id)}
                style={[styles.filterChip, selected && styles.selectedFilter]}
              >
                {selected ? (
                  <LinearGradient
                    colors={BRAND_GRADIENT_COLORS}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                {filter.icon ? (
                  <AppText style={styles.filterIcon}>{filter.icon}</AppText>
                ) : null}
                <AppText
                  style={[
                    styles.filterLabel,
                    selected && styles.selectedFilterLabel,
                  ]}
                >
                  {filter.label} ({count})
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sortRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sort vehicles"
            onPress={() => setSortOpen(true)}
            style={styles.sortButton}
          >
            <AppText style={styles.sortArrows}>⇅</AppText>
            <AppText numberOfLines={1} style={styles.sortLabel}>
              {sortOption.short ? `Sort: ${sortOption.short}` : "Sort"}
            </AppText>
            <AppText style={styles.sortChevron}>▾</AppText>
          </Pressable>
          <AppText style={styles.resultCount}>
            {visibleVehicles.length}{" "}
            {visibleVehicles.length === 1 ? "vehicle" : "vehicles"}
          </AppText>
        </View>

        <View style={styles.vehicleList}>
          {visibleVehicles.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id}
              index={index}
              onPress={() => openVehicle(vehicle)}
              vehicle={vehicle}
            />
          ))}
          {visibleVehicles.length === 0 ? (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyTitle}>No vehicles found</AppText>
              <AppText style={styles.emptyMessage}>
                Try another search or add a vehicle to your garage.
              </AppText>
            </View>
          ) : null}
        </View>

      </ScrollView>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/onboarding/add-vehicle")}
        style={styles.addVehicleButton}
      >
        <AppText style={styles.addVehiclePlus}>+</AppText>
        <AppText style={styles.addVehicleLabel}>Add Vehicle</AppText>
      </Pressable>

      <BottomSheet
        visible={sortOpen}
        title="Sort By"
        onClose={() => setSortOpen(false)}
      >
        {SORT_OPTIONS.map((option) => {
          const checked = option.id === sortId;

          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => {
                setSortId(option.id);
                setSortOpen(false);
              }}
              style={[styles.sortOption, checked && styles.sortOptionSelected]}
            >
              <AppText style={styles.sortOptionLabel}>{option.label}</AppText>
              <View style={styles.radioOuter}>
                {checked ? (
                  <LinearGradient
                    colors={BRAND_GRADIENT_COLORS}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.radioInner}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </BottomSheet>

    </View>
  );
};

const VehicleCard = ({ vehicle, index, onPress }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`View ${vehicle.name} details`}
    onPress={onPress}
    style={[
      styles.vehicleCard,
      index % 3 === 0
        ? styles.lavenderCard
        : index % 3 === 1
          ? styles.mintCard
          : styles.blueCard,
    ]}
  >
    <View style={styles.vehicleTopRow}>
      <View style={styles.vehicleImageWrap}>
        <Image
          source={vehicle.image}
          resizeMode="contain"
          style={styles.vehicleImage}
        />
      </View>
      <View style={styles.vehicleIdentity}>
        <AppText numberOfLines={1} style={styles.vehicleName}>
          {vehicle.name}
        </AppText>
        <AppText numberOfLines={1} style={styles.registration}>
          {vehicle.registration}
        </AppText>
      </View>
    </View>

    <View style={styles.vehicleMetrics}>
      <View style={styles.metric}>
        <Image
          source={require("../../../../../assets/images/Fuel_Pump.png")}
          resizeMode="contain"
          style={styles.metricIcon}
        />
        <View style={styles.metricText}>
          <AppText numberOfLines={1} style={styles.metricValue}>
            {vehicle.monthlySpend}
          </AppText>
          <AppText style={styles.metricLabel}>This month</AppText>
        </View>
      </View>
      <View style={styles.metricDivider} />
      <View style={styles.metric}>
        <AppText style={styles.mileageIcon}>◉</AppText>
        <View style={styles.metricText}>
          <AppText numberOfLines={1} style={styles.metricValue}>
            {vehicle.mileage}
          </AppText>
          <AppText style={styles.metricLabel}>Mileage</AppText>
        </View>
      </View>
      <View style={styles.metricDivider} />
      <View style={styles.serviceMetric}>
        <Image
          source={require("../../../../../assets/images/Repair_Gear.png")}
          resizeMode="contain"
          style={styles.serviceIcon}
        />
        <View style={styles.servicePill}>
          <AppText style={styles.serviceText}>Service in</AppText>
          <AppText style={styles.serviceText}>{vehicle.serviceDue}</AppText>
        </View>
      </View>
    </View>
  </Pressable>
);

export default Garage;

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
    height: 240,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 92,
  },
  vehicleScroll: {
    flex: 1,
  },
  topBar: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  heading: {
    marginTop: 2,
    fontSize: FONT_SIZE.display,
    lineHeight: 48,
    fontWeight: "700",
    letterSpacing: -1,
    color: "#171923",
  },
  subheading: {
    marginTop: 2,
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    color: "#656979",
  },
  searchBox: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#E3E1EE",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },
  searchIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  searchLens: {
    width: 14,
    height: 14,
    borderWidth: 2,
    borderColor: "#8A8D98",
    borderRadius: 8,
  },
  searchHandle: {
    position: "absolute",
    top: 15,
    left: 12,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: "#8A8D98",
    transform: [{ rotate: "45deg" }],
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 0,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: FONT_SIZE.secondary,
    color: "#242733",
  },
  clearSearch: {
    paddingLeft: 8,
    fontSize: FONT_SIZE.page,
    lineHeight: 26,
    color: "#8A8D98",
  },
  filters: {
    gap: 8,
    paddingTop: 18,
    paddingBottom: 16,
  },
  filterChip: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#E4E2EC",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.82)",
    paddingBottom: 3
  },
  selectedFilter: {
    borderColor: "transparent",
  },
  filterIcon: {
    fontSize: FONT_SIZE.secondary,
  },
  filterLabel: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#30323D",
  },
  selectedFilterLabel: {
    color: "#FFFFFF",
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sortButton: {
    flexShrink: 1,
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E3E1EE",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  sortArrows: {
    fontSize: FONT_SIZE.action,
    lineHeight: 18,
    color: "#30323D",
  },
  sortLabel: {
    flexShrink: 1,
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#30323D",
  },
  sortChevron: {
    fontSize: FONT_SIZE.caption,
    color: "#656979",
  },
  resultCount: {
    marginLeft: 10,
    fontSize: FONT_SIZE.caption,
    color: "#656979",
  },
  sortOption: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  sortOptionSelected: {
    backgroundColor: "#F1ECFF",
  },
  sortOptionLabel: {
    fontSize: FONT_SIZE.body,
    fontWeight: "500",
    color: "#242733",
  },
  radioOuter: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#BDBDBD",
    borderRadius: 12,
  },
  radioInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  vehicleList: {
    gap: 14,
  },
  vehicleCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 130, 0.08)",
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#6A6780",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  lavenderCard: {
    backgroundColor: "#F5F0FF",
  },
  mintCard: {
    backgroundColor: "#EAF9F5",
  },
  blueCard: {
    backgroundColor: "#F1F4FF",
  },
  vehicleTopRow: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
  },
  vehicleImageWrap: {
    width: 86,
    height: 66,
    alignItems: "center",
    justifyContent: "center",
  },
  vehicleImage: {
    width: 82,
    height: 64,
  },
  vehicleIdentity: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
  },
  vehicleName: {
    fontSize: FONT_SIZE.title,
    lineHeight: 22,
    fontWeight: "700",
    color: "#171923",
  },
  registration: {
    marginTop: 1,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#676A77",
  },
  vehicleMetrics: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(112, 111, 130, 0.1)",
  },
  metric: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  metricIcon: {
    width: 18,
    height: 18,
  },
  mileageIcon: {
    fontSize: FONT_SIZE.section,
    lineHeight: 21,
    color: "#343641",
  },
  metricText: {
    minWidth: 0,
  },
  metricValue: {
    fontSize: FONT_SIZE.caption,
    lineHeight: 17,
    fontWeight: "700",
    color: "#22242E",
  },
  metricLabel: {
    fontSize: FONT_SIZE.micro,
    lineHeight: 14,
    color: "#676A77",
  },
  metricDivider: {
    width: 1,
    height: 30,
    marginHorizontal: 5,
    backgroundColor: "rgba(112, 111, 130, 0.13)",
  },
  serviceMetric: {
    flex: 1.15,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  serviceIcon: {
    width: 18,
    height: 18,
  },
  servicePill: {
    maxWidth: "100%",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "#C9F4E4",
  },
  serviceText: {
    fontSize: FONT_SIZE.micro,
    lineHeight: 13,
    fontWeight: "600",
    color: "#19473B",
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
    borderRadius: 18,
    backgroundColor: "#F7F6FB",
  },
  emptyTitle: {
    fontSize: FONT_SIZE.action,
    fontWeight: "700",
    color: "#272936",
  },
  emptyMessage: {
    marginTop: 5,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    textAlign: "center",
    color: "#6E7180",
  },
  addVehicleButton: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 14,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#B99AF3",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.87)",
  },
  addVehiclePlus: {
    fontSize: FONT_SIZE.icon,
    lineHeight: 28,
    color: "#7626D1",
  },
  addVehicleLabel: {
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#7626D1",
  },
});