import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

const HEIGHT = 14;

/** Four bars that dance while the song plays, and rest when it's paused. */
export function Equalizer({ playing, height = HEIGHT }: { playing: boolean; height?: number }) {
  return (
    <View aria-hidden style={{ height }} className="flex-row gap-0.5">
      {[0, 320, 560, 150].map((late) => (
        <Bar key={late} late={late} playing={playing} height={height} />
      ))}
    </View>
  );
}

/** One bar, between a third of its height and all of it, twice in 900 ms, `late` ms into it. */
function Bar({ late, playing, height }: { late: number; playing: boolean; height: number }) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!playing) return;
    const go = (toValue: number) =>
      Animated.timing(at, {
        toValue,
        duration: 450,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: Platform.OS !== 'web',
      });
    let on = true;
    const dance = Animated.loop(Animated.sequence([go(1), go(0)]));
    const timer = setTimeout(() => on && dance.start(), late);
    return () => {
      on = false;
      clearTimeout(timer);
      dance.stop();
    };
  }, [at, late, playing]);
  // (a scale shrinks a bar toward its middle: moved down by half of what it lost, it stands still)
  return (
    <Animated.View
      style={{
        height,
        transform: [
          { translateY: at.interpolate({ inputRange: [0, 1], outputRange: [height * 0.35, 0] }) },
          { scaleY: at.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
        ],
      }}
      className="w-[3px] rounded-full bg-pulse"
    />
  );
}
