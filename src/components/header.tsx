import { useTheme } from "@/providers/theme-provider";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  NativeStackHeaderItemProps,
  NativeStackNavigationOptions,
} from "@react-navigation/native-stack";
import React, {
  ComponentProps,
  ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleProp,
  TextInputFocusEventData,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SearchBarProps } from "react-native-screens";
import ThemedTextInput from "./base-text-input";
import Box from "./box";
import Text from "./text";

export interface HeaderProps {
  title?: string | ReactNode;
  headerLeft?: (props: NativeStackHeaderItemProps) => ReactNode;
  headerRight?: (props: NativeStackHeaderItemProps) => ReactNode;
  searchOptions?: SearchBarProps;
  headerBottom?: () => ReactNode;
  topInset?: number;
  presentation?: NativeStackNavigationOptions["presentation"];
  style?: StyleProp<ViewStyle>;
}

export default function Header({
  title,
  searchOptions,
  headerLeft,
  headerRight,
  headerBottom,
  topInset,
  presentation,
  style,
}: HeaderProps) {
  const [searchText, setSearchText] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const theme = useTheme();
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  const isIOS = Platform.OS === "ios";

  const handleOnClosePress = useCallback(() => {
    inputRef.current?.clear();
    inputRef.current?.blur();
    setIsSearching(false);

    searchOptions?.onChangeText?.({
      nativeEvent: { text: "", eventCount: 0, target: 0 },
    } as NativeSyntheticEvent<TextInputFocusEventData>);
    setSearchText("");
  }, [searchOptions]);

  const handleClearText = useCallback(() => {
    inputRef.current?.clear();
    searchOptions?.onChangeText?.({
      nativeEvent: { text: "", eventCount: 0, target: 0 },
    } as NativeSyntheticEvent<TextInputFocusEventData>);
    setSearchText("");
  }, [searchOptions]);

  return (
    <Box
      style={[
        {
          paddingTop:
            topInset ??
            (Platform.OS === "ios" && presentation === "modal"
              ? 8
              : insets.top),
        },
        style,
      ]}
      bg="background"
    >
      <Box px="lg" py="xs" gap="xs">
        {isSearching ? null : (
          <Box flexDirection="row" alignItems="center" height={40} gap="xs">
            {headerLeft ? (
              <Box
                flexDirection="row"
                alignItems="center"
                gap="sm"
                {...(isIOS
                  ? { position: "absolute", left: 0, top: 0, bottom: 0 }
                  : {})}
              >
                {headerLeft({
                  tintColor: theme.colors.foreground,
                })}
              </Box>
            ) : null}
            <Box
              flex={1}
              style={{
                paddingHorizontal: isIOS ? 72 : 4,
              }}
            >
              {typeof title === "string" ? (
                <Text
                  fontSize={20}
                  fontWeight="600"
                  lineHeight={24}
                  numberOfLines={1}
                  textAlign={isIOS ? "center" : "left"}
                >
                  {title}
                </Text>
              ) : (
                title
              )}
            </Box>
            {headerRight ? (
              <Box
                flexDirection="row"
                alignItems="center"
                justifyContent="flex-end"
                gap="sm"
                flexShrink={0}
                {...(isIOS
                  ? { position: "absolute", right: 0, top: 0, bottom: 0 }
                  : {})}
              >
                {headerRight({
                  tintColor: theme.colors.foreground,
                })}
              </Box>
            ) : null}
          </Box>
        )}
        {searchOptions ? (
          <Box flexDirection="row" alignItems="center" gap="xs">
            {isSearching ? (
              <HeaderIconButton onPress={handleOnClosePress}>
                {(props) => <Ionicons name="arrow-back" {...props} />}
              </HeaderIconButton>
            ) : null}
            <Box px="xs" flex={1} flexDirection="row">
              <Box bg="muted" borderRadius={"md"} flex={1}>
                <ThemedTextInput
                  ref={inputRef}
                  onChange={(e) => {
                    searchOptions.onChangeText?.(e);
                    setSearchText(e.nativeEvent.text);
                  }}
                  placeholder={searchOptions.placeholder ?? "Search"}
                  onBlur={(e) => {
                    searchOptions.onBlur?.(e);
                  }}
                  onFocus={(e) => {
                    searchOptions.onFocus?.(e);
                    if (!isSearching) {
                      setIsSearching(true);
                      searchOptions.onOpen?.();
                    }
                  }}
                  style={{
                    height: 36,
                    paddingTop: 0,
                    paddingBottom: 0,
                    paddingLeft: 36,
                    paddingRight: 36,
                  }}
                  keyboardType="web-search"
                />
                <Ionicons
                  name="search"
                  color={theme.colors.mutedForeground}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: (36 - 18) / 2,
                    pointerEvents: "none",
                  }}
                  size={18}
                />
                {!!searchText ? (
                  <TouchableOpacity
                    onPress={handleClearText}
                    style={{
                      height: 36,
                      width: 36,
                      alignItems: "center",
                      justifyContent: "center",
                      position: "absolute",
                      top: 0,
                      right: 0,
                    }}
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color={theme.colors.mutedForeground}
                    />
                  </TouchableOpacity>
                ) : null}
              </Box>
            </Box>
          </Box>
        ) : null}
      </Box>
      {headerBottom?.()}
    </Box>
  );
}

export function HeaderIconButton({
  children,
  style,
  ...props
}: Omit<ComponentProps<typeof Pressable>, "children"> & {
  children?: (props: { size: number; color: string }) => ReactNode;
}) {
  const theme = useTheme();
  return (
    <Pressable
      style={(state) => [
        {
          width: 36,
          height: 36,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadii.md,
          backgroundColor: theme.colors.card,
        },
        typeof style === "function" ? style(state) : style,
      ]}
      {...props}
    >
      {children?.({ size: 20, color: theme.colors.foreground })}
    </Pressable>
  );
}
