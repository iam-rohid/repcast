import Box from "@/components/box";
import { RecentWorkoutsList } from "@/components/recent-workouts-list";
import { TemplatesList } from "@/components/templates-list";
import Text from "@/components/text";
import WorkoutLogButtons from "@/components/workout-log-buttons";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useWorkoutStore } from "@/stores/workout";
import { formatClockTime } from "@/utils/helpers";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRouter } from "expo-router";
import { ChevronRightIcon, PlusIcon } from "lucide-react-native";
import pluralize from "pluralize";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Toast from "react-native-toast-message";

export default function HomeScreen() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();
  const theme = useTheme();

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
    <>
      <ScrollView
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{
          paddingBottom: theme.spacing.lg + 64 + 64 + theme.spacing.lg * 2,
        }}
      >
        <Box p="lg" gap="xl">
          <WorkoutQuickStart />
          <TemplatesList />
          <RecentWorkoutsList />
        </Box>
      </ScrollView>

      <Box
        style={{
          position: "absolute",
          left: 0,
          bottom: 64 + theme.spacing.lg,
          right: 0,
        }}
      >
        <WorkoutLogButtons />
      </Box>
    </>
  );
}

function WorkoutQuickStart() {
  const [isLoading, setIsLoading] = useState(false);
  const theme = useTheme();
  const workoutStatus = useWorkoutStore((state) => state.status);
  const isLoaded = useWorkoutStore((state) => state.isLoaded);
  const startWorkout = useWorkoutStore((state) => state.startWorkout);
  const { session } = useAuth();
  const router = useRouter();

  const handleStartWorkout = async () => {
    if (!session) return;
    try {
      setIsLoading(true);
      await startWorkout(session.user.id);
      router.push("/active-workout");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to start workout",
        text2: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (workoutStatus === "active") {
    return <ActieWorkoutCard />;
  }

  return (
    <TouchableOpacity
      style={{
        backgroundColor: theme.colors.accent,
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.lg,
        borderRadius: theme.borderRadii.lg,
        justifyContent: "center",
        boxShadow: `rgba(255, 255, 255, 0.25) 0px 1px 0px inset, rgba(30, 40, 120, 0.25) 0px 1px 2px`,
      }}
      activeOpacity={0.7}
      onPress={handleStartWorkout}
      disabled={!isLoaded || isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color={theme.colors.accentForeground} />
      ) : (
        <>
          <PlusIcon size={24} color={theme.colors.accentForeground} />
          <Text
            color="accentForeground"
            fontSize={18}
            fontWeight="600"
            textAlign="center"
          >
            Start workout
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

function ActieWorkoutCard() {
  const theme = useTheme();
  const router = useRouter();
  const startedAt = useWorkoutStore((state) => state.startedAt);
  const exercisesCount = useWorkoutStore((s) => s.exercises.length);
  const setsCount = useWorkoutStore((s) =>
    s.exercises.reduce((sum, ex) => sum + ex.sets.length, 0),
  );
  const [now, setNow] = useState(() => new Date());
  const template = useWorkoutStore((state) => state.template);
  const [duration, setDuration] = useState("00:00:00");
  const ringPulse = useSharedValue(1);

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

  useEffect(() => {
    ringPulse.value = withRepeat(withTiming(0, { duration: 1000 }), -1, true);
  }, [ringPulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(ringPulse.value, [1, 0], [1, 0.6]),
      },
    ],
  }));

  return (
    <TouchableOpacity
      style={{
        backgroundColor: theme.colors.accent,
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.lg,
        borderRadius: theme.borderRadii.lg,
        boxShadow: `rgba(255, 255, 255, 0.25) 0px 1px 0px inset, rgba(30, 40, 120, 0.25) 0px 1px 2px`,
      }}
      activeOpacity={0.7}
      onPress={() => router.push("/active-workout")}
    >
      <Box
        width={32}
        height={32}
        alignItems="center"
        justifyContent="center"
        position="relative"
      >
        <Box bg="accentForeground" width={16} height={16} borderRadius="full" />
        <Animated.View
          style={[
            {
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              borderWidth: 1,
              borderColor: theme.colors.accentForeground,
              borderRadius: 999,
            },
            ringStyle,
          ]}
        />
      </Box>
      <Box flex={1} gap="xs">
        <Text
          color="accentForeground"
          textTransform="uppercase"
          fontSize={12}
          numberOfLines={1}
          fontWeight="500"
        >
          IN PROGRESS • {duration}
        </Text>
        <Text
          color="accentForeground"
          fontSize={18}
          fontWeight="700"
          numberOfLines={1}
        >
          {template?.name || format(startedAt ?? now, "eee MMMM dd")}
        </Text>
        <Text
          color="accentForeground"
          numberOfLines={1}
          fontSize={12}
          fontWeight="500"
        >
          {exercisesCount} {pluralize("exercise", exercisesCount)} • {setsCount}{" "}
          {pluralize("set", setsCount)}
        </Text>
      </Box>

      <Box
        width={36}
        height={36}
        alignItems="center"
        justifyContent="center"
        borderRadius="full"
        style={{
          backgroundColor: `rgba(255,255,255,0.1)`,
        }}
      >
        <ChevronRightIcon size={24} color={theme.colors.accentForeground} />
      </Box>
    </TouchableOpacity>
  );
}
