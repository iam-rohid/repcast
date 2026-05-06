import ActiveWorkoutExerciseCard from "@/components/active-workout-exercise-card";
import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import ExercisesPickerModalContent from "@/components/exercises-picker-modal";
import Header, { HeaderIconButton } from "@/components/header";
import Text from "@/components/text";
import Toast from "@/components/toast";
import WorkoutLogButtons from "@/components/workout-log-buttons";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useWorkoutStore } from "@/stores/workout";
import { Tables } from "@/types/database.types";
import { formatClockTime } from "@/utils/helpers";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { XIcon } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Alert, FlatList } from "react-native";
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
  const finishWorkout = useWorkoutStore((state) => state.finishWorkout);
  const addExercises = useWorkoutStore((state) => state.addExercises);
  const loadActiveWorkout = useWorkoutStore((state) => state.loadActiveWorkout);
  const discardWorkout = useWorkoutStore((state) => state.discardWorkout);
  const startedAt = useWorkoutStore((state) => state.startedAt);
  const template = useWorkoutStore((state) => state.template);
  const [duration, setDuration] = useState("00:00:00");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (workoutStatus !== "active") {
      router.back();
    }
  }, [router, workoutStatus]);

  useEffect(() => {
    if (!startedAt) return;
    const interval = setInterval(() => {
      const start = new Date(startedAt);
      const now = new Date();
      setDuration(formatClockTime(now.getTime() - start.getTime()));
      setNow(now);
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [startedAt]);

  const handleFinishWorkout = async () => {
    await finishWorkout();
    queryClient.invalidateQueries({ queryKey: ["workouts"] });
  };

  const handleDiscardWorkout = async () => {
    const discard = async () => {
      await discardWorkout();
      queryClient.invalidateQueries({ queryKey: ["workouts"] });
    };

    if (exerciseCount === 0) {
      discard();
      return;
    }

    Alert.alert(
      "Discard workout?",
      "Are you sure you want to discard your workout? This can not be undone.",
      [
        {
          style: "cancel",
          text: "Cancel",
        },
        {
          style: "destructive",
          text: "Discard",
          onPress: discard,
        },
      ],
    );
  };

  const handleAddExercisesPress = () => {
    exercisesPickerModalRef.current?.present();
  };

  const handleAddExercises = (exercises: Tables<"exercises">[]) => {
    exercisesPickerModalRef.current?.dismiss();
    addExercises(exercises);
  };

  const onRefresh = async () => {
    if (session?.user.id) {
      setIsRefreshing(true);
      await loadActiveWorkout(session.user.id);
      setIsRefreshing(false);
    }
  };

  return (
    <BottomSheetModalProvider>
      <Box flex={1} position="relative">
        <Header
          title={
            <Box alignItems="center" gap="xs" flex={1}>
              <Text
                color="mutedForeground"
                textTransform="uppercase"
                textAlign="center"
                fontSize={12}
              >
                Active • {duration}
              </Text>
              <Text
                fontSize={16}
                fontWeight="600"
                color="foreground"
                textAlign="center"
              >
                {template?.name || format(startedAt ?? now, "eee MMMM dd")}
              </Text>
            </Box>
          }
          headerLeft={() => (
            <HeaderIconButton onPress={() => router.back()}>
              {(props) => <XIcon {...props} />}
            </HeaderIconButton>
          )}
          headerRight={() => (
            <Button label="Finish" size="sm" onPress={handleFinishWorkout} />
          )}
        />

        <FlatList
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom:
              insets.bottom + (64 + theme.spacing.md * 2) + theme.spacing.lg,
            gap: theme.spacing.md,
          }}
          data={Array.from({ length: exerciseCount }, (_, i) => i)}
          renderItem={({ item }) => (
            <ActiveWorkoutExerciseCard exerciseIndex={item} />
          )}
          keyExtractor={(i) => String(i)}
          ListFooterComponent={
            <Box gap="md" pt="md">
              <Button
                label="Add Exercises"
                variant="outlined"
                onPress={handleAddExercisesPress}
              />
              <Button
                label="Discard Workout"
                variant="danger"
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
            backgroundColor: theme.colors.modal,
            borderTopLeftRadius: theme.borderRadii.xl,
            borderTopRightRadius: theme.borderRadii.xl,
          }}
          handleIndicatorStyle={{
            backgroundColor: theme.colors.border,
          }}
        >
          <ExercisesPickerModalContent onPick={handleAddExercises} />
        </BottomSheetModal>

        <LinearGradient
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            right: 0,
            paddingBottom: insets.bottom,
          }}
          colors={[`${theme.colors.background}00`, theme.colors.background]}
        >
          <WorkoutLogButtons />
        </LinearGradient>
      </Box>
      <Toast />
    </BottomSheetModalProvider>
  );
}
