import BottomTabsHeader from "@/components/bottom-tabs-header";
import CustomBottomTabs from "@/components/custom-bottom-tabs";
import { Tabs } from "expo-router";
import { CalendarIcon, DumbbellIcon, SettingsIcon } from "lucide-react-native";
import React from "react";

export default function DrawerLayout() {
  return (
    <Tabs
      screenOptions={{
        header: (props) => <BottomTabsHeader {...props} />,
      }}
      tabBar={(props) => <CustomBottomTabs {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Workout",
          tabBarIcon: ({ color, size }) => (
            <DumbbellIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color, size }) => (
            <CalendarIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <SettingsIcon color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
