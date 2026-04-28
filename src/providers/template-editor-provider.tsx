import { Tables } from "@/types/database.types";
import { generateUUID } from "@/utils/uuid";
import React, { createContext, useContext, useState } from "react";

export type EditorSet = {
  id: string;
  order: number;
  template_exercise_id: string;
  weight: number | null;
  reps: number | null;
  distance: number | null;
  distance_unit: Tables<"template_exercise_sets">["distance_unit"];
  duration_sec: number | null;
  weight_unit: Tables<"template_exercise_sets">["weight_unit"];
};

export type EditorExercise = {
  id: string;
  exercise_id: string;
  order: number;
  exercise: Tables<"exercises">;
  sets: EditorSet[];
};

interface TemplateEditorContextValue {
  name: string;
  setName: (name: string) => void;
  exercises: EditorExercise[];
  addExercises: (exercises: Tables<"exercises">[]) => void;
  removeExercise: (exerciseId: string) => void;
  addSet: (exerciseId: string) => void;
  updateSet: (exerciseId: string, setId: string, data: Partial<EditorSet>) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  isSaving: boolean;
  primaryButtonLabel: string;
  onSave: () => Promise<void>;
}

const TemplateEditorContext = createContext<TemplateEditorContextValue | null>(null);

export function useTemplateEditor() {
  const ctx = useContext(TemplateEditorContext);
  if (!ctx) throw new Error("useTemplateEditor must be used within TemplateEditorProvider");
  return ctx;
}

interface TemplateEditorProviderProps {
  initialName?: string;
  initialExercises?: EditorExercise[];
  primaryButtonLabel: string;
  onSave: (name: string, exercises: EditorExercise[]) => Promise<void>;
  children: React.ReactNode;
}

export default function TemplateEditorProvider({
  initialName = "",
  initialExercises = [],
  primaryButtonLabel,
  onSave: propsOnSave,
  children,
}: TemplateEditorProviderProps) {
  const [name, setName] = useState(initialName);
  const [exercises, setExercises] = useState<EditorExercise[]>(initialExercises);
  const [isSaving, setIsSaving] = useState(false);

  const addExercises = (newExercises: Tables<"exercises">[]) => {
    setExercises((prev) => {
      const orderStart = (prev[prev.length - 1]?.order ?? 0) + 1;
      return [
        ...prev,
        ...newExercises.map((exercise, index) => ({
          id: generateUUID(),
          exercise_id: exercise.id,
          order: orderStart + index,
          exercise,
          sets: [],
        })),
      ];
    });
  };

  const removeExercise = (exerciseId: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
  };

  const addSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const order = (ex.sets[ex.sets.length - 1]?.order ?? 0) + 1;
        const newSet: EditorSet = {
          id: generateUUID(),
          order,
          template_exercise_id: exerciseId,
          weight: null,
          reps: null,
          distance: null,
          distance_unit: null,
          duration_sec: null,
          weight_unit: null,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      }),
    );
  };

  const updateSet = (exerciseId: string, setId: string, data: Partial<EditorSet>) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exerciseId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...data } : s)),
            },
      ),
    );
  };

  const removeSet = (exerciseId: string, setId: string) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exerciseId
          ? ex
          : { ...ex, sets: ex.sets.filter((s) => s.id !== setId) },
      ),
    );
  };

  const onSave = async () => {
    setIsSaving(true);
    try {
      await propsOnSave(name, exercises);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TemplateEditorContext.Provider
      value={{
        name,
        setName,
        exercises,
        addExercises,
        removeExercise,
        addSet,
        updateSet,
        removeSet,
        isSaving,
        primaryButtonLabel,
        onSave,
      }}
    >
      {children}
    </TemplateEditorContext.Provider>
  );
}
