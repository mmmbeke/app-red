import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { BusCard } from "../components/BusCard";
import { useTransportContext } from "../context/TransportContext";
import { colors, statusColors } from "../theme/colors";
import type { RootStackParamList } from "../types";
import { mockArrivals, schematicStopNames } from "../utils/routeHelpers";
import { findRouteById } from "../utils/search";

type Props = NativeStackScreenProps<RootStackParamList, "RouteDetail">;

export function RouteDetailScreen({ route: navRoute, navigation }: Props) {
  const { routes, loading } = useTransportContext();
  const [clock, setClock] = useState(formatTime(new Date()));

  // Live clock updates every second
  useEffect(() => {
    const timer = setInterval(() => setClock(formatTime(new Date())), 1000);
    return () => clearInterval(timer);
  }, []);

  const route = useMemo(
    () => findRouteById(routes, navRoute.params.routeId),
    [routes, navRoute.params.routeId]
  );

  const stops = useMemo(
    () => (route ? schematicStopNames(route) : []),
    [route]
  );

  const buses = useMemo(
    () => (route ? mockArrivals(route) : []),
    [route]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  if (!route) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.error}>Recorrido no encontrado</Text>
      </SafeAreaView>
    );
  }

  const currentStop = Math.floor(stops.length / 2);
  const statusColor = statusColors[route.status] ?? colors.green;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </Pressable>
          <View style={[styles.codeBadge, { borderColor: route.color, backgroundColor: `${route.color}22` }]}>
            <Text style={[styles.codeText, { color: route.color }]}>{route.code}</Text>
          </View>
          <Text style={styles.routeTitle} numberOfLines={1}>
            {route.name} → {route.destination}
          </Text>
        </View>

        <View style={[styles.hero, { borderColor: `${route.color}55` }]}>
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.heroLabel}>PARADERO ACTUAL</Text>
              <Text style={styles.heroStop}>{stops[currentStop]}</Text>
              <Text style={styles.heroMeta}>
                Parada {currentStop + 1}/{stops.length}
              </Text>
            </View>
            <View style={styles.clockBlock}>
              <Text style={styles.heroLabel}>HORA LOCAL</Text>
              <Text style={[styles.clock, { color: route.color }]}>{clock}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <Stat label="Frecuencia" value={`${route.freq} min`} />
            <Stat label="Total paradas" value={`${route.stops}`} />
            <Stat label="Estado" value={route.status} color={statusColor} />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Próximos buses</Text>
          <Text style={styles.live}>● EN VIVO</Text>
        </View>

        {buses.map((bus) => (
          <BusCard key={bus.id} bus={bus} routeColor={route.color} />
        ))}

        {route.status === "demora" && (
          <View style={styles.alert}>
            <Text style={styles.alertTitle}>Demora en recorrido</Text>
            <Text style={styles.alertBody}>Incidencia reportada. +5 min est.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({
  label,
  value,
  color = colors.textPrimary,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label.toUpperCase()}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 32 },
  topBar: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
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
  codeBadge: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  codeText: { fontWeight: "700", fontSize: 14 },
  routeTitle: { flex: 1, color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  hero: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    backgroundColor: colors.card,
    marginBottom: 20,
  },
  heroRow: { flexDirection: "row", justifyContent: "space-between" },
  heroLabel: { color: colors.textMuted, fontSize: 10, letterSpacing: 1 },
  heroStop: { color: colors.textPrimary, fontSize: 24, fontWeight: "700", marginTop: 4 },
  heroMeta: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  clockBlock: { alignItems: "flex-end" },
  clock: { fontSize: 28, fontWeight: "700", marginTop: 4 },
  statsRow: { flexDirection: "row", marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  stat: { flex: 1 },
  statLabel: { color: colors.textMuted, fontSize: 9 },
  statValue: { fontSize: 14, fontWeight: "600", marginTop: 2, textTransform: "capitalize" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  live: { color: colors.green, fontSize: 11, fontWeight: "600" },
  alert: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: `${colors.yellow}12`,
    borderWidth: 1,
    borderColor: `${colors.yellow}33`,
  },
  alertTitle: { color: colors.yellow, fontWeight: "700", fontSize: 12 },
  alertBody: { color: colors.textMuted, fontSize: 10, marginTop: 4 },
  error: { color: colors.textSecondary, textAlign: "center", marginTop: 40 },
});
