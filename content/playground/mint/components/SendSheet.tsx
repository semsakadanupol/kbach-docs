import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@kbach/icons/react-native';
import { CONTACTS } from '../lib/data';
import { money } from '../lib/money';
import { Keypad } from './Keypad';

/**
 * Send money: pick a person, type the amount on the keypad, send. Then a check mark, and the sheet
 * closes itself. It rises from the bottom edge, so it pads itself past the home bar (the insets).
 */
export function SendSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [to, setTo] = useState(0);
  const [amount, setAmount] = useState('');
  const [sent, setSent] = useState(false);
  const value = Number(amount) || 0;
  const insets = useSafeAreaInsets();

  const press = (key: string) => {
    if (key === '⌫') return setAmount((a) => a.slice(0, -1));
    if (key === '.' && amount.includes('.')) return;
    if (/\.\d\d$/.test(amount) || amount.length >= 7) return;
    setAmount((a) => (a === '' && key === '.' ? '0.' : a + key));
  };
  const send = () => {
    setSent(true);
    setTimeout(() => {
      onClose();
      setSent(false);
      setAmount('');
    }, 1400);
  };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View
          style={{
            paddingBottom: insets.bottom + 16,
            paddingLeft: insets.left + 20,
            paddingRight: insets.right + 20,
          }}
          className="rounded-t-[32px] bg-panel pt-3"
        >
          <View className="mb-4 h-1.5 w-10 self-center rounded-full bg-hush" />
          {sent ? (
            <View className="items-center gap-3 py-24">
              <View className="size-20 items-center justify-center rounded-full bg-mint">
                <Icon name="check" animate="draw" variant="solid" className="size-10 text-white" />
              </View>
              <Text className="text-2xl font-extrabold text-ink">{money(value)} sent</Text>
              <Text className="text-sm font-semibold text-dim">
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
                  className="size-11 items-center justify-center rounded-full bg-hush active:opacity-60"
                >
                  <Icon name="close" className="size-5 text-dim" />
                </Pressable>
              </View>
              <View className="mt-5 flex-row gap-4">
                {CONTACTS.map((c, i) => (
                  <Pressable key={c.name} onPress={() => setTo(i)} className="items-center gap-1.5">
                    <View
                      className={clsx(
                        'size-14 items-center justify-center rounded-full border-[3px]',
                        i === to ? 'border-mint' : 'border-transparent',
                        c.tone === 'amber' && 'bg-amber-4',
                        c.tone === 'sky' && 'bg-sky-4',
                        c.tone === 'rose' && 'bg-rose-4',
                        c.tone === 'violet' && 'bg-violet-4',
                      )}
                    >
                      <Text className="font-extrabold text-white">{c.initials}</Text>
                    </View>
                    <Text className={clsx('text-xs font-bold', i === to ? 'text-ink' : 'text-dim')}>
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text
                className={clsx(
                  'mt-6 text-center text-5xl font-extrabold tracking-tight',
                  amount ? 'text-ink' : 'text-dim/40',
                )}
              >
                ${amount || '0'}
              </Text>
              <Text className="mt-1 text-center text-xs font-semibold text-dim">
                from Everyday •••• 4021
              </Text>
              <View className="mt-4">
                <Keypad onKey={press} />
              </View>
              <Pressable
                disabled={value === 0}
                onPress={send}
                className="mt-4 items-center rounded-2xl bg-mint py-4 active:opacity-80 disabled:bg-hush"
              >
                <Text
                  disabled={value === 0}
                  className="text-base font-extrabold text-white disabled:text-dim"
                >
                  {value ? `Send ${money(value)} to ${CONTACTS[to].name}` : 'Type an amount'}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
