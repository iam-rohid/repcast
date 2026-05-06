import { Template } from "@/types";
import { TablesInsert, TablesUpdate } from "@/types/database.types";
import { supabase } from "@/utils/supabase";

export const getTemplatesAsync = async (
  userId: string,
  args?: { folderId: string | null },
) => {
  let query = supabase
    .from("templates")
    .select("*, template_exercises(exercises(id, name, slug, profile_id))")
    .eq("profile_id", userId);

  if (args?.folderId) {
    query = query.eq("folder_id", args.folderId);
  } else {
    query = query.is("folder_id", null);
  }

  const { data } = await query
    .order("order", { ascending: true })
    .order("created_at", { ascending: false })
    .throwOnError();

  return data.map(
    ({ template_exercises, ...template }) =>
      ({
        ...template,
        exercises: template_exercises.map((exercise) => exercise.exercises),
      }) satisfies Template,
  );
};

export const getTemplateAsync = async (templateId: string) => {
  const { data } = await supabase
    .from("templates")
    .select(
      "*, template_exercises(*, exercise:exercise_id(*), sets:template_exercise_sets(*))",
    )
    .eq("id", templateId)
    .single()
    .throwOnError();
  return data;
};

type SetInput = {
  id: string;
  order: number;
  reps?: number | null;
  weight?: number | null;
  distance?: number | null;
  distance_unit?: TablesInsert<"template_exercise_sets">["distance_unit"];
  duration_sec?: number | null;
  weight_unit?: TablesInsert<"template_exercise_sets">["weight_unit"];
};

type ExerciseInput = {
  id: string;
  exercise_id: string;
  order: number;
  sets: SetInput[];
};

export const createTemplateAsync = async (
  userId: string,
  name: string,
  exercises: ExerciseInput[],
) => {
  const { data: template } = await supabase
    .from("templates")
    .insert({ name, order: 1, profile_id: userId })
    .select("id")
    .limit(1)
    .single()
    .throwOnError();

  if (exercises.length > 0) {
    console.log(exercises.map((ex) => ({
      id: ex.id,
      exercise_id: ex.exercise_id,
      order: ex.order,
      template_id: template.id,
    } satisfies TablesInsert<"template_exercises">)));
    await supabase
      .from("template_exercises")
      .insert(
        exercises.map((ex) => ({
          id: ex.id,
          exercise_id: ex.exercise_id,
          order: ex.order,
          template_id: template.id,
        } satisfies TablesInsert<"template_exercises">)),
      )
      .throwOnError();

    const allSets = exercises.flatMap((ex) =>
      ex.sets.map((s) => ({ ...s, template_exercise_id: ex.id }))
    );
    console.log(allSets);
    if (allSets.length > 0) {
      await supabase.from("template_exercise_sets").insert(allSets)
        .throwOnError();
    }
  }

  return template.id;
};

export const updateTemplateAsync = async (
  templateId: string,
  data: TablesUpdate<"templates">,
) => {
  await supabase
    .from("templates")
    .update(data)
    .eq("id", templateId)
    .throwOnError();
};

export const deleteTemplateAsync = async (templateId: string) => {
  await supabase.from("templates").delete().eq("id", templateId).throwOnError();
};

export const addTemplateExercisesAsync = async (
  templateId: string,
  exercises: Pick<
    TablesInsert<"template_exercises">,
    "id" | "exercise_id" | "order"
  >[],
) => {
  await supabase
    .from("template_exercises")
    .insert(exercises.map((ex) => ({ ...ex, template_id: templateId })))
    .throwOnError();
};

export const removeTemplateExerciseAsync = async (
  templateExerciseId: string,
) => {
  await supabase
    .from("template_exercises")
    .delete()
    .eq("id", templateExerciseId)
    .throwOnError();
};

export const addTemplateExerciseSetsAsync = async (
  sets: TablesInsert<"template_exercise_sets">[],
) => {
  if (sets.length === 0) return;
  await supabase.from("template_exercise_sets").insert(sets).throwOnError();
};

// Replaces all sets for an exercise — used during template edit to sync set changes.
export const syncTemplateExerciseSetsAsync = async (
  exerciseId: string,
  sets: Pick<
    TablesInsert<"template_exercise_sets">,
    | "id"
    | "order"
    | "reps"
    | "weight"
    | "distance"
    | "distance_unit"
    | "duration_sec"
    | "weight_unit"
  >[],
) => {
  await supabase
    .from("template_exercise_sets")
    .delete()
    .eq("template_exercise_id", exerciseId)
    .throwOnError();

  if (sets.length > 0) {
    await supabase
      .from("template_exercise_sets")
      .insert(sets.map((s) => ({ ...s, template_exercise_id: exerciseId })))
      .throwOnError();
  }
};

export const removeTemplateExerciseSetAsync = async (setId: string) => {
  await supabase
    .from("template_exercise_sets")
    .delete()
    .eq("id", setId)
    .throwOnError();
};
