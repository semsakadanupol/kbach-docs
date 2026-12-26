import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from '@kbach/icons/react-native';

const ACTIONS: { label: string; icon: IconName }[] = [
  { label: 'Send', icon: 'arrow-up-right' },
  { label: 'Request', icon: 'arrow-down-left' },
  { label: 'Top up', icon: 'plus' },
  { label: 'More', icon: 'more-horizontal' },
];

/** Four round buttons under the cards; Send opens the send sheet. */
export function QuickActions({ onSend }: { onSend: () => void }) {
  return (
    <View className="flex-row justify-between px-6">
      {ACTIONS.map((a, i) => (
        <Pressable
          key={a.label}
          onPress={i === 0 ? onSend : undefined}
          className="items-center gap-2 active:scale-90"
        >
          <View
            className={
              i === 0
                ? 'size-14 items-center justify-center rounded-full bg-mint'
                : 'size-14 items-center justify-center rounded-full bg-panel'
            }
          >
            <Icon
              name={a.icon}
              className={i === 0 ? 'size-6 text-white dark:text-black' : 'size-6 text-ink'}
            />
          </View>
          <Text className="font-sans-bold text-xs leading-4 text-ink">{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
