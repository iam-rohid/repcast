import ActiveWorkoutExerciseCard from "@/components/active-workout-exercise-card";
import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import ExercisesPickerModalContent from "@/components/exercises-picker-modal";
import Header, { HeaderIconButton } from "@/components/header";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useWorkoutStore } from "@/stores/workout";
import { Tables } from "@/types/database.types";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { XIcon } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ActiveWorkoutScreen() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const workoutStatus = useWorkoutStore((state) => state.status);
  const exerciseCount = useWorkoutStore((state) => state.exercises.length);
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const exercisesPickerModalRef = useRef<BottomSheetModal>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { session } = useAuth();

  useEffect(() => {
    if (workoutStatus !== "active") {
      router.back();
    }
  }, [router, workoutStatus]);

  const handleFinishWorkout = async () => {
    await useWorkoutStore.getState().finishWorkout();
    queryClient.invalidateQueries({ queryKey: ["workouts"] });
  };

  const handleDiscardWorkout = async () => {
    await useWorkoutStore.getState().discardWorkout();
    queryClient.invalidateQueries({ queryKey: ["workouts"] });
  };

  const handleAddExercisesPress = () => {
    exercisesPickerModalRef.current?.present();
  };

  const handleAddExercises = (exercises: Tables<"exercises">[]) => {
    exercisesPickerModalRef.current?.dismiss();
    useWorkoutStore.getState().addExercises(exercises);
  };

  const onRefresh = async () => {
    if (session?.user.id) {
      setIsRefreshing(true);
      await useWorkoutStore.getState().loadActiveWorkout(session.user.id);
      setIsRefreshing(false);
    }
  };

  return (
    <BottomSheetModalProvider>
      <Box flex={1}>
        <Header
          title="Active Workout"
          headerLeft={() => (
            <HeaderIconButton onPress={() => router.back()}>
              {(props) => <XIcon {...props} />}
            </HeaderIconButton>
          )}
          headerRight={() => (
            <Button title="Finish" size="sm" onPress={handleFinishWorkout} />
          )}
        />

        <FlatList
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            gap: theme.spacing.md,
          }}
          data={Array.from({ length: exerciseCount }, (_, i) => i)}
          renderItem={({ item }) => (
            <ActiveWorkoutExerciseCard exerciseIndex={item} />
          )}
          keyExtractor={(i) => String(i)}
          ListFooterComponent={
            <Box gap="md" pt="lg">
              <Button title="Add Exercises" onPress={handleAddExercisesPress} />

              <Button
                title="Discard Workout"
                variant="destructive"
                onPress={handleDiscardWorkout}
              />
            </Box>
          }
          onRefresh={onRefresh}
          refreshing={isRefreshing}
        />

        <BottomSheetModal
          ref={exercisesPickerModalRef}
          backdropComponent={(props) => <CustomBackdrop {...props} />}
          snapPoints={["100%"]}
          enableDynamicSizing={false}
          topInset={insets.top}
          backgroundStyle={{
            backgroundColor: theme.colors.background,
          }}
          handleIndicatorStyle={{
            backgroundColor: theme.colors.border,
          }}
        >
          <ExercisesPickerModalContent onPick={handleAddExercises} />
        </BottomSheetModal>
      </Box>
    </BottomSheetModalProvider>
  );
}
