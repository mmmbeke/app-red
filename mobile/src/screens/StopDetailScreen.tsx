import React, { useMemo } from "react";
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
import { RouteCard } from "../components/RouteCard";
import { useTransportContext } from "../context/TransportContext";
import { colors } from "../theme/colors";
import type { RootStackParamList } from "../types";
import { findStopById } from "../utils/search";

type Props = NativeStackScreenProps<RootStackParamList, "StopDetail">;

export function StopDetailScreen({ route: navRoute, navigation }: Props) {
  const { routes, stops, loading } = useTransportContext();

  const stop = useMemo(
    () => findStopById(stops, navRoute.params.stopId),
    [stops, navRoute.params.stopId]
  );

  const suggestedRoutes = useMemo(() => routes.slice(0, 8), [routes]);

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  if (!stop) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.error}>Paradero no encontrado</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <FlatList
        data={suggestedRoutes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Text style={styles.backText}>←</Text>
              </Pressable>
              <Text style={styles.title}>Paradero</Text>
            </View>

            <View style={styles.hero}>
              <Text style={styles.label}>CÓDIGO</Text>
              <Text style={styles.code}>{stop.id}</Text>
              <Text style={[styles.label, { marginTop: 12 }]}>NOMBRE</Text>
              <Text style={styles.name}>{stop.name}</Text>
              <Text style={styles.coords}>
                Lat {stop.lat.toFixed(5)}, Lon {stop.lon.toFixed(5)}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Recorridos sugeridos</Text>
          </View>
        }
        renderItem={({ item }) => (
          <RouteCard
            route={item}
            isFavorite={false}
            onPress={() =>
              navigation.navigate("RouteDetail", { routeId: item.id })
            }
            onToggleFavorite={() => undefined}
          />
        )}
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 32 },
  topBar: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: { color: colors.textPrimary, fontSize: 18 },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: "600" },
  hero: {
    borderWidth: 1,
    borderColor: `${colors.accent}44`,
    backgroundColor: `${colors.accent}12`,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  label: { color: colors.textMuted, fontSize: 10, letterSpacing: 1 },
  code: { color: colors.accent, fontSize: 22, fontWeight: "700", marginTop: 4 },
  name: { color: colors.textPrimary, fontSize: 16, marginTop: 4 },
  coords: { color: colors.textMuted, fontSize: 11, marginTop: 8 },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  error: { color: colors.textSecondary, textAlign: "center", marginTop: 40 },
});
