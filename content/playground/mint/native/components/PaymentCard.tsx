import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@kbach/react-native';
import type { CardTone, PayCard } from '../lib/data';
import { money } from '../lib/money';

/** Each tone's gradient, and the color of its shadow. */
const TONES: Record<CardTone, { from: string; to: string; shadow: string }> = {
  mint: { from: 'emerald-5', to: 'teal-7', shadow: 'emerald-6' },
  night: { from: 'zinc-9', to: 'zinc-12', shadow: 'black' },
  coral: { from: 'orange-5', to: 'rose-6', shadow: 'orange-5' },
};

/**
 * A card, drawn: a gradient, two soft circles for depth, a chip, and the masked number. The shadow
 * is on the outer View: the inner one cuts what's past its corners, a shadow too.
 */
export function PaymentCard({ card, width }: { card: PayCard; width: number }) {
  const { get } = useColors();
  const tone = TONES[card.tone];
  return (
    <View
      style={{
        width,
        backgroundColor: get(tone.to),
        shadowColor: get(tone.shadow),
        shadowOpacity: 0.25,
      }}
      className="h-52 rounded-[28px] shadow-xl"
    >
      <LinearGradient
        colors={[get(tone.from), get(tone.to)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-1 justify-between overflow-hidden rounded-[28px] p-6"
      >
        <View className="absolute -top-16 -right-10 size-48 rounded-full bg-white/15" />
        <View className="absolute -bottom-20 -left-6 size-40 rounded-full bg-black/10" />
        <View className="flex-row items-start justify-between">
          <View>
            <Text className="font-sans-bold text-xs leading-4 text-white/80">{card.label}</Text>
            <Text className="mt-1 font-sans-heavy text-2xl leading-8 text-white">
              {money(card.balance)}
            </Text>
          </View>
          {/* (the font has no italic: a slant does it) */}
          <Text
            style={{ transform: [{ skewX: '-14deg' }] }}
            className="font-sans-heavy text-lg leading-7 text-white"
          >
            mint
          </Text>
        </View>
        <View className="flex-row items-end justify-between">
          <View className="h-8 w-11 rounded-md bg-amber-3/90">
            <View className="absolute inset-x-0 top-3.5 h-px bg-amber-7/50" />
            <View className="absolute inset-y-0 left-5 w-px bg-amber-7/50" />
          </View>
          <Text className="font-sans-bold text-base leading-6 tracking-[3px] text-white">
            •••• {card.last4}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}
