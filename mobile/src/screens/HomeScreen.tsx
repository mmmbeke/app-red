import React, { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { FilterTabs } from "../components/FilterTabs";
import { RouteCard } from "../components/RouteCard";
import { SearchBar } from "../components/SearchBar";
import { StopCard } from "../components/StopCard";
import { useTransportContext } from "../context/TransportContext";
import { colors } from "../theme/colors";
import type { RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const {
    query,
    tab,
    loading,
    error,
    favoriteIds,
    recentSearches,
    filteredRoutes,
    filteredStops,
    setQuery,
    setTab,
    toggleFavorite,
    commitSearch,
  } = useTransportContext();

  const handleSubmitSearch = useCallback(() => {
    if (query.trim().length >= 2) {
      commitSearch(query);
    }
  }, [commitSearch, query]);

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <View style={styles.logoRow}>
        <View style={styles.logoDiamond} />
        <Text style={styles.logoText}>
          RED<Text style={styles.logoAccent}>Cerca</Text>
        </Text>
      </View>
      <Text style={styles.subtitle}>Santiago · Tiempo real</Text>

      <SearchBar
        value={query}
        onChangeText={setQuery}
        onSubmit={handleSubmitSearch}
      />

      <FilterTabs selected={tab} onSelect={setTab} />

      {recentSearches.length > 0 && tab === "paraderos" && query.length === 0 && (
        <View style={styles.recentBlock}>
          <Text style={styles.recentTitle}>Búsquedas recientes</Text>
          <View style={styles.recentRow}>
            {recentSearches.map((term) => (
              <Pressable
                key={term}
                style={styles.recentChip}
                onPress={() => setQuery(term)}
              >
                <Text style={styles.recentText}>{term}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.countLabel}>
        {tab === "paraderos"
          ? `${filteredStops.length} paradero${filteredStops.length === 1 ? "" : "s"}`
          : `${filteredRoutes.length} recorrido${filteredRoutes.length === 1 ? "" : "s"}`}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.loadingText}>Cargando datos RED...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (tab === "paraderos") {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <FlatList
          data={query.trim().length >= 2 ? filteredStops : []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StopCard
              stop={item}
              onPress={() =>
                navigation.navigate("StopDetail", { stopId: item.id })
              }
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {query.trim().length < 2
                ? "Escribe el nombre o código de un paradero para buscar"
                : `Sin paraderos para "${query}"`}
            </Text>
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <FlatList
        data={filteredRoutes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RouteCard
            route={item}
            isFavorite={favoriteIds.includes(item.id)}
            onPress={() =>
              navigation.navigate("RouteDetail", { routeId: item.id })
            }
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === "favoritos"
              ? "Aún no tienes recorridos favoritos. Toca la estrella en un recorrido."
              : `Sin recorridos para "${query}"`}
          </Text>
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  headerBlock: { paddingTop: 8, paddingBottom: 8 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoDiamond: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: colors.accent,
    transform: [{ rotate: "45deg" }],
  },
  logoText: { color: colors.textPrimary, fontSize: 22, fontWeight: "700" },
  logoAccent: { color: colors.accent },
  subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 4, marginBottom: 20 },
  countLabel: { color: colors.textMuted, fontSize: 12, marginTop: 8, marginBottom: 8 },
  empty: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
    paddingHorizontal: 12,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: colors.textSecondary },
  errorText: { color: "#FF4444", textAlign: "center", paddingHorizontal: 24 },
  recentBlock: { marginTop: 8 },
  recentTitle: { color: colors.textMuted, fontSize: 11, marginBottom: 6 },
  recentRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  recentChip: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  recentText: { color: colors.textSecondary, fontSize: 11 },
});
