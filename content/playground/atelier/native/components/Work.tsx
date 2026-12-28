import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { clsx } from '@kbach/react-native';
import { PROJECTS, type Kind } from '../data/projects';
import { gridPlaces } from '../lib/grid';
import { Appear } from './Appear';
import { ProjectCard } from './ProjectCard';

const KINDS: (Kind | 'all')[] = ['all', 'houses', 'culture', 'workplace'];
/** The grid: a row's height, and the room between the columns and the rows. */
const ROW = 320;
const GAP = { x: 24, y: 48 };

/** The work, with chips that show one kind of it: the ones that come back fade in. */
export function Work() {
  const { width } = useWindowDimensions();
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [across, setAcross] = useState(0);
  const shown = PROJECTS.filter((p) => kind === 'all' || p.kind === kind);
  const chips = <Chips kind={kind} onPick={setKind} />;

  // three columns on a wide screen, where a wide card takes two and a tall one two rows
  const { places, rows } = gridPlaces(shown, width < 768 ? 1 : 3);
  const column = width < 768 ? across : (across - GAP.x * 2) / 3;
  const long = (cells: number, one: number, gap: number) => cells * one + (cells - 1) * gap;

  return (
    <View className="px-6 py-20">
      <View className="gap-6 md:flex-row md:items-end md:justify-between">
        <View className="md:flex-1">
          <Text className="kicker">Selected work</Text>
          <Text className="title mt-3">
            {width < 1024 ? 'Six buildings,\nsix skies' : 'Six buildings, six skies'}
          </Text>
        </View>
        {/* (on a phone, one row to swipe where it doesn't fit, out to the screen's edges) */}
        {width < 768 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6">
            <View className="px-6">{chips}</View>
          </ScrollView>
        ) : (
          chips
        )}
      </View>
      <View
        onLayout={(e) => setAcross(e.nativeEvent.layout.width)}
        style={{ height: long(rows, ROW, GAP.y) }}
        className="mt-12"
      >
        {across > 0 &&
          shown.map((p, i) => {
            const { row, col, tall, wide } = places[i];
            return (
              <View
                key={p.title}
                style={{
                  top: row * (ROW + GAP.y),
                  left: col * (column + GAP.x),
                  width: long(wide, column, GAP.x),
                  height: long(tall, ROW, GAP.y),
                }}
                className="absolute"
              >
                <Appear className="flex-1">
                  <ProjectCard project={p} />
                </Appear>
              </View>
            );
          })}
      </View>
    </View>
  );
}

/** One chip for each kind of work, the picked one filled. */
function Chips({ kind, onPick }: { kind: Kind | 'all'; onPick: (kind: Kind | 'all') => void }) {
  return (
    <View className="flex-row gap-2">
      {KINDS.map((k) => (
        <Pressable
          key={k}
          onPress={() => onPick(k)}
          aria-pressed={k === kind}
          className={clsx(
            'h-11 justify-center rounded-full border px-4',
            k === kind ? 'border-ink bg-ink' : 'border-seam active:border-ink',
          )}
        >
          <Text
            className={clsx(
              'font-sans text-sm leading-5 capitalize',
              k === kind ? 'text-bone' : 'text-ink',
            )}
          >
            {k}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
