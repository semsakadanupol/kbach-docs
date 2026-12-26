import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

/** Fades in while it rises into its place (or drops: a negative from), once. */
export function Appear({
  delay = 0,
  from = 20,
  className,
  children,
}: {
  delay?: number;
  from?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(at, {
      toValue: 1,
      duration: 500,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [at, delay]);
  const translateY = at.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  return (
    <Animated.View style={{ opacity: at, transform: [{ translateY }] }} className={className}>
      {children}
    </Animated.View>
  );
}
