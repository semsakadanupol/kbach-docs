import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors } from '@kbach/react-native';

const R = 80;
const CIRCLE = 2 * Math.PI * R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Progress as a ring, filled clockwise from the top. It draws itself as the screen opens. */
export function ActivityRing({
  progress,
  children,
}: {
  progress: number;
  children?: React.ReactNode;
}) {
  const colors = useColors();
  const length = Math.min(1, progress) * CIRCLE;
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(at, {
      toValue: 1,
      duration: 1200,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: false, // (a line's dashes: only styles can run on the native side)
    }).start();
  }, [at]);
  // One dash as long as the progress, pushed back out of sight by its own length, then let in
  const offset = at.interpolate({ inputRange: [0, 1], outputRange: [length, 0] });
  return (
    <View className="size-52 items-center justify-center">
      <View style={{ transform: [{ rotate: '-90deg' }] }} className="absolute inset-0">
        <Svg viewBox="0 0 180 180" className="size-full">
          <Circle
            cx={90}
            cy={90}
            r={R}
            fill="none"
            strokeWidth={13}
            stroke={colors.get('white/12')}
          />
          <AnimatedCircle
            cx={90}
            cy={90}
            r={R}
            fill="none"
            strokeWidth={13}
            strokeLinecap="round"
            strokeDasharray={`${length} ${CIRCLE}`}
            strokeDashoffset={offset}
            stroke={colors.get('volt')}
          />
        </Svg>
      </View>
      <View className="items-center">{children}</View>
    </View>
  );
}
