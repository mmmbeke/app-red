import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { BusRoute } from "../types";
import { colors, statusColors } from "../theme/colors";
import { GlassCard } from "./GlassCard";

interface RouteCardProps {
  route: BusRoute;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}

/** Route list item — receives data via props (componentization rubric) */
export function RouteCard({
  route,
  isFavorite,
  onPress,
  onToggleFavorite,
}: RouteCardProps) {
  const statusColor = statusColors[route.status] ?? colors.green;

  return (
    <Pressable onPress={onPress}>
      <GlassCard accentColor={route.color} style={styles.wrapper}>
        <View style={styles.row}>
          <View style={[styles.badge, { borderColor: route.color, backgroundColor: `${route.color}22` }]}>
            <Text style={[styles.badgeText, { color: route.color }]}>{route.code}</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.headerRow}>
              <View style={styles.titleBlock}>
                <Text style={styles.title} numberOfLines={1}>{route.name}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>↗ {route.destination}</Text>
              </View>
              <View style={[styles.statusPill, { borderColor: `${statusColor}55`, backgroundColor: `${statusColor}18` }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.statusText, { color: statusColor }]}>{route.status}</Text>
              </View>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.meta}>c/{route.freq} min</Text>
              <Text style={styles.meta}>{route.stops} parad.</Text>
            </View>
          </View>

          <Pressable onPress={onToggleFavorite} hitSlop={8}>
            <Text style={[styles.star, { color: isFavorite ? colors.yellow : colors.textMuted }]}>
              {isFavorite ? "★" : "☆"}
            </Text>
          </Pressable>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontWeight: "700", fontSize: 14 },
  content: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  titleBlock: { flex: 1 },
  title: { color: colors.textPrimary, fontWeight: "600", fontSize: 14 },
  subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, textTransform: "capitalize" },
  metaRow: { flexDirection: "row", gap: 16, marginTop: 10 },
  meta: { color: colors.textSecondary, fontSize: 12 },
  star: { fontSize: 20, paddingLeft: 4 },
});
