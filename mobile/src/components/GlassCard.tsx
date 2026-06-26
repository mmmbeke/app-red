import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../theme/colors";

interface GlassCardProps {
  children: React.ReactNode;
  accentColor?: string;
  style?: ViewStyle;
}

/** Reusable glass-style container configured via props */
export function GlassCard({
  children,
  accentColor = colors.textPrimary,
  style,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.card,
        { borderColor: `${accentColor}33` },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
});
