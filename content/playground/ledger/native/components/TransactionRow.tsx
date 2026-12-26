import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Transaction } from '../lib/data';
import { formatMoney } from '../lib/format';
import { toneSoft, toneText } from '../lib/tones';

/** One payment: who, what for, and how much; money in is green. */
export function TransactionRow({ item }: { item: Transaction }) {
  const { name, detail, amount, tone } = item;
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  return (
    <View className="flex-row items-center gap-3 px-5 py-3.5">
      <View className={clsx('size-9 items-center justify-center rounded-xl', toneSoft(tone))}>
        <Text className={clsx('font-sans-semibold text-xs leading-4', toneText(tone))}>
          {initials}
        </Text>
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-sans-medium text-sm leading-5 text-ink">
          {name}
        </Text>
        <Text numberOfLines={1} className="small">
          {detail}
        </Text>
      </View>
      <Text
        className={clsx(
          'font-mono-medium text-sm leading-5',
          amount > 0 ? 'text-gain' : 'text-ink',
        )}
      >
        {amount > 0 ? '+' : ''}
        {formatMoney(amount)}
      </Text>
    </View>
  );
}
