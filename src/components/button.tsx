import { useTheme } from "@/providers/theme-provider";
import { ReactNode } from "react";
import {
  ActivityIndicator,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import Box from "./box";
import Text from "./text";

type Variant =
  | "primary"
  | "accent"
  | "secondary"
  | "ghost"
  | "danger"
  | "outlined";

interface ButtonProps extends Omit<TouchableOpacityProps, "children"> {
  label?: ReactNode;
  variant?: Variant;
  loading?: boolean;
  size?: "sm" | "md" | "lg";
  icon?: (props: { size: number; color: string }) => ReactNode;
  rightIcon?: (props: { size: number; color: string }) => ReactNode;
  foregroundColor?: string;
}

export default function Button({
  label,
  variant = "primary",
  loading = false,
  size = "md",
  icon,
  rightIcon,
  disabled,
  foregroundColor,
  style,
  ...props
}: ButtonProps) {
  const theme = useTheme();

  const variants: Record<
    Variant,
    {
      bg: string;
      text: string;
      borderWidth?: number;
      borderColor?: string;
      boxShadow?: string;
    }
  > = {
    primary: {
      bg: theme.colors.primary,
      text: theme.colors.primaryForeground,
      boxShadow: `rgba(255, 255, 255, 0.25) 0px 1px 0px inset, rgba(30, 40, 120, 0.25) 0px 1px 2px`,
    },
    accent: {
      bg: theme.colors.accent,
      text: theme.colors.accentForeground,
      boxShadow: `rgba(255, 255, 255, 0.25) 0px 1px 0px inset, rgba(30, 40, 120, 0.25) 0px 1px 2px`,
    },
    secondary: {
      bg: theme.colors.muted,
      text: theme.colors.foreground,
    },
    outlined: {
      bg: theme.colors.card,
      text: theme.colors.foreground,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    ghost: {
      bg: "transparent",
      text: theme.colors.mutedForeground,
    },
    danger: {
      bg: theme.colors.muted,
      text: theme.colors.destructive,
    },
  };

  const sizeStyles = {
    sm: {
      height: 36,
      paddingHorizontal: 14,
      fontSize: 14,
      borderRadius: 12,
      lineHeight: 20,
    },
    md: {
      height: 48,
      paddingHorizontal: 24,
      fontSize: 16,
      borderRadius: 14,
      lineHeight: 24,
    },
    lg: {
      height: 52,
      paddingHorizontal: 32,
      fontSize: 18,
      borderRadius: 16,
      lineHeight: 26,
    },
  };

  const variantStyle = variants[variant];
  const sizeStyle = sizeStyles[size];

  return (
    <TouchableOpacity
      style={[
        {
          backgroundColor: variantStyle.bg,
          borderRadius: sizeStyle.borderRadius,
          height: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          opacity: disabled || loading ? 0.5 : 1,
          borderWidth: variantStyle.borderWidth,
          borderColor: variantStyle.borderColor,
          gap:
            size === "sm"
              ? theme.spacing.xs
              : size === "lg"
                ? theme.spacing.md
                : theme.spacing.sm,
          boxShadow: disabled || loading ? "none" : variantStyle.boxShadow,
        },
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor ?? variantStyle.text} />
      ) : icon ? (
        <Box>
          {icon({
            size: size === "sm" ? 18 : size === "lg" ? 22 : 20,
            color: foregroundColor ?? variantStyle.text,
          })}
        </Box>
      ) : null}
      {label ? (
        <Text
          fontSize={sizeStyle.fontSize}
          lineHeight={sizeStyle.lineHeight}
          fontWeight={size === "sm" ? "500" : size === "md" ? "500" : "600"}
          style={{ color: foregroundColor ?? variantStyle.text }}
          numberOfLines={1}
        >
          {label}
        </Text>
      ) : null}
      {loading ? null : rightIcon ? (
        <Box>
          {rightIcon({
            size: size === "sm" ? 18 : size === "lg" ? 22 : 20,
            color: foregroundColor ?? variantStyle.text,
          })}
        </Box>
      ) : null}
    </TouchableOpacity>
  );
}
