import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { clsx, useColors } from '@kbach/react-native';
import type { Status, Transaction } from '../lib/data';
import { Appear } from './Appear';
import { TransactionRow } from './TransactionRow';

const FILTERS: (Status | 'all')[] = ['all', 'paid', 'pending', 'failed'];

/** The latest payments, with a filter by status and a search by name. */
export function Transactions({ items }: { items: Transaction[] }) {
  const colors = useColors();
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const shown = items.filter(
    (t) =>
      (filter === 'all' || t.status === filter) &&
      t.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <View className="card overflow-hidden">
      <View className="flex-row flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <Text className="font-sans-semibold text-lg leading-7 tracking-[-0.45px] text-ink">
          Transactions
        </Text>
        <View className="shrink flex-row flex-wrap items-center gap-2">
          <View role="tablist" className="flex-row rounded-xl bg-raised p-1">
            {FILTERS.map((f) => (
              <Pressable
                key={f}
                role="tab"
                aria-selected={filter === f}
                onPress={() => setFilter(f)}
                className={clsx('segment', filter === f && 'bg-surface shadow-sm')}
              >
                <Text
                  className={clsx(
                    'font-sans-semibold text-xs leading-4 capitalize',
                    filter === f ? 'text-ink' : 'text-muted',
                  )}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Find a name"
            placeholderTextColor={colors.get('muted')}
            className={clsx(
              'h-11 w-40 rounded-xl border bg-surface px-3 font-sans text-sm text-ink',
              focused ? 'border-brand' : 'border-line',
            )}
          />
        </View>
      </View>
      {/* (the columns: as wide here as in TransactionRow) */}
      <View className="flex-row border-y border-line bg-raised/60 py-2.5">
        <Text className="small flex-1 px-5 font-sans-medium sm:px-6">Name</Text>
        <Text className="small w-[18%] px-5 font-sans-medium max-sm:hidden sm:px-6">Date</Text>
        <Text className="small w-[20%] px-5 font-sans-medium max-md:hidden sm:px-6">Status</Text>
        <Text className="small w-36 px-5 text-right font-sans-medium sm:w-40 sm:px-6">Amount</Text>
      </View>
      {shown.map((t, i) => (
        <Appear key={t.id} from={0} className={clsx(i > 0 && 'border-t border-line')}>
          <TransactionRow item={t} />
        </Appear>
      ))}
      {shown.length === 0 && (
        <Text className="p-10 text-center font-sans text-sm leading-5 text-muted">
          Nothing matches.
        </Text>
      )}
    </View>
  );
}
