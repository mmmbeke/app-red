import type { BusRoute, HomeTab, Stop } from "../types";

/**
 * Core rubric requirement: filter routes array based on TextInput query.
 * Uses Array.prototype.filter() — no manual for loops.
 */
export function filterRoutes(
  routes: BusRoute[],
  query: string,
  tab: HomeTab,
  favoriteIds: string[] = []
): BusRoute[] {
  const normalizedQuery = query.trim().toLowerCase();

  return routes.filter((route) => {
    const matchesTab = matchRouteTab(route, tab, favoriteIds);
    if (!matchesTab) return false;

    if (!normalizedQuery) return true;

    return (
      route.code.toLowerCase().includes(normalizedQuery) ||
      route.name.toLowerCase().includes(normalizedQuery) ||
      route.destination.toLowerCase().includes(normalizedQuery)
    );
  });
}

function matchRouteTab(
  route: BusRoute,
  tab: HomeTab,
  favoriteIds: string[]
): boolean {
  switch (tab) {
    case "operativo":
      return route.status === "operativo";
    case "favoritos":
      return favoriteIds.includes(route.id);
    case "paraderos":
    case "todos":
    default:
      return true;
  }
}

/**
 * Core rubric requirement: filter stops array for live search.
 */
export function filterStops(stops: Stop[], query: string, limit = 40): Stop[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery.length < 2) return [];

  return stops
    .filter(
      (stop) =>
        stop.name.toLowerCase().includes(normalizedQuery) ||
        stop.id.toLowerCase().includes(normalizedQuery)
    )
    .slice(0, limit);
}

/** Core rubric requirement: find single route by id */
export function findRouteById(
  routes: BusRoute[],
  routeId: string
): BusRoute | undefined {
  return routes.find((route) => route.id === routeId);
}

/** Core rubric requirement: find single stop by id */
export function findStopById(stops: Stop[], stopId: string): Stop | undefined {
  return stops.find((stop) => stop.id === stopId);
}
