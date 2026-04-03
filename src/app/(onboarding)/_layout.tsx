import NativeStackHeader from "@/components/native-stack-header";
import { Stack } from "expo-router";
import React from "react";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        header: (props) => <NativeStackHeader {...props} />,
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: "Welcome", headerShown: false }}
      />
      <Stack.Screen
        name="sign-in"
        options={{ title: "Sign In", headerShown: false }}
      />
    </Stack>
  );
}
