import { Icon } from '@kbach/icons/react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PARTS, type Part } from '../data/parts';

/** The studio's name, the screen's parts (behind a menu button on a small screen), and the way in. */
export function SiteHeader({
  menu,
  onMenu,
  onPick,
}: {
  /** whether the menu is open (SiteMenu) */
  menu: boolean;
  onMenu: () => void;
  onPick: (part: Part) => void;
}) {
  return (
    <View className="flex-row items-center justify-between px-6 py-4">
      <View className="flex-row items-center gap-3">
        <View className="size-9 items-center justify-center rounded-full bg-ink">
          <Text className="font-serif-italic text-lg leading-7 text-bone">N</Text>
        </View>
        <View>
          <Text className="font-sans-semibold text-sm leading-[18px] text-ink">Atelier</Text>
          <Text className="font-sans text-sm leading-[18px] text-ash">Nord</Text>
        </View>
      </View>
      <View className="hidden flex-row md:flex">
        {PARTS.map((part) => (
          <Pressable
            key={part}
            onPress={() => onPick(part)}
            className="h-11 justify-center px-5 active:opacity-60"
          >
            <Text className="font-sans text-sm leading-5 text-ink">{part}</Text>
          </Pressable>
        ))}
      </View>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={() => onPick('Contact')}
          className="h-[46px] justify-center rounded-full border border-ink px-5 active:opacity-60 max-[350px]:hidden"
        >
          <Text className="font-sans-semibold text-sm leading-5 text-ink">Start a project</Text>
        </Pressable>
        <Pressable
          onPress={onMenu}
          role="button"
          aria-label="Menu"
          aria-expanded={menu}
          className="-mr-3 size-[46px] items-center justify-center active:(scale-90 opacity-60) md:hidden"
        >
          {/* morph: the menu icon turns into the cross, and back */}
          <Icon name={menu ? 'close' : 'align-right'} morph className="size-6 text-ink" />
        </Pressable>
      </View>
    </View>
  );
}

/** The addresses, at the very end, clear of the home bar. */
export function SiteFooter() {
  return (
    <SafeAreaView edges={['bottom']} className="border-t border-seam">
      <View className="flex-row flex-wrap items-center justify-between gap-4 px-6 py-8">
        <Text className="small">
          {'Atelier Nord · Rua das Flores 28, Porto · Fjellveien\u00a04,\u00a0Bergen'}
        </Text>
        <Text className="small">© 2027</Text>
      </View>
    </SafeAreaView>
  );
}
