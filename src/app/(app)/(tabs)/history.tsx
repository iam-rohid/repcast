import { getWorkoutsAsync } from "@/api/workouts";
import Box from "@/components/box";
import Text from "@/components/text";
import { WorkoutCard, WorkoutCardSkeleton } from "@/components/workout-card";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { ActivityIndicator } from "react-native";

export default function HistoryScreen() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const theme = useTheme();
  const { session } = useAuth();
  const workoutsQuery = useInfiniteQuery({
    queryKey: ["workouts", session?.user.id],
    queryFn: async ({ pageParam }) =>
      getWorkoutsAsync(session!.user.id, { cursor: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const onRefresh = async () => {
    setIsRefreshing(true);
    await workoutsQuery.refetch();
    setIsRefreshing(false);
  };

  return (
    <FlashList
      style={{ flex: 1 }}
      contentContainerStyle={{
        padding: theme.spacing.lg,
      }}
      data={workoutsQuery.data?.pages.flatMap((page) => page.workouts) ?? []}
      renderItem={({ item }) => <WorkoutCard workout={item} />}
      keyExtractor={(i) => i.id}
      ListEmptyComponent={() => (
        <Box gap="sm">
          {workoutsQuery.isPending ? (
            Array.from({ length: 5 })
              .fill(1)
              .map((_, i) => <WorkoutCardSkeleton key={i} />)
          ) : workoutsQuery.isError ? (
            <Text>{workoutsQuery.error.message}</Text>
          ) : (
            <Box p="lg">
              <Text color="mutedForeground" textAlign="center">
                No templates.
              </Text>
            </Box>
          )}
        </Box>
      )}
      ItemSeparatorComponent={() => <Box pt="sm" />}
      onEndReached={() => {
        if (workoutsQuery.hasNextPage && !workoutsQuery.isFetchingNextPage) {
          workoutsQuery.fetchNextPage();
        }
      }}
      ListFooterComponent={() =>
        workoutsQuery.hasNextPage ? (
          <Box height={100} alignItems="center" justifyContent="center">
            {workoutsQuery.isFetchingNextPage ? <ActivityIndicator /> : null}
          </Box>
        ) : null
      }
      onRefresh={onRefresh}
      refreshing={isRefreshing}
    />
  );
}
