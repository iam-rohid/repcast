import ExerciseCard from "@/components/exercise-card";
import { useWorkoutStore } from "@/stores/workout";
import React from "react";

export default function ActiveWorkoutExerciseCard({
  exerciseIndex,
}: {
  exerciseIndex: number;
}) {
  const exercise = useWorkoutStore((state) => state.exercises[exerciseIndex]);

  if (!exercise) return null;

  const store = useWorkoutStore.getState();

  return (
    <ExerciseCard
      name={exercise.exercise.name}
      inputType={exercise.exercise.input_type}
      sets={exercise.sets}
      onAddSet={() => store.addSet(exercise.id)}
      onRemoveExercise={() => store.removeWorkoutExercise(exercise.id)}
      onUpdateSet={(setId, updates) => store.updateSet(exercise.id, setId, updates)}
      onRemoveSet={(setId) => store.removeSet(exercise.id, setId)}
    />
  );
}
