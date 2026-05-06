import { useTheme } from "@/providers/theme-provider";
import React from "react";
import Animated, {
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Box from "./box";

export default function VoiceBarAnimation({
  barCount = 20,
  level,
}: {
  barCount?: number;
  level: SharedValue<number>;
}) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      style={{ gap: 4 }}
      justifyContent="center"
      height={48}
    >
      {Array.from({ length: barCount }).map((_, index) => (
        <VoiceBar key={index} index={index} level={level} />
      ))}
    </Box>
  );
}

function VoiceBar({
  index,
  level,
}: {
  index: number;
  level: SharedValue<number>;
}) {
  const theme = useTheme();
  const animatedStyle = useAnimatedStyle(() => {
    const wave = Math.sin(index * 0.7) * 0.25 + 0.75;
    const height = 8 + level.value * wave * 48;

    return {
      height,
      opacity: 0.35 + level.value * 0.65,
    };
  });

  return (
    <Animated.View
      style={[
        {
          width: 4,
          borderRadius: 999,
          backgroundColor: theme.colors.accent,
        },
        animatedStyle,
      ]}
    />
  );
}
