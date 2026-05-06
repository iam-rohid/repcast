import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useExercisesStore } from "@/stores/exercises";
import { Tables } from "@/types/database.types";
import { TouchableOpacity } from "@gorhom/bottom-sheet";
import {
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from "@shopify/flash-list";
import { Image } from "expo-image";
import { CheckIcon, DumbbellIcon } from "lucide-react-native";
import pluralize from "pluralize";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Box from "./box";
import Button from "./button";
import Header from "./header";
import Text from "./text";

export default function ExercisesPickerModalContent({
  onPick,
}: {
  onPick?: (exercises: Tables<"exercises">[]) => void;
}) {
  const { session } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<
    Tables<"exercises">[]
  >([]);
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const scrollRef = useRef<FlashListRef<Tables<"exercises">>>(null);
  const searchExercises = useExercisesStore((state) => state.search);
  const loadExercises = useExercisesStore((state) => state.load);

  const debouncedSearch = useDebouncedValue(search);

  const exercises = useMemo(
    () => searchExercises(debouncedSearch),
    [debouncedSearch, searchExercises],
  );

  const onExercsePress = (exercise: Tables<"exercises">) => {
    setSelectedExercises((exercises) => {
      if (exercises.some((ex) => ex.id === exercise.id)) {
        return exercises.filter((ex) => ex.id !== exercise.id);
      } else {
        return [...exercises, exercise];
      }
    });
  };

  const onRefresh = async () => {
    if (session?.user.id) {
      setIsRefreshing(true);
      await loadExercises(session.user.id);
      setIsRefreshing(false);
    }
  };

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Tables<"exercises">>) => {
      const selected = selectedExercises.some((ex) => ex.id === item.id);
      return (
        <TouchableOpacity onPress={() => onExercsePress(item)}>
          <Box
            flexDirection="row"
            bg={selected ? "muted" : "modal"}
            borderRadius="lg"
            p="xs"
            pr="lg"
            gap="md"
            alignItems="center"
          >
            <Box
              width={48}
              height={48}
              borderRadius="md"
              overflow="hidden"
              borderWidth={StyleSheet.hairlineWidth}
              borderColor="border"
              bg="muted"
            >
              {item.slug && item.profile_id === null ? (
                <Image
                  source={`https://vszccfvqrutjkazantid.supabase.co/storage/v1/object/public/exercises/${item.slug}/0.jpg`}
                  contentFit="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              ) : (
                <Box
                  width="100%"
                  height="100%"
                  alignItems="center"
                  justifyContent="center"
                >
                  <DumbbellIcon />
                </Box>
              )}
            </Box>
            <Box flex={1}>
              <Text
                color="foreground"
                fontSize={14}
                fontWeight="600"
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <Text
                color="mutedForeground"
                numberOfLines={1}
                style={{ marginTop: 2 }}
              >
                {item.primary_muscles.join(", ")}
              </Text>
            </Box>

            <CheckIcon
              size={20}
              color={theme.colors.foreground}
              style={{
                opacity: selected ? 1 : 0,
              }}
            />
          </Box>
        </TouchableOpacity>
      );
    },
    [selectedExercises, theme.colors.foreground],
  );

  useEffect(() => {
    scrollRef.current?.scrollToTop();
  }, [debouncedSearch]);

  return (
    <Box style={{ flex: 1 }}>
      <Header
        style={{
          paddingTop: 0,
          backgroundColor: theme.colors.modal,
        }}
        title="Add Exercises"
        searchOptions={{
          onChangeText: (e) => {
            setSearch(e.nativeEvent.text);
          },
          placeholder: "Search exercises...",
        }}
      />

      <FlashList
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: theme.spacing.lg,
        }}
        data={exercises}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <Box pt="sm" />}
        onRefresh={onRefresh}
        refreshing={isRefreshing}
      />

      <Box
        px="lg"
        py="md"
        style={{
          paddingBottom: theme.spacing.md + insets.bottom,
        }}
      >
        <Button
          label={
            selectedExercises.length === 0
              ? "Add Exercises"
              : `Add ${selectedExercises.length} ${pluralize("exercise", selectedExercises.length)}`
          }
          disabled={selectedExercises.length === 0}
          onPress={() => onPick?.(selectedExercises)}
        />
      </Box>
    </Box>
  );
}
