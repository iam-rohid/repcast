import { getWorkoutAsync } from "@/api/workouts";
import Box from "@/components/box";
import Text from "@/components/text";
import { useAuth } from "@/providers/auth-provider";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";

export default function WorkoutScreen() {
  const { session } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workoutQuery = useQuery({
    queryKey: ["workout", id, session?.user.id],
    queryFn: () => getWorkoutAsync(session!.user.id, id),
  });

  if (workoutQuery.isPending) {
    return (
      <Box flex={1} alignItems="center" justifyContent="center">
        <ActivityIndicator />
      </Box>
    );
  }

  if (workoutQuery.isError) {
    return (
      <Box>
        <Text>{workoutQuery.error.message}</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Stack.Screen
        options={{ headerTitle: workoutQuery.data.template?.name || "Workout" }}
      />
      <Text>WorkoutScreen</Text>
    </Box>
  );
}
