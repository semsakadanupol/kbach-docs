import { useState } from 'react';
import { Text, View, type GestureResponderEvent } from 'react-native';
import { clock } from '../lib/time';

/**
 * Where in the song it is. A tap on the bar goes there, and a finger can drag it: the bar answers
 * the touch itself (the responder events), as a Pressable doesn't follow a finger.
 */
export function SeekBar({
  position,
  length,
  onSeek,
}: {
  position: number;
  length: number;
  onSeek: (seconds: number) => void;
}) {
  const [width, setWidth] = useState(1);
  const done = position / length;
  const go = (e: GestureResponderEvent) =>
    onSeek(Math.round((e.nativeEvent.locationX / width) * length));
  return (
    <View>
      <View
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={go}
        onResponderMove={go}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        aria-label="Seek"
        className="h-11 justify-center"
      >
        {/* (pointerEvents none: the touch's place is measured on the whole bar) */}
        <View pointerEvents="none" className="h-1.5 overflow-hidden rounded-full bg-ink/15">
          <View style={{ width: `${done * 100}%` }} className="h-full rounded-full bg-pulse" />
        </View>
        <View
          pointerEvents="none"
          style={{ left: done * (width - 16) }}
          className="absolute size-4 rounded-full bg-pulse"
        />
      </View>
      <View className="flex-row justify-between">
        <Text className="font-sans text-xs leading-4 text-faint">{clock(position)}</Text>
        <Text className="font-sans text-xs leading-4 text-faint">-{clock(length - position)}</Text>
      </View>
    </View>
  );
}
