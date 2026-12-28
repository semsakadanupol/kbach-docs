import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@kbach/icons/react-native';
import type { Player } from '../hooks/usePlayer';
import { clock } from '../lib/time';
import { Appear } from './Appear';
import { Cover } from './Cover';
import { Equalizer } from './Equalizer';
import { SeekLine } from './SeekBar';

/**
 * The bar at the bottom: the song, the controls, and where in the song it is, above the home bar
 * (or the usual room, if that's more). A phone has no room for the seek bar: there a tap on the
 * song opens the whole player (onOpen).
 */
export function NowPlaying({
  player,
  position,
  onOpen,
}: {
  player: Player;
  position: number;
  onOpen: () => void;
}) {
  const { track, playing } = player;
  const phone = useWindowDimensions().width < 768;
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingBottom: Math.max(12, insets.bottom),
        paddingLeft: insets.left + 16,
        paddingRight: insets.right + 16,
      }}
      className="flex-row items-center gap-2 border-t min-[360px]:gap-4 border-hairline bg-deck pt-3"
    >
      <View className="flex-1 flex-row items-center gap-3">
        <Pressable
          onPress={onOpen}
          disabled={!phone}
          aria-label={phone ? 'Open the player' : undefined}
          className="shrink flex-row items-center gap-3 active:opacity-70 max-md:grow"
        >
          <Appear key={track.id} from={0}>
            <Cover art={track.art} size={56} className="rounded-md shadow-md" />
          </Appear>
          <View className="shrink">
            <Text numberOfLines={1} className="font-sans-semibold text-base leading-5 text-ink">
              {track.title}
            </Text>
            <View className="flex-row items-center gap-2">
              <Equalizer playing={playing} height={10} />
              <Text numberOfLines={1} className="shrink font-sans text-sm leading-5 text-faint">
                {track.artist}
              </Text>
            </View>
          </View>
        </Pressable>
        <Pressable aria-label="Like" className="ctrl-btn max-md:hidden">
          <Icon name="heart" className="size-[18px] text-faint" />
        </Pressable>
      </View>
      <View className="items-center gap-1.5 md:flex-[1.4]">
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
        <View className="w-full flex-row items-center gap-2 max-md:hidden">
          <Text className="w-9 text-right font-sans text-[11px] leading-4 text-faint">
            {clock(position)}
          </Text>
          <SeekLine position={position} length={track.length} onSeek={player.seek} />
          <Text className="w-9 font-sans text-[11px] leading-4 text-faint">
            {clock(track.length)}
          </Text>
        </View>
      </View>
      <View className="flex-1 flex-row items-center justify-end gap-2 max-md:hidden">
        <Icon name="volume" className="size-[18px] text-faint" />
        <View className="h-1 w-24 rounded-full bg-ink/15">
          <View className="h-full w-2/3 rounded-full bg-ink/60" />
        </View>
      </View>
    </View>
  );
}
