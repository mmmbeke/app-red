export const colors = {
  background: "#070C1A",
  surface: "#0A0F1E",
  accent: "#00E5FF",
  red: "#E30613",
  green: "#39FF14",
  yellow: "#FFB800",
  orange: "#FF6B35",
  textPrimary: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.6)",
  textMuted: "rgba(255,255,255,0.4)",
  border: "rgba(255,255,255,0.08)",
  card: "rgba(255,255,255,0.04)",
};

export const statusColors: Record<string, string> = {
  operativo: colors.green,
  demora: colors.yellow,
  "sin servicio": "#FF4444",
};
