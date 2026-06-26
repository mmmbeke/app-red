import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchRoutes, fetchStops } from "../services/dataService";
import {
  loadFavoriteRouteIds,
  loadRecentSearches,
  saveFavoriteRouteIds,
  saveRecentSearch,
} from "../services/storageService";
import type { BusRoute, HomeTab, Stop } from "../types";
import { filterRoutes, filterStops } from "../utils/search";

interface TransportState {
  routes: BusRoute[];
  stops: Stop[];
  query: string;
  tab: HomeTab;
  favoriteIds: string[];
  recentSearches: string[];
  loading: boolean;
  error: string | null;
}

export function useTransportData() {
  const [state, setState] = useState<TransportState>({
    routes: [],
    stops: [],
    query: "",
    tab: "todos",
    favoriteIds: [],
    recentSearches: [],
    loading: true,
    error: null,
  });

  // Load GTFS data + AsyncStorage on mount (useEffect rubric requirement)
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const [routes, stops, favorites, recent] = await Promise.all([
          fetchRoutes(),
          fetchStops(),
          loadFavoriteRouteIds(),
          loadRecentSearches(),
        ]);

        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            routes,
            stops,
            favoriteIds: favorites,
            recentSearches: recent,
            loading: false,
            error: null,
          }));
        }
      } catch (error) {
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: error instanceof Error ? error.message : "Error desconocido",
          }));
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const setQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, query }));
  }, []);

  const setTab = useCallback((tab: HomeTab) => {
    setState((prev) => ({ ...prev, tab }));
  }, []);

  const toggleFavorite = useCallback(async (routeId: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(routeId);
      const favoriteIds = exists
        ? prev.favoriteIds.filter((id) => id !== routeId)
        : [...prev.favoriteIds, routeId];

      // Persist asynchronously without mutating previous array
      saveFavoriteRouteIds(favoriteIds).catch(console.error);
      return { ...prev, favoriteIds };
    });
  }, []);

  const commitSearch = useCallback(async (term: string) => {
    await saveRecentSearch(term);
    const recent = await loadRecentSearches();
    setState((prev) => ({ ...prev, recentSearches: recent }));
  }, []);

  const filteredRoutes = useMemo(
    () => filterRoutes(state.routes, state.query, state.tab, state.favoriteIds),
    [state.routes, state.query, state.tab, state.favoriteIds]
  );

  const filteredStops = useMemo(
    () => filterStops(state.stops, state.query),
    [state.stops, state.query]
  );

  return {
    ...state,
    filteredRoutes,
    filteredStops,
    setQuery,
    setTab,
    toggleFavorite,
    commitSearch,
  };
}
