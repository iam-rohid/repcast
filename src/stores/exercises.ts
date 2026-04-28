import { Tables } from "@/types/database.types";
import { supabase } from "@/utils/supabase";
import { generateUUID } from "@/utils/uuid";
import Fuse from "fuse.js";
import { create } from "zustand";

export interface ExercisesState {
  exercises: Tables<"exercises">[];
  aliases: Tables<"exercise_aliases">[];
  fuse: Fuse<Tables<"exercises">> | null;
  isLoaded: boolean;
}

export interface ExercisesActions {
  load: (userId: string) => Promise<void>;
  resolve: (input: string) => {
    type: "auto" | "disambiguate" | "no_match";
    exercise?: Tables<"exercises">;
    options?: Tables<"exercises">[];
    showConfirm?: boolean;
  };
  search: (text: string) => Tables<"exercises">[];
  recordAlias: (alias: string, exerciseId: string, userId: string) => void;
}

export type ExercisesStore = ExercisesState & ExercisesActions;

export const useExercisesStore = create<ExercisesStore>()((set, get) => ({
  exercises: [],
  aliases: [],
  fuse: null,
  isLoaded: false,
  lastLoadedAt: null,

  load: async (userId) => {
    const [{ data: exercises }, { data: aliases }] = await Promise.all([
      supabase
        .from("exercises")
        .select("*")
        .or(`profile_id.is.null,profile_id.eq.${userId}`),
      supabase.from("exercise_aliases").select("*").eq("profile_id", userId),
    ]);

    const fuse = new Fuse(exercises ?? [], {
      keys: ["name"],
      threshold: 0.4,
      distance: 100,
      includeScore: true,
    });

    set({
      exercises: exercises ?? [],
      aliases: aliases ?? [],
      fuse,
      isLoaded: true,
    });
  },

  resolve: (input) => {
    const { aliases, fuse, exercises } = get();
    const normalized = input.toLowerCase().trim();

    // 1. Check aliases — grouped by alias text, ranked by use_count
    const aliasMatches = aliases
      .filter((a) => a.alias === normalized)
      .sort((a, b) => b.use_count - a.use_count);

    if (aliasMatches.length === 1) {
      const exercise = exercises.find(
        (e) => e.id === aliasMatches[0].exercise_id,
      );
      if (exercise) {
        return { type: "auto", exercise, showConfirm: true };
      }
    }

    if (aliasMatches.length > 1) {
      // Multiple aliases — check if top is dominant
      const [first, second] = aliasMatches;
      const ratio = second.use_count / first.use_count;

      const options = aliasMatches
        .map((a) => exercises.find((e) => e.id === a.exercise_id)!)
        .filter(Boolean);

      if (ratio < 0.3) {
        return { type: "auto", exercise: options[0], showConfirm: true };
      }

      return { type: "disambiguate", options: options.slice(0, 3) };
    }

    // 2. No alias match — fuzzy search
    if (!fuse) return { type: "no_match" };

    const results = fuse.search(normalized);

    if (results.length === 0) {
      return { type: "no_match" };
    }

    if (results[0].score! < 0.2) {
      return {
        type: "auto",
        exercise: results[0].item,
        showConfirm: true,
      };
    }

    return {
      type: "disambiguate",
      options: results.slice(0, 3).map((r) => r.item),
    };
  },

  search: (query) => {
    const { fuse, exercises } = get();
    const trimmed = query.trim();

    // Empty query — return all, grouped by category
    if (!trimmed) return exercises;

    // Fuzzy search — return all reasonable matches, no cutoff logic
    if (!fuse) return [];

    return fuse.search(trimmed, { limit: 40 }).map((r) => r.item);
  },

  recordAlias: (alias, exerciseId, userId) => {
    const normalized = alias.toLowerCase().trim();

    set((s) => {
      const existing = s.aliases.find(
        (a) => a.alias === normalized && a.exercise_id === exerciseId,
      );

      if (existing) {
        // Bump count
        return {
          aliases: s.aliases.map((a) =>
            a.alias === normalized && a.exercise_id === exerciseId
              ? {
                  ...a,
                  use_count: a.use_count + 1,
                  last_used_at: new Date().toISOString(),
                }
              : a,
          ),
        };
      }

      const now = new Date().toISOString();

      // New alias
      return {
        aliases: [
          ...s.aliases,
          {
            id: generateUUID(),
            created_at: now,
            updated_at: now,
            alias: normalized,
            exercise_id: exerciseId,
            use_count: 1,
            last_used_at: now,
            profile_id: userId,
          },
        ],
      };
    });

    // Sync to Supabase in background
    supabase
      .from("exercise_aliases")
      .upsert(
        {
          profile_id: userId,
          exercise_id: exerciseId,
          alias: normalized,
          use_count:
            get().aliases.find(
              (a) => a.alias === normalized && a.exercise_id === exerciseId,
            )?.use_count ?? 1,
          last_used_at: new Date().toISOString(),
        },
        { onConflict: "profile_id, exercise_id, alias" },
      )
      .then(); // fire and forget
  },
}));
