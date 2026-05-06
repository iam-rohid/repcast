import { useTheme } from "@/providers/theme-provider";
import { Tables } from "@/types/database.types";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { TrashIcon } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TimerPicker } from "react-native-timer-picker";
import Box from "./box";
import Button from "./button";
import CustomBackdrop from "./custom-backdrop";
import Text from "./text";
import TextInput from "./text-input";

export type InputType = Tables<"exercises">["input_type"];

export type SetField = keyof Pick<
  SetData,
  "reps" | "weight" | "distance" | "duration_sec"
>;
export type Column = { label: string; field: SetField };

export type SetData = Pick<
  Tables<"workout_exercise_sets">,
  | "id"
  | "reps"
  | "weight"
  | "distance"
  | "duration_sec"
  | "distance_unit"
  | "weight_unit"
>;

export interface SetRowProps {
  set: SetData;
  index: number;
  columns: Column[];
  onUpdate: (updates: Partial<Pick<SetData, SetField>>) => void;
  onRemove: () => void;
}

const SetRow = React.memo(
  ({ set, index, columns, onUpdate, onRemove }: SetRowProps) => {
    const theme = useTheme();

    return (
      <Box flexDirection="row" alignItems="center" gap="sm">
        <Box width={28}>
          <Text color="mutedForeground" textAlign="center">
            {index + 1}
          </Text>
        </Box>
        {columns.map((col) => (
          <SetInputCell
            col={col}
            set={set}
            key={col.field}
            onChange={(v) => onUpdate({ [col.field]: v })}
          />
        ))}
        <TouchableOpacity style={styles.iconButton} onPress={onRemove}>
          <TrashIcon size={16} color={theme.colors.mutedForeground} />
        </TouchableOpacity>
      </Box>
    );
  },
);

SetRow.displayName = "SetRow";

export default SetRow;

interface SetInputCellProps {
  col: Column;
  set: SetData;
  onChange: (value: number | null) => void;
}

function SetInputCell({ col, set, onChange }: SetInputCellProps) {
  const [tempValue, setTempValue] = useState(() =>
    set[col.field] != null ? String(set[col.field]) : "",
  );
  const timeoutRef = useRef<number>(null);

  const handleChangeText = (text: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setTempValue(text);

    timeoutRef.current = setTimeout(() => {
      if (!text.trim()) {
        onChange(null);
        return;
      }

      const value = Number(text);

      if (isNaN(value)) {
        onChange(null);
        return;
      }

      onChange(value);
    }, 300);
  };

  return (
    <Box flex={1}>
      {col.field === "duration_sec" ? (
        <DurationInput value={set.duration_sec} onChange={onChange} />
      ) : (
        <TextInput
          style={styles.setInput}
          keyboardType="numeric"
          value={tempValue}
          onChangeText={handleChangeText}
        />
      )}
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

export interface DurationInputProps {
  value: number | null;
  onChange: (v: number | null) => void;
}

function DurationInput({ value, onChange }: DurationInputProps) {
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
            color: value
              ? theme.colors.foreground
              : theme.colors.mutedForeground,
          }}
        >
          {formatDuration(value)}
        </Text>
      </TouchableOpacity>

      <BottomSheetModal
        ref={modalRef}
        enableDynamicSizing
        backdropComponent={(props) => <CustomBackdrop {...props} />}
        backgroundStyle={{
          backgroundColor: theme.colors.background,
          borderTopLeftRadius: theme.borderRadii.xl,
          borderTopRightRadius: theme.borderRadii.xl,
        }}
        handleIndicatorStyle={{ backgroundColor: theme.colors.border }}
      >
        <BottomSheetView>
          <Box py="md" px="lg" alignItems="center">
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: theme.colors.foreground,
              }}
            >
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
            <Button label="Done" onPress={confirm} />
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
