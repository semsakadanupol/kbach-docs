import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';

/** The menu, the greeting, the bell and the account, above everything. onMenu opens the drawer. */
export function TopBar({ onMenu }: { onMenu: () => void }) {
  const colors = useColors();
  return (
    <View className="flex-row items-center gap-3">
      <Pressable onPress={onMenu} aria-label="Menu" className="icon-btn -ml-2">
        <Icon name="menu" className="size-5 text-muted" />
      </Pressable>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-sans text-sm leading-5 text-muted">
          Tuesday, December 24
        </Text>
        <Text className="font-sans-semibold text-xl leading-7 tracking-[-0.6px] text-ink min-[360px]:(text-2xl leading-8)">
          Good morning, Sam
        </Text>
      </View>
      <Pressable aria-label="Notifications" className="icon-btn border border-line bg-surface">
        <Icon name="bell" className="size-[18px] text-muted" />
        <View className="absolute top-2 right-2 size-3 rounded-full border-2 border-surface bg-rose-5" />
      </Pressable>
      <LinearGradient
        colors={[colors.get('amber-3'), colors.get('rose-5')]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="size-10 items-center justify-center rounded-full"
      >
        <Text className="font-sans-semibold text-sm leading-5 text-white">SK</Text>
      </LinearGradient>
    </View>
  );
}
