import { useTheme } from "@/providers/theme-provider";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { StopCircleIcon, XIcon } from "lucide-react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import Box from "../box";
import Button from "../button";
import CustomBackdrop from "../custom-backdrop";
import { HeaderIconButton } from "../header";
import Text from "../text";
import VoiceBarAnimation from "../voice-bar-animation";

export default function VoiceInputModalContent({
  onCapture,
  onClose,
}: {
  onCapture?: (text: string) => void;
  onClose?: () => void;
}) {
  const [starting, setStarting] = useState(false);
  const insets = useSafeAreaInsets();
  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(false);
  const level = useSharedValue(0);

  useSpeechRecognitionEvent("start", () => {
    console.log("LISTENING START");
    setStarting(false);
    setRecognizing(true);
    recognitionRef.current = true;
  });
  useSpeechRecognitionEvent("end", () => {
    setStarting(false);
    setRecognizing(false);
    recognitionRef.current = false;
    console.log("LISTENING END");
  });
  useSpeechRecognitionEvent("volumechange", (event) => {
    const normalized = Math.max(0, Math.min(1, event.value / 10));
    level.value = withTiming(normalized, { duration: 120 });
  });
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results[0]?.transcript ?? "";
    setTranscript(transcript);
    if (event.isFinal) {
      console.log("FINAL RESULT");
      setStarting(false);
      onCapture?.(transcript);
    }
  });

  useSpeechRecognitionEvent("error", (event) => {
    console.log("error code:", event.error, "error message:", event.message);
    setStarting(false);
    Toast.show({
      text1: event.message,
    });
    onClose?.();
  });

  const startListening = useCallback(async () => {
    console.log("START LISTENING");
    setStarting(true);
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      console.warn("Permissions not granted", result);
      return;
    }
    // Start speech recognition
    ExpoSpeechRecognitionModule.start({
      lang: "en-US",
      interimResults: true,
      continuous: false,
      volumeChangeEventOptions: {
        enabled: true,
        intervalMillis: 80,
      },
    });
  }, []);

  const stopListening = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
    level.value = withTiming(0);
  }, [level]);

  useEffect(() => {
    startListening();
    return () => {
      if (recognitionRef.current) {
        console.log("ABORT LISTENING");
        ExpoSpeechRecognitionModule.abort();
      }
    };
  }, [startListening]);

  return (
    <BottomSheetView style={{ paddingBottom: insets.bottom }}>
      <Box px="lg" py="sm" alignItems="center" gap="md" flexDirection="row">
        <Box flex={1}>
          <Text fontSize={18} fontWeight="600" numberOfLines={1}>
            {recognizing ? "Listening" : starting ? "Starting" : "Stopped"}
          </Text>
        </Box>
        <HeaderIconButton onPress={onClose}>
          {(props) => <XIcon {...props} />}
        </HeaderIconButton>
      </Box>

      <Box p="lg" gap="lg">
        <VoiceBarAnimation level={level} />

        <Box
          p="md"
          borderWidth={1}
          borderColor="border"
          borderRadius="lg"
          bg="muted"
        >
          <Text color="mutedForeground" lineHeight={20}>
            {transcript}
          </Text>
        </Box>
        <Text color="mutedForeground" mt="xs">
          {starting
            ? "Starting..."
            : recognizing
              ? "Auto-stop after 1.5s of silence"
              : "Recognition stopped."}
        </Text>
      </Box>

      <Box p="lg" pt="none" flexDirection="row" gap="md">
        <Button
          label="Stop"
          variant="accent"
          icon={(props) => <StopCircleIcon {...props} />}
          onPress={stopListening}
          disabled={!recognizing}
          style={{ flex: 1 }}
        />
      </Box>
    </BottomSheetView>
  );
}

export const useVoiceInputModal = (props?: {
  onInputCapture?: (text: string) => void;
}) => {
  const modalRef = useRef<BottomSheetModal>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const startVoiceInput = () => {
    modalRef.current?.present();
  };

  const VoiceInputModal = useMemo(() => {
    return (
      <BottomSheetModal
        ref={modalRef}
        enableDynamicSizing
        backgroundStyle={{
          backgroundColor: theme.colors.modal,
          borderTopLeftRadius: theme.borderRadii.xl,
          borderTopRightRadius: theme.borderRadii.xl,
        }}
        handleIndicatorStyle={{
          backgroundColor: theme.colors.border,
        }}
        backdropComponent={(props) => <CustomBackdrop {...props} />}
        topInset={insets.top}
        animationConfigs={{ duration: 200 }}
      >
        <VoiceInputModalContent
          onCapture={(data) => {
            modalRef.current?.dismiss();
            props?.onInputCapture?.(data);
          }}
          onClose={() => modalRef.current?.dismiss()}
        />
      </BottomSheetModal>
    );
  }, [
    insets.top,
    props,
    theme.borderRadii.xl,
    theme.colors.border,
    theme.colors.modal,
  ]);

  return useMemo(
    () => ({ VoiceInputModal, modalRef, startVoiceInput }),
    [VoiceInputModal],
  );
};
