import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Label } from '../lib/board';

/** A label's colored pill. Every color class is written out here, where Kbach's build finds it. */
export function LabelPill({
  label,
  className = 'px-2 py-0.5',
}: {
  label: Label;
  className?: string;
}) {
  return (
    <View
      className={clsx(
        'flex-row items-center gap-1.5 self-start rounded-full',
        label === 'design' && 'bg-fuchsia-5/12',
        label === 'build' && 'bg-sky-5/12',
        label === 'bug' && 'bg-rose-5/12',
        label === 'research' && 'bg-amber-5/15',
        label === 'launch' && 'bg-emerald-5/12',
        className,
      )}
    >
      <View
        className={clsx(
          'size-1.5 rounded-full',
          label === 'design' && 'bg-fuchsia-8 dark:bg-fuchsia-3',
          label === 'build' && 'bg-sky-8 dark:bg-sky-3',
          label === 'bug' && 'bg-rose-8 dark:bg-rose-3',
          label === 'research' && 'bg-amber-9 dark:bg-amber-3',
          label === 'launch' && 'bg-emerald-8 dark:bg-emerald-3',
        )}
      />
      <Text
        className={clsx(
          'font-sans-semibold text-[11px] leading-[14px] capitalize',
          label === 'design' && 'text-fuchsia-8 dark:text-fuchsia-3',
          label === 'build' && 'text-sky-8 dark:text-sky-3',
          label === 'bug' && 'text-rose-8 dark:text-rose-3',
          label === 'research' && 'text-amber-9 dark:text-amber-3',
          label === 'launch' && 'text-emerald-8 dark:text-emerald-3',
        )}
      >
        {label}
      </Text>
    </View>
  );
}
