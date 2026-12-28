import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { clsx, useColors } from '@kbach/react-native';

/**
 * The sun, or the moon: a disc with a soft edge, blur points of it (a phone has no blur for a View,
 * so it's a gradient that ends there). className places it and gives it its size.
 */
export function Sun({
  color,
  blur,
  className,
}: {
  color: string;
  blur: number;
  className: string;
}) {
  const id = useId().replace(/\W/g, '');
  const fill = useColors().get(color);
  const [size, setSize] = useState(0);
  // the disc's own radius, and how far the soft edge reaches past it
  const r = size / 2;
  const reach = r + blur * 2;
  return (
    <View
      onLayout={(e) => setSize(e.nativeEvent.layout.width)}
      className={clsx('absolute', className)}
    >
      {size > 0 && (
        <Svg width={reach * 2} height={reach * 2} style={{ margin: -blur * 2 }}>
          <Defs>
            <RadialGradient id={id} cx="50%" cy="50%" r="50%">
              <Stop offset={(r - blur * 2) / reach} stopColor={fill} />
              <Stop offset={1} stopColor={fill} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={reach} cy={reach} r={reach} fill={`url(#${id})`} />
        </Svg>
      )}
    </View>
  );
}
