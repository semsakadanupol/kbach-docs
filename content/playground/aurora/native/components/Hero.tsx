import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as Fill, Stop, Text as Letters } from 'react-native-svg';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { Appear } from './Appear';

const FACES = [
  ['amber-3', 'rose-5'],
  ['sky-3', 'indigo-6'],
  ['emerald-3', 'teal-6'],
  ['fuchsia-3', 'violet-6'],
];

/** The first thing you see: what it is, two ways in, and who already switched. */
export function Hero({ go }: { go: (part: string) => void }) {
  const colors = useColors();
  return (
    <View className="items-center px-5 pb-14">
      <Appear from={-12}>
        <Pressable onPress={() => go('pricing')} className="h-11 justify-center active:opacity-70">
          <View className="glass flex-row items-center gap-2 rounded-full py-1 pr-3.5 pl-1">
            <View className="rounded-full bg-ink px-2 py-0.5">
              <Text className="font-sans-semibold text-[11px] leading-[14px] text-canvas">New</Text>
            </View>
            <Text className="font-sans-medium text-xs leading-4 text-soft">
              Aurora 2.0 writes with you
            </Text>
            <Icon name="arrow-right" className="size-3.5 text-soft" />
          </View>
        </Pressable>
      </Appear>

      <Appear className="mt-4 items-center">
        <Text className="font-sans-semibold text-5xl leading-[48px] tracking-[-2.2px] text-ink">
          Notes that
        </Text>
        {/* letters filled with a gradient: SVG text, as a phone has no background-clip */}
        <Svg width={260} height={56} viewBox="0 0 260 56" accessibilityLabel="write back.">
          <Defs>
            <Fill id="write-back" gradientUnits="userSpaceOnUse" x1={30} y1={0} x2={230} y2={0}>
              <Stop offset={0} stopColor={colors.get('violet-6')} />
              <Stop offset={0.5} stopColor={colors.get('fuchsia-5')} />
              <Stop offset={1} stopColor={colors.get('amber-5')} />
            </Fill>
          </Defs>
          <Letters
            x={130}
            y={38}
            textAnchor="middle"
            fontFamily="InstrumentSerif_400Regular_Italic"
            fontSize={48}
            fill="url(#write-back)"
          >
            write back.
          </Letters>
        </Svg>
      </Appear>

      <Appear delay={150}>
        <Text className="mt-4 text-center font-sans text-lg leading-[29px] text-soft">
          Aurora reads what you write, links it to everything else you know, and offers the next
          sentence when you stall. Press Tab to keep it.
        </Text>
      </Appear>

      <Appear delay={300} className="mt-9 items-center gap-3">
        <Pressable onPress={() => go('pricing')} className="btn bg-ink active:scale-95">
          <Text className="btn-text text-canvas">Start writing free</Text>
          <Icon name="arrow-right" className="size-3.5 text-canvas" />
        </Pressable>
        <Pressable onPress={() => go('product')} className="btn active:bg-ink/5">
          <View className="size-6 items-center justify-center rounded-full bg-ink/10">
            <Icon name="play" variant="solid" className="size-3 text-ink" />
          </View>
          <Text className="btn-text text-ink">Watch the 90-second tour</Text>
        </Pressable>
      </Appear>

      <Appear delay={500} from={0} className="mt-9 flex-row items-center justify-center gap-3">
        <View className="flex-row">
          {FACES.map(([from, to], i) => (
            <LinearGradient
              key={from}
              colors={[colors.get(from), colors.get(to)]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ marginLeft: i ? -10 : 0 }}
              className="size-8 rounded-full border-2 border-canvas"
            />
          ))}
        </View>
        <Text className="font-sans text-sm leading-5 text-soft">
          <Text className="font-sans-semibold text-ink">40,000+</Text> writers switched this year
        </Text>
      </Appear>
    </View>
  );
}
