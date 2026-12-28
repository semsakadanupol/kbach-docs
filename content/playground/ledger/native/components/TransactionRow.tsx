import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Status, Transaction } from '../lib/data';
import { formatMoney } from '../lib/format';
import { toneSoft, toneText } from '../lib/tones';

/** One payment: who, what for, when, how it went and how much. Money in is green; a failed payment is crossed out. */
export function TransactionRow({ item }: { item: Transaction }) {
  const { name, detail, date, amount, status, tone } = item;
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  return (
    <View className="flex-row items-center py-3.5">
      <View className="flex-1 flex-row items-center gap-3 px-5 sm:px-6">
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
            {/* a phone has no room for the status column */}
            {status !== 'paid' && <Text className="capitalize md:hidden"> · {status}</Text>}
          </Text>
        </View>
      </View>
      <Text className="w-[18%] px-5 font-sans text-sm leading-5 text-muted max-sm:hidden sm:px-6">
        {date}
      </Text>
      <View className="w-[20%] items-start px-5 max-md:hidden sm:px-6">
        <StatusPill status={status} />
      </View>
      <Text
        numberOfLines={1}
        className={clsx(
          'w-36 px-5 text-right font-mono-medium text-sm leading-5 sm:w-40 sm:px-6',
          status === 'failed' ? 'text-muted line-through' : amount > 0 ? 'text-gain' : 'text-ink',
        )}
      >
        {amount > 0 ? '+' : ''}
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

function StatusPill({ status }: { status: Status }) {
  return (
    <View
      className={clsx(
        'flex-row items-center gap-1.5 rounded-full px-2.5 py-1',
        status === 'paid' && 'bg-gain/12',
        status === 'pending' && 'bg-amber-5/15',
        status === 'failed' && 'bg-loss/12',
      )}
    >
      <View
        className={clsx(
          'size-1.5 rounded-full',
          status === 'paid' && 'bg-gain',
          status === 'pending' && 'bg-amber-9 dark:bg-amber-3',
          status === 'failed' && 'bg-loss',
        )}
      />
      <Text
        className={clsx(
          'font-sans-semibold text-xs leading-4 capitalize',
          status === 'paid' && 'text-gain',
          status === 'pending' && 'text-amber-9 dark:text-amber-3',
          status === 'failed' && 'text-loss',
        )}
      >
        {status}
      </Text>
    </View>
  );
}
