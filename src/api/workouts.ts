import { Workout } from "@/types";
import { supabase } from "@/utils/supabase";

export const getWorkoutsAsync = async (
  userId: string,
  args?: {
    limit?: number;
    cursor?: number;
  },
) => {
  const limit = args?.limit ?? 20;
  const cursor = args?.cursor ?? 0;
  const rangeStart = cursor * limit;
  const rangeEnd = rangeStart + limit - 1;

  let query = supabase
    .from("workouts")
    .select(
      "*, workout_exercises(workout_exercise_sets(count)), template:templates(id, name)",
      { count: "exact" },
    )
    .eq("profile_id", userId)
    .not("completed_at", "is", null)
    .order("started_at", { ascending: false })
    .range(rangeStart, rangeEnd);

  const { data, count } = await query.throwOnError();

  const workouts = data.map(
    ({ workout_exercises, template, ...workout }) =>
      ({
        ...workout,
        template,
        setsCount: workout_exercises.reduce(
          (prev, curr) => prev + (curr.workout_exercise_sets[0]?.count ?? 0),
          0,
        ),
      }) satisfies Workout,
  );

  return {
    workouts,
    nextCursor: rangeEnd + 1 < (count ?? 0) ? cursor + 1 : null,
  };
};

export const getActiveWorkout = async (userId: string) => {
  const { data } = await supabase
    .from("workouts")
    .select(
      "*, template:template_id(*), workout_exercises(*, exercise:exercise_id(*), sets:workout_exercise_sets(*))",
    )
    .eq("profile_id", userId)
    .is("completed_at", null)
    .limit(1)
    .single()
    .throwOnError();
  return data;
};

export const getWorkoutAsync = async (userId: string, workoutId: string) => {
  const { data } = await supabase
    .from("workouts")
    .select(
      "*, template:template_id(*), workout_exercises(*, exercise:exercise_id(*), sets:workout_exercise_sets(*))",
    )
    .eq("profile_id", userId)
    .eq("id", workoutId)
    .not("completed_at", "is", null)
    .limit(1)
    .single()
    .throwOnError();
  return data;
};

export const startEmptyWorkout = async (args: { userId: string }) => {
  const { data } = await supabase
    .from("workouts")
    .insert({
      profile_id: args.userId,
    })
    .select("id")
    .limit(1)
    .single()
    .throwOnError();

  return data.id;
};
