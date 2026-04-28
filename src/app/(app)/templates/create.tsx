import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import ExercisesPickerModalContent from "@/components/exercises-picker-modal";
import FullScreenLoadingModal from "@/components/full-screen-loading-modal";
import Header, { HeaderIconButton } from "@/components/header";
import Text from "@/components/text";
import TextInput from "@/components/text-input";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { Tables, TablesInsert } from "@/types/database.types";
import { supabase } from "@/utils/supabase";
import { generateUUID } from "@/utils/uuid";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  TouchableOpacity,
} from "@gorhom/bottom-sheet";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { TrashIcon, XIcon } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TemplateExercise = Omit<
  Tables<"template_exercises">,
  "template_id" | "created_at" | "updated_at"
> & {
  exercise: Tables<"exercises">;
  sets: Tables<"template_exercise_sets">[];
};

export default function CreateTemplateScreen() {
  const { session } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [exercises, setExercises] = useState<TemplateExercise[]>([]);
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const exercisesPickerModalRef = useRef<BottomSheetModal>(null);
  const queryClient = useQueryClient();

  const handleAddExercisesPress = () => {
    exercisesPickerModalRef.current?.present();
  };

  const handleAddExercises = (exercises: Tables<"exercises">[]) => {
    exercisesPickerModalRef.current?.dismiss();

    setExercises((prevExercises) => {
      const orderStart =
        (prevExercises.sort((a, b) => a.order - b.order)[
          prevExercises.length - 1
        ]?.order ?? 0) + 1;

      return [
        ...prevExercises,
        ...exercises.map(
          (exercise, index) =>
            ({
              id: generateUUID(),
              exercise_id: exercise.id,
              order: orderStart + index,
              exercise,
              sets: [],
            }) satisfies TemplateExercise,
        ),
      ];
    });
  };

  const removeExercise = (exerciseId: string) => {
    setExercises((exercises) => exercises.filter((ex) => ex.id !== exerciseId));
  };

  const onCreateTemplate = async () => {
    if (!session) return;
    if (!name.trim()) return;
    if (exercises.length === 0) return;

    setIsSaving(true);
    try {
      const { data: template } = await supabase
        .from("templates")
        .insert({ name, order: 1, profile_id: session.user.id })
        .select("id")
        .limit(1)
        .single()
        .throwOnError();

      await supabase
        .from("template_exercises")
        .insert(
          exercises.map(
            (ex) =>
              ({
                template_id: template.id,
                id: ex.id,
                exercise_id: ex.exercise_id,
                order: ex.order,
              }) satisfies TablesInsert<"template_exercises">,
          ),
        )
        .throwOnError();

      queryClient.invalidateQueries({
        queryKey: ["templates"],
      });

      router.back();
    } catch (error) {
      console.error("Failed to create template", error);
    } finally {
      setIsSaving(true);
    }
  };

  return (
    <BottomSheetModalProvider>
      <Box flex={1}>
        <Header
          title="Create Template"
          headerLeft={() => (
            <HeaderIconButton onPress={() => router.back()}>
              {(props) => <XIcon {...props} />}
            </HeaderIconButton>
          )}
          headerRight={() => (
            <Button title="Create" size="sm" onPress={onCreateTemplate} />
          )}
        />

        <FlatList
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            gap: theme.spacing.md,
          }}
          data={exercises}
          renderItem={({ item }) => (
            <TemplateExerciseCard
              exercise={item}
              onRemove={() => removeExercise(item.id)}
            />
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Box>
              <Text color="mutedForeground" textAlign="center">
                No exercises.
              </Text>
            </Box>
          }
          ListFooterComponent={
            <Box gap="md" pt="md">
              <Button
                title="Add Exercises"
                size="sm"
                onPress={handleAddExercisesPress}
              />
            </Box>
          }
          ListHeaderComponent={
            <Box gap="xl">
              <Box gap="sm">
                <Text variant="sectionTitle">Template Name</Text>
                <TextInput
                  placeholder="Template Name"
                  value={name}
                  onChangeText={setName}
                />
              </Box>
              <Box gap="sm">
                <Text variant="sectionTitle">Exercises</Text>
              </Box>
            </Box>
          }
        />

        <BottomSheetModal
          ref={exercisesPickerModalRef}
          backdropComponent={(props) => <CustomBackdrop {...props} />}
          snapPoints={["100%"]}
          enableDynamicSizing={false}
          topInset={insets.top}
          backgroundStyle={{
            backgroundColor: theme.colors.background,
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

function TemplateExerciseCard({
  exercise,
  onRemove,
}: {
  exercise: TemplateExercise;
  onRemove?: () => void;
}) {
  const theme = useTheme();

  return (
    <Box bg="card" p="md" borderRadius="lg" gap="md">
      <Box flexDirection="row" alignItems="center">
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
          onPress={onRemove}
        >
          <TrashIcon size={20} color={theme.colors.foreground} />
        </TouchableOpacity>
      </Box>
    </Box>
  );
}
