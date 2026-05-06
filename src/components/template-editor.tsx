import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import ExerciseCard from "@/components/exercise-card";
import ExercisesPickerModalContent from "@/components/exercises-picker-modal";
import FullScreenLoadingModal from "@/components/full-screen-loading-modal";
import Header, { HeaderIconButton } from "@/components/header";
import Text from "@/components/text";
import TextInput from "@/components/text-input";
import { useTemplateEditor } from "@/providers/template-editor-provider";
import { useTheme } from "@/providers/theme-provider";
import { Tables } from "@/types/database.types";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { XIcon } from "lucide-react-native";
import React, { useRef } from "react";
import { FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TemplateEditor() {
  const {
    name,
    setName,
    exercises,
    addExercises,
    removeExercise,
    addSet,
    updateSet,
    removeSet,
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
          title={
            primaryButtonLabel === "Create"
              ? "Create Template"
              : "Edit Template"
          }
          headerLeft={() => (
            <HeaderIconButton onPress={() => router.back()}>
              {(props) => <XIcon {...props} />}
            </HeaderIconButton>
          )}
          headerRight={() => (
            <Button
              label={primaryButtonLabel}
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
          renderItem={({ item }) => (
            <ExerciseCard
              name={item.exercise.name}
              inputType={item.exercise.input_type}
              sets={item.sets}
              onAddSet={() => addSet(item.id)}
              onRemoveExercise={() => removeExercise(item.id)}
              onUpdateSet={(setId, updates) =>
                updateSet(item.id, setId, updates)
              }
              onRemoveSet={(setId) => removeSet(item.id, setId)}
            />
          )}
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
                label="Add Exercises"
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
          backgroundStyle={{
            backgroundColor: theme.colors.modal,
            borderTopLeftRadius: theme.borderRadii.xl,
            borderTopRightRadius: theme.borderRadii.xl,
          }}
          handleIndicatorStyle={{
            backgroundColor: theme.colors.border,
          }}
        >
          <ExercisesPickerModalContent onPick={handleAddExercises} />
        </BottomSheetModal>
      </Box>

      <FullScreenLoadingModal visible={isSaving} />
    </BottomSheetModalProvider>
  );
}
