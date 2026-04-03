import { useIsDark } from "@/hooks/use-is-dark";
import { useTheme } from "@/providers/theme-provider";
import React, { forwardRef } from "react";
import { Platform, TextInputProps } from "react-native";
import { TextInput } from "react-native-gesture-handler";

const ThemedTextInput = forwardRef<TextInput, TextInputProps>(
  ({ style, ...props }, ref) => {
    const theme = useTheme();
    const isDark = useIsDark();

    return (
      <TextInput
        ref={ref}
        style={[{ color: theme.colors.foreground }, style]}
        placeholderTextColor={theme.colors.mutedForeground}
        selectionColor={
          Platform.OS === "ios" ? theme.colors.primary : theme.colors.selection
        }
        cursorColor={theme.colors.primary}
        selectionHandleColor={theme.colors.primary}
        keyboardAppearance={isDark ? "dark" : "light"}
        {...props}
      />
    );
  },
);

ThemedTextInput.displayName = "ThemedTextInput";

export default ThemedTextInput;
