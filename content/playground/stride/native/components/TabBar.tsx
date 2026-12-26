import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@kbach/icons/react-native';

const TABS: { label: string; icon: IconName }[] = [
  { label: 'Today', icon: 'home' },
  { label: 'Workouts', icon: 'zap' },
  { label: 'Progress', icon: 'chart-line' },
  { label: 'You', icon: 'user' },
];

/**
 * The tabs at the bottom, floating; the open one is a pill with its name. They float above the
 * home bar (or Android's 3 buttons) and beside the camera when turned: the safe area's insets.
 * On a tablet they keep a phone's width, centered.
 */
export function TabBar() {
  const [open, setOpen] = useState(0);
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={{
        bottom: Math.max(16, insets.bottom + 8),
        left: insets.left + 20,
        right: insets.right + 20,
      }}
      className="absolute items-center"
    >
      <View className="w-full max-w-md flex-row items-center justify-between rounded-full border border-white/10 bg-night p-[7px] shadow-2xl">
        {TABS.map((t, i) => (
          <Pressable
            key={t.label}
            onPress={() => setOpen(i)}
            role="tab"
            aria-label={t.label}
            aria-selected={i === open}
            className={clsx(
              'h-12 flex-row items-center justify-center gap-2 rounded-full',
              i === open ? 'bg-volt px-5' : 'w-12 active:bg-white/10',
            )}
          >
            <Icon
              name={t.icon}
              className={clsx('size-5', i === open ? 'text-night' : 'text-white/60')}
            />
            {i === open && (
              <Text className="font-sans-heavy text-sm leading-5 text-night">{t.label}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
