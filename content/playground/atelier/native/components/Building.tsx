import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Polygon, Rect } from 'react-native-svg';
import { clsx, useColors, useTheme } from '@kbach/react-native';
import type { Shape, Sky as Time } from '../data/projects';
import { Sky } from './Sky';
import { Sun } from './Sun';

/**
 * A project's "photo": a building made of nothing but Views and a few SVG shapes, in front of the
 * light of a time of day. It fills the box it's in; everything is in percent.
 */
export function Building({ shape, sky }: { shape: Shape; sky: Time }) {
  const colors = useColors();
  const { isDark } = useTheme();
  return (
    <View className="absolute inset-0 overflow-hidden">
      <Sky time={sky} />
      <Sun
        color={isDark ? 'amber-2/60' : 'white/70'}
        blur={1}
        className="top-[14%] right-[16%] size-14"
      />
      {shape === 'tower' && (
        <>
          <Windows className="bottom-0 left-[28%] h-[82%] w-[40%] bg-stone-1 shadow-xl" />
          <Windows className="bottom-0 left-[58%] h-[55%] w-[22%] bg-stone-3" />
        </>
      )}
      {shape === 'arch' && (
        <>
          <View className="absolute bottom-0 left-[24%] h-[78%] w-[52%] rounded-t-full bg-stone-1 shadow-xl" />
          <View className="absolute bottom-0 left-[39%] h-[46%] w-[22%] rounded-t-full bg-stone-9" />
        </>
      )}
      {shape === 'stair' && (
        <View className="absolute inset-x-[12%] bottom-0 h-[70%]">
          <Svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
            <Polygon
              points="0,100 0,75 25,75 25,50 50,50 50,25 75,25 75,0 100,0 100,100"
              fill={colors.get('orange-1')}
            />
          </Svg>
        </View>
      )}
      {shape === 'dome' && (
        <>
          <View className="absolute bottom-[18%] left-[19%] aspect-[2/1] w-[62%] rounded-t-full bg-stone-1 shadow-xl" />
          <View className="absolute inset-x-[14%] bottom-0 h-[18%] bg-stone-3" />
        </>
      )}
      {shape === 'slab' && (
        <>
          <View className="absolute bottom-[38%] left-[16%] h-[20%] w-[60%] bg-stone-1 shadow-xl" />
          <View className="absolute bottom-[18%] left-[30%] h-[20%] w-[56%] bg-stone-2 shadow-xl" />
          <View className="absolute bottom-0 left-[22%] h-[18%] w-[10%] bg-stone-3" />
          <View className="absolute bottom-[42%] left-[22%] h-[12%] w-[26%] bg-sky-9/60" />
        </>
      )}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.25)']}
        className="absolute inset-x-0 bottom-0 h-1/3"
      />
    </View>
  );
}

const COLUMNS = Array.from({ length: 24 }, (_, i) => i * 18 + 11);
const FLOORS = Array.from({ length: 30 }, (_, i) => i * 22 + 15.4);

/** A wall of windows: two sets of stripes crossing, as far as the wall goes. */
function Windows({ className }: { className: string }) {
  return (
    <View className={clsx('absolute', className)}>
      <Svg width="100%" height="100%">
        {COLUMNS.map((x) => (
          <Rect key={'x' + x} x={x} y={0} width={7} height="100%" fill="#000" fillOpacity={0.18} />
        ))}
        {FLOORS.map((y) => (
          <Rect
            key={'y' + y}
            x={0}
            y={y}
            width="100%"
            height={6.6}
            fill="#000"
            fillOpacity={0.18}
          />
        ))}
      </Svg>
    </View>
  );
}
