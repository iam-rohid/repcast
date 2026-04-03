import Button from "@/components/button";
import { supabase } from "@/utils/supabase";
import React from "react";
import { Text, View } from "react-native";

export default function ScreenOne() {
  return (
    <View>
      <Text>ScreenOne</Text>
      <Button label="Sign Out" onPress={() => supabase.auth.signOut()} />
    </View>
  );
}
