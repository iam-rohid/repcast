import { createTheme } from "@shopify/restyle";

const defaultTheme = createTheme({
  isDark: false,
  colors: {
    white: "#FFFFFF",
    background: "#FAFAFA",
    foreground: "#09090B",
    card: "#FFFFFF",
    cardForeground: "#09090B",
    muted: "#F3F3F5",
    mutedForeground: "#55555F",
    border: "#EDECF0",
    primary: "#141419",
    primaryForeground: "#FAFAFA",
    destructive: "#C83E3E",
    modal: "#FFFFFF",
    halfTransparent: "rgba(203,213,225,0.5)",

    disabledText: "#8A8A95",

    accent: "#4E66FF",
    accentForeground: "#FAFAFA",
    accentLight: "#4E66FF10",
    accentLight2: "#4E66FF30",
  },
  spacing: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 14,
    lg: 20,
    xl: 32,
  },
  borderRadii: {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    "2xl": 32,
    full: 9999,
  },
  textVariants: {
    defaults: {
      color: "foreground",
    },
    sectionTitle: {
      color: "mutedForeground",
      fontSize: 14,
      lineHeight: 20,
      textTransform: "uppercase",
      fontWeight: "600",
    },
  },
});

export type Theme = typeof defaultTheme;

const darkTheme: Theme = {
  ...defaultTheme,
  colors: {
    ...defaultTheme.colors,

    background: "#101013",
    foreground: "#F2F2F5",
    card: "#191920",
    cardForeground: "#F2F2F5",
    muted: "#22222C",
    mutedForeground: "#9999A3",
    border: "#2C2C36",
    modal: "#191920",
    primary: "#F2F2F5",
    primaryForeground: "#101013",
    halfTransparent: "rgba(2,8,23,0.5)",
    destructive: "#E16B6B",

    disabledText: "#7A7A87",

    accent: "#4E66FF",
    accentForeground: "#FAFAFA",
    accentLight: "#4E66FF20",
    accentLight2: "#4E66FF40",
  },
};

export { darkTheme, defaultTheme };
