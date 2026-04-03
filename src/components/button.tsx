import React, { ComponentProps, ReactNode } from "react";
import { Text, TouchableOpacity } from "react-native";

export interface ButtonProps extends Omit<
  ComponentProps<typeof TouchableOpacity>,
  "children"
> {
  label?: ReactNode | string;
  icon?: (props: { size: number; color: string }) => ReactNode;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "secondary" | "outlined" | "ghost" | "destructive";
}

export default function Button({
  label,
  icon,
  size = "md",
  variant = "default",
  style,
  ...rest
}: ButtonProps) {
  return (
    <TouchableOpacity
      {...rest}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          height: 48,
          backgroundColor: "blue",
          borderRadius: 8,
        },
        style,
      ]}
    >
      {icon?.({ size: 20, color: "white" })}
      {typeof label === "string" ? (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: "white",
          }}
        >
          {label}
        </Text>
      ) : (
        label
      )}
    </TouchableOpacity>
  );
}
