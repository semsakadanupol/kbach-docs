import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors, useTheme } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { Appear } from './Appear';

const LINKS = [
  ['Product', 'product'],
  ['Features', 'features'],
  ['Pricing', 'pricing'],
  ['FAQ', 'faq'],
];

/**
 * The bar at the top. It turns to frosted glass once the page scrolls, and its links are in a menu
 * that goes to a part of the page. It keeps clear of the status bar itself (the insets).
 */
export function SiteHeader({ scrolled, go }: { scrolled: boolean; go: (part: string) => void }) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const frosted = scrolled || open;
  return (
    <View className="absolute inset-x-0 top-0">
      {frosted && (
        <BlurView
          intensity={100}
          tint={isDark ? 'dark' : 'light'}
          className="absolute inset-0 border-b border-edge bg-canvas/70"
        />
      )}
      <View
        style={{
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
        className="w-full max-w-xl self-center"
      >
        <View className="flex-row items-center justify-between py-3 pr-3 pl-5">
          <View className="flex-row items-center gap-2.5">
            <Logo />
            <Text className="font-sans-semibold text-[15px] leading-6 tracking-[-0.4px] text-ink">
              Aurora
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => {
                setOpen(false);
                go('pricing');
              }}
              className="btn bg-ink px-4 active:scale-95"
            >
              <Text className="btn-text text-canvas">Get Aurora</Text>
            </Pressable>
            <Pressable
              onPress={() => setOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={open}
              className="size-11 items-center justify-center rounded-full active:bg-ink/5"
            >
              <Icon name={open ? 'close' : 'menu'} className="size-5 text-ink" />
            </Pressable>
          </View>
        </View>
        {open && (
          <Appear from={-12} className="mx-4 mb-3">
            <View className="glass rounded-2xl p-2">
              {LINKS.map(([label, part]) => (
                <Pressable
                  key={part}
                  onPress={() => {
                    setOpen(false);
                    go(part);
                  }}
                  className="rounded-xl px-4 py-3 active:bg-ink/5"
                >
                  <Text className="font-sans-medium text-base leading-6 text-ink">{label}</Text>
                </Pressable>
              ))}
            </View>
          </Appear>
        )}
      </View>
    </View>
  );
}

function Logo() {
  const colors = useColors();
  return (
    <LinearGradient
      colors={[colors.get('violet-5'), colors.get('fuchsia-4'), colors.get('violet-6')]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="size-7 items-center justify-center rounded-full"
    >
      <View className="size-4 rounded-full bg-canvas/85" />
    </LinearGradient>
  );
}
