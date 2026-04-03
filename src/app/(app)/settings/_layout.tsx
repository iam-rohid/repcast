import NativeStackHeader from "@/components/native-stack-header";
import { Stack } from "expo-router";
import { StackScreenBackButton } from "expo-router/build/layouts/stack-utils";
import React from "react";

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        header: (props) => <NativeStackHeader {...props} />,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Settings",
          headerBackTitle: "Back",
          headerLeft: (props) => <StackScreenBackButton />,
        }}
      />
    </Stack>
  );
}
