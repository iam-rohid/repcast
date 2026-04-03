import Box from "@/components/box";
import Button from "@/components/button";
import SignInWithAppleButton from "@/components/sign-in-with-apple-button";
import SignInWithGoogleButton from "@/components/sign-in-with-google-button";
import Text from "@/components/text";
import { supabase } from "@/utils/supabase";
import React, { useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignInScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSigningInAnonymously, setIsSigningInAnonymously] = useState(false);

  const handleSignInAnonymously = async () => {
    if (isLoading) return;

    setIsLoading(true);
    setIsSigningInAnonymously(true);
    try {
      await supabase.auth.signInAnonymously();
    } catch (error: any) {
      Alert.alert(
        "Failed to continue as guest",
        error instanceof Error ? error.message : "Something went wrong!",
      );
    } finally {
      setIsLoading(false);
      setIsSigningInAnonymously(false);
    }
  };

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
          <Box flexDirection="row" alignItems="center" gap="lg" my="md" px="lg">
            <Box height={1} flex={1} backgroundColor="border" />
            <Text color="mutedForeground" textTransform="uppercase">
              OR
            </Text>
            <Box height={1} flex={1} backgroundColor="border" />
          </Box>
          <Button
            variant="outlined"
            title="Continue as Guest"
            onPress={handleSignInAnonymously}
            disabled={isLoading || isSigningInAnonymously}
            isLoading={isSigningInAnonymously}
          />
        </Box>
      </SafeAreaView>
    </Box>
  );
}
