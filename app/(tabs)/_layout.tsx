import Feather from "@expo/vector-icons/Feather";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color } from "../../theme";

const BAR_HEIGHT = 60;

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.app },
        tabBarActiveTintColor: color.text,
        tabBarInactiveTintColor: color.muted,
        tabBarLabelStyle: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 15 },
        tabBarStyle: { backgroundColor: color.card, borderTopWidth: 0, height: BAR_HEIGHT + bottom },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: (p) => <Feather name="home" size={p.size} color={p.color} /> }} />
      <Tabs.Screen name="progress" options={{ title: "Progress", tabBarIcon: (p) => <Feather name="bar-chart-2" size={p.size} color={p.color} /> }} />
      <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: (p) => <Feather name="settings" size={p.size} color={p.color} /> }} />
    </Tabs>
  );
}
