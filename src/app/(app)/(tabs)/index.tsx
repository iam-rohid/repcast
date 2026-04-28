import Box from "@/components/box";
import { RecentWorkoutsList } from "@/components/recent-workouts-list";
import { TemplatesList } from "@/components/templates-list";
import Text from "@/components/text";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useWorkoutStore } from "@/stores/workout";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { PlusIcon, ZapIcon } from "lucide-react-native";
import pluralize from "pluralize";
import React, { useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

export default function HomeScreen() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ["folders"] }),
        queryClient.refetchQueries({ queryKey: ["templates"] }),
        queryClient.refetchQueries({ queryKey: ["workouts", "recent"] }),
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      }
    >
      <Box p="lg" gap="xl">
        <WorkoutQuickStart />
        <TemplatesList />
        <RecentWorkoutsList />
      </Box>
    </ScrollView>
  );
}

function WorkoutQuickStart() {
  const theme = useTheme();
  const workoutStatus = useWorkoutStore((state) => state.status);
  const isLoaded = useWorkoutStore((state) => state.isLoaded);
  const startWorkout = useWorkoutStore((state) => state.startWorkout);
  const { session } = useAuth();
  const router = useRouter();

  if (workoutStatus === "active") {
    return (
      <Box gap="sm">
        <Text variant="sectionTitle">Active Workout</Text>
        <ActieWorkoutCard />
      </Box>
    );
  }

  return (
    <Box gap="sm">
      <Text variant="sectionTitle">Quick Start</Text>
      {isLoaded ? (
        <TouchableOpacity
          onPress={() => {
            if (session) {
              startWorkout(session.user.id);
              router.push("/active-workout");
            }
          }}
        >
          <Box
            bg="card"
            borderRadius="lg"
            flexDirection="row"
            alignItems="center"
            p="md"
            gap="md"
            borderWidth={StyleSheet.hairlineWidth}
            borderColor="border"
          >
            <Box
              width={40}
              height={40}
              alignItems="center"
              justifyContent="center"
              borderRadius="md"
              bg="secondary"
            >
              <PlusIcon size={24} color={theme.colors.foreground} />
            </Box>
            <Box flex={1}>
              <Text fontSize={16} fontWeight="600" color="foreground">
                Start Empty Workout
              </Text>
              <Text color="mutedForeground" style={{ marginTop: 2 }}>
                Start logging, no plan needed
              </Text>
            </Box>
          </Box>
        </TouchableOpacity>
      ) : (
        <Box
          bg="card"
          borderRadius="lg"
          flexDirection="row"
          alignItems="center"
          p="md"
          gap="md"
          borderWidth={StyleSheet.hairlineWidth}
          borderColor="border"
        >
          <Box
            width={40}
            height={40}
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            bg="secondary"
          ></Box>

          <Box flex={1}>
            <Box height={20} bg="secondary" width="40%" borderRadius="md" />
            <Box
              height={16}
              bg="secondary"
              width="60%"
              borderRadius="md"
              style={{ marginTop: 4 }}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}

function ActieWorkoutCard() {
  const theme = useTheme();
  const router = useRouter();
  const exercisesCount = useWorkoutStore((s) => s.exercises.length);
  const setsCount = useWorkoutStore((s) =>
    s.exercises.reduce((sum, ex) => sum + ex.sets.length, 0),
  );

  return (
    <TouchableOpacity
      onPress={() => {
        router.push("/active-workout");
      }}
    >
      <Box
        bg="card"
        borderRadius="lg"
        flexDirection="row"
        alignItems="center"
        p="md"
        gap="md"
        borderWidth={StyleSheet.hairlineWidth}
        borderColor="border"
      >
        <Box
          bg="secondary"
          width={40}
          height={40}
          alignItems="center"
          justifyContent="center"
          borderRadius="md"
        >
          <ZapIcon size={24} color={theme.colors.foreground} />
        </Box>
        <Box flex={1}>
          <Text fontSize={16} fontWeight="600" color="foreground">
            Workout
          </Text>
          <Text color="mutedForeground" style={{ marginTop: 2 }}>
            {`${exercisesCount} ${pluralize("exercise", exercisesCount)} • ${setsCount} ${pluralize("set", setsCount)}`}
          </Text>
        </Box>
      </Box>
    </TouchableOpacity>
  );
}
