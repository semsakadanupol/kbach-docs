import { Text, View } from 'react-native';
import type { Session } from '../data/schedule';
import { TrackDot } from './TrackDot';

/** One line of the programme; a break has no speaker. */
export function SessionRow({ session }: { session: Session }) {
  return (
    <View className="flex-row items-baseline gap-6 border-b border-rule py-5">
      <Text className="w-[72px] font-mono text-sm leading-5 text-dim">{session.time}</Text>
      <View className="flex-1 gap-1">
        <Text className="font-sans-semibold text-xl leading-7 tracking-[-0.5px] text-ink">
          {session.title}
        </Text>
        {session.speaker && (
          <Text className="font-sans text-base leading-6 text-dim">{session.speaker}</Text>
        )}
        <TrackDot track={session.track} />
      </View>
    </View>
  );
}
