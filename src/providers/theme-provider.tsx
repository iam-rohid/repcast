import { darkTheme, defaultTheme, Theme } from "@/theme";
import {
  DarkTheme,
  DefaultTheme,
  Theme as RNTheme,
  ThemeProvider as RNThemeProvider,
} from "@react-navigation/native";
import {
  ThemeProvider as RestyleProvider,
  useTheme as useRestyle,
} from "@shopify/restyle";
import React, { ReactNode, useMemo } from "react";
import { useColorScheme } from "react-native";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();

  const theme = useMemo(
    () => (colorScheme === "dark" ? darkTheme : defaultTheme),
    [colorScheme],
  );

  const rnTheme = useMemo(() => {
    const _rntheme = colorScheme === "dark" ? DarkTheme : DefaultTheme;
    return {
      ..._rntheme,
      colors: {
        ..._rntheme.colors,
        background: theme.colors.background,
        text: theme.colors.foreground,
        border: theme.colors.border,
        card: theme.colors.background,
        notification: theme.colors.destructive,
        primary: theme.colors.primary,
      },
    } satisfies RNTheme;
  }, [
    colorScheme,
    theme.colors.border,
    theme.colors.destructive,
    theme.colors.background,
    theme.colors.foreground,
    theme.colors.primary,
  ]);

  return (
    <RNThemeProvider value={rnTheme}>
      <RestyleProvider theme={theme}>{children}</RestyleProvider>
    </RNThemeProvider>
  );
}

export const useTheme = useRestyle<Theme>;
