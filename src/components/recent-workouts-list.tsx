import { getWorkoutsAsync } from "@/api/workouts";
import { useAuth } from "@/providers/auth-provider";
import { useInfiniteQuery } from "@tanstack/react-query";
import React from "react";
import Box from "./box";
import Text from "./text";
import { WorkoutCard, WorkoutCardSkeleton } from "./workout-card";

export function RecentWorkoutsList() {
  const { session } = useAuth();
  const workoutsQuery = useInfiniteQuery({
    queryKey: ["workouts", "recent", session?.user.id],
    queryFn: async ({ pageParam }) =>
      getWorkoutsAsync(session!.user.id, { cursor: pageParam, limit: 10 }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  return (
    <Box gap="sm">
      <Box flexDirection="row" alignItems="center" gap="md">
        <Box flex={1}>
          <Text variant="sectionTitle" numberOfLines={1}>
            Recent Workouts
          </Text>
        </Box>
      </Box>
      <Box gap="sm">
        {workoutsQuery.isPending ? (
          Array.from({ length: 5 })
            .fill(1)
            .map((_, i) => <WorkoutCardSkeleton key={i} />)
        ) : workoutsQuery.isError ? (
          <Text>{workoutsQuery.error.message}</Text>
        ) : (workoutsQuery.data.pages[0]?.workouts.length ?? 0) === 0 ? (
          <Box p="lg">
            <Text color="mutedForeground" textAlign="center">
              No templates.
            </Text>
          </Box>
        ) : (
          workoutsQuery.data.pages.map((page) =>
            page.workouts.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} />
            )),
          )
        )}
      </Box>
    </Box>
  );
}
