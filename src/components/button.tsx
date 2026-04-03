import { useTheme } from "@/providers/theme-provider";
import React, { ComponentProps, ReactNode, useMemo } from "react";
import {
  ActivityIndicator,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from "react-native";

export interface ButtonProps extends Omit<
  ComponentProps<typeof TouchableOpacity>,
  "children"
> {
  title?: ReactNode | string;
  icon?: (props: { size: number; color: string }) => ReactNode;
  iconSize?: number;
  iconColor?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "secondary" | "outlined" | "ghost" | "destructive";
  titleStyle?: StyleProp<TextStyle>;
  isLoading?: boolean;
}

export default function Button({
  title: label,
  icon,
  size = "md",
  variant = "default",
  style,
  iconSize,
  iconColor,
  titleStyle,
  disabled,
  isLoading,
  ...rest
}: ButtonProps) {
  const theme = useTheme();

  const containerStyle = useMemo((): StyleProp<ViewStyle> => {
    const styles: StyleProp<ViewStyle> = [];

    switch (variant) {
      case "secondary":
        styles.push({
          backgroundColor: theme.colors.secondary,
        });
        break;
      case "destructive":
        styles.push({
          backgroundColor: theme.colors.destructive,
        });
        break;
      case "ghost":
        styles.push({
          backgroundColor: theme.colors.mainBackground,
        });
        break;
      case "outlined":
        styles.push({
          backgroundColor: theme.colors.mainBackground,
          borderWidth: 1,
          borderColor: theme.colors.border,
        });
        break;
      default:
        styles.push({
          backgroundColor: theme.colors.primary,
        });
        break;
    }

    switch (size) {
      case "sm":
        styles.push({
          height: 44,
          borderRadius: 999,
          paddingHorizontal: theme.spacing.md,
        });
        break;
      case "lg":
        styles.push({
          height: 52,
          borderRadius: 999,
          paddingHorizontal: theme.spacing.xl,
        });
        break;
      default:
        styles.push({
          height: 48,
          borderRadius: 999,
          paddingHorizontal: theme.spacing.lg,
        });
        break;
    }

    return styles;
  }, [
    variant,
    size,
    theme.colors.secondary,
    theme.colors.destructive,
    theme.colors.mainBackground,
    theme.colors.border,
    theme.colors.primary,
    theme.spacing.md,
    theme.spacing.lg,
    theme.spacing.xl,
  ]);

  const foregroundColor = useMemo(() => {
    switch (variant) {
      case "secondary":
        return theme.colors.secondaryForeground;
      case "destructive":
        return theme.colors.destructiveForeground;
      case "ghost":
        return theme.colors.mainForeground;
      case "outlined":
        return theme.colors.mainForeground;
      default:
        return theme.colors.primaryForeground;
    }
  }, [
    theme.colors.destructiveForeground,
    theme.colors.mainForeground,
    theme.colors.primaryForeground,
    theme.colors.secondaryForeground,
    variant,
  ]);

  const textStyle = useMemo((): StyleProp<TextStyle> => {
    const styles: StyleProp<TextStyle> = [{ color: foregroundColor }];

    switch (size) {
      case "sm":
        styles.push({
          fontSize: 13,
        });
        break;
      case "lg":
        styles.push({
          fontSize: 15,
          fontWeight: "700",
        });
        break;
      default:
        styles.push({
          fontSize: 14,
        });
        break;
    }

    return styles;
  }, [foregroundColor, size]);

  return (
    <TouchableOpacity
      {...rest}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: theme.spacing.md,
        },
        containerStyle,
        {
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      disabled={disabled}
    >
      {isLoading ? (
        <ActivityIndicator color={iconColor ?? foregroundColor} />
      ) : (
        icon?.({
          size: iconSize ?? (size === "sm" ? 18 : size === "lg" ? 22 : 20),
          color: iconColor ?? foregroundColor,
        })
      )}
      {typeof label === "string" ? (
        <Text
          style={[
            {
              fontWeight: "600",
            },
            textStyle,
            titleStyle,
          ]}
        >
          {label}
        </Text>
      ) : (
        label
      )}
    </TouchableOpacity>
  );
}
