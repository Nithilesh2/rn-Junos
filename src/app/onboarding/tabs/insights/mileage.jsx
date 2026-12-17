import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import AppText from "../../../../components/AppText";
import { BRAND_GRADIENT_COLORS } from "../../../../components/GradientText";
import {
  InsightFilter,
  PageHeader,
  SectionHeading,
  TrendLineChart,
  VehicleInsightRow,
} from "../../../../components/InsightsComponents";
import { FONT_SIZE } from "../../../../constants/typography";
import useInsightsData from "../../../../hooks/useInsightsData";
import {
  getDistanceTrend,
  getMileageTrend,
  getVehicleDistanceKm,
  getVehicleMileage,
} from "../../../../services/insights";

const MODES = [
  { id: "mileage", label: "Mileage" },
  { id: "distance", label: "Distance" },
]

const getParam = (value) => (Array.isArray(value) ? value[0] : value)
const formatDistance = (distance) =>
  `${Math.round(distance).toLocaleString("en-IN")} km`

const MileageInsights = () => {
  const params = useLocalSearchParams()
  const { vehicles, activities, error } = useInsightsData()
  const requestedMode = getParam(params.metric)
  const requestedVehicleId = getParam(params.vehicleId)
  const [mode, setMode] = useState(
    requestedMode === "distance" ? "distance" : "mileage",
  )
  const [modeProgress] = useState(
    () => new Animated.Value(mode === "distance" ? 1 : 0),
  )
  const [modeTabsWidth, setModeTabsWidth] = useState(0)
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    requestedVehicleId || "all",
  )
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null
  const filterVehicleId = selectedVehicle?.id ?? null
  const vehicleOptions = [
    { value: "all", label: "All Vehicles" },
    ...vehicles.map((vehicle) => ({
      value: vehicle.id,
      label: vehicle.name,
    })),
  ]
  const visibleVehicles = selectedVehicle ? [selectedVehicle] : vehicles
  const mileages = visibleVehicles
    .map(getVehicleMileage)
    .filter(Number.isFinite)
  const distances = visibleVehicles
    .map(getVehicleDistanceKm)
    .filter(Number.isFinite)
  const averageMileage = mileages.length
    ? mileages.reduce((total, value) => total + value, 0) / mileages.length
    : null
  const totalDistance = distances.reduce((total, value) => total + value, 0)
  const mileageSeries = useMemo(
    () => getMileageTrend(activities ?? [], vehicles, filterVehicleId),
    [activities, vehicles, filterVehicleId],
  )
  const distanceSeries = useMemo(
    () => getDistanceTrend(activities ?? [], vehicles, filterVehicleId),
    [activities, vehicles, filterVehicleId],
  )
  const selectedSeries = mode === "mileage" ? mileageSeries : distanceSeries
  const modeTabWidth = Math.max((modeTabsWidth - 8) / 2, 0)
  const modeIndicatorTranslateX = modeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, modeTabWidth],
  })

  const selectMode = (nextMode) => {
    if (nextMode === mode) return

    setMode(nextMode)
    Animated.timing(modeProgress, {
      toValue: nextMode === "distance" ? 1 : 0,
      duration: 240,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F4F1FF", "#F5FCFB", "#FFFFFF"]}
        locations={[0, 0.34, 1]}
        start={{ x: 0.9, y: 0 }}
        end={{ x: 0.1, y: 1 }}
        style={styles.background}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader title="Mileage Insights" back />
        <View style={styles.vehicleFilter}>
          <InsightFilter
            title="Vehicle"
            value={selectedVehicle?.name ?? "All Vehicles"}
            options={vehicleOptions}
            onChange={setSelectedVehicleId}
          />
        </View>

        <View
          onLayout={(event) => setModeTabsWidth(event.nativeEvent.layout.width)}
          style={styles.modeTabs}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.modeIndicator,
              {
                width: modeTabWidth,
                transform: [{ translateX: modeIndicatorTranslateX }],
              },
            ]}
          >
            <LinearGradient
              colors={BRAND_GRADIENT_COLORS}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.selectedModeTab}
            />
          </Animated.View>
          {MODES.map((item) => {
            const selected = mode === item.id
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => selectMode(item.id)}
                style={styles.modeTabSlot}
              >
                <AppText
                  style={selected ? styles.selectedModeText : styles.modeText}
                >
                  {item.label}
                </AppText>
              </Pressable>
            )
          })}
        </View>

        {error ? (
          <AppText style={styles.emptyText}>
            Couldn’t load mileage data.
          </AppText>
        ) : activities === null ? (
          <AppText style={styles.emptyText}>Loading mileage data…</AppText>
        ) : (
          <>
            <LinearGradient
              colors={["#D6F8EE", "#E0F7F1"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.summaryCard}
            >
              <View style={styles.summaryIcon}>
                <AppText style={styles.summaryIconText}>
                  {mode === "mileage" ? "⛽" : "↗"}
                </AppText>
              </View>
              <View style={styles.summaryCopy}>
                <AppText style={styles.summaryLabel}>
                  {mode === "mileage" ? "Average Mileage" : "Total Distance"}
                </AppText>
                <AppText style={styles.summaryValue}>
                  {mode === "mileage"
                    ? averageMileage == null
                      ? "—"
                      : `${averageMileage.toFixed(1)} km/l`
                    : formatDistance(totalDistance)}
                </AppText>
                <AppText style={styles.summaryHint}>
                  {selectedVehicle?.name ?? "Across your vehicles"}
                </AppText>
              </View>
            </LinearGradient>

            <View style={styles.chartCard}>
              <SectionHeading
                title={mode === "mileage" ? "Mileage Trend" : "Distance Trend"}
              />
              <TrendLineChart
                series={selectedSeries}
                unit={mode === "mileage" ? "mileage" : "distance"}
              />
            </View>

            <View style={styles.vehicleSection}>
              <SectionHeading
                title={
                  mode === "mileage"
                    ? "Vehicle-wise Mileage"
                    : "Vehicle-wise Distance"
                }
              />
              {visibleVehicles.length ? (
                visibleVehicles.map((vehicle) => {
                  const mileage = getVehicleMileage(vehicle)
                  const distance = getVehicleDistanceKm(vehicle)
                  const value =
                    mode === "mileage"
                      ? mileage == null
                        ? "—"
                        : `${mileage.toFixed(1)} km/l`
                      : distance == null
                        ? "—"
                        : formatDistance(distance)
                  return (
                    <VehicleInsightRow
                      key={vehicle.id}
                      vehicle={vehicle}
                      value={value}
                      onPress={() => setSelectedVehicleId(vehicle.id)}
                    />
                  )
                })
              ) : (
                <AppText style={styles.emptyText}>
                  Add a vehicle to see its insights.
                </AppText>
              )}
            </View>

            <View style={styles.note}>
              <AppText style={styles.noteIcon}>ⓘ</AppText>
              <AppText style={styles.noteText}>
                {mode === "mileage"
                  ? "Mileage trends use consecutive full-tank fuel logs with quantity and odometer readings."
                  : "Distance trends use consecutive odometer updates to calculate distance traveled."}
              </AppText>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  )
}

export default MileageInsights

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
    height: 330,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 32,
  },
  vehicleFilter: {
    width: "100%",
    // alignItems: 'center'
  },
  modeTabs: {
    position: "relative",
    flexDirection: "row",
    padding: 3,
    marginTop: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EEEAF6",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#554B6D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  modeTabSlot: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    overflow: "hidden",
  },
  modeIndicator: {
    position: "absolute",
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: 18,
    overflow: "hidden",
  },
  selectedModeTab: {
    width: "100%",
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  selectedModeText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modeText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#3D3F4D",
  },
  summaryCard: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderRadius: 18,
  },
  summaryIcon: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  summaryIconText: {
    fontSize: FONT_SIZE.section,
    color: "#16A783",
  },
  summaryCopy: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: FONT_SIZE.caption,
    color: "#484B59",
  },
  summaryValue: {
    marginTop: 1,
    fontSize: FONT_SIZE.display,
    lineHeight: 39,
    fontWeight: "700",
    color: "#1E2230",
  },
  summaryHint: {
    fontSize: FONT_SIZE.micro,
    color: "#696C78",
  },
  chartCard: {
    marginTop: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F0EEF5",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#554B6D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  vehicleSection: {
    marginTop: 16,
    gap: 8,
  },
  emptyText: {
    paddingVertical: 16,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    textAlign: "center",
    color: "#777987",
  },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 15,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#F7F5FB",
  },
  noteIcon: {
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#7A54D4",
  },
  noteText: {
    flex: 1,
    fontSize: FONT_SIZE.micro,
    lineHeight: 16,
    color: "#696C78",
  },
})
