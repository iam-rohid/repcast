import { useAuth } from "@/providers/auth-provider";
import { supabase } from "@/utils/supabase";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { User } from "@supabase/supabase-js";
import * as AppleAuthentication from "expo-apple-authentication";
import React, { useState } from "react";
import { Alert, Platform } from "react-native";
import Button from "./button";

export interface SignInWithAppleButtonProps {
  disabled?: boolean;
  onBeginSignIn?: () => void;
  onEndSignIn?: () => void;
}

const saveUserName = async (
  credential: AppleAuthentication.AppleAuthenticationCredential,
  user: User,
) => {
  if (credential.fullName) {
    const nameParts = [];
    if (credential.fullName.givenName)
      nameParts.push(credential.fullName.givenName);
    if (credential.fullName.middleName)
      nameParts.push(credential.fullName.middleName);
    if (credential.fullName.familyName)
      nameParts.push(credential.fullName.familyName);
    const fullName = nameParts.join(" ");

    await supabase.auth.updateUser({
      data: {
        name: user.user_metadata.name || fullName,
        full_name: user.user_metadata.full_name || fullName,
        given_name:
          user.user_metadata.given_name || credential.fullName.givenName,
        family_name:
          user.user_metadata.family_name || credential.fullName.familyName,
      },
    });
  }
};

export default function SignInWithAppleButton({
  disabled,
  onBeginSignIn,
  onEndSignIn,
}: SignInWithAppleButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { session } = useAuth();

  const handleSignInWithApple = async () => {
    if (isLoading || disabled) return;

    setIsLoading(true);
    onBeginSignIn?.();
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (credential.identityToken) {
        let user: User | null = null;

        if (session && session.user.is_anonymous) {
          // Try linking to the existing user
          const { error, data } = await supabase.auth.linkIdentity({
            provider: "apple",
            token: credential.identityToken,
          });
          if (!error) {
            user = data.user;
          }
        }

        if (!user) {
          const { error, data } = await supabase.auth.signInWithIdToken({
            provider: "apple",
            token: credential.identityToken,
          });
          if (error) {
            throw new Error(error.message);
          }
          user = data.user;
        }

        // Apple only provides the user's full name on the first sign-in
        // Save it to user metadata if available
        await saveUserName(credential, user);
      } else {
        throw new Error("No identityToken.");
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === "ERR_REQUEST_CANCELED") {
        // Do nothing
      } else {
        // handle other errors
        Alert.alert(
          "Failed to sign in with Apple",
          error instanceof Error ? error.message : "Something went wrong!",
        );
      }
    } finally {
      setIsLoading(false);
      onEndSignIn?.();
    }
  };

  if (Platform.OS !== "ios") {
    return null;
  }

  return (
    <Button
      title="Sign in with Apple"
      icon={(props) => <FontAwesome name="apple" {...props} />}
      onPress={handleSignInWithApple}
      disabled={disabled || isLoading}
      isLoading={isLoading}
    />
  );
}
