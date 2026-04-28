import { useTheme } from "@/providers/theme-provider";
import { Workout } from "@/types";
import { getWorkoutDuration } from "@/utils/helpers";
import { format, formatDistanceToNow } from "date-fns";
import { useRouter } from "expo-router";
import { ChevronRightIcon } from "lucide-react-native";
import pluralize from "pluralize";
import { StyleSheet, TouchableOpacity } from "react-native";
import Box from "./box";
import Text from "./text";

export function WorkoutCard({ workout }: { workout: Workout }) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <TouchableOpacity onPress={() => router.push(`/workouts/${workout.id}`)}>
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
        <Box style={{ flex: 1 }}>
          <Box flexDirection="row" alignItems="center" gap="sm">
            <Text fontSize={16} fontWeight="600" color="foreground">
              {workout.template?.name || "Workout"}
            </Text>
            <Text color="mutedForeground">
              {workout.completed_at
                ? formatDistanceToNow(workout.completed_at, { addSuffix: true })
                : "In progress"}
            </Text>
          </Box>
          <Text color="mutedForeground" style={{ marginTop: 2 }}>
            {format(workout.started_at, "MMM, dd, yyyy")} •{" "}
            {getWorkoutDuration(workout.started_at, workout.completed_at)} •{" "}
            {workout.setsCount} {pluralize("set", workout.setsCount)}
          </Text>
        </Box>
        <ChevronRightIcon size={20} color={theme.colors.mutedForeground} />
      </Box>
    </TouchableOpacity>
  );
}

export function WorkoutCardSkeleton() {
  const theme = useTheme();

  return (
    <Box
      bg="card"
      borderRadius="lg"
      flexDirection="row"
      alignItems="center"
      p="md"
      gap="md"
    >
      <Box flex={1}>
        <Box height={18} bg="secondary" width="40%" borderRadius="md" />
        <Box
          height={16}
          bg="secondary"
          width="60%"
          borderRadius="md"
          style={{ marginTop: 4 }}
        />
      </Box>

      <ChevronRightIcon size={20} color={theme.colors.mutedForeground} />
    </Box>
  );
}
