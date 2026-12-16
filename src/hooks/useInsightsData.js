import { useCallback, useState, useSyncExternalStore } from "react";
import { useFocusEffect } from "expo-router";
import { fetchHomeDashboard } from "../services/homeDashboard";
import { getVehicles, subscribeToVehicles } from "../services/vehicles";

const useInsightsData = () => {
  const vehicles = useSyncExternalStore(
    subscribeToVehicles,
    getVehicles,
    getVehicles,
  );
  const [activities, setActivities] = useState(null);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchHomeDashboard()
        .then((dashboard) => {
          if (active) {
            setActivities(dashboard.activities ?? []);
            setError(null);
          }
        })
        .catch((loadError) => {
          if (active) setError(loadError);
        });
      return () => {
        active = false;
      };
      // This dependency reruns the focused fetch when the user retries.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]),
  );

  const retry = useCallback(() => {
    setActivities(null);
    setError(null);
    setRefreshKey((key) => key + 1);
  }, []);

  return { vehicles, activities, error, retry };
};

export default useInsightsData;
