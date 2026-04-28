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

export const createTemplateAsync = async (
  userId: string,
  name: string,
  exercises: Pick<TablesInsert<"template_exercises">, "id" | "exercise_id" | "order">[],
) => {
  const { data: template } = await supabase
    .from("templates")
    .insert({ name, order: 1, profile_id: userId })
    .select("id")
    .limit(1)
    .single()
    .throwOnError();

  if (exercises.length > 0) {
    await supabase
      .from("template_exercises")
      .insert(exercises.map((ex) => ({ ...ex, template_id: template.id })))
      .throwOnError();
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
  exercises: Pick<TablesInsert<"template_exercises">, "id" | "exercise_id" | "order">[],
) => {
  await supabase
    .from("template_exercises")
    .insert(exercises.map((ex) => ({ ...ex, template_id: templateId })))
    .throwOnError();
};

export const removeTemplateExerciseAsync = async (templateExerciseId: string) => {
  await supabase
    .from("template_exercises")
    .delete()
    .eq("id", templateExerciseId)
    .throwOnError();
};
