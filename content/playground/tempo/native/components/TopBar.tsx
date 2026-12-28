import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { PLAYLIST } from '../lib/tracks';

/** The playlist's name, above the songs that scroll. On a narrow screen its menu button opens the
 * library (onMenu). */
export function TopBar({ onMenu }: { onMenu: () => void }) {
  return (
    <View className="h-14 flex-row items-center gap-2 border-b border-hairline bg-deck px-3 sm:px-5 lg:px-8">
      <Pressable onPress={onMenu} aria-label="Menu" className="ctrl-btn lg:hidden">
        <Icon name="menu" className="size-5 text-ink" />
      </Pressable>
      <Text numberOfLines={1} className="shrink font-sans-semibold text-base text-ink">
        {PLAYLIST.title}
      </Text>
    </View>
  );
}
