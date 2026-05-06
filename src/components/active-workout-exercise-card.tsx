import ExerciseCard from "@/components/exercise-card";
import { useAuth } from "@/providers/auth-provider";
import { useWorkoutStore } from "@/stores/workout";
import React from "react";

const ActiveWorkoutExerciseCard = React.memo(
  ({ exerciseIndex }: { exerciseIndex: number }) => {
    const exercise = useWorkoutStore((state) => state.exercises[exerciseIndex]);
    const addSet = useWorkoutStore((state) => state.addSet);
    const removeWorkoutExercise = useWorkoutStore(
      (state) => state.removeWorkoutExercise,
    );
    const updateSet = useWorkoutStore((state) => state.updateSet);
    const removeSet = useWorkoutStore((state) => state.removeSet);
    const data = useAuth();

    if (!exercise || !data.isAuthenticated) return null;

    return (
      <ExerciseCard
        name={exercise.exercise.name}
        inputType={exercise.exercise.input_type}
        sets={exercise.sets}
        onAddSet={() => addSet(exercise.id)}
        onRemoveExercise={() => removeWorkoutExercise(exercise.id)}
        onUpdateSet={(setId, updates) => updateSet(exercise.id, setId, updates)}
        onRemoveSet={(setId) => removeSet(exercise.id, setId)}
        distanceUnit={data.profile?.preferred_distance_unit ?? "km"}
        weightUnit={data.profile?.preferred_weight_unit ?? "kg"}
      />
    );
  },
);

ActiveWorkoutExerciseCard.displayName = "ActiveWorkoutExerciseCard";

export default ActiveWorkoutExerciseCard;
