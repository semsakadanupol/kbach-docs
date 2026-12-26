import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@kbach/icons/react-native';
import type { Player } from '../hooks/usePlayer';
import { Appear } from './Appear';
import { Cover } from './Cover';
import { Equalizer } from './Equalizer';

/**
 * The bar at the bottom: the song and the controls, above the home bar (or the usual room, if
 * that's more). A tap on the song opens the whole player.
 */
export function NowPlaying({ player, onOpen }: { player: Player; onOpen: () => void }) {
  const { track, playing } = player;
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ paddingBottom: Math.max(12, insets.bottom) }}
      className="flex-row items-center gap-2 border-t min-[360px]:gap-4 border-hairline bg-deck px-4 pt-3"
    >
      <Pressable
        onPress={onOpen}
        aria-label={'Open the player: ' + track.title}
        className="flex-1 flex-row items-center gap-3 active:opacity-70"
      >
        <Appear key={track.id} from={0}>
          <Cover art={track.art} size={56} className="rounded-md shadow-lg" />
        </Appear>
        <View className="flex-1">
          <Text numberOfLines={1} className="font-sans-semibold text-base leading-5 text-ink">
            {track.title}
          </Text>
          <View className="flex-row items-center gap-2">
            <Equalizer playing={playing} height={10} />
            <Text numberOfLines={1} className="flex-1 font-sans text-sm leading-5 text-faint">
              {track.artist}
            </Text>
          </View>
        </View>
      </Pressable>
      <View className="flex-row items-center min-[360px]:gap-3">
        <Pressable onPress={player.previous} aria-label="Previous" className="ctrl-btn">
          <Icon name="skip-back" variant="solid" className="size-5 text-faint" />
        </Pressable>
        <Pressable
          onPress={player.toggle}
          aria-label={playing ? 'Pause' : 'Play'}
          className="ctrl-btn bg-ink"
        >
          <Icon name={playing ? 'pause' : 'play'} variant="solid" className="size-5 text-stage" />
        </Pressable>
        <Pressable onPress={player.next} aria-label="Next" className="ctrl-btn">
          <Icon name="skip-forward" variant="solid" className="size-5 text-faint" />
        </Pressable>
      </View>
    </View>
  );
}
