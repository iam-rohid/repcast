import { useAuth } from "@/providers/auth-provider";
import { useWorkoutStore } from "@/stores/workout";
import { AudioLinesIcon, TypeIcon } from "lucide-react-native";
import React from "react";
import Box from "./box";
import Button from "./button";
import { useParseInputModal } from "./modals/parse-input-modal";
import { useTextInputModal } from "./modals/text-input-modal";
import { useVoiceInputModal } from "./modals/voice-input-modal";

export default function WorkoutLogButtons() {
  const logWorkout = useWorkoutStore((state) => state.logWorkout);
  const { session } = useAuth();

  const { ParseInputModal, parseInput } = useParseInputModal({
    onPrased: (workoutLog) => {
      console.log(workoutLog);
      if (!session) return;
      logWorkout(session.user.id, workoutLog);
    },
  });
  const { VoiceInputModal, startVoiceInput } = useVoiceInputModal({
    onInputCapture: (text) => {
      console.log("Recognised text:", text);
      requestAnimationFrame(() => parseInput(text));
    },
  });
  const { TextInputModal, startTextInput } = useTextInputModal({
    onInputCapture: (text) => {
      console.log("Text input:", text);
      requestAnimationFrame(() => parseInput(text));
    },
  });

  return (
    <Box
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
      gap="lg"
      p="lg"
      pt="none"
    >
      <Button
        style={{
          borderRadius: 999,
          height: 48,
          width: 48,
          paddingHorizontal: 0,
          boxShadow: "0 4px 8px -2px rgba(0,0,0,0.15)",
        }}
        variant="outlined"
        icon={(props) => <TypeIcon {...props} />}
        onPress={startTextInput}
      />
      <Button
        variant="accent"
        style={{
          borderRadius: 999,
          height: 64,
          width: 64,
          paddingHorizontal: 0,
        }}
        icon={(props) => <AudioLinesIcon {...props} size={28} />}
        onPress={startVoiceInput}
      />
      <Box width={48} />

      {VoiceInputModal}
      {TextInputModal}
      {ParseInputModal}
    </Box>
  );
}
