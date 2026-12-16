import { FONT_SIZE } from "../../../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import AppText from "../../../../components/AppText";
import {
  CATEGORY_CONFIG,
  ExpenseDonut,
  formatCurrency,
  InsightFilter,
  MonthlyBarChart,
  PageHeader,
  SectionHeading,
} from "../../../../components/InsightsComponents";
import useInsightsData from "../../../../hooks/useInsightsData";
import {
  filterInsightActivities,
  getCategoryTotals,
  getMonthlyExpenseSeries,
  getTotalExpenses,
  INSIGHT_PERIODS,
} from "../../../../services/insights";
import { BRAND_GRADIENT_COLORS } from "../../../../components/GradientText";

const TABS = [
  { id: "category", label: "By Category" },
  { id: "vehicle", label: "By Vehicle" },
  { id: "month", label: "By Month" },
];

const getParam = (value) => (Array.isArray(value) ? value[0] : value);

const ExpenseBreakdown = () => {
  const params = useLocalSearchParams();
  const initialPeriod = getParam(params.period);
  const requestedVehicleId = getParam(params.vehicleId);
  const initialCategory = getParam(params.category);
  const { vehicles, activities, error } = useInsightsData();
  const [period, setPeriod] = useState(
    INSIGHT_PERIODS.includes(initialPeriod) ? initialPeriod : "This Month",
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    requestedVehicleId || "all",
  );
  const [tab, setTab] = useState("category");
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null;
  const filterVehicleId = selectedVehicle?.id ?? null;
  const vehicleOptions = [
    { value: "all", label: "All Vehicles" },
    ...vehicles.map((vehicle) => ({
      value: vehicle.id,
      label: vehicle.name,
    })),
  ];
  const filteredActivities = useMemo(
    () =>
      filterInsightActivities(
        activities ?? [],
        vehicles,
        period,
        filterVehicleId,
      ),
    [activities, vehicles, period, filterVehicleId],
  );
  const categories = useMemo(
    () => getCategoryTotals(filteredActivities),
    [filteredActivities],
  );
  const total = getTotalExpenses(filteredActivities);
  const monthlySeries = useMemo(
    () =>
      getMonthlyExpenseSeries(
        activities ?? [],
        vehicles,
        filterVehicleId,
        6,
      ),
    [activities, vehicles, filterVehicleId],
  );
  const vehicleTotals = vehicles
    .map((vehicle) => ({
      vehicle,
      total: getTotalExpenses(
        filterInsightActivities(
          filteredActivities,
          [vehicle],
          "All Time",
          null,
        ),
      ),
    }))
    .filter((item) => item.total > 0)
    .sort((first, second) => second.total - first.total);

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F4F1FF", "#F5FCFB", "#FFFFFF"]}
        locations={[0, 0.32, 1]}
        start={{ x: 0.9, y: 0 }}
        end={{ x: 0.1, y: 1 }}
        style={styles.background}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader title="Expense Breakdown" back />
        <View style={styles.filterLine}>
          <InsightFilter
            title="Vehicle"
            value={selectedVehicle?.name ?? "All Vehicles"}
            options={vehicleOptions}
            onChange={setSelectedVehicleId}
          />
          <AppText style={styles.filterSeparator}>•</AppText>
          <InsightFilter
            title="Date range"
            value={period}
            options={INSIGHT_PERIODS.map((item) => ({
              value: item,
              label: item,
            }))}
            onChange={setPeriod}
          />
        </View>

        {error ? (
          <AppText style={styles.emptyText}>
            Couldn’t load expense data.
          </AppText>
        ) : activities === null ? (
          <AppText style={styles.emptyText}>Loading expense data…</AppText>
        ) : (
          <>
            <View style={styles.summary}>
              <ExpenseDonut categories={categories} total={total} size={178} />
              <View style={styles.legend}>
                {categories.map((item) => {
                  const config =
                    CATEGORY_CONFIG[item.category] ?? CATEGORY_CONFIG.other;
                  const percentage = total
                    ? Math.round((item.amount / total) * 100)
                    : 0;
                  return (
                    <View key={item.category} style={styles.legendRow}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: config.color },
                        ]}
                      />
                      <AppText
                        numberOfLines={1}
                        style={styles.legendLabel}
                      >
                        {config.label}
                      </AppText>
                      <AppText style={styles.legendAmount}>
                        {formatCurrency(item.amount)}
                      </AppText>
                      <AppText style={styles.legendPercent}>
                        {percentage}%
                      </AppText>
                    </View>
                  );
                })}
                {!categories.length ? (
                  <AppText style={styles.emptyText}>
                    No expenses to display.
                  </AppText>
                ) : null}
              </View>
            </View>

            <View style={styles.contentPanel}>
              <View style={styles.tabs}>
                {TABS.map((item) => {
                  const selected = tab === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setTab(item.id)}
                      style={styles.tabSlot}
                    >
                      {selected ? (
                        <LinearGradient
                          colors={BRAND_GRADIENT_COLORS}
                          start={{ x: 0, y: 0.5 }}
                          end={{ x: 1, y: 0.5 }}
                          style={styles.selectedTab}
                        >
                          <AppText style={styles.selectedTabText}>
                            {item.label}
                          </AppText>
                        </LinearGradient>
                      ) : (
                        <AppText style={styles.tabText}>{item.label}</AppText>
                      )}
                    </Pressable>
                  );
                })}
              </View>
              {tab === "category" ? (
                <>
                  <SectionHeading title="Categories" />
                  {categories.length ? (
                    categories.map((item) => (
                      <CategoryRow
                        key={item.category}
                        item={item}
                        total={total}
                        highlighted={item.category === initialCategory}
                      />
                    ))
                  ) : (
                    <AppText style={styles.emptyText}>
                      Add an expense to see your breakdown here.
                    </AppText>
                  )}
                </>
              ) : tab === "vehicle" ? (
                <>
                  <SectionHeading title="Expenses by Vehicle" />
                  {vehicleTotals.length ? (
                    vehicleTotals.map(({ vehicle, total: vehicleTotal }) => (
                      <View key={vehicle.id} style={styles.vehicleRow}>
                        <Image
                          source={vehicle.image}
                          resizeMode="contain"
                          style={styles.vehicleImage}
                        />
                        <View style={styles.vehicleInfo}>
                          <AppText style={styles.vehicleName}>
                            {vehicle.name}
                          </AppText>
                          <View style={styles.vehicleBarTrack}>
                            <LinearGradient
                              colors={BRAND_GRADIENT_COLORS}
                              start={{ x: 0, y: 0.5 }}
                              end={{ x: 1, y: 0.5 }}
                              style={[
                                styles.vehicleBar,
                                {
                                  width: `${Math.max((vehicleTotal / total) * 100, 4)}%`,
                                },
                              ]}
                            />
                          </View>
                        </View>
                        <AppText style={styles.vehicleAmount}>
                          {formatCurrency(vehicleTotal)}
                        </AppText>
                      </View>
                    ))
                  ) : (
                    <AppText style={styles.emptyText}>
                      No vehicle expenses in this period yet.
                    </AppText>
                  )}
                </>
              ) : (
                <>
                  <SectionHeading title="Monthly Expenses" />
                  <MonthlyBarChart series={monthlySeries} />
                  <View style={styles.monthList}>
                    {monthlySeries
                      .slice()
                      .reverse()
                      .map((item) => (
                        <View key={item.key} style={styles.monthRow}>
                          <AppText style={styles.monthLabel}>
                            {item.label} {item.key.slice(0, 4)}
                          </AppText>
                          <AppText style={styles.monthAmount}>
                            {formatCurrency(item.amount)}
                          </AppText>
                        </View>
                      ))}
                  </View>
                </>
              )}
            </View>
            <View style={styles.insightBanner}>
              <LinearGradient
                colors={["#EFE8FF", "#E1F7F1"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bannerIcon}
              >
                <AppText style={styles.bannerIconText}>↗</AppText>
              </LinearGradient>
              <View style={styles.bannerCopy}>
                <AppText style={styles.bannerTitle}>
                  {total ? `${formatCurrency(total)} total expenses` : "Start tracking your expenses"}
                </AppText>
                <AppText style={styles.bannerDescription}>
                  {selectedVehicle?.name ?? "All vehicles"} • {period}
                </AppText>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const CategoryRow = ({ item, total, highlighted }) => {
  const config = CATEGORY_CONFIG[item.category] ?? CATEGORY_CONFIG.other;
  const percentage = total ? Math.round((item.amount / total) * 100) : 0;
  return (
    <View
      style={[
        styles.categoryRow,
        highlighted && styles.categoryRowHighlighted,
      ]}
    >
      <Image source={config.icon} style={styles.categoryIcon} />
      <View style={styles.categoryInfo}>
        <AppText style={styles.categoryName}>{config.label}</AppText>
        <AppText style={styles.categoryPercent}>{percentage}% of spending</AppText>
      </View>
      <AppText style={styles.categoryAmount}>
        {formatCurrency(item.amount)}
      </AppText>
      <AppText style={styles.rowArrow}>›</AppText>
    </View>
  );
};

export default ExpenseBreakdown;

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
  filterLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 13,
  },
  filterSeparator: {
    fontSize: FONT_SIZE.body,
    color: "#777987",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 206,
    paddingHorizontal: 4,
  },
  chartCard: {
    marginTop: 12,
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
  donutContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legend: {
    flex: 1,
    minWidth: 0,
    gap: 11,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    minWidth: 38,
    fontSize: FONT_SIZE.micro,
    fontWeight: "600",
    color: "#363847",
  },
  legendAmount: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "700",
    color: "#222433",
  },
  legendPercent: {
    width: 28,
    textAlign: "right",
    fontSize: FONT_SIZE.micro,
    color: "#777987",
  },
  contentPanel: {
    marginTop: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: "#F0EEF5",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#EEEAF6",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
  },
  tabSlot: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    overflow: "hidden",
  },
  selectedTab: {
    width: "100%",
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  selectedTabText: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  tabText: {
    fontSize: FONT_SIZE.micro,
    fontWeight: "600",
    color: "#3D3F4D",
  },
  categoryRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#F0EFF4",
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  categoryRowHighlighted: {
    borderColor: "#A68AEF",
    backgroundColor: "#FAF7FF",
  },
  categoryIcon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#262835",
  },
  categoryPercent: {
    marginTop: 2,
    fontSize: FONT_SIZE.micro,
    color: "#767987",
  },
  categoryAmount: {
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#252735",
  },
  rowArrow: {
    fontSize: FONT_SIZE.section,
    color: "#6E7180",
  },
  vehicleRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
    padding: 9,
    borderRadius: 14,
    backgroundColor: "#F9F8FC",
  },
  vehicleImage: {
    width: 42,
    height: 38,
  },
  vehicleInfo: {
    flex: 1,
    gap: 7,
  },
  vehicleName: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#292B38",
  },
  vehicleBarTrack: {
    height: 5,
    overflow: "hidden",
    borderRadius: 3,
    backgroundColor: "#E8E7ED",
  },
  vehicleBar: {
    height: "100%",
    borderRadius: 3,
  },
  vehicleAmount: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
    color: "#252735",
  },
  monthList: {
    marginTop: 12,
  },
  monthRow: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F0EFF4",
  },
  monthLabel: {
    fontSize: FONT_SIZE.caption,
    color: "#5E606E",
  },
  monthAmount: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
    color: "#292B38",
  },
  insightBanner: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#DBF0E9",
    borderRadius: 18,
    backgroundColor: "#F1FBF8",
  },
  bannerIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  bannerIconText: {
    fontSize: FONT_SIZE.section,
    fontWeight: "700",
    color: "#794BD0",
  },
  bannerCopy: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#252735",
  },
  bannerDescription: {
    marginTop: 3,
    fontSize: FONT_SIZE.caption,
    color: "#6E7180",
  },
  emptyText: {
    paddingVertical: 16,
    fontSize: FONT_SIZE.caption,
    textAlign: "center",
    lineHeight: 18,
    color: "#777987",
  },
});
