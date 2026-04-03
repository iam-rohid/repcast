import { supabase } from "@/utils/supabase";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  GoogleSignin,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import React, { useEffect } from "react";
import { Alert } from "react-native";
import Button from "./button";

export default function SignInWithGoogleButton() {
  const handleSignInWithGoogle = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      if (isSuccessResponse(response) && response.data.idToken) {
        await supabase.auth.signInWithIdToken({
          provider: "google",
          token: response.data.idToken,
        });
      } else {
        throw new Error("Invalid response");
      }
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // Do nothing
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert("Sign in is already in progress");
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert("Play services not available or outdated");
      } else {
        Alert.alert(
          "Failed to sign in with Google",
          error instanceof Error ? error.message : "Something went wrong!",
        );
      }
    }
  };

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID,
    });
  }, []);

  return (
    <Button
      label="Sign in with Google"
      icon={(props) => <FontAwesome name="google" {...props} />}
      onPress={handleSignInWithGoogle}
    />
  );
}
