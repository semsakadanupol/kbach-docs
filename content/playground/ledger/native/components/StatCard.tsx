import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Stat } from '../lib/data';
import { formatCount, formatMoney } from '../lib/format';
import { Sparkline } from './Sparkline';

/** One number, how it moved since last month, and its last twelve weeks. */
export function StatCard({ stat }: { stat: Stat }) {
  const up = stat.change >= 0;
  // spending going down is good news
  const good = stat.label === 'Spending' ? !up : up;
  return (
    <View className="card p-5">
      <View className="flex-row items-center justify-between">
        <Text className="caption">{stat.label}</Text>
        <View
          className={clsx(
            'flex-row items-center gap-0.5 rounded-full px-2 py-0.5',
            good ? 'bg-gain/12' : 'bg-loss/12',
          )}
        >
          <Icon
            name={up ? 'trending-up' : 'trending-down'}
            className={clsx('size-3.5', good ? 'text-gain' : 'text-loss')}
          />
          <Text
            className={clsx(
              'font-sans-semibold text-xs leading-4',
              good ? 'text-gain' : 'text-loss',
            )}
          >
            {Math.abs(stat.change)}%
          </Text>
        </View>
      </View>
      <View className="mt-4 flex-row items-end justify-between gap-3">
        <Text className="font-mono-medium text-2xl leading-8 tracking-[-0.6px] text-ink xl:(text-xl leading-7) 2xl:(text-2xl leading-8)">
          {stat.kind === 'money' ? formatMoney(stat.value) : formatCount(stat.value)}
        </Text>
        <Sparkline values={stat.series} color={good ? 'gain' : 'loss'} />
      </View>
    </View>
  );
}
