import { Tables } from "./database.types";

export type Template = Tables<"templates"> & {
  exercises: Pick<Tables<"exercises">, "id" | "name" | "slug" | "profile_id">[];
};
export type Workout = Tables<"workouts"> & {
  setsCount: number;
  template: Pick<Tables<"templates">, "id" | "name"> | null;
};
