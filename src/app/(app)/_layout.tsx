import NativeStackHeader from "@/components/native-stack-header";
import { useAuth } from "@/providers/auth-provider";
import { useExercisesStore } from "@/stores/exercises";
import { useWorkoutStore } from "@/stores/workout";
import { Stack } from "expo-router";
import React, { useEffect } from "react";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

export default function AppLayout() {
  const { session } = useAuth();
  const loadExercises = useExercisesStore((state) => state.load);
  const loadActiveWorkout = useWorkoutStore((state) => state.loadActiveWorkout);

  useEffect(() => {
    if (session?.user.id) {
      loadExercises(session.user.id);
      loadActiveWorkout(session.user.id);
    }
  }, [loadExercises, loadActiveWorkout, session?.user.id]);

  return (
    <Stack
      screenOptions={{
        header: (props) => <NativeStackHeader {...props} />,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="active-workout"
        options={{
          title: "Active Workout",
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen name="workouts/[id]/index" options={{ title: "Workout" }} />
      <Stack.Screen
        name="templates/create"
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="templates/[id]/edit"
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen name="login" options={{ title: "Log In" }} />
    </Stack>
  );
}
