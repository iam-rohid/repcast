import Box from "@/components/box";
import Button from "@/components/button";
import SignInWithAppleButton from "@/components/sign-in-with-apple-button";
import SignInWithGoogleButton from "@/components/sign-in-with-google-button";
import Text from "@/components/text";
import { useAuth } from "@/providers/auth-provider";
import { supabase } from "@/utils/supabase";
import React from "react";

export default function ScreenOne() {
  const { session } = useAuth();

  return (
    <Box>
      <Text>ScreenOne</Text>
      {!session || session.user.is_anonymous ? (
        <>
          <SignInWithGoogleButton />
          <SignInWithAppleButton />
        </>
      ) : (
        <Button
          variant="destructive"
          title="Sign Out"
          onPress={() => supabase.auth.signOut()}
        />
      )}
    </Box>
  );
}
