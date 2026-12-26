import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { typed } from '../lib/amount';
import { CONTACTS } from '../lib/data';
import { money } from '../lib/money';
import { Keypad } from './Keypad';

/**
 * Send money: pick a person, type the amount on the keypad, send. Then a check mark, and the sheet
 * closes itself. It rises from the bottom edge while the screen behind it blurs, and slides away
 * before its Modal goes. It pads itself past the home bar (the insets).
 */
export function SendSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [to, setTo] = useState(0);
  const [amount, setAmount] = useState('');
  const [sent, setSent] = useState(false);
  const value = Number(amount) || 0;
  const insets = useSafeAreaInsets();
  const [at] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(680);
  // on the screen: from the moment it opens until it has slid away
  const [there, setThere] = useState(open);
  if (open && !there) setThere(true);

  useEffect(() => {
    Animated.timing(at, {
      toValue: open ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (!finished || open) return;
      setThere(false);
      setSent(false);
      setAmount('');
    });
  }, [at, open]);

  const send = () => {
    setSent(true);
    setTimeout(onClose, 1400);
  };

  return (
    <Modal visible={there} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={{ opacity: at }} className="absolute inset-0">
        <BlurView intensity={20} tint="dark" className="flex-1 bg-black/50">
          <Pressable onPress={onClose} aria-label="Close the sheet" className="flex-1" />
        </BlurView>
      </Animated.View>
      <Animated.View
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={{
          transform: [
            { translateY: at.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) },
          ],
        }}
        className="mt-auto max-h-full w-full max-w-lg self-center rounded-t-[32px] bg-panel shadow-2xl"
      >
        <ScrollView
          contentContainerStyle={{
            paddingTop: 12,
            paddingBottom: Math.max(20, insets.bottom),
            paddingLeft: Math.max(20, insets.left),
            paddingRight: Math.max(20, insets.right),
          }}
        >
          <View className="mb-4 h-1.5 w-10 self-center rounded-full bg-hush" />
          {sent ? (
            <View className="items-center gap-3 py-24">
              <View className="size-20 items-center justify-center rounded-full bg-mint">
                <Icon
                  name="check"
                  animate="draw"
                  variant="solid"
                  className="size-10 text-white dark:text-black"
                />
              </View>
              <Text className="font-sans-heavy text-2xl leading-8 text-ink">
                {money(value)} sent
              </Text>
              <Text className="font-sans text-sm leading-5 text-dim">
                to {CONTACTS[to].name}, just now
              </Text>
            </View>
          ) : (
            <>
              <View className="flex-row items-center justify-between">
                <Text className="heading">Send money</Text>
                <Pressable
                  onPress={onClose}
                  aria-label="Close"
                  className="size-11 items-center justify-center rounded-full bg-hush active:scale-95"
                >
                  <Icon name="close" className="size-5 text-dim" />
                </Pressable>
              </View>
              <View className="mt-5 flex-row gap-4">
                {CONTACTS.map((c, i) => (
                  <Pressable
                    key={c.name}
                    onPress={() => setTo(i)}
                    aria-pressed={i === to}
                    className="items-center gap-1.5"
                  >
                    <View
                      className={clsx(
                        'size-14 items-center justify-center rounded-full',
                        c.tone === 'amber' && 'bg-amber-4',
                        c.tone === 'sky' && 'bg-sky-4',
                        c.tone === 'rose' && 'bg-rose-4',
                        c.tone === 'violet' && 'bg-violet-4',
                      )}
                    >
                      {/* the ring round the one picked, 2px away from it */}
                      {i === to && (
                        <View className="absolute -inset-[5px] rounded-full border-[3px] border-mint" />
                      )}
                      <Text className="font-sans-heavy text-sm leading-5 text-black/70">
                        {c.initials}
                      </Text>
                    </View>
                    <Text
                      className={clsx(
                        'font-sans-bold text-xs leading-4',
                        i === to ? 'text-ink' : 'text-dim',
                      )}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text
                className={clsx(
                  'mt-6 text-center font-sans-heavy text-5xl leading-[60px] tracking-[-1.2px]',
                  amount ? 'text-ink' : 'text-dim/40',
                )}
              >
                ${amount || '0'}
              </Text>
              <Text className="small mt-1 text-center">from Everyday •••• 4021</Text>
              <View className="mt-4">
                <Keypad onKey={(key) => setAmount((a) => typed(a, key))} />
              </View>
              <Pressable
                disabled={value === 0}
                onPress={send}
                className={clsx(
                  'mt-4 h-14 items-center justify-center rounded-2xl active:scale-[0.98]',
                  value ? 'bg-mint' : 'bg-hush',
                )}
              >
                <Text
                  className={clsx(
                    'font-sans-heavy text-base leading-6',
                    value ? 'text-white dark:text-black' : 'text-dim',
                  )}
                >
                  {value ? `Send ${money(value)} to ${CONTACTS[to].name}` : 'Type an amount'}
                </Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
