import Button from "@/components/button";
import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View>
      <Button
        label="Get Started"
        onPress={() => router.push("/(onboarding)/sign-in")}
      />
    </View>
  );
}
