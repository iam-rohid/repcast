import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as RNThemeProvider,
} from "@react-navigation/native";
import React, { ReactNode } from "react";
import { useColorScheme } from "react-native";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();

  return (
    <RNThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      {children}
    </RNThemeProvider>
  );
}
