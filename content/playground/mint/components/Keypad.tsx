import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

/** A phone's number pad: twelve keys in rows of three. Each key darkens while pressed. */
export function Keypad({ onKey }: { onKey: (key: string) => void }) {
  return (
    <View className="flex-row flex-wrap">
      {KEYS.map((k) => (
        <Pressable
          key={k}
          onPress={() => onKey(k)}
          aria-label={k === '⌫' ? 'Delete' : k}
          className="h-16 w-1/3 items-center justify-center rounded-2xl active:bg-hush"
        >
          {k === '⌫' ? (
            <Icon name="backspace" className="size-7 text-ink" />
          ) : (
            <Text className="text-2xl font-bold text-ink">{k}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}
