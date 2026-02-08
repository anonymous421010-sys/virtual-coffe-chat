import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="session-details/[id]" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="create-session" />
      <Stack.Screen name="edit-session/[id]" />
    </Stack>
  );
}
