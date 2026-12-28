import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { clsx, useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';

/**
 * The greeting, the search and the account, above everything, in one row at any width: the search
 * gives up its room first, and a phone has none for it. onMenu opens the drawer.
 */
export function TopBar({ onMenu }: { onMenu: () => void }) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View className="flex-row items-center gap-3 border-b border-line bg-canvas px-5 py-4 sm:px-8">
      <Pressable onPress={onMenu} aria-label="Menu" className="icon-btn -ml-2 lg:hidden">
        <Icon name="menu" className="size-5 text-muted" />
      </Pressable>
      <View className="max-md:flex-1 md:shrink-0">
        <Text numberOfLines={1} className="font-sans text-sm leading-5 text-muted">
          Thursday, December 24
        </Text>
        <Text className="font-sans-semibold text-xl leading-7 tracking-[-0.5px] text-ink max-[380px]:text-lg sm:(text-3xl leading-9 tracking-[-0.75px])">
          Good morning, Sam
        </Text>
      </View>
      <View
        className={clsx(
          'ml-auto h-10 w-72 min-w-44 shrink flex-row items-center gap-2 rounded-xl border bg-surface px-3 max-md:hidden',
          focused ? 'border-brand' : 'border-line',
        )}
      >
        <Icon name="search" className="size-4 text-muted" />
        <TextInput
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search payments, clients…"
          placeholderTextColor={colors.get('muted')}
          className="min-w-0 flex-1 font-sans text-sm text-ink"
        />
        <View className="rounded-md border border-line px-1.5">
          <Text className="font-mono text-[11px] leading-4 text-muted">⌘K</Text>
        </View>
      </View>
      <Pressable aria-label="Notifications" className="icon-btn border border-line bg-surface">
        <Icon name="bell" className="size-[18px] text-muted" />
        <View className="absolute top-1.5 right-2 size-3 rounded-full border-2 border-surface bg-rose-5" />
      </Pressable>
      <LinearGradient
        colors={[colors.get('amber-3'), colors.get('rose-5')]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="size-10 items-center justify-center rounded-full"
      >
        <Text className="font-sans-semibold text-sm leading-5 text-white">SK</Text>
      </LinearGradient>
    </View>
  );
}
