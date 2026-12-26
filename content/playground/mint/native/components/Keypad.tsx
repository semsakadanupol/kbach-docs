import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { KEYS } from '../lib/amount';

/** A phone's number pad: twelve keys in rows of three. Each key darkens while pressed. */
export function Keypad({ onKey }: { onKey: (key: string) => void }) {
  return (
    <View className="flex-row flex-wrap">
      {KEYS.map((k) => (
        <Pressable
          key={k}
          onPress={() => onKey(k)}
          aria-label={k === '⌫' ? 'Delete' : k}
          className="h-14 w-1/3 items-center justify-center rounded-2xl active:(scale-90 bg-hush)"
        >
          {k === '⌫' ? (
            <Icon name="backspace" className="size-7 text-ink" />
          ) : (
            <Text className="font-sans-bold text-2xl leading-8 text-ink">{k}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}
