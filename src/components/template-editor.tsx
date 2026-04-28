import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import ExercisesPickerModalContent from "@/components/exercises-picker-modal";
import FullScreenLoadingModal from "@/components/full-screen-loading-modal";
import Header, { HeaderIconButton } from "@/components/header";
import Text from "@/components/text";
import TextInput from "@/components/text-input";
import { useTheme } from "@/providers/theme-provider";
import {
  EditorExercise,
  EditorSet,
  useTemplateEditor,
} from "@/providers/template-editor-provider";
import { Tables } from "@/types/database.types";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  TouchableOpacity,
} from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { TrashIcon, XIcon } from "lucide-react-native";
import React, { useRef } from "react";
import { FlatList, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type InputType = Tables<"exercises">["input_type"];
type SetField = keyof Pick<EditorSet, "reps" | "weight" | "distance" | "duration_sec">;

type Column = { label: string; field: SetField };

const COLUMNS: Record<InputType, Column[]> = {
  weight_reps: [
    { label: "Reps", field: "reps" },
    { label: "Weight", field: "weight" },
  ],
  reps_only: [{ label: "Reps", field: "reps" }],
  duration: [{ label: "Duration (s)", field: "duration_sec" }],
  distance_duration: [
    { label: "Distance", field: "distance" },
    { label: "Duration (s)", field: "duration_sec" },
  ],
  weight_duration: [
    { label: "Weight", field: "weight" },
    { label: "Duration (s)", field: "duration_sec" },
  ],
};

export default function TemplateEditor() {
  const {
    name,
    setName,
    exercises,
    addExercises,
    isSaving,
    onSave,
    primaryButtonLabel,
  } = useTemplateEditor();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const pickerRef = useRef<BottomSheetModal>(null);

  const handleAddExercises = (picked: Tables<"exercises">[]) => {
    pickerRef.current?.dismiss();
    addExercises(picked);
  };

  return (
    <BottomSheetModalProvider>
      <Box flex={1}>
        <Header
          title={primaryButtonLabel === "Create" ? "Create Template" : "Edit Template"}
          headerLeft={() => (
            <HeaderIconButton onPress={() => router.back()}>
              {(props) => <XIcon {...props} />}
            </HeaderIconButton>
          )}
          headerRight={() => (
            <Button
              title={primaryButtonLabel}
              size="sm"
              onPress={onSave}
              disabled={!name.trim() || exercises.length === 0}
            />
          )}
        />

        <FlatList
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            gap: theme.spacing.md,
          }}
          data={exercises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ExerciseCard exercise={item} />}
          ListHeaderComponent={
            <Box gap="sm" mb="md">
              <Text variant="sectionTitle">Template Name</Text>
              <TextInput
                placeholder="e.g. Push Day A"
                value={name}
                onChangeText={setName}
              />
            </Box>
          }
          ListEmptyComponent={
            <Box py="xl" alignItems="center">
              <Text color="mutedForeground">No exercises added yet.</Text>
            </Box>
          }
          ListFooterComponent={
            <Box pt="md">
              <Button
                title="Add Exercises"
                size="sm"
                variant="secondary"
                onPress={() => pickerRef.current?.present()}
              />
            </Box>
          }
        />

        <BottomSheetModal
          ref={pickerRef}
          backdropComponent={(props) => <CustomBackdrop {...props} />}
          snapPoints={["100%"]}
          enableDynamicSizing={false}
          topInset={insets.top}
          backgroundStyle={{ backgroundColor: theme.colors.background }}
          handleIndicatorStyle={{ backgroundColor: theme.colors.border }}
        >
          <ExercisesPickerModalContent onPick={handleAddExercises} />
        </BottomSheetModal>
      </Box>

      <FullScreenLoadingModal visible={isSaving} />
    </BottomSheetModalProvider>
  );
}

function ExerciseCard({ exercise }: { exercise: EditorExercise }) {
  const theme = useTheme();
  const { removeExercise, addSet } = useTemplateEditor();
  const columns = COLUMNS[exercise.exercise.input_type];

  return (
    <Box bg="card" p="md" borderRadius="lg" gap="md">
      <Box flexDirection="row" alignItems="center">
        <Box flex={1}>
          <Text fontWeight="600" color="foreground" numberOfLines={1}>
            {exercise.exercise.name}
          </Text>
        </Box>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => removeExercise(exercise.id)}
        >
          <TrashIcon size={20} color={theme.colors.foreground} />
        </TouchableOpacity>
      </Box>

      {exercise.sets.length > 0 && (
        <Box gap="xs">
          <Box flexDirection="row" gap="sm">
            <Box width={28} />
            {columns.map((col) => (
              <Box key={col.field} flex={1}>
                <Text fontSize={11} color="mutedForeground">{col.label}</Text>
              </Box>
            ))}
            <Box width={32} />
          </Box>
          {exercise.sets.map((set, i) => (
            <SetRow
              key={set.id}
              set={set}
              index={i}
              exerciseId={exercise.id}
              columns={columns}
            />
          ))}
        </Box>
      )}

      <Button
        title="Add Set"
        size="sm"
        variant="secondary"
        onPress={() => addSet(exercise.id)}
      />
    </Box>
  );
}

function SetRow({
  set,
  index,
  exerciseId,
  columns,
}: {
  set: EditorSet;
  index: number;
  exerciseId: string;
  columns: Column[];
}) {
  const theme = useTheme();
  const { updateSet, removeSet } = useTemplateEditor();

  return (
    <Box flexDirection="row" alignItems="center" gap="sm">
      <Box width={28}>
        <Text color="mutedForeground" textAlign="center">
          {index + 1}
        </Text>
      </Box>
      {columns.map((col) => (
        <Box key={col.field} flex={1}>
          <TextInput
            style={styles.setInput}
            placeholder="—"
            keyboardType="numeric"
            value={set[col.field] != null ? String(set[col.field]) : ""}
            onChangeText={(v) =>
              updateSet(exerciseId, set.id, { [col.field]: v ? Number(v) : null })
            }
          />
        </Box>
      ))}
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => removeSet(exerciseId, set.id)}
      >
        <TrashIcon size={16} color={theme.colors.mutedForeground} />
      </TouchableOpacity>
    </Box>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  setInput: {
    height: 36,
    fontSize: 13,
  },
});
