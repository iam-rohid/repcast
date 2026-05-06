import Box from "@/components/box";
import Button from "@/components/button";
import Text from "@/components/text";
import { useTheme } from "@/providers/theme-provider";
import { Tables } from "@/types/database.types";
import { TouchableOpacity } from "@gorhom/bottom-sheet";
import { PlusIcon, TrashIcon } from "lucide-react-native";
import React, { useMemo } from "react";
import SetRow, { Column, InputType, SetData, SetField } from "./set-row";

export interface ExerciseCardProps {
  name: string;
  inputType: InputType;
  sets: SetData[];
  onAddSet: () => void;
  onRemoveExercise?: () => void;
  onUpdateSet: (
    setId: string,
    updates: Partial<Pick<SetData, SetField>>,
  ) => void;
  onRemoveSet: (setId: string) => void;
  distanceUnit: Tables<"profiles">["preferred_distance_unit"];
  weightUnit: Tables<"profiles">["preferred_weight_unit"];
}

const ExerciseCard = React.memo(
  ({
    name,
    inputType,
    sets,
    onAddSet,
    onRemoveExercise,
    onUpdateSet,
    onRemoveSet,
    distanceUnit,
    weightUnit,
  }: ExerciseCardProps) => {
    const theme = useTheme();

    const columns = useMemo((): Column[] => {
      const reps: Column = { field: "reps", label: "Reps" };
      const weight: Column = {
        field: "weight",
        label: `Weight (${sets[0]?.weight_unit ?? weightUnit})`,
      };
      const distance: Column = {
        field: "distance",
        label: `Distance (${sets[0]?.distance_unit ?? distanceUnit})`,
      };
      const duration: Column = { field: "duration_sec", label: "Duration" };

      switch (inputType) {
        case "weight_reps":
          return [reps, weight];
        case "reps_only":
          return [reps];
        case "duration":
          return [duration];
        case "distance_duration":
          return [distance, duration];
        case "weight_duration":
          return [weight, duration];
      }
    }, [distanceUnit, inputType, sets, weightUnit]);

    return (
      <Box
        bg="card"
        p="md"
        borderRadius="lg"
        gap="md"
        borderWidth={1}
        borderColor="border"
      >
        <Box flexDirection="row" alignItems="center">
          <Box flex={1}>
            <Text fontWeight="600" color="foreground" numberOfLines={1}>
              {name}
            </Text>
          </Box>
          {onRemoveExercise ? (
            <TouchableOpacity
              style={{
                width: 32,
                height: 32,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={onRemoveExercise}
            >
              <TrashIcon size={20} color={theme.colors.foreground} />
            </TouchableOpacity>
          ) : null}
        </Box>

        {sets.length > 0 ? (
          <Box gap="xs">
            <Box flexDirection="row" gap="sm">
              <Box width={28} />
              {columns.map((col) => (
                <Box key={col.field} flex={1}>
                  <Text fontSize={11} color="mutedForeground">
                    {col.label}
                  </Text>
                </Box>
              ))}
              <Box width={32} />
            </Box>
            {sets.map((set, i) => (
              <SetRow
                key={set.id}
                set={set}
                index={i}
                columns={columns}
                onUpdate={(updates) => onUpdateSet(set.id, updates)}
                onRemove={() => onRemoveSet(set.id)}
              />
            ))}
          </Box>
        ) : (
          <Box alignItems="center" justifyContent="center">
            <Text textAlign="center" color="mutedForeground">
              No sets.
            </Text>
          </Box>
        )}

        <Button
          label="Add Set"
          size="sm"
          variant="secondary"
          onPress={onAddSet}
          icon={(props) => <PlusIcon {...props} />}
        />
      </Box>
    );
  },
);

ExerciseCard.displayName = "ExerciseCard";

export default ExerciseCard;
