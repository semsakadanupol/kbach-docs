import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@kbach/icons/react-native';
import { RECIPES, type Recipe } from './lib/recipes';
import { CategoryChips } from './components/CategoryChips';
import { FeaturedCard } from './components/FeaturedCard';
import { RecipeRow } from './components/RecipeRow';
import { RecipeScreen } from './components/RecipeScreen';

// Basil: a recipe app. Two screens, the list and a recipe, switched with state (an app would use
// a navigator). Each part is a component in components/; the recipes are in lib/recipes.ts.
// Colors like bg-plate and text-dim come from kbach.config.js and follow the phone's dark mode.
// The app draws under the status bar and the home bar: the safe area's insets keep it clear.
export default function App() {
  return (
    <SafeAreaProvider>
      <Recipes />
    </SafeAreaProvider>
  );
}

function Recipes() {
  const [open, setOpen] = useState<Recipe | null>(null);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  if (open) return <RecipeScreen recipe={open} onBack={() => setOpen(null)} />;

  const shown = RECIPES.filter(
    (r) =>
      (category === 'All' || r.category === category) &&
      r.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-cream">
      <ScrollView>
        <View className="gap-6 pt-4 pb-12">
          <View className="px-5">
            <Text className="text-sm font-bold text-dim">Good evening, Lea 👋</Text>
            {/* React Native has no text-wrap: balance, so the line break is written by hand */}
            <Text className="mt-1 text-[32px] leading-10 font-extrabold text-ink">
              {'What are we\ncooking tonight?'}
            </Text>
            <View className="mt-5 flex-row items-center gap-3 rounded-2xl bg-plate px-4">
              <Icon name="search" className="size-5 text-dim" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search 1,200 recipes"
                className="h-12 flex-1 text-[15px] font-semibold text-ink"
              />
            </View>
          </View>
          <CategoryChips value={category} onChange={setCategory} />
          {category === 'All' && !query && (
            <FeaturedCard recipe={RECIPES[0]} onOpen={() => setOpen(RECIPES[0])} />
          )}
          <View className="gap-3 px-5">
            <Text className="heading">{category === 'All' ? 'Quick and easy' : category}</Text>
            {shown.map((r) => (
              <RecipeRow key={r.id} recipe={r} onOpen={() => setOpen(r)} />
            ))}
            {shown.length === 0 && (
              <Text className="py-10 text-center font-semibold text-dim">
                No recipe by that name yet.
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
