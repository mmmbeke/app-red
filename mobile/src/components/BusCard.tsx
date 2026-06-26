import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { BusArrival } from "../types";
import { colors } from "../theme/colors";

interface BusCardProps {
  bus: BusArrival;
  routeColor: string;
}

export function BusCard({ bus, routeColor }: BusCardProps) {
  const capacityPct = Math.round(bus.capacity * 100);
  const capColor =
    bus.capacity < 0.5 ? colors.green : bus.capacity < 0.8 ? colors.yellow : "#FF4444";
  const capLabel =
    bus.capacity < 0.5 ? "Libre" : bus.capacity < 0.8 ? "Lleno" : "Saturado";

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.busId}>{bus.id}</Text>
          <Text style={styles.plate}>{bus.plate}</Text>
        </View>
        <View style={styles.etaBlock}>
          <Text style={[styles.eta, { color: routeColor }]}>
            {bus.etaMinutes}
            <Text style={styles.etaUnit}> min</Text>
          </Text>
          <Text style={styles.distance}>{bus.distance}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerLabel}>Ocupación</Text>
        <Text style={[styles.footerValue, { color: capColor }]}>
          {capacityPct}% · {capLabel}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${capacityPct}%`, backgroundColor: capColor },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  busId: { color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  plate: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  etaBlock: { alignItems: "flex-end" },
  eta: { fontSize: 24, fontWeight: "700" },
  etaUnit: { fontSize: 12, fontWeight: "400" },
  distance: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  footerLabel: { color: colors.textSecondary, fontSize: 10 },
  footerValue: { fontSize: 10, fontWeight: "600" },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.07)",
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 999 },
});
