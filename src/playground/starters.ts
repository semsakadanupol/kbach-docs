// The code a new page of each kind starts with, beyond index.html (document.ts) and React's
// index.html (react.ts): an empty component, and React Native's empty screen and starter.

/** What Clear all leaves in React mode: a component with nothing in it yet. */
export const BLANK_APP = `export default function App() {
  return <main className="p-6"></main>;
}
`;

/** What Clear all leaves in React Native mode: a screen with nothing in it yet. */
export const BLANK_NATIVE_APP = `import { View } from 'react-native';

export default function App() {
  return <View className="flex-1 p-6"></View>;
}
`;

/** A new React Native app's words, selected to type over. */
export const NATIVE_STARTER_TEXT = 'Hello from Kbach';

/** A new React Native app (New blank page, the gallery's Blank card): a screen to type over. */
export const NATIVE_STARTER = `import { Pressable, Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-white p-6 dark:bg-gray-12">
      <Text className="text-3xl font-bold text-gray-12 dark:text-white">${NATIVE_STARTER_TEXT}</Text>
      <Pressable className="rounded-xl bg-blue-6 px-5 py-3 active:opacity-80">
        <Text className="font-semibold text-white">Press me</Text>
      </Pressable>
    </View>
  );
}
`;
