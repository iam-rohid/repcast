import NativeStackHeader from "@/components/native-stack-header";
import { Stack } from "expo-router";
import React from "react";

export const unstable_settings = {
  initialRouteName: "(drawer)",
};

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        header: (props) => <NativeStackHeader {...props} />,
      }}
    >
      <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false }} />
      <Stack.Screen
        name="login"
        options={{ title: "Log In", headerBackTitle: "Back" }}
      />
    </Stack>
  );
}
