import { View, useWindowDimensions } from 'react-native';
import Svg, { Defs, G, Line, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@kbach/react-native';
import { Light } from './Light';

/** The aurora: three soft lights drifting behind everything, over a grid that fades out downward. */
export function Backdrop() {
  const { isDark } = useTheme();
  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
      <Light
        id="violet-light"
        color={isDark ? 'violet-8' : 'violet-4'}
        opacity={0.42}
        seconds={16}
        className="-top-[260px] -left-[150px] size-[820px]"
      />
      <Light
        id="fuchsia-light"
        color={isDark ? 'fuchsia-8' : 'fuchsia-3'}
        opacity={isDark ? 0.3 : 0.42}
        seconds={24}
        className="-top-[30px] -right-[80px] size-[680px]"
      />
      <Light
        id="amber-light"
        color={isDark ? 'amber-7' : 'amber-3'}
        opacity={isDark ? 0.15 : 0.42}
        seconds={20}
        className="top-[38%] -left-[20px] size-[560px]"
      />
      <Grid />
    </View>
  );
}

const CELL = 56;

function Grid() {
  const { width, height } = useWindowDimensions();
  const every = (length: number) =>
    Array.from({ length: Math.ceil(length / CELL) }, (_, i) => i * CELL + 0.5);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <LinearGradient id="grid-fade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0.1} stopColor="#fff" stopOpacity={1} />
          <Stop offset={0.6} stopColor="#fff" stopOpacity={0} />
        </LinearGradient>
        <Mask id="grid-mask">
          <Rect width={width} height={height} fill="url(#grid-fade)" />
        </Mask>
      </Defs>
      <G mask="url(#grid-mask)" stroke="#7f7f7f" strokeOpacity={0.09}>
        {every(width).map((x) => (
          <Line key={'x' + x} x1={x} x2={x} y1={0} y2={height} />
        ))}
        {every(height).map((y) => (
          <Line key={'y' + y} x1={0} x2={width} y1={y} y2={y} />
        ))}
      </G>
    </Svg>
  );
}
