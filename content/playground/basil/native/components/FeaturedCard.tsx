import { Pressable, Text, View } from 'react-native';
import type { Recipe } from '../lib/recipes';

/** The recipe of the day, big, with its emoji spilling off the edge. */
export function FeaturedCard({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <Pressable
      onPress={onOpen}
      className="mx-5 h-52 justify-center overflow-hidden rounded-[36px] bg-tomato p-6 active:scale-[0.98]"
    >
      <View className="absolute -top-10 -right-10 size-56 rounded-full bg-white/15" />
      <Text className="absolute -right-4 -bottom-6 text-[120px] leading-[144px]">
        {recipe.emoji}
      </Text>
      <View className="self-start rounded-full bg-white/25 px-3 py-1">
        <Text className="font-sans-heavy text-xs leading-4 text-white">Recipe of the day</Text>
      </View>
      <Text className="mt-4 w-2/3 font-sans-heavy text-[26px] leading-8 text-white">
        {recipe.title}
      </Text>
      <Text className="mt-2 font-sans-bold text-sm leading-5 text-white/85">
        {recipe.minutes} min · {recipe.level}
      </Text>
    </Pressable>
  );
}
