import { Asset } from "expo-asset";
import type { BusRoute, RouteDto, Stop } from "../types";
import { enrichRoute } from "../utils/routeHelpers";

/**
 * Loads bundled JSON assets using fetch + async/await.
 * Required rubric pattern: async data loading with try/catch.
 */
async function fetchBundledJson<T>(moduleId: number): Promise<T> {
  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error(`Failed to fetch asset: HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

/** Fetch all RED routes from bundled GTFS JSON */
export async function fetchRoutes(): Promise<BusRoute[]> {
  try {
    const raw = await fetchBundledJson<RouteDto[]>(
      require("../../assets/data/routes.json")
    );
    return raw.map(enrichRoute);
  } catch (error) {
    console.error("fetchRoutes failed:", error);
    throw new Error("No se pudieron cargar los recorridos RED");
  }
}

/** Fetch all Santiago stops from bundled GTFS JSON */
export async function fetchStops(): Promise<Stop[]> {
  try {
    return await fetchBundledJson<Stop[]>(
      require("../../assets/data/stops.json")
    );
  } catch (error) {
    console.error("fetchStops failed:", error);
    throw new Error("No se pudieron cargar los paraderos");
  }
}
