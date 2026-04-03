import SignInWithAppleButton from "@/components/sign-in-with-apple-button";
import SignInWithGoogleButton from "@/components/sign-in-with-google-button";
import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignInScreen() {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }}></ScrollView>

      <SafeAreaView edges={["left", "right", "bottom"]}>
        <View style={{ padding: 12, gap: 12 }}>
          <SignInWithGoogleButton />
          <SignInWithAppleButton />
        </View>
      </SafeAreaView>
    </View>
  );
}
