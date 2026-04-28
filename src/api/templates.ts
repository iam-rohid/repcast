import { Template } from "@/types";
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
