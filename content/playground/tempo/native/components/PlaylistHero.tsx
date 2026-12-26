import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors, useTheme } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { PLAYLIST } from '../lib/tracks';
import { count } from '../lib/time';
import type { Player } from '../hooks/usePlayer';
import { Cover } from './Cover';

/** The playlist's head: its cover, its name in big letters, and the big play button. */
export function PlaylistHero({ player, total }: { player: Player; total: number }) {
  const colors = useColors();
  return (
    <View className="px-6 pt-16 pb-6">
      <Cover art={PLAYLIST.art} size={176} className="rounded-xl shadow-2xl" />
      <Text className="mt-6 font-sans-semibold text-sm leading-5 text-ink">Playlist</Text>
      <Text className="mt-2 font-sans-heavy text-5xl leading-[48px] tracking-[-1.2px] text-ink">
        {PLAYLIST.title}
      </Text>
      <Text className="mt-4 font-sans text-sm leading-5 text-ink/70">{PLAYLIST.blurb}</Text>
      <Text className="mt-2 font-sans text-sm leading-5 text-ink/70">
        <Text className="font-sans-semibold text-ink">{PLAYLIST.owner}</Text> ·{' '}
        {count(PLAYLIST.likes)} saves · {total} songs
      </Text>
      <View className="mt-8 flex-row items-center gap-5">
        <Pressable
          onPress={player.toggle}
          aria-label={player.playing ? 'Pause' : 'Play'}
          style={{ shadowColor: colors.get('pulse'), shadowOpacity: 0.4 }}
          className="size-14 items-center justify-center rounded-full bg-pulse shadow-xl active:scale-95"
        >
          <Icon
            name={player.playing ? 'pause' : 'play'}
            variant="solid"
            className="size-6 text-white"
          />
        </Pressable>
        <Pressable aria-label="Shuffle" className="ctrl-btn">
          <Icon name="shuffle" className="size-5 text-faint" />
        </Pressable>
        <Pressable aria-label="More" className="ctrl-btn">
          <Icon name="more-horizontal" className="size-5 text-faint" />
        </Pressable>
      </View>
    </View>
  );
}

/** The cover's colors, blurred into the screen behind the head, as wide as the screen. */
export function PlaylistGlow() {
  const colors = useColors();
  const { isDark } = useTheme();
  return (
    <LinearGradient
      colors={[
        colors.get(isDark ? 'fuchsia-8/60' : 'fuchsia-6/50'),
        colors.get('violet-8/20'),
        colors.get('violet-8/0'),
      ]}
      className="absolute inset-x-0 top-0 h-[880px]"
    />
  );
}
