import { useEffect, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@kbach/icons/react-native';
import type { Recipe } from '../lib/recipes';
import { scaled } from '../lib/scale';
import { Appear } from './Appear';
import { Dish } from './Dish';
import { IngredientRow } from './IngredientRow';
import { Stepper } from './Stepper';

/**
 * One recipe: its dish, the numbers, the servings stepper (every amount follows), and the steps.
 * Start cooking floats over it, placed by the safe area's insets; Android's own back goes back too.
 */
export function RecipeScreen({ recipe, onBack }: { recipe: Recipe; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [people, setPeople] = useState(recipe.serves);
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => back.remove();
  }, [onBack]);
  const toggle = (name: string) =>
    setChecked((c) => (c.includes(name) ? c.filter((n) => n !== name) : [...c, name]));
  return (
    <View className="flex-1 bg-cream">
      <ScrollView>
        <Appear from={0} className="w-full max-w-2xl self-center">
          <View
            style={{
              paddingTop: insets.top + 16,
              paddingBottom: insets.bottom + 112,
              paddingLeft: insets.left + 20,
              paddingRight: insets.right + 20,
            }}
          >
            <View>
              <Dish emoji={recipe.emoji} tone={recipe.tone} size="lg" />
              <Pressable
                onPress={onBack}
                aria-label="Back"
                className="absolute top-4 left-4 size-11 items-center justify-center rounded-full bg-plate shadow-lg active:scale-90"
              >
                <Icon name="arrow-left" className="size-5 text-ink" />
              </Pressable>
            </View>
            <Text className="mt-6 font-sans-bold text-sm leading-5 text-basil">
              {recipe.category}
            </Text>
            <Text className="mt-1 font-sans-heavy text-3xl leading-9 text-ink">{recipe.title}</Text>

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
                  <Text className="mt-1 font-sans-heavy text-xs leading-4 text-ink">{text}</Text>
                </View>
              ))}
            </View>

            <View className="mt-8 flex-row items-center justify-between">
              <View>
                <Text className="heading">Ingredients</Text>
                <Text className="small">
                  for {people} {people === 1 ? 'person' : 'people'}
                </Text>
              </View>
              <Stepper value={people} onChange={setPeople} />
            </View>
            <View className="mt-3 rounded-3xl bg-plate px-4 py-1">
              {recipe.ingredients.map((ing, i) => (
                <View key={ing.name} className={i > 0 ? 'border-t border-crumb' : ''}>
                  <IngredientRow
                    name={ing.name}
                    amount={scaled(ing, recipe.serves, people)}
                    checked={checked.includes(ing.name)}
                    onToggle={() => toggle(ing.name)}
                  />
                </View>
              ))}
            </View>

            <Text className="heading mt-8">Method</Text>
            <View className="mt-4 gap-5">
              {recipe.steps.map((step, i) => (
                <View key={i} className="flex-row gap-4">
                  <View className="size-8 items-center justify-center rounded-full bg-tomato">
                    <Text className="font-sans-heavy text-sm leading-5 text-white">{i + 1}</Text>
                  </View>
                  <Text className="flex-1 pt-1 font-sans text-base leading-[26px] text-ink">
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Appear>
      </ScrollView>

      <View
        style={{
          bottom: Math.max(16, insets.bottom + 8),
          left: insets.left + 20,
          right: insets.right + 20,
        }}
        className="absolute"
      >
        <Pressable className="w-full max-w-md items-center self-center rounded-full bg-ink py-4 shadow-xl active:scale-[0.98]">
          <Text className="font-sans-heavy text-base leading-6 text-cream">
            Start cooking · {recipe.steps.length} steps
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
