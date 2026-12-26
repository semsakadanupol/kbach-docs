import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, View } from 'react-native';

/**
 * Its children running past in a row, for ever: they're there twice, and the row moves by one of
 * them. (A ScrollView nobody can scroll: in it a row can be wider than the screen.)
 */
export function Marquee({ seconds, children }: { seconds: number; children: React.ReactNode }) {
  const [width, setWidth] = useState(0);
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!width) return;
    at.setValue(0);
    const run = Animated.loop(
      Animated.timing(at, {
        toValue: -width,
        duration: seconds * 1000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    run.start();
    return () => run.stop();
  }, [at, width, seconds]);
  return (
    <ScrollView
      horizontal
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      pointerEvents="none"
    >
      <Animated.View style={{ transform: [{ translateX: at }] }} className="flex-row">
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} className="flex-row">
          {children}
        </View>
        <View aria-hidden className="flex-row">
          {children}
        </View>
      </Animated.View>
    </ScrollView>
  );
}
