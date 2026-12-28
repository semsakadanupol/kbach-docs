import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import { clsx, useColors } from '@kbach/react-native';
import { Icon, type IconName } from '@kbach/icons/react-native';

const NAV: { label: string; icon: IconName; count?: number }[] = [
  { label: 'Overview', icon: 'home' },
  { label: 'Analytics', icon: 'chart-bar' },
  { label: 'Cards', icon: 'credit-card' },
  { label: 'Clients', icon: 'users', count: 3 },
  { label: 'Settings', icon: 'settings' },
];
const WIDTH = 256;

/** The menu on the left of a wide screen: always there. */
export function Sidebar() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ width: WIDTH + insets.left }} className="border-r border-line bg-surface">
      <Menu />
    </View>
  );
}

/**
 * The same menu on a narrow screen, a drawer from the left. It closes with its ✕, a tap beside it, Android's back button or
 * a link picked, and slides away before its Modal goes. It runs the screen's full height, so it
 * keeps clear of the status bar and the home bar (the insets).
 */
export function SidebarDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [at] = useState(() => new Animated.Value(0));
  // on the screen: from the moment it opens until it has slid away
  const [there, setThere] = useState(open);
  if (open && !there) setThere(true);
  useEffect(() => {
    Animated.timing(at, {
      toValue: open ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => finished && !open && setThere(false));
  }, [at, open]);

  return (
    <Modal visible={there} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={{ opacity: at }} className="absolute inset-0">
        <BlurView intensity={20} tint="dark" className="flex-1 bg-black/40">
          <Pressable onPress={onClose} aria-label="Close the menu" className="flex-1" />
        </BlurView>
      </Animated.View>
      <Animated.View
        style={{
          width: WIDTH + insets.left,
          transform: [
            {
              translateX: at.interpolate({
                inputRange: [0, 1],
                outputRange: [-WIDTH - insets.left, 0],
              }),
            },
          ],
        }}
        className="absolute inset-y-0 left-0 border-r border-line bg-surface"
      >
        <Menu onClose={onClose} />
      </Animated.View>
    </Modal>
  );
}

/** What's in the menu, down the screen's full height. onClose: it's a drawer, with a ✕. */
function Menu({ onClose }: { onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View
        style={{
          paddingTop: Math.max(16, insets.top),
          paddingBottom: Math.max(16, insets.bottom),
          paddingLeft: Math.max(16, insets.left),
        }}
        className="flex-1 pr-4"
      >
        <View className="flex-row items-center gap-2.5 px-2 py-1.5">
          <View className="size-8 items-center justify-center rounded-xl bg-brand">
            <Text className="font-mono-medium text-sm leading-5 text-white dark:text-black">L</Text>
          </View>
          <Text className="flex-1 font-sans-semibold text-[17px] leading-6 tracking-[-0.4px] text-ink">
            Ledger
          </Text>
          {onClose && (
            <Pressable onPress={onClose} aria-label="Close menu" className="icon-btn -mr-2">
              <Icon name="close" className="size-5 text-muted" />
            </Pressable>
          )}
        </View>

        <View className="mt-8 gap-1">
          {NAV.map((item, i) => (
            <Pressable
              key={item.label}
              onPress={onClose}
              className={clsx(
                'h-11 flex-row items-center gap-3 rounded-xl px-3 active:bg-raised',
                i === 0 && 'bg-raised',
              )}
            >
              <Icon
                name={item.icon}
                className={clsx('size-[18px]', i === 0 ? 'text-brand' : 'text-muted')}
              />
              <Text
                className={clsx(
                  'flex-1 font-sans-medium text-sm leading-5',
                  i === 0 ? 'text-ink' : 'text-muted',
                )}
              >
                {item.label}
              </Text>
              {item.count && (
                <View className="rounded-full bg-brand/15 px-2">
                  <Text className="font-sans-semibold text-xs leading-4 text-brand">
                    {item.count}
                  </Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        <Upgrade />
      </View>
    </ScrollView>
  );
}

/** The card at the bottom: dark on a light screen, a brand tint on a dark one, lit from a corner. */
function Upgrade() {
  const brand = useColors().get('brand');
  return (
    <View className="mt-auto overflow-hidden rounded-2xl border border-transparent bg-ink p-5 dark:(border-brand/25 bg-brand/10)">
      <View className="absolute -top-16 -right-16 size-44">
        <Svg viewBox="0 0 100 100" className="size-full">
          <Defs>
            <RadialGradient id="upgrade-light" cx="50%" cy="50%" r="50%">
              <Stop offset={0} stopColor={brand} stopOpacity={0.45} />
              <Stop offset={0.5} stopColor={brand} stopOpacity={0.25} />
              <Stop offset={1} stopColor={brand} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#upgrade-light)" />
        </Svg>
      </View>
      <Text className="font-sans-semibold text-sm leading-5 text-canvas dark:text-ink">
        Ledger Pro
      </Text>
      <Text className="mt-1 font-sans text-xs leading-5 text-canvas opacity-70 dark:text-ink">
        Forecasts, tax reports and unlimited cards.
      </Text>
      <Pressable className="mt-4 h-11 items-center justify-center rounded-xl bg-brand active:scale-95">
        <Text className="font-sans-semibold text-sm leading-5 text-white dark:text-black">
          Upgrade
        </Text>
      </Pressable>
    </View>
  );
}
