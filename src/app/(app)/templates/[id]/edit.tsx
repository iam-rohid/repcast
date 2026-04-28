import {
  addTemplateExercisesAsync,
  getTemplateAsync,
  removeTemplateExerciseAsync,
  syncTemplateExerciseSetsAsync,
  updateTemplateAsync,
} from "@/api/templates";
import Box from "@/components/box";
import TemplateEditor from "@/components/template-editor";
import TemplateEditorProvider, {
  EditorExercise,
} from "@/providers/template-editor-provider";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";

type LoadedTemplate = Awaited<ReturnType<typeof getTemplateAsync>>;

export default function EditTemplateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [template, setTemplate] = useState<LoadedTemplate | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    getTemplateAsync(id).then(setTemplate);
  }, [id]);

  if (!template) {
    return (
      <Box flex={1} alignItems="center" justifyContent="center">
        <ActivityIndicator />
      </Box>
    );
  }

  const initialExercises: EditorExercise[] = template.template_exercises.map(
    (te) => ({
      id: te.id,
      exercise_id: te.exercise_id,
      order: te.order,
      exercise: te.exercise,
      sets: te.sets.map((s) => ({
        id: s.id,
        order: s.order,
        template_exercise_id: s.template_exercise_id,
        weight: s.weight,
        reps: s.reps,
        distance: s.distance,
        distance_unit: s.distance_unit,
        duration_sec: s.duration_sec,
        weight_unit: s.weight_unit,
      })),
    }),
  );

  const originalExerciseIds = new Set(template.template_exercises.map((e) => e.id));

  const handleSave = async (name: string, exercises: EditorExercise[]) => {
    const currentExerciseIds = new Set(exercises.map((e) => e.id));

    await updateTemplateAsync(id, { name });

    const toAdd = exercises.filter((e) => !originalExerciseIds.has(e.id));
    if (toAdd.length > 0) {
      await addTemplateExercisesAsync(
        id,
        toAdd.map(({ id: exId, exercise_id, order }) => ({
          id: exId,
          exercise_id,
          order,
        })),
      );
      for (const ex of toAdd) {
        await syncTemplateExerciseSetsAsync(ex.id, ex.sets);
      }
    }

    const toRemove = template.template_exercises.filter(
      (e) => !currentExerciseIds.has(e.id),
    );
    for (const ex of toRemove) {
      await removeTemplateExerciseAsync(ex.id);
    }

    const toSync = exercises.filter((e) => originalExerciseIds.has(e.id));
    for (const ex of toSync) {
      await syncTemplateExerciseSetsAsync(ex.id, ex.sets);
    }

    queryClient.invalidateQueries({ queryKey: ["templates"] });
    router.back();
  };

  return (
    <TemplateEditorProvider
      initialName={template.name}
      initialExercises={initialExercises}
      primaryButtonLabel="Update"
      onSave={handleSave}
    >
      <TemplateEditor />
    </TemplateEditorProvider>
  );
}
