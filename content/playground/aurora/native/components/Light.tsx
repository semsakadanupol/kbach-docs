import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { useColors } from '@kbach/react-native';

/**
 * A soft light: a radial gradient that fades out as a blurred shape would. It drifts slowly, there
 * and back, in `seconds` (0: it stays). className places and sizes it.
 */
export function Light({
  id,
  color,
  opacity,
  seconds = 0,
  className,
}: {
  /** its gradient's name: one of its own on the screen */
  id: string;
  /** a color's name, as in a class: 'violet-5' */
  color: string;
  opacity: number;
  seconds?: number;
  className: string;
}) {
  const colors = useColors();
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!seconds) return;
    const half = (toValue: number) =>
      Animated.timing(at, {
        toValue,
        duration: seconds * 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: Platform.OS !== 'web',
      });
    const drift = Animated.loop(Animated.sequence([half(1), half(0)]));
    drift.start();
    return () => drift.stop();
  }, [at, seconds]);
  const move = (to: number) => at.interpolate({ inputRange: [0, 1], outputRange: [0, to] });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        transform: [
          { translateX: move(24) },
          { translateY: move(-32) },
          { scale: at.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
        ],
      }}
      className={'absolute ' + className}
    >
      <Svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            {[1, 0.85, 0.5, 0.18, 0].map((part, i) => (
              <Stop
                key={part}
                offset={i / 4}
                stopColor={colors.get(color)}
                stopOpacity={part * opacity}
              />
            ))}
          </RadialGradient>
        </Defs>
        <Ellipse cx="50" cy="50" rx="50" ry="50" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}
