import { useTheme } from "@/providers/theme-provider";
import {
  TextInput as RnTextInput,
  StyleSheet,
  TextInputProps,
} from "react-native";

export default function TextInput({ style, ...rest }: TextInputProps) {
  const theme = useTheme();

  return (
    <RnTextInput
      placeholderTextColor={theme.colors.mutedForeground}
      style={[
        {
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          color: theme.colors.foreground,
          backgroundColor: theme.colors.card,
          fontSize: 14,
          lineHeight: 18,
          height: 48,
          borderRadius: theme.borderRadii.md,
          paddingHorizontal: theme.spacing.md,
        },
        style,
      ]}
      {...rest}
    />
  );
}
