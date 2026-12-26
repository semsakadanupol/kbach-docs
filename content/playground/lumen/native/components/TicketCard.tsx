import { Pressable, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { clsx, useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Ticket } from '../data/tickets';

/** A ticket: a stub with a torn edge (two circles the color of the page). The best one is in volt. */
export function TicketCard({
  ticket,
  chosen,
  onChoose,
}: {
  ticket: Ticket;
  chosen: boolean;
  onChoose: () => void;
}) {
  const colors = useColors();
  const { name, price, text, best } = ticket;
  return (
    <View
      style={best ? { shadowColor: colors.get('volt') } : undefined}
      className={clsx(
        'rounded-3xl border p-8',
        best ? 'border-volt bg-volt shadow-2xl' : 'border-rule bg-card',
      )}
    >
      <View className="flex-row justify-between">
        <Text className={clsx('label', best && 'text-black')}>{name}</Text>
        {best && <Text className="label text-black">Best value</Text>}
      </View>
      <Text
        className={clsx(
          '-mt-1.5 -mb-[18px] font-display text-7xl leading-[108px]',
          best ? 'text-black' : 'text-ink',
        )}
      >
        {price}
      </Text>
      <Text
        className={clsx('mt-2 font-sans text-base leading-6', best ? 'text-black/70' : 'text-dim')}
      >
        {text}
      </Text>
      <View className="my-8 -mx-8 h-0.5 justify-center px-8">
        {/* (drawn: a phone dashes a whole border, not one side) */}
        <Svg width="100%" height={2}>
          <Line
            x1={0}
            y1={1}
            x2="100%"
            y2={1}
            stroke={best ? 'rgba(0,0,0,0.3)' : colors.get('rule')}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        </Svg>
        <View className="absolute -top-3 -left-[13px] size-6 rounded-full bg-paper" />
        <View className="absolute -top-3 -right-[13px] size-6 rounded-full bg-paper" />
      </View>
      <Pressable
        onPress={onChoose}
        aria-pressed={chosen}
        aria-label={(chosen ? 'Chosen: ' : 'Choose ') + name}
        className={clsx(
          'h-[50px] flex-row items-center justify-center gap-2 rounded-full border active:opacity-70',
          best && 'border-black bg-black',
          !best && 'border-ink',
          !best && chosen && 'bg-ink',
        )}
      >
        {chosen && (
          <Icon
            name="check"
            variant="solid"
            animate="draw"
            className={clsx('size-4', best ? 'text-volt' : 'text-paper')}
          />
        )}
        <Text
          className={clsx(
            'font-sans-semibold text-base leading-6',
            best ? 'text-volt' : chosen ? 'text-paper' : 'text-ink',
          )}
        >
          {chosen ? 'Chosen' : 'Choose'}
        </Text>
      </Pressable>
    </View>
  );
}
