import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="watch/[id]" />
      <Stack.Screen name="search" />
      <Stack.Screen name="history" />
    </Stack>
  );
}

