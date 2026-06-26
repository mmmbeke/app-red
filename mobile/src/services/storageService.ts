import AsyncStorage from "@react-native-async-storage/async-storage";

const FAVORITES_KEY = "@redcerca:favoriteRoutes";
const RECENT_KEY = "@redcerca:recentSearches";

/** Load favorite route IDs persisted on device */
export async function loadFavoriteRouteIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch (error) {
    console.error("loadFavoriteRouteIds failed:", error);
    return [];
  }
}

/** Persist favorite route IDs (immutable write) */
export async function saveFavoriteRouteIds(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
  } catch (error) {
    console.error("saveFavoriteRouteIds failed:", error);
    throw error;
  }
}

/** Load recent search terms */
export async function loadRecentSearches(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch (error) {
    console.error("loadRecentSearches failed:", error);
    return [];
  }
}

/** Save recent search terms, keeping last 8 unique entries */
export async function saveRecentSearch(term: string): Promise<void> {
  const trimmed = term.trim();
  if (trimmed.length < 2) return;

  try {
    const current = await loadRecentSearches();
    const next = [trimmed, ...current.filter((item) => item !== trimmed)].slice(
      0,
      8
    );
    await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("saveRecentSearch failed:", error);
  }
}
