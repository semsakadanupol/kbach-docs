import { useState } from 'react';
import { Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as Label,
} from 'react-native-svg';
import { clsx, useColors } from '@kbach/react-native';
import type { Month } from '../lib/data';
import { areaPath, formatMoney, smoothPath, toPoints } from '../lib/format';

const H = 140;
/** Room for the last month's dot. */
const EDGE = 7;
const RANGES = [6, 12] as const;

/**
 * Income and spending by month, as two curves, drawn as wide as the card (W is measured). A finger
 * on it shows that month's numbers beside a crosshair; 6M / 12M picks how far back it goes.
 */
export function RevenueChart({ months }: { months: Month[] }) {
  const colors = useColors();
  const [W, setW] = useState(0);
  const [range, setRange] = useState<(typeof RANGES)[number]>(12);
  const [picked, setPicked] = useState<number | null>(null);
  const shown = months.slice(-range);
  const max = Math.max(...shown.map((m) => m.income)) * 1.15;
  const curve = (values: number[]) => toPoints(values, W - EDGE, H, max);
  const income = curve(shown.map((m) => m.income));
  const spend = curve(shown.map((m) => m.spend));
  const at = picked ?? shown.length - 1;
  const total = shown.reduce((sum, m) => sum + m.income - m.spend, 0);

  const pick = (e: GestureResponderEvent) => {
    const i = Math.round((e.nativeEvent.locationX / (W - EDGE)) * (shown.length - 1));
    setPicked(Math.min(shown.length - 1, Math.max(0, i)));
  };

  return (
    <View className="card p-5">
      <View className="flex-row flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <View>
          <Text className="caption">Cash flow</Text>
          <Text className="mt-1 font-mono-medium text-3xl leading-9 tracking-[-0.75px] text-ink">
            {formatMoney(total)}
          </Text>
          <View className="mt-3 flex-row gap-4">
            <View className="flex-row items-center gap-1.5">
              <View className="size-2 rounded-full bg-brand" />
              <Text className="small">Income</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <View className="size-2 rounded-full bg-violet-5" />
              <Text className="small">Spending</Text>
            </View>
          </View>
        </View>
        <View className="flex-row rounded-xl bg-raised p-1">
          {RANGES.map((r) => (
            <Pressable
              key={r}
              aria-pressed={range === r}
              onPress={() => {
                setRange(r);
                setPicked(null);
              }}
              className={clsx('segment', range === r && 'bg-surface shadow-sm')}
            >
              <Text
                className={clsx(
                  'font-sans-semibold text-xs leading-4',
                  range === r ? 'text-ink' : 'text-muted',
                )}
              >
                {r}M
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* (the chart answers the touch itself, so it follows a finger sideways; a finger that goes
          up or down still scrolls the screen) */}
      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
        aria-label="Income and spending by month"
        className="mt-6 h-[164px]"
      >
        {W > 0 && (
          <View pointerEvents="none">
            <Svg width={W} height={H + 24} viewBox={`0 0 ${W} ${H + 24}`}>
              <Defs>
                <LinearGradient id="income-fill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset={0} stopColor={colors.get('brand')} stopOpacity={0.28} />
                  <Stop offset={1} stopColor={colors.get('brand')} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              {[0, 1, 2, 3].map((i) => (
                <Line
                  key={i}
                  x1={0}
                  x2={W}
                  y1={(H / 3) * i}
                  y2={(H / 3) * i}
                  stroke={colors.get('line')}
                  strokeDasharray="4 6"
                />
              ))}
              <Path d={areaPath(income, H)} fill="url(#income-fill)" />
              <Path
                d={smoothPath(income)}
                fill="none"
                stroke={colors.get('brand')}
                strokeWidth={2.5}
              />
              <Path
                d={smoothPath(spend)}
                fill="none"
                stroke={colors.get('violet-5')}
                strokeWidth={2.5}
                strokeDasharray="6 6"
              />
              {/* the crosshair */}
              <Line
                x1={income[at].x}
                x2={income[at].x}
                y1={0}
                y2={H}
                stroke={colors.get('ink/20')}
              />
              <Dot x={income[at].x} y={income[at].y} color="brand" />
              <Dot x={spend[at].x} y={spend[at].y} color="violet-5" />
              {/* every month of six, every second one of twelve */}
              {shown.map(
                (m, i) =>
                  (range === 6 || i % 2 === 1) && (
                    <Label
                      key={m.month}
                      x={income[i].x}
                      y={H + 20}
                      textAnchor={i === 0 ? 'start' : i === shown.length - 1 ? 'end' : 'middle'}
                      fontSize={11}
                      fontFamily={i === at ? 'Geist_600SemiBold' : 'Geist_400Regular'}
                      fill={colors.get(i === at ? 'ink' : 'muted')}
                    >
                      {m.month}
                    </Label>
                  ),
              )}
            </Svg>
            {/* the month's numbers, beside the crosshair */}
            <View
              style={
                at > shown.length / 2
                  ? { right: W - income[at].x + 12 }
                  : { left: income[at].x + 12 }
              }
              className="absolute top-0 w-[136px] rounded-xl border border-line bg-surface/95 px-3 py-2 shadow-md"
            >
              <Text className="font-sans-semibold text-xs leading-4 text-ink">
                {shown[at].month} 2026
              </Text>
              <Amount name="Income" value={shown[at].income} />
              <Amount name="Spending" value={shown[at].spend} />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function Dot({ x, y, color }: { x: number; y: number; color: string }) {
  const colors = useColors();
  return (
    <Circle
      cx={x}
      cy={y}
      r={5}
      fill={colors.get('surface')}
      stroke={colors.get(color)}
      strokeWidth={3}
    />
  );
}

function Amount({ name, value }: { name: string; value: number }) {
  return (
    <View className="mt-1 flex-row justify-between">
      <Text className="small">{name}</Text>
      <Text className="font-mono text-xs leading-4 text-ink">{formatMoney(value, true)}</Text>
    </View>
  );
}
