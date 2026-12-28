import { memo, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Art } from '../lib/tracks';
import { Cover } from './Cover';

const LIBRARY: { name: string; by: string; art: Art }[] = [
  { name: 'Late Night Drive', by: 'Tempo', art: 'neon' },
  { name: 'Sunday Slow', by: 'You', art: 'sunset' },
  { name: 'Deep Focus', by: 'Tempo', art: 'forest' },
  { name: 'Swim Season', by: 'Mira', art: 'ocean' },
  { name: 'Golden Hour', by: 'You', art: 'citrus' },
];
const WIDTH = 288;

/** The way around, and the library under it. The open playlist is marked. onPick: a link was tapped. */
export const Library = memo(function Library({ onPick }: { onPick?: () => void }) {
  return (
    <View className="flex-1 gap-2">
      <View className="rounded-2xl bg-deck p-3">
        <Pressable
          onPress={onPick}
          className="flex-row items-center gap-4 rounded-lg px-3 py-3 active:bg-ink/5"
        >
          <Icon name="home" className="size-5 text-ink" />
          <Text className="font-sans-semibold text-[15px] leading-5 text-ink">Home</Text>
        </Pressable>
        <Pressable
          onPress={onPick}
          className="flex-row items-center gap-4 rounded-lg px-3 py-3 active:bg-ink/5"
        >
          <Icon name="search" className="size-5 text-faint" />
          <Text className="font-sans-semibold text-[15px] leading-5 text-faint">Search</Text>
        </Pressable>
      </View>
      <ScrollView className="flex-1 rounded-2xl bg-deck">
        <View className="p-3">
          <View className="flex-row items-center justify-between px-3 py-2">
            <Text className="font-sans-semibold text-base leading-6 text-faint">Your library</Text>
            <Pressable aria-label="New playlist" className="ctrl-btn -mr-2">
              <Icon name="plus" className="size-5 text-faint" />
            </Pressable>
          </View>
          <View className="mt-1">
            {LIBRARY.map((p, i) => (
              <Pressable
                key={p.name}
                onPress={onPick}
                className={clsx(
                  'flex-row items-center gap-3 rounded-xl p-2 active:bg-ink/5',
                  i === 0 && 'bg-ink/5',
                )}
              >
                <Cover art={p.art} size={48} className="rounded-md" />
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className={clsx(
                      'font-sans-medium text-base leading-5',
                      i === 0 ? 'text-pulse' : 'text-ink',
                    )}
                  >
                    {p.name}
                  </Text>
                  <Text numberOfLines={1} className="font-sans text-sm leading-5 text-faint">
                    Playlist · {p.by}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

/**
 * The library as a drawer from the left, on a screen too narrow to show it beside the playlist. It
 * closes with its ✕, a tap beside it, Android's back button or a playlist picked, and slides away
 * before its Modal goes. It runs the screen's full height, so it keeps clear of the status bar and
 * the home bar (the insets).
 */
export function LibraryDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= 1024;
  const [at] = useState(() => new Animated.Value(0));
  // on the screen: from the moment it opens until it has slid away
  const [there, setThere] = useState(open);
  if (open && !there) setThere(true);
  useEffect(() => {
    Animated.timing(at, {
      toValue: open ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => finished && !open && setThere(false));
  }, [at, open]);
  const width = WIDTH + insets.left;

  return (
    <Modal visible={there && !wide} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={{ opacity: at }} className="absolute inset-0">
        <BlurView intensity={20} tint="dark" className="flex-1 bg-black/40">
          <Pressable onPress={onClose} aria-label="Close the menu" className="flex-1" />
        </BlurView>
      </Animated.View>
      <Animated.View
        style={{
          width,
          paddingTop: Math.max(8, insets.top),
          paddingBottom: Math.max(8, insets.bottom),
          paddingLeft: Math.max(8, insets.left),
          transform: [
            { translateX: at.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) },
          ],
        }}
        className="absolute inset-y-0 left-0 gap-2 bg-stage pr-2"
      >
        <View className="h-11 flex-row items-center justify-between pl-3">
          <Text className="font-sans-heavy text-lg leading-7 tracking-[-0.45px] text-ink">
            Tempo
          </Text>
          <Pressable onPress={onClose} aria-label="Close menu" className="ctrl-btn">
            <Icon name="close" className="size-5 text-faint" />
          </Pressable>
        </View>
        <Library onPick={onClose} />
      </Animated.View>
    </Modal>
  );
}
