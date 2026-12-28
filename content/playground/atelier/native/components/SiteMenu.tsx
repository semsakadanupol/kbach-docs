import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PARTS, type Part } from '../data/parts';

/** The menu of a small screen, under the header: it slides and fades in, and out again. */
export function SiteMenu({ open, onPick }: { open: boolean; onPick: (part: Part) => void }) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(at, {
      toValue: open ? 1 : 0,
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [at, open]);
  const translateY = at.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });
  return (
    <Animated.View
      // (closed, it's still there: it takes no taps, and a screen reader skips it)
      pointerEvents={open ? 'auto' : 'none'}
      aria-hidden={!open}
      style={{ opacity: at, transform: [{ translateY }] }}
      className="absolute inset-x-0 top-[79px] z-10 border-b border-seam bg-bone shadow-xl md:hidden"
    >
      <SafeAreaView edges={['left', 'right']}>
        {PARTS.map((part) => (
          <Pressable
            key={part}
            onPress={() => onPick(part)}
            focusable={open}
            className="px-6 py-3 active:bg-seam/40"
          >
            <Text className="font-serif-light text-3xl leading-10 text-ink">{part}</Text>
          </Pressable>
        ))}
      </SafeAreaView>
    </Animated.View>
  );
}
