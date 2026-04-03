import { useAuth } from "@/providers/auth-provider";
import { supabase } from "@/utils/supabase";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  GoogleSignin,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { User } from "@supabase/supabase-js";
import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import Button from "./button";

export interface SignInWithGoogleButtonProps {
  disabled?: boolean;
  onBeginSignIn?: () => void;
  onEndSignIn?: () => void;
}

export default function SignInWithGoogleButton({
  disabled,
  onBeginSignIn,
  onEndSignIn,
}: SignInWithGoogleButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { session } = useAuth();

  const handleSignInWithGoogle = async () => {
    if (isLoading || disabled) return;

    setIsLoading(true);
    onBeginSignIn?.();

    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      if (isSuccessResponse(response) && response.data.idToken) {
        let user: User | null = null;

        if (session && session.user.is_anonymous) {
          // Try linking to the existing user
          const { error, data } = await supabase.auth.linkIdentity({
            provider: "google",
            token: response.data.idToken,
          });
          if (!error) {
            user = data.user;
          }
        }

        if (!user) {
          const { error } = await supabase.auth.signInWithIdToken({
            provider: "google",
            token: response.data.idToken,
          });
          if (error) {
            throw new Error(error.message);
          }
        }
      }
    } catch (error: any) {
      console.error(error);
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
    } finally {
      setIsLoading(false);
      onEndSignIn?.();
    }
  };

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID,
    });
  }, []);

  return (
    <Button
      title="Sign in with Google"
      icon={(props) => <FontAwesome name="google" {...props} />}
      onPress={handleSignInWithGoogle}
      style={{
        backgroundColor: "#1974E8",
      }}
      titleStyle={{ color: "#FFFFFF" }}
      iconColor="#FFFFFF"
      disabled={disabled || isLoading}
      isLoading={isLoading}
    />
  );
}
