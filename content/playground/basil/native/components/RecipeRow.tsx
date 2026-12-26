import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Recipe } from '../lib/recipes';
import { Dish } from './Dish';

/** A recipe in the list: its dish, name and the time it takes. */
export function RecipeRow({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <Pressable
      onPress={onOpen}
      className="flex-row items-center gap-4 rounded-[28px] bg-plate p-3 active:scale-[0.98]"
    >
      <Dish emoji={recipe.emoji} tone={recipe.tone} size="sm" />
      <View className="flex-1">
        <Text className="font-sans-bold text-xs leading-4 text-basil">{recipe.category}</Text>
        <Text className="mt-0.5 font-sans-heavy text-base leading-[22px] text-ink">
          {recipe.title}
        </Text>
        {/* (each icon with its number: on a small phone the stars go to a line of their own) */}
        <View className="mt-1 flex-row flex-wrap items-center gap-x-2.5 gap-y-1">
          <View className="flex-row items-center gap-1">
            <Icon name="clock" className="size-3.5 text-dim" />
            <Text className="small">
              {recipe.minutes} min · {recipe.kcal} kcal
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Icon name="star" variant="solid" className="size-3.5 text-amber-6" />
            <Text className="small">{recipe.rating}</Text>
          </View>
        </View>
      </View>
      <View className="mr-1 size-9 items-center justify-center rounded-full bg-crumb">
        <Icon name="arrow-right" className="size-[18px] text-ink" />
      </View>
    </Pressable>
  );
}
