import { useRef, useState, useSyncExternalStore } from "react";
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import AppText from "./AppText";
import {
  getVehicles,
  subscribeToVehicles,
} from "../services/vehicles";

const VEHICLE_SPENDING = {
  scooter: {
    monthlySpend: "₹ 3,200",
    lastMonth: "₹ 3,800",
    change: "↓ 16%",
    fuel: "₹ 2,300",
    other: "₹ 900",
  },
  bike: {
    monthlySpend: "₹ 8,450",
    lastMonth: "₹ 9,600",
    change: "↓ 12%",
    fuel: "₹ 5,800",
    other: "₹ 2,650",
  },
  car: {
    monthlySpend: "₹ 12,400",
    lastMonth: "₹ 14,200",
    change: "↓ 13%",
    fuel: "₹ 8,900",
    other: "₹ 3,500",
  },
};

const EMPTY_SPENDING = {
  monthlySpend: "₹ 0",
  lastMonth: "₹ 0",
  change: "—",
  fuel: "₹ 0",
  other: "₹ 0",
};

const DEFAULT_VEHICLE_ORDER = {
  scooter: 0,
  bike: 1,
  car: 2,
};

const TAB_HEIGHT = 88
const FOOT = 20 // how far the selected tab curves out over its neighbours
const SEAM = 2 // how far the white tab overlaps the card, to hide its border
const BORDER = "#A6B9F4"
const INACTIVE_BG = "#E7EDFC"

// Slanted tab, used for every unselected vehicle.
const InactiveShape = ({ width: w }) => {
  const h = TAB_HEIGHT - 1
  const d = `M 0 ${h} L 12 22 C 15 8 23 0 36 0 L ${w - 36} 0 C ${w - 23} 0 ${w - 15} 8 ${w - 12} 22 L ${w} ${h} Z`

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={w} height={h}>
        <Path d={d} fill={INACTIVE_BG} />
      </Svg>
    </View>
  )
}

// White tab that flows into the card. A side on the card's edge stays straight.
const SelectedShape = ({ width: w, flareLeft, flareRight }) => {
  const h = TAB_HEIGHT
  const b = h - 0.5 // centre of the card's 1px top border

  const left = flareLeft
    ? `M ${-FOOT} ${b} C -4 ${b} 1 ${b - 9} 3 ${b - 22} L 9 22 C 11 8 20 0.5 33 0.5`
    : `M 0.5 ${h + SEAM} L 0.5 26 C 0.5 11 14 0.5 33 0.5`
  const right = flareRight
    ? `L ${w - 33} 0.5 C ${w - 20} 0.5 ${w - 11} 8 ${w - 9} 22 L ${w - 3} ${b - 22} C ${w - 1} ${b - 9} ${w + 4} ${b} ${w + FOOT} ${b}`
    : `L ${w - 33} 0.5 C ${w - 14} 0.5 ${w - 0.5} 11 ${w - 0.5} 26 L ${w - 0.5} ${h + SEAM}`
  const outline = `${left} ${right}`
  // The fill also hides the card's top border underneath the tab.
  const fill = `${outline} L ${flareRight ? w + FOOT : w} ${h + SEAM} L ${flareLeft ? -FOOT : 0} ${h + SEAM} Z`

  return (
    <View pointerEvents="none" style={styles.selectedShape}>
      <Svg
        width={w + FOOT * 2}
        height={h + SEAM}
        viewBox={`${-FOOT} 0 ${w + FOOT * 2} ${h + SEAM}`}
      >
        <Path d={fill} fill="#FFFFFF" />
        <Path d={outline} fill="none" stroke={BORDER} strokeWidth={1} />
      </Svg>
    </View>
  )
}

const Home = () => {
  const storedVehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const vehicles = storedVehicles.map((vehicle) => ({
    ...vehicle,
    ...(VEHICLE_SPENDING[vehicle.id] ?? EMPTY_SPENDING),
  })).sort((first, second) => {
    const firstOrder = DEFAULT_VEHICLE_ORDER[first.id];
    const secondOrder = DEFAULT_VEHICLE_ORDER[second.id];

    if (firstOrder === undefined) return secondOrder === undefined ? 0 : -1;
    if (secondOrder === undefined) return 1;
    return firstOrder - secondOrder;
  });
  const { width: screenWidth } = useWindowDimensions()

  const visibleTabCount = Math.max(1, Math.min(vehicles.length, 3))
  const tabWidth = Math.max(0, screenWidth - 32) / visibleTabCount

  const scrollRef = useRef(null)
  const tabLayouts = useRef({})

  const [selectedVehicleId, setSelectedVehicleId] = useState(
    vehicles.find((vehicle) => vehicle.id === "scooter")?.id ??
      vehicles[0]?.id ??
      null,
  )

  const [imageScales] = useState(() =>
    Object.fromEntries(
      vehicles.map((vehicle) => [
        vehicle.id,
        new Animated.Value(vehicle.id === selectedVehicleId ? 1.4 : 1),
      ]),
    ),
  )

  const effectiveSelectedVehicleId = vehicles.some(
    (vehicle) => vehicle.id === selectedVehicleId,
  )
    ? selectedVehicleId
    : (vehicles[0]?.id ?? null)
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === effectiveSelectedVehicleId) ??
    null

  const scrollToVehicle = (id) => {
    requestAnimationFrame(() => {
      const layout = tabLayouts.current[id]

      if (layout && scrollRef.current) {
        scrollRef.current.scrollTo({
          x: Math.max(0, layout.x + layout.width / 2 - screenWidth / 2 + 16),
          animated: true,
        })
      }
    })
  }

  const selectVehicle = (id) => {
    if (id === effectiveSelectedVehicleId) return

    const currentScale = imageScales[selectedVehicle?.id]
    const nextScale = imageScales[id]

    const animations = []

    if (currentScale) {
      animations.push(
        Animated.spring(currentScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }),
      )
    }

    if (nextScale) {
      animations.push(
        Animated.spring(nextScale, {
          toValue: 1.4,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }),
      )
    }

    if (animations.length > 0) {
      Animated.parallel(animations).start()
    }

    setSelectedVehicleId(id)
    scrollToVehicle(id)
  }

  const handleTabLayout = (id, event) => {
    tabLayouts.current[id] = event.nativeEvent.layout
  }

  return selectedVehicle ? (
    <>
      <ScrollView
        ref={scrollRef}
        horizontal
        scrollEnabled={vehicles.length > 3}
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
        keyboardShouldPersistTaps="handled"
      >
        {vehicles.map((vehicle, index) => {
          const isSelected = vehicle.id === selectedVehicle.id
          const imageScale = imageScales[vehicle.id]

          if (isSelected) {
            return (
              <Pressable
                key={vehicle.id}
                onLayout={(event) => handleTabLayout(vehicle.id, event)}
                accessibilityRole="button"
                accessibilityState={{ selected: true }}
                accessibilityLabel={`${vehicle.name} expenses, selected`}
                onPress={() => selectVehicle(vehicle.id)}
                style={[styles.tabSelected, { width: tabWidth }]}
              >
                <SelectedShape
                  width={tabWidth}
                  flareLeft={index > 0}
                  flareRight={index < vehicles.length - 1}
                />
                <Animated.Image
                  source={vehicle.image}
                  style={[
                    styles.tabImageSelected,
                    imageScale && {
                      transform: [{ scale: imageScale }],
                    },
                  ]}
                  resizeMode="contain"
                />
              </Pressable>
            )
          }

          return (
            <Pressable
              key={vehicle.id}
              onLayout={(event) => handleTabLayout(vehicle.id, event)}
              accessibilityRole="button"
              accessibilityState={{ selected: false }}
              accessibilityLabel={`Show ${vehicle.name} expenses`}
              onPress={() => selectVehicle(vehicle.id)}
              style={[styles.tab, { width: tabWidth }]}
            >
              <InactiveShape width={tabWidth} />
              <Animated.Image
                source={vehicle.image}
                style={[
                  styles.tabImage,
                  imageScale && {
                    transform: [{ scale: imageScale }],
                  },
                ]}
                resizeMode="contain"
              />

              <AppText numberOfLines={1} style={styles.tabName}>
                {vehicle.name}
              </AppText>
            </Pressable>
          )
        })}
      </ScrollView>

      <View style={styles.summaryCard}>
        <AppText style={styles.vehicleTitle}>{selectedVehicle.name}</AppText>

        <View style={styles.spendRow}>
          <AppText style={styles.monthlySpend}>
            {selectedVehicle.monthlySpend}
          </AppText>

          <View style={styles.changeBadge}>
            <AppText style={styles.changeText}>
              {selectedVehicle.change}
            </AppText>
          </View>
        </View>

        <AppText style={styles.comparison}>
          vs last month ({selectedVehicle.lastMonth})
        </AppText>

        <View style={styles.divider} />

        <View style={styles.breakdown}>
          <View style={styles.breakdownItem}>
            <View style={[styles.categoryIcon, styles.fuelIconBackground]}>
              <Image
                source={require("../../assets/images/Fuel_Pump.png")}
                style={styles.categoryImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.categoryText}>
              <AppText style={styles.categoryTitle}>Fuel</AppText>

              <AppText style={styles.categoryAmount}>
                {selectedVehicle.fuel}
              </AppText>
            </View>
          </View>

          <View style={styles.breakdownItem}>
            <View style={[styles.categoryIcon, styles.otherIconBackground]}>
              <Image
                source={require("../../assets/images/Repair_Gear.png")}
                style={styles.categoryImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.categoryText}>
              <AppText style={styles.categoryTitle}>Others</AppText>

              <AppText style={styles.categoryAmount}>
                {selectedVehicle.other}
              </AppText>
            </View>
          </View>
        </View>
      </View>
    </>
  ) : null
}

export default Home

const styles = StyleSheet.create({
  /* Vehicle tabs */
  tabsScroll: {
    flexGrow: 0,
    marginBottom: -SEAM,
    zIndex: 1,
    overflow: "hidden", // keep extra tabs within the card's width
  },

  tabsContent: {
    alignItems: "flex-end",
    paddingBottom: SEAM, // room for the overlap, so it isn't clipped
  },

  tab: {
    height: TAB_HEIGHT - 1,
    marginBottom: 1,
    paddingHorizontal: 14,
    paddingBottom: 6,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  tabImage: {
    width: 52,
    height: 50,
  },

  tabName: {
    maxWidth: "100%",
    marginTop: 1,
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
    fontWeight: "600",
  },

  tabSelected: {
    height: TAB_HEIGHT,
    paddingBottom: 8,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 2,
  },

  selectedShape: {
    position: "absolute",
    top: 0,
    left: -FOOT,
  },

  tabImageSelected: {
    width: 54,
    height: 58,
  },
  summaryCard: {
    marginTop: -1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: BORDER,
    borderTopEndRadius: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: "#FFFFFF",
  },

  vehicleTitle: {
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "500",
    color: "#111111",
    position: "relative",
    zIndex: 100,
  },

  spendRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  monthlySpend: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "700",
    color: "#242B0B",
    letterSpacing: -1.4,
  },

  changeBadge: {
    marginLeft: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 24,
    backgroundColor: "#00BD80",
  },

  changeText: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  comparison: {
    marginTop: 6,
    fontSize: 18,
    lineHeight: 26,
    color: "#626262",
  },

  divider: {
    height: 1,
    marginTop: 20,
    marginBottom: 18,
    backgroundColor: "#D4C8FF",
  },

  breakdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 12,
  },

  breakdownItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  categoryIcon: {
    width: 56,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },

  fuelIconBackground: {
    backgroundColor: "#D8D0FF",
  },

  otherIconBackground: {
    backgroundColor: "#BDF3E7",
  },

  categoryImage: {
    width: 42,
    height: 42,
  },

  categoryText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },

  categoryTitle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
    color: "#111111",
  },

  categoryAmount: {
    fontSize: 17,
    fontWeight: '500',
    lineHeight: 28,
    color: "#626262",
  },
})