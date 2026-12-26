import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** The studio's name, and the way in. */
export function SiteHeader({ onStart }: { onStart: () => void }) {
  return (
    <View className="flex-row items-center justify-between p-6">
      <View className="flex-row items-center gap-3">
        <View className="size-9 items-center justify-center rounded-full bg-ink">
          <Text className="font-serif-italic text-lg leading-7 text-bone">N</Text>
        </View>
        <View>
          <Text className="font-sans-semibold text-sm leading-[18px] text-ink">Atelier</Text>
          <Text className="font-sans text-sm leading-[18px] text-ash">Nord</Text>
        </View>
      </View>
      <Pressable
        onPress={onStart}
        className="h-[46px] justify-center rounded-full border border-ink px-5 active:opacity-60"
      >
        <Text className="font-sans-semibold text-sm leading-5 text-ink">Start a project</Text>
      </Pressable>
    </View>
  );
}

/** The addresses, at the very end, clear of the home bar. */
export function SiteFooter() {
  return (
    <SafeAreaView edges={['bottom']} className="border-t border-seam">
      <View className="gap-4 px-6 py-8">
        <Text className="small">
          Atelier Nord · Rua das Flores 28, Porto · Fjellveien 4, Bergen
        </Text>
        <Text className="small">© 2027</Text>
      </View>
    </SafeAreaView>
  );
}
