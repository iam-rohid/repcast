import Box from "@/components/box";
import Button from "@/components/button";
import { useRouter } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1 }}>
      <Box flex={1}></Box>
      <Box px="lg" py="md">
        <Button
          title="Get Started"
          onPress={() => router.push("/(onboarding)/sign-in")}
          size="sm"
        />
      </Box>
    </SafeAreaView>
  );
}
