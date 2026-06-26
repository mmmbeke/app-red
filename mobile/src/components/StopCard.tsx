import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Stop } from "../types";
import { colors } from "../theme/colors";
import { GlassCard } from "./GlassCard";

interface StopCardProps {
  stop: Stop;
  onPress: () => void;
}

export function StopCard({ stop, onPress }: StopCardProps) {
  return (
    <Pressable onPress={onPress}>
      <GlassCard accentColor={colors.accent} style={styles.wrapper}>
        <View style={styles.row}>
          <View style={styles.content}>
            <Text style={styles.name} numberOfLines={2}>{stop.name}</Text>
            <Text style={styles.id}>{stop.id}</Text>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  row: { padding: 14 },
  content: { flex: 1 },
  name: { color: colors.textPrimary, fontSize: 14, fontWeight: "500" },
  id: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
});
