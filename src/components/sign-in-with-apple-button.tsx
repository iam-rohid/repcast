import { supabase } from "@/utils/supabase";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import * as AppleAuthentication from "expo-apple-authentication";
import React from "react";
import { Alert, Platform } from "react-native";
import Button from "./button";

export default function SignInWithAppleButton() {
  const handleSignInWithApple = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (credential.identityToken) {
        const { error, data } = await supabase.auth.signInWithIdToken({
          provider: "apple",
          token: credential.identityToken,
        });
        if (!error) {
          // Apple only provides the user's full name on the first sign-in
          // Save it to user metadata if available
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
                name: data.user.user_metadata.name || fullName,
                full_name: data.user.user_metadata.full_name || fullName,
                given_name:
                  data.user.user_metadata.given_name ||
                  credential.fullName.givenName,
                family_name:
                  data.user.user_metadata.family_name ||
                  credential.fullName.familyName,
              },
            });
          }
        }
      } else {
        throw new Error("No identityToken.");
      }
    } catch (error: any) {
      if (error.code === "ERR_REQUEST_CANCELED") {
        // Do nothing
      } else {
        // handle other errors
        Alert.alert(
          "Failed to sign in with Apple",
          error instanceof Error ? error.message : "Something went wrong!",
        );
      }
    }
  };

  if (Platform.OS !== "ios") {
    return null;
  }

  return (
    <Button
      label="Sign in with Apple"
      icon={(props) => <FontAwesome name="apple" {...props} />}
      onPress={handleSignInWithApple}
    />
  );
}
