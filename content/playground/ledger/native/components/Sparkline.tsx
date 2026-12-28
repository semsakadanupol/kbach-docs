import Svg, { Circle, Path } from 'react-native-svg';
import { useColors } from '@kbach/react-native';
import { smoothPath, toPoints } from '../lib/format';

/** A small line of the last weeks, in a color of the config's, with a dot at the end. */
export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const stroke = useColors().get(color);
  const points = toPoints(values, 100, 32, Math.max(...values), Math.min(...values));
  const last = points[points.length - 1];
  return (
    <Svg viewBox="-2 -4 104 40" className="h-9 w-24 shrink sm:w-14 2xl:w-24">
      <Path
        d={smoothPath(points)}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={last.x} cy={last.y} r={3} fill={stroke} />
    </Svg>
  );
}
