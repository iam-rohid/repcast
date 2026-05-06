import { Tables, TablesUpdate } from "@/types/database.types";
import { supabase } from "@/utils/supabase";
import { generateUUID } from "@/utils/uuid";
import Toast from "react-native-toast-message";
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

export type WorkoutLog = ({
  sets: Pick<
    Tables<"workout_exercise_sets">,
    | "id"
    | "order"
    | "reps"
    | "weight"
    | "weight_unit"
    | "distance"
    | "distance_unit"
    | "duration_sec"
  >[];
  exercise: Tables<"exercises">;
})[];

export interface WorkoutActions {
  loadActiveWorkout: (userId: string) => Promise<void>;
  startWorkout: (userId: string) => Promise<void>;
  finishWorkout: () => Promise<void>;
  discardWorkout: () => Promise<void>;
  addExercises: (exercises: (Tables<"exercises"> & {
    sets?: Partial<
      Pick<
        Tables<"workout_exercise_sets">,
        | "id"
        | "order"
        | "reps"
        | "weight"
        | "distance"
        | "distance_unit"
        | "weight_unit"
        | "duration_sec"
        | "completed_at"
      >
    >[];
  })[]) => Promise<void>;
  removeWorkoutExercise: (workoutExerciseId: string) => Promise<void>;
  addSet: (
    workoutExerciseId: string,
    defaults?: Omit<
      TablesUpdate<"workout_exercise_sets">,
      "id" | "created_at" | "updated_at" | "order" | "workout_exercise_id"
    >,
  ) => Promise<void>;
  updateSet: (
    workoutExerciseId: string,
    setId: string,
    updates: Partial<
      Pick<
        Tables<"workout_exercise_sets">,
        "reps" | "weight" | "distance" | "duration_sec"
      >
    >,
  ) => Promise<void>;
  removeSet: (workoutExerciseId: string, setId: string) => Promise<void>;
  logWorkout: (userId: string, workout: WorkoutLog) => Promise<void>;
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
    } else {
      set(initialState);
    }
  },

  startWorkout: async (userId) => {
    const workoutId = generateUUID();
    const now = new Date().toISOString();

    set({ workoutId, startedAt: now, exercises: [], status: "active" });

    try {
      await supabase
        .from("workouts")
        .insert({ id: workoutId, profile_id: userId, started_at: now })
        .throwOnError();
    } catch {
      set(initialState);
      Toast.show({ type: "error", text1: "Couldn't start workout" });
    }
  },

  finishWorkout: async () => {
    const state = get();
    if (state.workoutId === null) return;

    try {
      await supabase
        .from("workouts")
        .update({ completed_at: new Date().toISOString() })
        .eq("id", state.workoutId)
        .throwOnError();

      set(initialState);
    } catch {
      Toast.show({
        type: "error",
        text1: "Couldn't finish workout, try again",
      });
    }
  },

  discardWorkout: async () => {
    const state = get();
    if (state.workoutId === null) return;

    try {
      await supabase
        .from("workouts")
        .delete()
        .eq("id", state.workoutId)
        .throwOnError();

      set(initialState);
    } catch {
      Toast.show({
        type: "error",
        text1: "Couldn't discard workout, try again",
      });
    }
  },

  logWorkout: async (userId, log) => {
    let { workoutId } = get();
    if (!workoutId) {
      await get().startWorkout(userId);
    }
    const { exercises } = get();

    const existingExercises = log.filter((ex) =>
      exercises.some((ex2) => ex2.exercise.id === ex.exercise.id)
    );
    const newExercises = log.filter((ex) =>
      !exercises.some((ex2) => ex2.exercise.id === ex.exercise.id)
    );
    const now = new Date().toISOString();

    if (newExercises.length > 0) {
      get().addExercises(
        newExercises.map((ex) => ({
          ...ex.exercise,
          sets: ex.sets.map((set) => ({
            ...set,
            completed_at: now,
          })),
        })),
      );
    }

    for (const existingExercise of existingExercises) {
      const workoutExercise = get().exercises.find((ex) =>
        ex.exercise.id === existingExercise.exercise.id
      );
      if (!workoutExercise) continue;
      for (const set of existingExercise.sets) {
        get().addSet(workoutExercise.id, set);
      }
    }
  },

  addExercises: async (newExercises) => {
    const { exercises, workoutId } = get();
    if (!workoutId) return;

    if (newExercises.length === 0) return;

    const now = new Date().toISOString();
    const orderStart =
      (exercises.sort((a, b) => a.order - b.order)[exercises.length - 1]
        ?.order ?? 0) + 1;

    const workoutExercises = newExercises.map(
      (exercise, index) => {
        const exId = generateUUID();
        return ({
          id: exId,
          created_at: now,
          updated_at: now,
          exercise_id: exercise.id,
          workout_id: workoutId,
          notes: null,
          order: orderStart + index,
          exercise,
          sets: exercise.sets?.map((set, i) => ({
            id: generateUUID(),
            workout_exercise_id: exId,
            created_at: now,
            updated_at: now,
            order: i + 1,
            completed_at: null,
            distance: null,
            distance_unit: null,
            duration_sec: null,
            reps: null,
            weight: null,
            weight_unit: null,
            ...set,
          })) ?? [],
        }) satisfies WorkoutState["exercises"][number];
      },
    );

    const addedIds = new Set(workoutExercises.map((e) => e.id));

    set({
      exercises: [...exercises, ...workoutExercises].sort(
        (a, b) => a.order - b.order,
      ),
    });

    try {
      const sets = workoutExercises.flatMap((ex) => ex.sets);
      await supabase
        .from("workout_exercises")
        .insert(workoutExercises.map(({ exercise, sets, ...rest }) => rest))
        .throwOnError();
      if (sets.length > 0) {
        await supabase.from("workout_exercise_sets").insert(
          sets,
        ).throwOnError();
      }
    } catch {
      set((s) => ({
        exercises: s.exercises.filter((ex) => !addedIds.has(ex.id)),
      }));
      Toast.show({ type: "error", text1: "Couldn't add exercise" });
    }
  },

  removeWorkoutExercise: async (workoutExerciseId) => {
    const removed = get().exercises.find((ex) => ex.id === workoutExerciseId);

    set((s) => ({
      exercises: s.exercises.filter((ex) => ex.id !== workoutExerciseId),
    }));

    try {
      await supabase
        .from("workout_exercises")
        .delete()
        .eq("id", workoutExerciseId)
        .throwOnError();
    } catch {
      if (removed) {
        set((s) => ({ exercises: [...s.exercises, removed] }));
      }
      Toast.show({ type: "error", text1: "Couldn't remove exercise" });
    }
  },

  addSet: async (workoutExerciseId, defaults) => {
    const { exercises } = get();
    const exercise = exercises.find((ex) => ex.id === workoutExerciseId);
    if (!exercise) return;

    const setId = generateUUID();
    const now = new Date().toISOString();
    const order = (exercise.sets.sort((a, b) => a.order - b.order)[
      exercise.sets.length - 1
    ]?.order ?? 0) + 1;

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
        ex.id === workoutExerciseId ? { ...ex, sets: [...ex.sets, setRow] } : ex
      ),
    });

    try {
      await supabase
        .from("workout_exercise_sets")
        .insert(setRow)
        .throwOnError();
    } catch {
      set((s) => ({
        exercises: s.exercises.map((ex) =>
          ex.id === workoutExerciseId
            ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
            : ex
        ),
      }));
      Toast.show({ type: "error", text1: "Couldn't add set" });
    }
  },

  updateSet: async (workoutExerciseId, setId, updates) => {
    const exercise = get().exercises.find((ex) => ex.id === workoutExerciseId);
    const original = exercise?.sets.find((s) => s.id === setId);
    if (!original) return;

    set((s) => ({
      exercises: s.exercises.map((ex) =>
        ex.id === workoutExerciseId
          ? {
            ...ex,
            sets: ex.sets.map((
              s,
            ) => (s.id === setId ? { ...s, ...updates } : s)),
          }
          : ex
      ),
    }));

    try {
      console.log(updates);
      await supabase
        .from("workout_exercise_sets")
        .update(updates)
        .eq("id", setId)
        .throwOnError();
    } catch {
      set((s) => ({
        exercises: s.exercises.map((ex) =>
          ex.id === workoutExerciseId
            ? {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? original : s)),
            }
            : ex
        ),
      }));
      Toast.show({ type: "error", text1: "Couldn't update set" });
    }
  },

  removeSet: async (workoutExerciseId, setId) => {
    const exercise = get().exercises.find((ex) => ex.id === workoutExerciseId);
    const removed = exercise?.sets.find((s) => s.id === setId);

    set((s) => ({
      exercises: s.exercises.map((ex) =>
        ex.id === workoutExerciseId
          ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
          : ex
      ),
    }));

    try {
      await supabase
        .from("workout_exercise_sets")
        .delete()
        .eq("id", setId)
        .throwOnError();
    } catch {
      if (removed) {
        set((s) => ({
          exercises: s.exercises.map((ex) =>
            ex.id === workoutExerciseId
              ? { ...ex, sets: [...ex.sets, removed] }
              : ex
          ),
        }));
      }
      Toast.show({ type: "error", text1: "Couldn't remove set" });
    }
  },
}));
