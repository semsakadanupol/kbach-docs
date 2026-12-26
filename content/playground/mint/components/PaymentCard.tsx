import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { PayCard } from '../lib/data';
import { money } from '../lib/money';

/** A card, drawn: solid color, two soft circles for depth, a chip, and the masked number. */
export function PaymentCard({ card, width }: { card: PayCard; width: number }) {
  const light = card.tone !== 'night';
  return (
    <View
      style={{ width }}
      className={clsx(
        'h-48 justify-between overflow-hidden rounded-[28px] p-5 shadow-xl',
        card.tone === 'mint' && 'bg-emerald-5',
        card.tone === 'night' && 'bg-zinc-12',
        card.tone === 'coral' && 'bg-orange-5',
      )}
    >
      <View className="absolute -top-16 -right-10 size-48 rounded-full bg-white/15" />
      <View className="absolute -bottom-20 -left-6 size-40 rounded-full bg-black/10" />
      <View className="flex-row items-start justify-between">
        <View>
          <Text className={clsx('text-xs font-bold', light ? 'text-white/80' : 'text-white/50')}>
            {card.label}
          </Text>
          <Text className="mt-1 text-2xl font-extrabold text-white">{money(card.balance)}</Text>
        </View>
        <Text className="text-lg font-black text-white italic">mint</Text>
      </View>
      <View className="flex-row items-end justify-between">
        <View className="h-8 w-11 rounded-md bg-amber-3/90">
          <View className="absolute inset-x-0 top-3.5 h-px bg-amber-7/50" />
          <View className="absolute inset-y-0 left-5 w-px bg-amber-7/50" />
        </View>
        <Text className="text-base font-bold tracking-[3px] text-white">•••• {card.last4}</Text>
      </View>
    </View>
  );
}
