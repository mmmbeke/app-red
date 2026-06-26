import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import type { HomeTab } from "../types";
import { colors } from "../theme/colors";

const TABS: { id: HomeTab; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "operativo", label: "Operativo" },
  { id: "paraderos", label: "Paraderos" },
  { id: "favoritos", label: "Favoritos" },
];

interface FilterTabsProps {
  selected: HomeTab;
  onSelect: (tab: HomeTab) => void;
}

export function FilterTabs({ selected, onSelect }: FilterTabsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
      {TABS.map((tab) => {
        const active = tab.id === selected;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onSelect(tab.id)}
            style={[
              styles.chip,
              active && styles.chipActive,
            ]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 12, marginBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: 8,
  },
  chipActive: {
    borderColor: `${colors.accent}77`,
    backgroundColor: `${colors.accent}22`,
  },
  chipText: { color: colors.textSecondary, fontSize: 12 },
  chipTextActive: { color: colors.accent, fontWeight: "600" },
});
