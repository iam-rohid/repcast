import { createTheme } from "@shopify/restyle";

const palette = {
  white: "#FFFFFF",
  gray50: "#FAFAFA",
  gray100: "#F4F4F5",
  gray200: "#E3E3E6",
  gray300: "#D4D4D8",
  gray400: "#9F9FA9",
  gray500: "#70707C",
  gray600: "#51515D",
  gray700: "#3F3F46",
  gray800: "#27272A",
  gray900: "#18181B",
  gray950: "#09090B",
};

const defaultTheme = createTheme({
  colors: {
    background: palette.white,
    foreground: palette.gray900,
    card: palette.gray100,
    primary: palette.gray900,
    primaryForeground: palette.white,
    transparent: "transparent",
    destructive: "#FA2C36",
    destructiveForeground: palette.white,
    secondary: palette.gray200,
    secondaryForeground: palette.gray900,
    muted: palette.gray100,
    mutedForeground: palette.gray600,
    border: palette.gray200,
    drawer: palette.white,
    selection: "rgba(50, 137, 242, 0.3)",
    overlay: "rgba(0,0,0,0.5)",
    activeDrawerBackground: palette.gray100,
  },
  spacing: {
    xxs: 2,
    xs: 6,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  borderRadii: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 32,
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
    background: palette.gray950,
    card: palette.gray900,
    foreground: palette.gray100,
    primary: palette.white,
    primaryForeground: palette.gray900,
    destructive: "#FF6567",
    destructiveForeground: "#000000",
    secondary: palette.gray800,
    secondaryForeground: palette.gray100,
    muted: palette.gray900,
    mutedForeground: palette.gray400,
    border: palette.gray700,
    drawer: palette.gray900,
    overlay: "rgba(63, 63, 70, 0.5)",
    activeDrawerBackground: palette.gray800,
  },
};

export { darkTheme, defaultTheme };
