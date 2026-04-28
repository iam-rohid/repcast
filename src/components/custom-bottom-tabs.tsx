import { useTheme } from "@/providers/theme-provider";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Box from "./box";
import Text from "./text";

const TABS_HEIGHT = 52;

export default function CustomBottomTabs({
  navigation,
  state,
  descriptors,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View
      style={{
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.background,
      }}
    >
      <Box flexDirection="row" height={TABS_HEIGHT + insets.bottom}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.title !== undefined ? options.title : route.name;

          const isFocused = state.index === index;

          const color = isFocused
            ? (options.tabBarActiveTintColor ?? theme.colors.primary)
            : (options.tabBarInactiveTintColor ?? theme.colors.mutedForeground);

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          return (
            <Pressable
              key={index}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingBottom: insets.bottom,
              }}
            >
              {options.tabBarIcon?.({ color, focused: isFocused, size: 24 })}
              <Text
                style={{
                  color,
                  fontSize: 12,
                  textAlign: "center",
                  marginTop: 3,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </Box>
    </View>
  );
}

// function WorkoutBar() {
//   const { workout, formattedTime } = useActiveWorkout();
//   const theme = useTheme<Theme>();
//   const router = useRouter();
//   const insets = useSafeAreaInsets();

//   if (!workout) return null;

//   return (
//     <View
//       style={[
//         {
//           position: "absolute",
//           padding: theme.spacing.md,
//           paddingTop: 0,
//           left: 0,
//           right: 0,
//           bottom: TABS_HEIGHT + insets.bottom,
//         },
//       ]}
//     >
//       <Pressable
//         style={{
//           backgroundColor: theme.colors.secondary,
//           flex: 1,
//           height: 52,
//           alignItems: "center",
//           flexDirection: "row",
//           paddingHorizontal: theme.spacing.lg,
//           borderRadius: 12,
//           gap: theme.spacing.md,
//         }}
//         onPress={() => {
//           router.push("/active-workout");
//         }}
//       >
//         <Box flex={1}>
//           <Text
//             fontSize={14}
//             fontWeight="500"
//             lineHeight={18}
//             numberOfLines={1}
//             color="secondaryForeground"
//           >
//             {workout.name}
//           </Text>
//         </Box>
//         <Text
//           fontSize={14}
//           lineHeight={18}
//           color="secondaryForeground"
//           style={{ marginTop: 2, opacity: 0.8 }}
//         >
//           {formattedTime}
//         </Text>
//       </Pressable>
//     </View>
//   );
// }
