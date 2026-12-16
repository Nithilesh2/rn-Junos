import { FONT_SIZE } from "../../../../constants/typography";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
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
  formatCurrency,
  GradientAction,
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
  getVehicleDistanceKm,
  getVehicleMileage,
  INSIGHT_PERIODS,
} from "../../../../services/insights";

const ALL_VEHICLES = "all";

const Insights = () => {
  const { vehicles, activities, error: loadError, retry } = useInsightsData();
  const [period, setPeriod] = useState("This Month");
  const [selectedVehicleId, setSelectedVehicleId] = useState(ALL_VEHICLES);
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null;
  const filterVehicleId = selectedVehicle?.id ?? null;
  const vehicleOptions = [
    { value: ALL_VEHICLES, label: "All Vehicles" },
    ...vehicles.map((vehicle) => ({
      value: vehicle.id,
      label: vehicle.name,
    })),
  ];

  const scopedActivities = useMemo(
    () => filterInsightActivities(activities ?? [], vehicles, period, filterVehicleId),
    [activities, vehicles, period, filterVehicleId],
  );
  const categoryTotals = useMemo(
    () => getCategoryTotals(scopedActivities),
    [scopedActivities],
  );
  const totalExpenses = getTotalExpenses(scopedActivities);
  const monthlySeries = useMemo(
    () =>
      getMonthlyExpenseSeries(
        activities ?? [],
        vehicles,
        filterVehicleId,
      ),
    [activities, vehicles, filterVehicleId],
  );
  const visibleVehicles = selectedVehicle ? [selectedVehicle] : vehicles;
  const distanceTotal = visibleVehicles.reduce(
    (total, vehicle) => total + (getVehicleDistanceKm(vehicle) ?? 0),
    0,
  );
  const mileages = visibleVehicles
    .map(getVehicleMileage)
    .filter(Number.isFinite);
  const averageMileage = mileages.length
    ? mileages.reduce((total, mileage) => total + mileage, 0) / mileages.length
    : null;
  const lastMonthTotal = getTotalExpenses(
    filterInsightActivities(
      activities ?? [],
      vehicles,
      "Last Month",
      filterVehicleId,
    ),
  );
  const change =
    lastMonthTotal > 0
      ? Math.round(((totalExpenses - lastMonthTotal) / lastMonthTotal) * 100)
      : null;

  const openBreakdown = (category) =>
    router.push({
      pathname: "/onboarding/tabs/insights/expense-breakdown",
      params: {
        period,
        vehicleId: filterVehicleId ?? "",
        category: category ?? "",
      },
    });

  const openMileage = (metric = "mileage") =>
    router.push({
      pathname: "/onboarding/tabs/insights/mileage",
      params: {
        metric,
        vehicleId: filterVehicleId ?? "",
      },
    });

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F4F1FF", "#F5FCFB", "#FFFFFF"]}
        locations={[0, 0.36, 1]}
        start={{ x: 0.9, y: 0 }}
        end={{ x: 0.1, y: 1 }}
        style={styles.background}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader />
        <AppText style={styles.title}>Insights</AppText>
        <AppText style={styles.subtitle}>
          Track your spending, mileage and vehicle health.
        </AppText>

        <View style={styles.filters}>
          <InsightFilter
            title="Date range"
            value={period}
            options={INSIGHT_PERIODS.map((item) => ({
              value: item,
              label: item,
            }))}
            onChange={setPeriod}
          />
          <InsightFilter
            title="Vehicle"
            value={selectedVehicle?.name ?? "All Vehicles"}
            options={vehicleOptions}
            onChange={setSelectedVehicleId}
          />
        </View>

        {loadError ? (
          <View style={styles.errorCard}>
            <AppText style={styles.errorText}>
              Couldn’t load insights right now.
            </AppText>
            <GradientAction title="Try again" onPress={retry} compact />
          </View>
        ) : activities === null ? (
          <View style={styles.loadingCard}>
            <AppText style={styles.emptyText}>Loading your insights…</AppText>
          </View>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => openBreakdown()}
              style={styles.totalCardWrap}
            >
              <LinearGradient
                colors={["#59B9DD", "#0CB5A9", "#A462F2"]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.totalCard}
              >
                <View style={styles.totalCopy}>
                  <AppText style={styles.totalLabel}>Total Expense</AppText>
                  <AppText style={styles.totalValue}>
                    {formatCurrency(totalExpenses)}
                  </AppText>
                  {change == null ? (
                    <AppText style={styles.totalCompare}>
                      {period} • {selectedVehicle?.name ?? "All vehicles"}
                    </AppText>
                  ) : (
                    <AppText style={styles.totalCompare}>
                      {Math.abs(change)}% {change <= 0 ? "less" : "more"} than
                      last month
                    </AppText>
                  )}
                </View>
                <View style={styles.miniBars} accessibilityElementsHidden>
                  {[0.35, 0.55, 0.48, 0.76, 0.66, 0.95].map((height, index) => (
                    <View
                      key={index}
                      style={[styles.miniBar, { height: `${height * 100}%` }]}
                    />
                  ))}
                </View>
              </LinearGradient>
            </Pressable>

            <View style={styles.categoryRow}>
              {(categoryTotals.length
                ? categoryTotals.slice(0, 3)
                : [
                    { category: "fuel", amount: 0 },
                    { category: "service", amount: 0 },
                    { category: "other", amount: 0 },
                  ]
              ).map((item) => {
                const config =
                  CATEGORY_CONFIG[item.category] ?? CATEGORY_CONFIG.other;
                const percent = totalExpenses
                  ? Math.round((item.amount / totalExpenses) * 100)
                  : 0;
                return (
                  <Pressable
                    key={item.category}
                    accessibilityRole="button"
                    onPress={() => openBreakdown(item.category)}
                    style={styles.categoryOuter}
                  >
                    <LinearGradient
                      colors={["#E8E2FF", "#DDF8F2"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.categoryBorder}
                    >
                      <View style={styles.categoryCard}>
                        <Image
                          source={config.icon}
                          style={styles.categoryIcon}
                          resizeMode="contain"
                        />
                        <AppText style={styles.categoryLabel}>
                          {config.label}
                        </AppText>
                        <AppText style={styles.categoryAmount}>
                          {formatCurrency(item.amount)}
                        </AppText>
                        <AppText style={styles.categoryPercent}>
                          {percent}%
                        </AppText>
                      </View>
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.chartCard}>
              <SectionHeading
                title="Monthly Trend"
                action="View All"
                onAction={() => openBreakdown()}
              />
              <MonthlyBarChart series={monthlySeries} />
              <View style={styles.chartFooter}>
                <AppText style={styles.chartCaption}>
                  Recent monthly expenses
                </AppText>
                <GradientAction
                  title="Expense Breakdown"
                  onPress={() => openBreakdown()}
                  compact
                />
              </View>
            </View>

            <View style={styles.metricsRow}>
              <MetricCard
                icon="↗"
                iconColor="#7B57DF"
                title={distanceTotal ? `${distanceTotal.toLocaleString("en-IN")} km` : "—"}
                subtitle="Total Distance"
                onPress={() => openMileage("distance")}
              />
              <MetricCard
                icon="◉"
                iconColor="#19A778"
                title={averageMileage ? `${averageMileage.toFixed(1)} km/l` : "—"}
                subtitle="Avg. Mileage"
                onPress={() => openMileage("mileage")}
              />
            </View>
            <GradientAction
              title="Explore Mileage Insights"
              onPress={() => openMileage("mileage")}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
};

const MetricCard = ({ icon, iconColor, title, subtitle, onPress }) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={styles.metricCard}
  >
    <AppText style={[styles.metricIcon, { color: iconColor }]}>{icon}</AppText>
    <AppText numberOfLines={1} adjustsFontSizeToFit style={styles.metricTitle}>
      {title}
    </AppText>
    <AppText style={styles.metricSubtitle}>{subtitle}</AppText>
  </Pressable>
);

export default Insights;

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
    height: 360,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
  },
  title: {
    marginTop: 5,
    fontSize: FONT_SIZE.page,
    lineHeight: 29,
    fontWeight: "700",
    color: "#1C2031",
  },
  subtitle: {
    maxWidth: 260,
    marginTop: 2,
    fontSize: FONT_SIZE.caption,
    lineHeight: 18,
    color: "#5F6271",
  },
  filters: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 14,
    marginBottom: 14,
  },
  totalCardWrap: {
    borderRadius: 19,
    elevation: 3,
    shadowColor: "#625482",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  totalCard: {
    minHeight: 96,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 19,
  },
  totalCopy: {
    flex: 1,
  },
  totalLabel: {
    fontSize: FONT_SIZE.caption,
    color: "#FFFFFF",
  },
  totalValue: {
    marginTop: 1,
    fontSize: FONT_SIZE.display,
    lineHeight: 39,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  totalCompare: {
    fontSize: FONT_SIZE.micro,
    lineHeight: 15,
    color: "rgba(255,255,255,0.94)",
  },
  miniBars: {
    height: 68,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    marginLeft: 12,
  },
  miniBar: {
    width: 12,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: "rgba(255,255,255,0.65)",
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  categoryOuter: {
    flex: 1,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#5B526F",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  categoryBorder: {
    padding: 1,
    borderRadius: 16,
  },
  categoryCard: {
    minHeight: 100,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  categoryIcon: {
    width: 27,
    height: 27,
  },
  categoryLabel: {
    marginTop: 2,
    fontSize: FONT_SIZE.caption,
    fontWeight: "600",
    color: "#303241",
  },
  categoryAmount: {
    marginTop: 1,
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    color: "#242631",
  },
  categoryPercent: {
    fontSize: FONT_SIZE.micro,
    color: "#747785",
  },
  chartCard: {
    marginTop: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: "#F0EEF5",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#544A6D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
  },
  chartFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 10,
  },
  chartCaption: {
    flex: 1,
    fontSize: FONT_SIZE.micro,
    color: "#797B88",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    marginBottom: 12,
  },
  metricCard: {
    flex: 1,
    minHeight: 78,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E8E2FF",
    borderRadius: 16,
    backgroundColor: "#FAF8FF",
  },
  metricIcon: {
    marginRight: 8,
    fontSize: FONT_SIZE.section,
    fontWeight: "700",
  },
  metricTitle: {
    flex: 1,
    fontSize: FONT_SIZE.action,
    fontWeight: "700",
    color: "#252735",
  },
  metricSubtitle: {
    position: "absolute",
    left: 39,
    bottom: 10,
    fontSize: FONT_SIZE.micro,
    color: "#747785",
  },
  errorCard: {
    alignItems: "flex-start",
    gap: 10,
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFF1F0",
  },
  errorText: {
    fontSize: FONT_SIZE.body,
    color: "#B42318",
  },
  loadingCard: {
    minHeight: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: FONT_SIZE.caption,
    color: "#777987",
  },
});
