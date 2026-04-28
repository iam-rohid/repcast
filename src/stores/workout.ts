import { Tables, TablesUpdate } from "@/types/database.types";
import { supabase } from "@/utils/supabase";
import { pushToQueue, startSync, stopSync } from "@/utils/sync";
import { generateUUID } from "@/utils/uuid";
import { create } from "zustand";

export interface WorkoutState {
  workoutId: string | null;
  startedAt: string | null;
  status: "idle" | "active";
  exercises: (Tables<"workout_exercises"> & {
    exercise: Pick<
      Tables<"exercises">,
      "id" | "name" | "slug" | "profile_id" | "input_type"
    >;
    sets: Tables<"workout_exercise_sets">[];
  })[];
  template: Tables<"templates"> | null;
  isLoaded: boolean;
}

export interface WorkoutActions {
  loadActiveWorkout: (userId: string) => Promise<void>;
  startWorkout: (userId: string) => void;
  finishWorkout: () => Promise<void>;
  discardWorkout: () => Promise<void>;
  addExercises: (exercises: Tables<"exercises">[]) => void;
  removeWorkoutExercise: (workoutExerciseId: string) => void;
  addSet: (
    workoutExerciseId: string,
    defaults?: Omit<
      TablesUpdate<"workout_exercise_sets">,
      "id" | "created_at" | "updated_at" | "order" | "workout_exercise_id"
    >,
  ) => void;
  removeSet: (workoutExerciseId: string, setId: string) => void;
}

export type WorkoutStore = WorkoutState & WorkoutActions;

export const initialState: WorkoutState = {
  status: "idle",
  workoutId: null,
  startedAt: null,
  exercises: [],
  template: null,
  isLoaded: true,
};

export const useWorkoutStore = create<WorkoutStore>()((set, get) => ({
  ...initialState,
  isLoaded: false,

  loadActiveWorkout: async (userId: string) => {
    const state = get();
    if (state.status === "active") {
      await stopSync();
    }

    const { data } = await supabase
      .from("workouts")
      .select(
        "*, template:template_id(*), workout_exercises(*, exercise:exercise_id(*), sets:workout_exercise_sets(*))",
      )
      .eq("profile_id", userId)
      .is("completed_at", null)
      .limit(1)
      .single();

    if (data && data.completed_at === null) {
      set({
        workoutId: data.id,
        exercises: data.workout_exercises,
        template: data.template,
        startedAt: data.started_at,
        status: "active",
        isLoaded: true,
      });

      startSync();
    } else {
      set(initialState);
    }
  },

  startWorkout: (userId) => {
    const workoutId = generateUUID();
    const now = new Date().toISOString();

    set({
      workoutId,
      startedAt: now,
      exercises: [],
      status: "active",
    });

    pushToQueue({
      table: "workouts",
      operation: "insert",
      id: undefined,
      data: {
        id: workoutId,
        profile_id: userId,
        started_at: now,
      },
    });

    startSync();
  },

  finishWorkout: async () => {
    const state = get();
    if (state.workoutId === null) return;

    pushToQueue({
      table: "workouts",
      operation: "update",
      id: state.workoutId,
      data: {
        completed_at: new Date().toISOString(),
      },
    });

    await stopSync();

    set(initialState);
  },

  discardWorkout: async () => {
    const state = get();
    if (state.workoutId === null) return;

    pushToQueue({
      table: "workouts",
      operation: "delete",
      id: state.workoutId,
      data: undefined,
    });

    await stopSync();

    set(initialState);
  },

  addExercises: (newExercises) => {
    const { exercises, workoutId } = get();

    if (!workoutId) return;

    const now = new Date().toISOString();
    const orderStart =
      (exercises.sort((a, b) => a.order - b.order)[exercises.length - 1]
        ?.order ?? 0) + 1;

    const workoutExercises = newExercises.map(
      (exercise, index) =>
        ({
          id: generateUUID(),
          created_at: now,
          updated_at: now,
          exercise_id: exercise.id,
          workout_id: workoutId,
          notes: null,
          order: orderStart + index,
          exercise,
          sets: [],
        }) satisfies WorkoutState["exercises"][number],
    );

    set({
      exercises: [...exercises, ...workoutExercises].sort(
        (a, b) => a.order - b.order,
      ),
    });

    pushToQueue({
      table: "workout_exercises",
      operation: "insert",
      data: workoutExercises.map(({ exercise, sets, ...rest }) => ({
        ...rest,
      })),
      id: undefined,
    });
  },

  removeWorkoutExercise: (workoutExerciseId: string) => {
    set((s) => ({
      exercises: s.exercises.filter((ex) => ex.id !== workoutExerciseId),
    }));

    pushToQueue({
      table: "workout_exercises",
      operation: "delete",
      id: workoutExerciseId,
      data: undefined,
    });
  },

  addSet: (workoutExerciseId, defaults) => {
    const { exercises } = get();

    const exercise = exercises.find((ex) => ex.id === workoutExerciseId);

    if (!exercise) return;

    const setId = generateUUID();
    const now = new Date().toISOString();
    console.log(exercise.sets.sort((a, b) => a.order - b.order));
    const order =
      (exercise.sets.sort((a, b) => a.order - b.order)[exercise.sets.length - 1]
        ?.order ?? 0) + 1;

    const setRow: Tables<"workout_exercise_sets"> = {
      id: setId,
      order,
      workout_exercise_id: exercise.id,
      weight: defaults?.weight ?? null,
      distance: defaults?.distance ?? null,
      reps: defaults?.reps ?? null,
      duration_sec: defaults?.duration_sec ?? null,
      distance_unit: defaults?.distance_unit ?? null,
      weight_unit: defaults?.weight_unit ?? null,
      completed_at: defaults?.completed_at ?? null,
      created_at: now,
      updated_at: now,
    };

    set({
      exercises: exercises.map((ex) =>
        ex.id === workoutExerciseId
          ? {
              ...ex,
              sets: [...ex.sets, setRow],
            }
          : ex,
      ),
    });

    pushToQueue({
      table: "workout_exercise_sets",
      operation: "insert",
      id: undefined,
      data: setRow,
    });
  },

  removeSet: (workoutExerciseId, setId) => {},
}));
