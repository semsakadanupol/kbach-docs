import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { PROJECTS, type Kind } from '../data/projects';
import { Appear } from './Appear';
import { ProjectCard } from './ProjectCard';

const KINDS: (Kind | 'all')[] = ['all', 'houses', 'culture', 'workplace'];

/** The work, with chips that show one kind of it: the ones that come back fade in. */
export function Work() {
  const [kind, setKind] = useState<Kind | 'all'>('all');
  return (
    <View className="px-6 py-20">
      <Text className="kicker">Selected work</Text>
      <Text className="title mt-3">{'Six buildings,\nsix skies'}</Text>
      <View className="mt-6 flex-row flex-wrap gap-2">
        {KINDS.map((k) => (
          <Pressable
            key={k}
            onPress={() => setKind(k)}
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
      <View className="mt-12 gap-12">
        {PROJECTS.filter((p) => kind === 'all' || p.kind === kind).map((p) => (
          <Appear key={p.title}>
            <ProjectCard project={p} />
          </Appear>
        ))}
      </View>
    </View>
  );
}
