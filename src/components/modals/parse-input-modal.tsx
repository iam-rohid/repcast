import { useTheme } from "@/providers/theme-provider";
import { WorkoutLog } from "@/stores/workout";
import { supabase } from "@/utils/supabase";
import { generateUUID } from "@/utils/uuid";
import {
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { ChevronRightIcon } from "lucide-react-native";
import pluralize from "pluralize";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActivityIndicator, TouchableOpacity } from "react-native";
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
import ExerciseCard from "../exercise-card";
import Text from "../text";

type ClarificationOption = {
  label: string;
  value: string;
  subtitle: string;
};

type Clarification = {
  id: string;
  question: string;
  reason: "exercise_identity" | "set_values" | "unit" | "other";
  options: ClarificationOption[];
  allow_custom: boolean;
};

type ClarificationAnswer = {
  question_id: string;
  question: string;
  answer: string;
  selected_option_value: string | null;
};

type ParseWorkoutResponse =
  | {
      status: "parsed";
      exercises: WorkoutLog;
      clarifications: [];
    }
  | {
      status: "needs_clarification";
      exercises: [];
      clarifications: Clarification[];
    };

export default function ParseInputModalContent({
  input,
  onParsed,
  onClose,
}: {
  input: string;
  onParsed?: (workoutLog: WorkoutLog) => void;
  onClose?: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [isParsing, setIsParsing] = useState(false);
  const [exercises, setExercises] = useState<WorkoutLog>([]);
  const [clarifications, setClarifications] = useState<Clarification[]>([]);
  const [clarificationIndex, setClarificationIndex] = useState(0);
  const [answers, setAnswers] = useState<ClarificationAnswer[]>([]);
  const [customAnswer, setCustomAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const parseCalledRef = useRef(false);
  const { progress } = useReanimatedKeyboardAnimation();

  const setCount = exercises.reduce((curr, ex) => curr + ex.sets.length, 0);

  const currentClarification = clarifications[clarificationIndex];

  const parseWorkout = useCallback(
    async (nextAnswers: ClarificationAnswer[] = []) => {
      if (!input.trim()) return;

      setIsParsing(true);
      setError(null);

      const { data, error } =
        await supabase.functions.invoke<ParseWorkoutResponse>("parse-workout", {
          body: {
            text: input,
            clarification_context:
              nextAnswers.length > 0
                ? {
                    original_text: input,
                    answers: nextAnswers,
                  }
                : undefined,
          },
        });

      setIsParsing(false);

      if (error) {
        setError(error.message || "Couldn't parse workout");
        return;
      }

      if (!data) {
        setError("Couldn't parse workout");
        return;
      }

      if (data.status === "needs_clarification") {
        setExercises([]);
        setClarifications(data.clarifications);
        setClarificationIndex(0);
        setCustomAnswer("");
        return;
      }

      setClarifications([]);
      setClarificationIndex(0);
      setExercises(
        data.exercises.map((exercise) => ({
          ...exercise,
          sets: exercise.sets.map((set, index) => ({
            ...set,
            order: set.order ?? index + 1,
            id: generateUUID(),
          })),
        })),
      );
    },
    [input],
  );

  const onDone = () => {
    if (exercises.length > 0) {
      onParsed?.(exercises);
    }
  };

  const submitAnswer = (answer: string, selectedOptionValue: string | null) => {
    if (!currentClarification) return;

    const nextAnswers = [
      ...answers,
      {
        question_id: currentClarification.id,
        question: currentClarification.question,
        answer: answer.trim(),
        selected_option_value: selectedOptionValue,
      },
    ];

    setAnswers(nextAnswers);

    const isLastClarification = clarificationIndex >= clarifications.length - 1;
    if (isLastClarification) {
      parseWorkout(nextAnswers);
      return;
    }

    setClarificationIndex((index) => index + 1);
    setCustomAnswer("");
  };

  useEffect(() => {
    if (parseCalledRef.current) return;
    parseCalledRef.current = true;

    setExercises([]);
    setClarifications([]);
    setClarificationIndex(0);
    setAnswers([]);
    setCustomAnswer("");
    setError(null);
    parseWorkout();
  }, [parseWorkout]);

  const containerStyle = useAnimatedStyle(() => ({
    paddingBottom: interpolate(
      progress.value,
      [0, 1],
      [insets.bottom, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <BottomSheetScrollView keyboardShouldPersistTaps="handled">
      <Animated.View style={containerStyle}>
        {isParsing ? (
          <Box gap="lg" p="lg">
            <Box gap="md" alignItems="center" justifyContent="center">
              <ActivityIndicator color={theme.colors.accent} />
              <Text textAlign="center" color="mutedForeground">
                Parsing workout...
              </Text>
            </Box>
          </Box>
        ) : error ? (
          <Box p="lg" gap="lg">
            <Box
              p="lg"
              borderRadius="lg"
              borderWidth={1}
              borderColor="border"
              backgroundColor="card"
              gap="sm"
            >
              <Text fontSize={18} fontWeight="700">
                Couldn&apos;t parse that
              </Text>
              <Text color="mutedForeground">{error}</Text>
            </Box>

            <Button
              label="Try Again"
              variant="accent"
              onPress={() => parseWorkout(answers)}
            />
          </Box>
        ) : currentClarification ? (
          <Box gap="lg" p="lg">
            <Box>
              <Text
                color="mutedForeground"
                textTransform="uppercase"
                fontSize={12}
              >
                Quick clarification
              </Text>
              <Text fontSize={22} color="foreground" fontWeight="600" mt="xs">
                {currentClarification.question}
              </Text>
            </Box>

            <Box gap="md">
              {currentClarification.options.map((option) => (
                <ClarificationOptionButton
                  key={`${currentClarification.id}-${option.value}`}
                  option={option}
                  onPress={() => submitAnswer(option.label, option.value)}
                />
              ))}
            </Box>

            {currentClarification.allow_custom ? (
              <Box gap="sm">
                <BottomSheetTextInput
                  value={customAnswer}
                  onChangeText={setCustomAnswer}
                  placeholder="Custom answer"
                  placeholderTextColor={theme.colors.mutedForeground}
                  style={{
                    minHeight: 48,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    borderRadius: theme.borderRadii.md,
                    paddingHorizontal: theme.spacing.lg,
                    color: theme.colors.foreground,
                    fontSize: 16,
                    backgroundColor: theme.colors.card,
                  }}
                />
                <Button
                  label="Submit Custom"
                  variant="outlined"
                  disabled={!customAnswer.trim()}
                  onPress={() => submitAnswer(customAnswer, null)}
                />
              </Box>
            ) : null}

            <Box flexDirection="row" alignItems="center" gap="md">
              <Box flex={1}>
                <Text color="mutedForeground" numberOfLines={1}>
                  Step {clarificationIndex + 1} of {clarifications.length}
                </Text>
              </Box>
              <Button
                label="Skip"
                size="sm"
                onPress={() => submitAnswer("", null)}
                variant="ghost"
              />
            </Box>
          </Box>
        ) : exercises.length > 0 ? (
          <Box gap="lg" p="lg">
            <Box>
              <Text
                color="mutedForeground"
                textTransform="uppercase"
                fontSize={12}
              >
                Review • {setCount} {pluralize("set", setCount)}
              </Text>
              <Text fontSize={22} color="foreground" fontWeight="600" mt="xs">
                Looks right?
              </Text>
            </Box>

            <InputView input={input} answers={answers} />

            <Box gap="md">
              {exercises.map(({ exercise, sets }) => (
                <ExerciseCard
                  key={exercise.id}
                  inputType={exercise.input_type}
                  name={exercise.name}
                  sets={sets}
                  onAddSet={() => {
                    setExercises((exercises) =>
                      exercises.map((ex) => {
                        if (ex.exercise.id === exercise.id) {
                          return {
                            ...ex,
                            sets: [
                              ...ex.sets,
                              {
                                id: generateUUID(),
                                order: ex.sets.length + 1,
                                reps: null,
                                distance: null,
                                distance_unit: null,
                                duration_sec: null,
                                weight: null,
                                weight_unit: null,
                              },
                            ],
                          };
                        }
                        return ex;
                      }),
                    );
                  }}
                  onRemoveSet={(setId) => {
                    setExercises((exercises) =>
                      exercises.map((ex) => {
                        if (ex.exercise.id === exercise.id) {
                          return {
                            ...ex,
                            sets: ex.sets.filter((set) => set.id !== setId),
                          };
                        }
                        return ex;
                      }),
                    );
                  }}
                  onUpdateSet={(setId, updates) => {
                    setExercises((exercises) =>
                      exercises.map((ex) => {
                        if (ex.exercise.id === exercise.id) {
                          return {
                            ...ex,
                            sets: ex.sets.map((set) =>
                              set.id === setId ? { ...set, ...updates } : set,
                            ),
                          };
                        }
                        return ex;
                      }),
                    );
                  }}
                />
              ))}
            </Box>

            <Button
              label="Confirm & Log"
              variant="accent"
              size="lg"
              onPress={onDone}
            />
          </Box>
        ) : (
          <Box gap="lg" p="lg">
            <Box>
              <Text fontSize={22} color="foreground" fontWeight="600" mt="xs">
                Oh no!
              </Text>
            </Box>
            <InputView input={input} />

            <Box py="lg" alignItems="center">
              <Text color="mutedForeground" textAlign="center">
                No workout parsed
              </Text>
            </Box>

            <Button label="Done" variant="accent" size="lg" onPress={onClose} />
          </Box>
        )}
      </Animated.View>
    </BottomSheetScrollView>
  );
}

function InputView({
  input,
  answers,
}: {
  input: string;
  answers?: ClarificationAnswer[];
}) {
  return (
    <Box
      p="md"
      borderWidth={1}
      borderColor="border"
      bg="muted"
      borderRadius="lg"
    >
      <Text color="mutedForeground" lineHeight={20}>
        You said: &quot;{input}&quot;
      </Text>
      {answers && answers.length > 0 ? (
        <Box mt="sm" gap="sm">
          {answers?.map((answer, i) => (
            <Box key={answer.question_id}>
              <Text fontSize={12} color="mutedForeground">
                Q{i + 1}: {answer.question}
              </Text>
              <Text color="mutedForeground" mt="xs" fontSize={12}>
                Answer: &quot;{answer.answer}&quot;
              </Text>
            </Box>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

function ClarificationOptionButton({
  option,
  onPress,
}: {
  option: ClarificationOption;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={{
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadii.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        backgroundColor: theme.colors.card,
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing.md,
      }}
    >
      <Box flex={1} gap="xs">
        <Text fontSize={16} fontWeight="600">
          {option.label}
        </Text>
        {option.subtitle ? (
          <Text color="mutedForeground" numberOfLines={1}>
            {option.subtitle}
          </Text>
        ) : null}
      </Box>
      <ChevronRightIcon size={20} color={theme.colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export const useParseInputModal = (props?: {
  onPrased?: (workoutLog: WorkoutLog) => void;
}) => {
  const [input, setInput] = useState("");
  const modalRef = useRef<BottomSheetModal>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const parseInput = (input: string) => {
    setInput(input);
    modalRef.current?.present();
  };

  const ParseInputModal = useMemo(() => {
    return (
      <BottomSheetModal
        ref={modalRef}
        enableDynamicSizing
        backgroundStyle={{
          backgroundColor: theme.colors.modal,
          borderRadius: theme.borderRadii.xl,
        }}
        handleIndicatorStyle={{
          backgroundColor: theme.colors.border,
        }}
        backdropComponent={(props) => <CustomBackdrop {...props} />}
        topInset={insets.top}
        animationConfigs={{ duration: 200 }}
        keyboardBlurBehavior="restore"
      >
        <ParseInputModalContent
          input={input}
          onParsed={(data) => {
            modalRef.current?.dismiss();
            props?.onPrased?.(data);
          }}
          onClose={() => modalRef.current?.dismiss()}
        />
      </BottomSheetModal>
    );
  }, [
    input,
    insets.top,
    props,
    theme.borderRadii.xl,
    theme.colors.border,
    theme.colors.modal,
  ]);

  return useMemo(
    () => ({ ParseInputModal, modalRef, parseInput }),
    [ParseInputModal],
  );
};
