import { Stack } from "expo-router";
import { theme } from "@/constants/theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTransparent: false,
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: { color: theme.colors.text, fontWeight: "700" },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "CampusChef" }} />
      <Stack.Screen
        name="recipe/[id]"
        options={{ title: "Công thức", headerBackTitle: "Danh sách" }}
      />
      <Stack.Screen
        name="new"
        options={{ title: "Thêm công thức", headerBackTitle: "Danh sách" }}
      />
    </Stack>
  );
}
