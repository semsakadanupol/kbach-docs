import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { clsx, useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Plan } from '../lib/content';

/** One plan. The featured one is in a gradient border: a gradient box, 1px of it showing. */
export function PriceCard({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  const colors = useColors();
  if (!plan.featured)
    return (
      <View className="rounded-[28px] border border-edge">
        <Inside plan={plan} yearly={yearly} />
      </View>
    );
  return (
    <LinearGradient
      colors={[colors.get('violet-5'), colors.get('fuchsia-5'), colors.get('amber-4')]}
      style={{ shadowColor: colors.get('violet-6') }}
      className="rounded-[28px] p-px shadow-2xl"
    >
      <Inside plan={plan} yearly={yearly} />
    </LinearGradient>
  );
}

function Inside({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  return (
    <View className="rounded-[27px] bg-panel p-7">
      <View className="h-7 flex-row items-center justify-between">
        <Text className="font-sans-semibold text-lg leading-7 text-ink">{plan.name}</Text>
        {plan.featured && (
          <View className="rounded-full bg-glow/15 px-2.5 py-1">
            <Text className="font-sans-semibold text-xs leading-4 text-glow">Most loved</Text>
          </View>
        )}
      </View>
      <Text className="mt-1 font-sans text-sm leading-5 text-soft">{plan.blurb}</Text>
      <View className="mt-6 flex-row items-baseline gap-1">
        <Text className="font-sans-semibold text-5xl leading-[48px] tracking-[-1.2px] text-ink">
          ${yearly ? plan.yearly : plan.monthly}
        </Text>
        <Text className="font-sans text-sm leading-5 text-soft">/ month</Text>
      </View>
      <Text className="h-5 font-sans text-xs leading-4 text-soft">{yearly && 'billed yearly'}</Text>
      <View className="mt-6 gap-3">
        {plan.features.map((f) => (
          <View key={f} className="flex-row items-center gap-3">
            <View className="size-5 items-center justify-center rounded-full bg-glow/15">
              <Icon name="check" variant="solid" className="size-3 text-glow" />
            </View>
            <Text className="font-sans text-sm leading-5 text-ink">{f}</Text>
          </View>
        ))}
      </View>
      <Pressable
        className={clsx(
          'btn mt-8 active:scale-95',
          plan.featured ? 'bg-ink' : 'border border-edge active:bg-ink/5',
        )}
      >
        <Text className={clsx('btn-text', plan.featured ? 'text-canvas' : 'text-ink')}>
          {plan.cta}
        </Text>
      </Pressable>
    </View>
  );
}
