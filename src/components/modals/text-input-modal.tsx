import { useTheme } from "@/providers/theme-provider";
import {
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { XIcon } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { TextInput } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Box from "../box";
import Button from "../button";
import CustomBackdrop from "../custom-backdrop";
import { HeaderIconButton } from "../header";
import Text from "../text";

export default function TextInputModalContent({
  onCapture,
  onClose,
}: {
  onCapture?: (text: string) => void;
  onClose?: () => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState("");
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();
  const { progress } = useReanimatedKeyboardAnimation();

  const onDone = () => {
    onCapture?.(text.trim());
  };

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    paddingBottom: interpolate(
      progress.value,
      [0, 1],
      [insets.bottom, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <BottomSheetView>
      <Animated.View style={containerStyle}>
        <Box px="lg" py="sm" alignItems="center" gap="md" flexDirection="row">
          <Box flex={1}>
            <Text fontSize={18} fontWeight="600" numberOfLines={1}>
              Type your workout
            </Text>
          </Box>
          <HeaderIconButton onPress={onClose}>
            {(props) => <XIcon {...props} />}
          </HeaderIconButton>
        </Box>

        <Box p="lg" gap="lg" flex={1}>
          <BottomSheetTextInput
            // @ts-ignore
            ref={inputRef}
            value={text}
            onChangeText={setText}
            multiline
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.md,
              borderRadius: theme.borderRadii.md,
              borderWidth: 1,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.muted,
              height: 64,
              color: theme.colors.foreground,
            }}
            placeholderTextColor={theme.colors.disabledText}
            placeholder="e.g. 3 sets of 5 deadlift at 315"
          />
        </Box>

        <Box p="lg" pt="none" flexDirection="row" gap="md">
          <Button
            label="Done"
            variant="accent"
            onPress={onDone}
            style={{ flex: 1 }}
          />
        </Box>
      </Animated.View>
    </BottomSheetView>
  );
}

export const useTextInputModal = (props?: {
  onInputCapture?: (text: string) => void;
}) => {
  const modalRef = useRef<BottomSheetModal>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const startTextInput = () => {
    modalRef.current?.present();
  };

  const TextInputModal = useMemo(() => {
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
        keyboardBlurBehavior="restore"
      >
        <TextInputModalContent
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
    () => ({ TextInputModal, modalRef, startTextInput }),
    [TextInputModal],
  );
};
