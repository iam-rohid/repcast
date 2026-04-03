import Box from "@/components/box";
import SignInWithAppleButton from "@/components/sign-in-with-apple-button";
import SignInWithGoogleButton from "@/components/sign-in-with-google-button";
import React, { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LogInScreen() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Box flex={1}>
      <ScrollView style={{ flex: 1 }}></ScrollView>
      <SafeAreaView edges={["left", "right", "bottom"]}>
        <Box px="lg" py="md" gap="md">
          <SignInWithGoogleButton
            disabled={isLoading}
            onBeginSignIn={() => setIsLoading(true)}
            onEndSignIn={() => setIsLoading(false)}
          />
          <SignInWithAppleButton
            disabled={isLoading}
            onBeginSignIn={() => setIsLoading(true)}
            onEndSignIn={() => setIsLoading(false)}
          />
        </Box>
      </SafeAreaView>
    </Box>
  );
}
