import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@kbach/icons/react-native';
import type { Recipe } from '../lib/recipes';
import { scaled } from '../lib/scale';
import { Dish } from './Dish';
import { IngredientRow } from './IngredientRow';
import { Stepper } from './Stepper';

/**
 * One recipe: its dish, the numbers, the servings stepper (every amount follows), and the steps.
 * The back button and Start cooking float over it, placed by the safe area's insets.
 */
export function RecipeScreen({ recipe, onBack }: { recipe: Recipe; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [people, setPeople] = useState(recipe.serves);
  const [checked, setChecked] = useState<string[]>([]);
  const toggle = (name: string) =>
    setChecked((c) => (c.includes(name) ? c.filter((n) => n !== name) : [...c, name]));
  return (
    <View className="flex-1 bg-cream">
      <ScrollView>
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 112,
            paddingLeft: insets.left + 20,
            paddingRight: insets.right + 20,
          }}
        >
          <Dish emoji={recipe.emoji} tone={recipe.tone} size="lg" />
          <Text className="mt-6 text-sm font-bold text-basil">{recipe.category}</Text>
          <Text className="mt-1 text-3xl leading-9 font-extrabold text-ink">{recipe.title}</Text>

          <View className="mt-5 flex-row gap-2">
            {(
              [
                ['clock', `${recipe.minutes} min`],
                ['flame', `${recipe.kcal} kcal`],
                ['star', String(recipe.rating)],
                ['chart-bar', recipe.level],
              ] as [IconName, string][]
            ).map(([icon, text]) => (
              <View key={text} className="flex-1 items-center rounded-2xl bg-plate py-3">
                <Icon name={icon} className="size-5 text-basil" />
                <Text className="mt-1 text-xs font-extrabold text-ink">{text}</Text>
              </View>
            ))}
          </View>

          <View className="mt-8 flex-row items-center justify-between">
            <Text className="heading">Ingredients</Text>
            <Stepper value={people} onChange={setPeople} />
          </View>
          <Text className="mt-1 text-xs font-semibold text-dim">
            for {people} {people === 1 ? 'person' : 'people'}
          </Text>
          <View className="mt-3 rounded-3xl bg-plate px-4 py-1">
            {recipe.ingredients.map((ing) => (
              <IngredientRow
                key={ing.name}
                name={ing.name}
                amount={scaled(ing, recipe.serves, people)}
                checked={checked.includes(ing.name)}
                onToggle={() => toggle(ing.name)}
              />
            ))}
          </View>

          <Text className="heading mt-8">Method</Text>
          <View className="mt-4 gap-5">
            {recipe.steps.map((step, i) => (
              <View key={i} className="flex-row gap-4">
                <View className="size-8 items-center justify-center rounded-full bg-tomato">
                  <Text className="text-sm font-extrabold text-white">{i + 1}</Text>
                </View>
                <Text className="flex-1 pt-1 text-[15px] leading-6 text-ink">{step}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <Pressable
        onPress={onBack}
        aria-label="Back"
        style={{ top: insets.top + 20, left: insets.left + 32 }}
        className="absolute size-11 items-center justify-center rounded-full bg-plate shadow-lg active:scale-90"
      >
        <Icon name="arrow-left" className="size-5 text-ink" />
      </Pressable>
      <View
        style={{ bottom: insets.bottom + 8, left: insets.left + 20, right: insets.right + 20 }}
        className="absolute"
      >
        <Pressable className="items-center rounded-full bg-ink py-4 shadow-xl active:scale-[0.98]">
          <Text className="text-base font-extrabold text-cream">
            Start cooking · {recipe.steps.length} steps
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
