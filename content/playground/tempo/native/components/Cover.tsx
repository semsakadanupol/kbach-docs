import { useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { useColors } from '@kbach/react-native';
import type { Art } from '../lib/tracks';

/** Each art's sky: which way its gradient runs (from, to: corners of a 1 × 1 box), and its colors. */
const SKIES: Record<Art, { from: [number, number]; to: [number, number]; colors: string[] }> = {
  sunset: { from: [0, 0], to: [0, 1], colors: ['amber-4', 'orange-5', 'rose-7'] },
  ocean: { from: [0, 0], to: [1, 1], colors: ['cyan-3', 'sky-6', 'indigo-9'] },
  forest: { from: [0, 1], to: [0, 0], colors: ['emerald-11', 'emerald-7', 'lime-4'] },
  neon: { from: [0, 0], to: [1, 1], colors: ['fuchsia-6', 'violet-8', 'indigo-11'] },
  dusk: { from: [0, 0], to: [0, 1], colors: ['indigo-9', 'purple-7', 'pink-5'] },
  citrus: { from: [0, 1], to: [1, 0], colors: ['yellow-3', 'lime-4', 'emerald-5'] },
};

/**
 * An album cover with no picture: a gradient and a few shapes, one design per art, drawn on a
 * 100 × 100 grid so it's the same at any size. className rounds it and gives it its shadow.
 */
export function Cover({ art, size, className }: { art: Art; size: number; className: string }) {
  const colors = useColors();
  const id = useId().replace(/\W/g, '');
  const sky = SKIES[art];
  return (
    <View
      style={{ width: size, height: size, backgroundColor: colors.get(sky.colors[1]) }}
      className={className}
    >
      <View className={'size-full overflow-hidden ' + className}>
        <Svg viewBox="0 0 100 100" width={size} height={size}>
          <Defs>
            <LinearGradient
              id={id + 'sky'}
              x1={sky.from[0]}
              y1={sky.from[1]}
              x2={sky.to[0]}
              y2={sky.to[1]}
            >
              {sky.colors.map((c, i) => (
                <Stop key={c} offset={i / 2} stopColor={colors.get(c)} />
              ))}
            </LinearGradient>
            <LinearGradient id={id + 'shade'} x1={0} y1={0} x2={0} y2={1}>
              <Stop offset={0} stopColor="#000" stopOpacity={0} />
              <Stop offset={1} stopColor="#000" stopOpacity={0.2} />
            </LinearGradient>
          </Defs>
          <Rect width={100} height={100} fill={`url(#${id}sky)`} />
          <Scene art={art} id={id} px={100 / size} />
          <Rect width={100} height={100} fill={`url(#${id}shade)`} />
        </Svg>
      </View>
    </View>
  );
}

/** What's in the sky: a sun or a moon, and a horizon. px is one pixel, on the cover's grid. */
function Scene({ art, id, px }: { art: Art; id: string; px: number }) {
  const { get } = useColors();
  switch (art) {
    case 'sunset':
      return (
        <>
          <Circle cx={50} cy={40} r={22} fill={get('amber-1/90')} />
          <Rect y={62} width={100} height={38} fill={get('rose-11/80')} />
        </>
      );
    case 'ocean':
      return (
        <>
          <Ellipse cx={50} cy={85} rx={70} ry={30} fill="rgba(255,255,255,0.25)" />
          <Rect y={72} width={100} height={28} fill={get('indigo-11/60')} />
        </>
      );
    case 'forest':
      return (
        <>
          <Circle cx={73} cy={25} r={11} fill={get('lime-1/80')} />
          <Polygon
            points="0,73 20,59.5 38,75.3 60,55 80,70.8 100,61.8 100,100 0,100"
            fill={get('emerald-12/70')}
          />
        </>
      );
    case 'neon':
      return (
        <>
          <Shine
            id={id}
            cx={50}
            cy={50}
            edge={28}
            r={28 + 24 * px}
            strength={0.4}
            color="fuchsia-5"
          />
          <Circle
            cx={50}
            cy={50}
            r={28 - 1.5 * px}
            fill="none"
            stroke={get('fuchsia-2/80')}
            strokeWidth={3 * px}
          />
          <G stroke={get('fuchsia-5/50')} strokeWidth={px}>
            {[0, 14, 28, 42, 56, 70, 84, 98].map((x) => (
              <Line key={'x' + x} x1={x} x2={x} y1={70} y2={100} />
            ))}
            {[70, 77.5, 85, 92.5].map((y) => (
              <Line key={'y' + y} x1={0} x2={100} y1={y} y2={y} />
            ))}
          </G>
        </>
      );
    case 'dusk':
      return (
        <>
          <Shine id={id} cx={67} cy={31} edge={15} r={15 + 30 * px} strength={0.3} color="pink-2" />
          <Circle cx={67} cy={31} r={15} fill={get('pink-1/80')} />
          <Rect y={78} width={100} height={22} fill={get('indigo-12/70')} />
        </>
      );
    case 'citrus':
      return (
        <Circle
          cx={77.5}
          cy={77.5}
          r={37.5 - 5 * px}
          fill={get('yellow-2/50')}
          stroke={get('yellow-1/60')}
          strokeWidth={10 * px}
        />
      );
  }
}

// how a CSS shadow fades, from the shape's edge to the end of its blur
const FADE = [
  [0, 1],
  [0.25, 0.62],
  [0.5, 0.32],
  [0.75, 0.11],
  [1, 0],
];

/** The glow round a shape: from its edge outward to r, nothing inside it. */
function Shine({
  id,
  cx,
  cy,
  edge,
  r,
  strength,
  color,
}: {
  id: string;
  cx: number;
  cy: number;
  edge: number;
  r: number;
  strength: number;
  color: string;
}) {
  const { get } = useColors();
  const from = edge / r;
  return (
    <>
      <Defs>
        <RadialGradient id={id + 'shine'} cx="50%" cy="50%" r="50%">
          <Stop offset={from} stopColor={get(color)} stopOpacity={0} />
          {FADE.map(([at, light]) => (
            <Stop
              key={at}
              offset={from + (1 - from) * at}
              stopColor={get(color)}
              stopOpacity={light * strength}
            />
          ))}
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill={`url(#${id}shine)`} />
    </>
  );
}
