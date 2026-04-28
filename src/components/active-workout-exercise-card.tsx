import { useTheme } from "@/providers/theme-provider";
import { useWorkoutStore } from "@/stores/workout";
import { Tables } from "@/types/database.types";
import { TrashIcon } from "lucide-react-native";
import React from "react";
import { TouchableOpacity } from "react-native";
import Box from "./box";
import Button from "./button";
import Text from "./text";

export default function ActiveWorkoutExerciseCard({
  exerciseIndex,
}: {
  exerciseIndex: number;
}) {
  const theme = useTheme();
  const exercise = useWorkoutStore((state) => state.exercises[exerciseIndex]);

  const handleAddSet = () => {
    useWorkoutStore.getState().addSet(exercise.id);
  };

  const handleRemoveExercise = () => {
    useWorkoutStore.getState().removeWorkoutExercise(exercise.id);
  };

  if (!exercise) return null;

  return (
    <Box bg="card" p="md" borderRadius="lg" gap="md">
      <Box flexDirection="row">
        <Box flex={1}>
          <Text fontWeight="600" color="foreground" numberOfLines={1}>
            {exercise.exercise.name}
          </Text>
        </Box>
        <TouchableOpacity
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
          }}
          onPress={handleRemoveExercise}
        >
          <TrashIcon size={20} color={theme.colors.foreground} />
        </TouchableOpacity>
      </Box>
      <Box>
        {exercise.sets.length === 0 ? (
          <Text color="mutedForeground">No sets.</Text>
        ) : (
          exercise.sets.map((set, i) => (
            <SetRow key={set.id} set={set} index={i} />
          ))
        )}
      </Box>
      <Button
        title="Add Set"
        size="sm"
        variant="secondary"
        onPress={handleAddSet}
      />
    </Box>
  );
}

function SetRow({
  set,
  index,
}: {
  set: Tables<"workout_exercise_sets">;
  index: number;
}) {
  return (
    <Box flexDirection="row" alignItems="center">
      <Box width={32}>
        <Text color="mutedForeground" numberOfLines={1}>
          {index + 1}
        </Text>
      </Box>
      <Box flex={1}>
        <Text>
          {set.weight} x {set.reps}
        </Text>
      </Box>
    </Box>
  );
}
