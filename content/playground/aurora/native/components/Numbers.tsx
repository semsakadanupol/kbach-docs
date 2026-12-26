import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

/** Three numbers that count up the first time they're on the screen. */
export function Numbers({ seen }: { seen: boolean }) {
  return (
    <View className="px-5 py-10">
      <View className="gap-px overflow-hidden rounded-3xl border border-edge bg-edge">
        <Figure label="writers" value={40000} suffix="+" seen={seen} />
        <Figure label="notes linked" value={12} suffix="M" seen={seen} />
        <Figure label="on the App Store" value={4.9} suffix="★" seen={seen} />
      </View>
    </View>
  );
}

function Figure({
  label,
  value,
  suffix,
  seen,
}: {
  label: string;
  value: number;
  suffix: string;
  seen: boolean;
}) {
  const n = useCountUp(value, seen);
  return (
    <View className="items-center gap-1 bg-panel px-6 py-10">
      <Text className="font-sans-semibold text-5xl leading-[48px] tracking-[-1.2px] text-ink">
        {Number.isInteger(value) ? Math.round(n).toLocaleString('en') : n.toFixed(1)}
        {suffix}
      </Text>
      <Text className="font-sans text-sm leading-5 text-soft">{label}</Text>
    </View>
  );
}

/** From nothing to a number in 1.4 seconds, slower and slower, once go is on. */
function useCountUp(to: number, go: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    let frame = 0;
    const start = Date.now();
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / 1400);
      setN(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, go]);
  return n;
}
