import Box from "@/components/box";
import DrawerHeader from "@/components/drawer-header";
import Text from "@/components/text";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { supabase } from "@/utils/supabase";
import Ionicons from "@expo/vector-icons/Ionicons";
import { DrawerContentComponentProps } from "@react-navigation/drawer";
import { usePathname, useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import React, { ReactNode } from "react";
import { Alert, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <DrawerContentComponent {...props} />}
      screenOptions={{
        header: (props) => <DrawerHeader {...props} />,
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: "Tab One",
        }}
      />
      <Drawer.Screen
        name="two"
        options={{
          title: "Tab Two",
        }}
      />
    </Drawer>
  );
}

function DrawerContentComponent({ navigation }: DrawerContentComponentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { session } = useAuth();

  const handleLogOut = async () => {
    const logOut = async () => {
      try {
        await supabase.auth.signOut();
      } catch (error: any) {
        Alert.alert(
          "Failed to log out",
          error instanceof Error ? error.message : "Something went wrong!",
        );
      }
    };

    Alert.alert("Log Out", "Are you suer you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logOut },
    ]);
  };

  return (
    <Box backgroundColor="drawer" flex={1}>
      <SafeAreaView edges={["left", "top"]}>
        <Box
          px="lg"
          height={48}
          alignItems="center"
          flexDirection="row"
          borderBottomWidth={1}
          borderColor="border"
        >
          <Text fontSize={16} fontWeight="700">
            AI Fitness Tracker
          </Text>
        </Box>
      </SafeAreaView>

      <ScrollView style={{ flex: 1 }}>
        <DrawerItem
          icon={(props) => <Ionicons name="home-outline" {...props} />}
          title="Home"
          isActive={pathname === "/"}
          onPress={() => {
            router.push("/(app)/(drawer)");
            navigation.closeDrawer();
          }}
        />
      </ScrollView>

      <SafeAreaView edges={["bottom", "left"]}>
        <DrawerItem
          icon={(props) => <Ionicons name="settings-outline" {...props} />}
          title="Settings"
          onPress={() => {
            router.push("/(app)/settings");
          }}
        />

        {!session || session.user.is_anonymous ? (
          <DrawerItem
            icon={(props) => <Ionicons name="log-in-outline" {...props} />}
            title="Log In"
            onPress={() => router.push("/(app)/login")}
          />
        ) : (
          <DrawerItem
            icon={(props) => <Ionicons name="log-out-outline" {...props} />}
            title="Log Out"
            onPress={handleLogOut}
          />
        )}
      </SafeAreaView>
    </Box>
  );
}

function DrawerItem({
  icon,
  title,
  isActive,
  onLongPress,
  onPress,
}: {
  title: string;
  icon: (props: { size: number; color: string }) => ReactNode;
  isActive?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        height: 48,
        backgroundColor: isActive
          ? theme.colors.activeDrawerBackground
          : theme.colors.drawer,
      }}
    >
      {icon?.({ size: 20, color: theme.colors.foreground })}
      <Text>{title}</Text>
    </TouchableOpacity>
  );
}
