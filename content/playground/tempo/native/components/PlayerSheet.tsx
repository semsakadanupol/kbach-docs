import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@kbach/icons/react-native';
import type { Player } from '../hooks/usePlayer';
import { PLAYLIST } from '../lib/tracks';
import { Cover } from './Cover';
import { SeekBar } from './SeekBar';

/** The whole player: a big cover, the seek bar and the controls. A phone's: it slides up
 * from the bottom (a wide screen has all of it in the bar). */
export function PlayerSheet({
  player,
  position,
  open,
  onClose,
}: {
  player: Player;
  position: number;
  open: boolean;
  onClose: () => void;
}) {
  const { track, playing } = player;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // as big as the screen allows, with room for everything under it
  const size = Math.max(160, Math.min(width - 64, height * 0.45, 420));
  return (
    <Modal visible={open && width < 768} animationType="slide" onRequestClose={onClose}>
      <ScrollView className="flex-1 bg-stage">
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 24,
            paddingRight: insets.right + 24,
          }}
          className="w-full max-w-lg self-center"
        >
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={onClose}
              aria-label="Close the player"
              className="-ml-3 size-11 items-center justify-center rounded-full active:bg-ink/10"
            >
              <Icon name="chevron-down" className="size-6 text-ink" />
            </Pressable>
            <Text className="font-sans-semibold text-sm leading-5 text-ink">{PLAYLIST.title}</Text>
            <View className="-mr-3 size-11 items-center justify-center">
              <Icon name="more-horizontal" title="More" className="size-5 text-ink" />
            </View>
          </View>
          <View className="mt-6 self-center">
            <Cover art={track.art} size={size} className="rounded-3xl shadow-xl" />
          </View>
          <Text numberOfLines={1} className="mt-8 font-sans-heavy text-2xl leading-8 text-ink">
            {track.title}
          </Text>
          <Text numberOfLines={1} className="mt-1 font-sans text-base leading-6 text-faint">
            {track.artist} · {track.album}
          </Text>
          <View className="mt-4">
            <SeekBar position={position} length={track.length} onSeek={player.seek} />
          </View>
          <View className="mt-4 flex-row items-center justify-center gap-6">
            <Skip label="Previous" icon="skip-back" onPress={player.previous} />
            <Pressable
              onPress={player.toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className="size-[72px] items-center justify-center rounded-full bg-ink active:scale-95"
            >
              <Icon
                name={playing ? 'pause' : 'play'}
                variant="solid"
                className="size-8 text-stage"
              />
            </Pressable>
            <Skip label="Next" icon="skip-forward" onPress={player.next} />
          </View>
        </View>
      </ScrollView>
    </Modal>
  );
}

function Skip({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      aria-label={label}
      className="size-14 items-center justify-center rounded-full active:bg-ink/10"
    >
      <Icon name={icon} variant="solid" className="size-7 text-ink" />
    </Pressable>
  );
}
