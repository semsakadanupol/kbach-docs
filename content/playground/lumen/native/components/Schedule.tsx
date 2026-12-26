import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { DAYS, type Track } from '../data/schedule';
import { Appear } from './Appear';
import { Column } from './Column';
import { SessionRow } from './SessionRow';
import { TrackDot } from './TrackDot';

const TRACKS: Track[] = ['design', 'code', 'workshop'];

/** The programme, a tab per day. */
export function Schedule() {
  const [open, setOpen] = useState(0);
  return (
    <View className="bg-card">
      <Column className="py-[81px]">
        <Text className="title">Schedule</Text>
        <View role="tablist" className="mt-[25px] flex-row gap-2">
          {DAYS.map((d, i) => (
            <Pressable
              key={d.day}
              role="tab"
              aria-selected={i === open}
              onPress={() => setOpen(i)}
              className={clsx(
                'h-11 justify-center rounded-full border px-5',
                i === open ? 'border-ink bg-ink' : 'border-rule active:border-ink',
              )}
            >
              <Text
                className={clsx(
                  'font-mono text-sm leading-5',
                  i === open ? 'text-paper' : 'text-ink',
                )}
              >
                {d.day}
              </Text>
            </Pressable>
          ))}
        </View>
        <Appear key={open} from={0} className="mt-8 border-t border-rule">
          {DAYS[open].sessions.map((s) => (
            <SessionRow key={s.time} session={s} />
          ))}
        </Appear>
        <View className="mt-6 flex-row flex-wrap gap-5">
          {TRACKS.map((t) => (
            <TrackDot key={t} track={t} />
          ))}
        </View>
      </Column>
    </View>
  );
}
