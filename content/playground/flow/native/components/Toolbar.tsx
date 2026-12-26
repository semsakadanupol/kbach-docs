import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { clsx, useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { PEOPLE } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import { Avatars } from './Avatars';
import { LabelPill } from './LabelPill';

const VIEWS = ['Board', 'List', 'Timeline'];

/**
 * The board's head: its name, the views, who's on it, and the label filter. The labels take a
 * finger above and below their pill (py-[11px], taken back by the margin), not beside it, so
 * neighbors don't take each other's taps.
 */
export function Toolbar({ board }: { board: Board }) {
  const colors = useColors();
  const [view, setView] = useState('Board');
  return (
    <View className="gap-4 px-6 pt-6">
      <View className="flex-row flex-wrap items-center gap-4">
        <View className="flex-row items-center gap-3">
          <LinearGradient
            colors={[colors.get('indigo-5'), colors.get('fuchsia-5')]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ shadowColor: colors.get('indigo-5'), shadowOpacity: 0.3 }}
            className="size-10 items-center justify-center rounded-xl shadow-lg"
          >
            <Icon name="sparkles" animate="sparkle" className="size-5 text-white" />
          </LinearGradient>
          <View>
            <Text className="small">Aurora · Q1</Text>
            <Text className="font-sans-bold text-xl leading-7 tracking-[-0.5px] text-ink">
              Launch board
            </Text>
          </View>
        </View>
        <View role="tablist" className="flex-row rounded-xl bg-lane p-1">
          {VIEWS.map((v) => (
            <Pressable
              key={v}
              role="tab"
              aria-selected={view === v}
              onPress={() => setView(v)}
              className={clsx(
                'h-11 justify-center rounded-lg px-3',
                view === v && 'bg-sheet shadow-sm',
              )}
            >
              <Text
                className={clsx(
                  'font-sans-medium text-sm leading-5',
                  view === v ? 'text-ink' : 'text-muted',
                )}
              >
                {v}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="ml-auto flex-row items-center gap-3">
          <Avatars people={PEOPLE} size="md" />
          <Pressable className="h-11 justify-center rounded-xl bg-ink px-4 active:scale-95">
            <Text className="font-sans-semibold text-sm leading-5 text-paper">Share</Text>
          </Pressable>
        </View>
      </View>
      <View className="flex-row flex-wrap items-center gap-2 border-t border-hairline pt-4">
        <Text className="small mr-1 font-sans-medium">Filter</Text>
        {board.labels.map((l) => (
          <Pressable
            key={l}
            onPress={() => board.toggleFilter(l)}
            aria-label={'Only ' + l}
            aria-pressed={board.filter === l}
            className={clsx(
              '-my-[11px] py-[11px] active:scale-95',
              board.filter && board.filter !== l && 'opacity-40',
            )}
          >
            <View>
              <LabelPill label={l} className="px-2.5 py-1" />
              {board.filter === l && (
                <View className="absolute -inset-0.5 rounded-full border-2 border-accent" />
              )}
            </View>
          </Pressable>
        ))}
        {board.filter && (
          <Pressable
            onPress={() => board.toggleFilter(board.filter!)}
            className="-my-2 h-11 justify-center rounded-lg px-3 active:bg-ink/5"
          >
            <Text className="small font-sans-medium">Clear</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
