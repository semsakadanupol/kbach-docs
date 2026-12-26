import { View } from 'react-native';
import { clsx } from '@kbach/react-native';

const DOTS = 48;

/**
 * Progress as a ring of dots, filled clockwise from the top: a phone has no SVG or gradient here,
 * so each dot is a small View, placed round the circle with a style.
 */
export function ActivityRing({
  progress,
  size = 176,
  children,
}: {
  progress: number;
  size?: number;
  children?: React.ReactNode;
}) {
  const lit = Math.round(Math.min(1, progress) * DOTS);
  const r = size / 2 - 8;
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      {Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * 2 * Math.PI - Math.PI / 2;
        const big = i === lit - 1;
        const d = big ? 14 : 8;
        return (
          <View
            key={i}
            style={{
              left: size / 2 + r * Math.cos(angle) - d / 2,
              top: size / 2 + r * Math.sin(angle) - d / 2,
              width: d,
              height: d,
            }}
            className={clsx(
              'absolute rounded-full',
              i < lit ? 'bg-volt' : 'bg-white/15',
              big && 'border-2 border-night',
            )}
          />
        );
      })}
      {children}
    </View>
  );
}
