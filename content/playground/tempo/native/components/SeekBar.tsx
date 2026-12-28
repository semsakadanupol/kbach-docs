import { useState } from 'react';
import { Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { clock } from '../lib/time';

interface Seek {
  position: number;
  length: number;
  onSeek: (seconds: number) => void;
}

/**
 * What a bar needs so that a tap on it goes there in the song and a finger can drag it: it answers
 * the touch itself (the responder events), as a Pressable doesn't follow a finger.
 */
function useSeek({ position, length, onSeek }: Seek) {
  const [width, setWidth] = useState(1);
  const go = (e: GestureResponderEvent) =>
    onSeek(Math.round((e.nativeEvent.locationX / width) * length));
  return {
    width,
    done: position / length,
    bar: {
      onStartShouldSetResponder: () => true,
      onResponderTerminationRequest: () => false,
      onResponderGrant: go,
      onResponderMove: go,
      onLayout: (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width),
      'aria-label': 'Seek',
    },
  };
}

/** The bar at the bottom's: a thin line, easy to hit past its edges (hitSlop). */
export function SeekLine(props: Seek) {
  const { done, bar } = useSeek(props);
  return (
    <View {...bar} hitSlop={{ top: 12, bottom: 12 }} className="h-4 flex-1 justify-center">
      <View pointerEvents="none" className="h-1 rounded-full bg-ink/15">
        <View style={{ width: `${done * 100}%` }} className="h-full rounded-full bg-ink" />
      </View>
    </View>
  );
}

/** The whole player's: a bar with a knob, and the times under it. */
export function SeekBar(props: Seek) {
  const { position, length } = props;
  const { width, done, bar } = useSeek(props);
  return (
    <View>
      <View {...bar} className="h-11 justify-center">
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
