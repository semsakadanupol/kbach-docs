import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Feature } from '../lib/content';

/**
 * One thing it does, with a picture above its text (children). Its icon draws itself the first time
 * the features are on the screen.
 */
export function FeatureCard({
  feature,
  seen,
  children,
}: {
  feature: Feature;
  seen: boolean;
  children?: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View className="glass overflow-hidden rounded-3xl p-7">
      <LinearGradient
        colors={[colors.get('violet-5/20'), colors.get('fuchsia-5/10')]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="size-11 items-center justify-center rounded-2xl border border-glow/20"
      >
        <Icon
          name={feature.icon}
          animate={seen ? 'draw' : undefined}
          className="size-5 text-glow"
        />
      </LinearGradient>
      {children}
      <Text className="mt-6 font-sans-semibold text-lg leading-7 tracking-[-0.4px] text-ink">
        {feature.title}
      </Text>
      <Text className="mt-1.5 font-sans text-[15px] leading-6 text-soft">{feature.text}</Text>
    </View>
  );
}
