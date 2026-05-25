export const themes = {
  warmPaper: {
    background: "#F5F1E8",
    label: "Warm Paper",
    text: "#2B2B2B",
  },
  sepia: {
    background: "#E8D9B5",
    label: "Sepia",
    text: "#3E2F1C",
  },
  darkOled: {
    background: "#111111",
    label: "Dark OLED",
    text: "#D6D6D6",
  },
  blueGray: {
    background: "#1F2937",
    label: "Blue Gray",
    text: "#E5E7EB",
  },
  forest: {
    background: "#1B2421",
    label: "Forest",
    text: "#F1E9D2",
  },
} as const;

export type ThemeKey = keyof typeof themes;
export type ReaderTheme = (typeof themes)[ThemeKey];

export const themeKeys = Object.keys(themes) as ThemeKey[];
export const defaultThemeKey: ThemeKey = "warmPaper";

export function isThemeKey(value: string | null): value is ThemeKey {
  return Boolean(value && value in themes);
}
