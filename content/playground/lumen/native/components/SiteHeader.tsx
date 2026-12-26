import { Pressable, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@kbach/react-native';
import { Column } from './Column';

/** The name, and the tickets, always in reach: it stays at the top, on frosted glass. */
export function SiteHeader({ onTickets }: { onTickets: () => void }) {
  const { isDark } = useTheme();
  return (
    <BlurView
      intensity={60}
      tint={isDark ? 'dark' : 'light'}
      className="border-b border-rule bg-paper/85"
    >
      <Column className="flex-row items-center justify-between py-4">
        <Text className="font-mono-semibold text-sm leading-5 tracking-[-0.3px] text-ink">
          LUMEN<Text className="text-dim">/27</Text>
        </Text>
        <Pressable
          onPress={onTickets}
          className="h-11 justify-center rounded-full bg-ink px-4 active:opacity-80"
        >
          <Text className="font-sans-semibold text-sm leading-5 text-paper">Get tickets</Text>
        </Pressable>
      </Column>
    </BlurView>
  );
}
