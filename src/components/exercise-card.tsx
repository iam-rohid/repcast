import Box from "@/components/box";
import Button from "@/components/button";
import CustomBackdrop from "@/components/custom-backdrop";
import Text from "@/components/text";
import TextInput from "@/components/text-input";
import { useTheme } from "@/providers/theme-provider";
import { Tables } from "@/types/database.types";
import {
  BottomSheetModal,
  BottomSheetView,
  TouchableOpacity,
} from "@gorhom/bottom-sheet";
import { TimerPicker } from "react-native-timer-picker";
import { TrashIcon } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { StyleSheet, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type InputType = Tables<"exercises">["input_type"];
export type SetField = keyof Pick<
  SetData,
  "reps" | "weight" | "distance" | "duration_sec"
>;
export type Column = { label: string; field: SetField };

export type SetData = {
  id: string;
  reps: number | null;
  weight: number | null;
  distance: number | null;
  duration_sec: number | null;
};

export const COLUMNS: Record<InputType, Column[]> = {
  weight_reps: [
    { label: "Reps", field: "reps" },
    { label: "Weight", field: "weight" },
  ],
  reps_only: [{ label: "Reps", field: "reps" }],
  duration: [{ label: "Duration", field: "duration_sec" }],
  distance_duration: [
    { label: "Distance", field: "distance" },
    { label: "Duration", field: "duration_sec" },
  ],
  weight_duration: [
    { label: "Weight", field: "weight" },
    { label: "Duration", field: "duration_sec" },
  ],
};

export interface ExerciseCardProps {
  name: string;
  inputType: InputType;
  sets: SetData[];
  onAddSet: () => void;
  onRemoveExercise: () => void;
  onUpdateSet: (
    setId: string,
    updates: Partial<Pick<SetData, SetField>>,
  ) => void;
  onRemoveSet: (setId: string) => void;
}

export default function ExerciseCard({
  name,
  inputType,
  sets,
  onAddSet,
  onRemoveExercise,
  onUpdateSet,
  onRemoveSet,
}: ExerciseCardProps) {
  const theme = useTheme();
  const columns = COLUMNS[inputType];

  return (
    <Box bg="card" p="md" borderRadius="lg" gap="md">
      <Box flexDirection="row" alignItems="center">
        <Box flex={1}>
          <Text fontWeight="600" color="foreground" numberOfLines={1}>
            {name}
          </Text>
        </Box>
        <TouchableOpacity style={styles.iconButton} onPress={onRemoveExercise}>
          <TrashIcon size={20} color={theme.colors.foreground} />
        </TouchableOpacity>
      </Box>

      {sets.length > 0 && (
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
      )}

      <Button
        title="Add Set"
        size="sm"
        variant="secondary"
        onPress={onAddSet}
      />
    </Box>
  );
}

function SetRow({
  set,
  index,
  columns,
  onUpdate,
  onRemove,
}: {
  set: SetData;
  index: number;
  columns: Column[];
  onUpdate: (updates: Partial<Pick<SetData, SetField>>) => void;
  onRemove: () => void;
}) {
  const theme = useTheme();

  return (
    <Box flexDirection="row" alignItems="center" gap="sm">
      <Box width={28}>
        <Text color="mutedForeground" textAlign="center">
          {index + 1}
        </Text>
      </Box>
      {columns.map((col) => (
        <Box key={col.field} flex={1}>
          {col.field === "duration_sec" ? (
            <DurationInput
              value={set.duration_sec}
              onChange={(v) => onUpdate({ duration_sec: v })}
            />
          ) : (
            <TextInput
              style={styles.setInput}
              keyboardType="numeric"
              value={set[col.field] != null ? String(set[col.field]) : ""}
              onChangeText={(v) =>
                onUpdate({ [col.field]: v ? Number(v) : null })
              }
            />
          )}
        </Box>
      ))}
      <TouchableOpacity style={styles.iconButton} onPress={onRemove}>
        <TrashIcon size={16} color={theme.colors.mutedForeground} />
      </TouchableOpacity>
    </Box>
  );
}

// ── Duration helpers ──────────────────────────────────────────────────────────

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatDuration(totalSec: number | null): string {
  if (!totalSec) return "";
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// ── Duration input ────────────────────────────────────────────────────────────

type HMS = { hours: number; minutes: number; seconds: number };

function secondsToHMS(totalSec: number): HMS {
  return {
    hours: Math.floor(totalSec / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

function DurationInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const modalRef = useRef<BottomSheetModal>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [draft, setDraft] = useState<HMS>({ hours: 0, minutes: 0, seconds: 0 });

  const open = () => {
    setDraft(secondsToHMS(value ?? 0));
    setPickerKey((k) => k + 1);
    modalRef.current?.present();
  };

  const confirm = () => {
    const total = draft.hours * 3600 + draft.minutes * 60 + draft.seconds;
    onChange(total || null);
    modalRef.current?.dismiss();
  };

  return (
    <>
      <TouchableOpacity
        onPress={open}
        style={[
          styles.setInput,
          styles.durationButton,
          {
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadii.md,
            paddingHorizontal: theme.spacing.md,
          },
        ]}
      >
        <Text
          style={{
            fontSize: 13,
            color: value ? theme.colors.foreground : theme.colors.mutedForeground,
          }}
        >
          {formatDuration(value)}
        </Text>
      </TouchableOpacity>

      <BottomSheetModal
        ref={modalRef}
        enableDynamicSizing
        backdropComponent={(props) => <CustomBackdrop {...props} />}
        backgroundStyle={{ backgroundColor: theme.colors.background }}
        handleIndicatorStyle={{ backgroundColor: theme.colors.border }}
      >
        <BottomSheetView>
          <Box py="md" px="lg" alignItems="center">
            <Text style={{ fontSize: 16, fontWeight: "600", color: theme.colors.foreground }}>
              Duration
            </Text>
          </Box>

          <TimerPicker
            key={pickerKey}
            initialValue={draft}
            hideDays
            padHoursWithZero
            padMinutesWithZero
            padSecondsWithZero
            onDurationChange={setDraft}
            styles={{
              backgroundColor: theme.colors.background,
              pickerItem: { fontSize: 22, color: theme.colors.foreground },
              pickerLabel: { fontSize: 18, color: theme.colors.foreground },
              pickerContainer: { backgroundColor: theme.colors.background },
              theme: colorScheme === "dark" ? "dark" : "light",
            }}
          />

          <Box
            px="lg"
            pt="sm"
            style={{ paddingBottom: insets.bottom + theme.spacing.md }}
          >
            <Button title="Done" onPress={confirm} />
          </Box>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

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
  durationButton: {
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  pickerSheet: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
