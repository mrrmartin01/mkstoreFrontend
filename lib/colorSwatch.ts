const COLOR_MAP: Record<string, string> = {
  white: "#f5f5f7",
  black: "#1d1d1f",
  blue: "#3b6fd4",
  navy: "#1e3a5f",
  charcoal: "#36454f",
  sand: "#c2b280",
  forest: "#2d4a3e",
  indigo: "#3f51b5",
  natural: "#e8dcc4",
  sky: "#87ceeb",
  camel: "#c19a6b",
  red: "#c41e3a",
  olive: "#556b2f",
  khaki: "#c3b091",
};

export function colorToSwatch(color: string | null | undefined): string {
  if (!color) return "#d2d2d7";
  const key = color.trim().toLowerCase();
  return COLOR_MAP[key] ?? "#86868b";
}
