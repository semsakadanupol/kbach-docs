import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { RECIPES, type Recipe } from './lib/recipes';
import { Appear } from './components/Appear';
import { CategoryChips } from './components/CategoryChips';
import { FeaturedCard } from './components/FeaturedCard';
import { RecipeRow } from './components/RecipeRow';
import { RecipeScreen } from './components/RecipeScreen';

// Basil: a recipe app. Two screens, the list and a recipe, switched with state (an app would use
// a navigator). Each part is a component in components/; the recipes are in lib/recipes.ts.
// Colors like bg-plate and text-dim, and the fonts, come from kbach.config.js; the colors follow
// the phone's dark mode.
// The app draws under the status bar and the home bar: the safe area's insets keep it clear.
export default function App() {
  const [ready] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-cream">{ready && <Recipes />}</View>
    </SafeAreaProvider>
  );
}

function Recipes() {
  const [open, setOpen] = useState<Recipe | null>(null);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const dim = useColors().get('dim');

  if (open) return <RecipeScreen key={open.id} recipe={open} onBack={() => setOpen(null)} />;

  const shown = RECIPES.filter(
    (r) =>
      (category === 'All' || r.category === category) &&
      r.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <ScrollView keyboardShouldPersistTaps="handled">
        {/* (on a tablet, a column in the middle) */}
        <Appear from={0} className="w-full max-w-2xl gap-6 self-center py-8">
          <View className="px-5">
            <Text className="font-sans-bold text-sm leading-5 text-dim">Good evening, Lea 👋</Text>
            {/* React Native has no text-wrap: balance, so the line break is written by hand */}
            <Text className="mt-1 font-sans-heavy text-[32px] leading-10 text-ink">
              {'What are we\ncooking tonight?'}
            </Text>
            <View className="mt-5">
              {/* the soft ring round the field in use */}
              {focused && <View className="absolute -inset-1 rounded-[20px] bg-basil/40" />}
              <View className="flex-row items-center gap-3 rounded-2xl bg-plate px-4">
                <Icon name="search" className="size-5 text-dim" />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search 1,200 recipes"
                  placeholderTextColor={dim}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="h-12 flex-1 font-sans-semibold text-base text-ink"
                />
              </View>
            </View>
          </View>
          <CategoryChips value={category} onChange={setCategory} />
          {category === 'All' && !query && (
            <FeaturedCard recipe={RECIPES[0]} onOpen={() => setOpen(RECIPES[0])} />
          )}
          <View className="gap-3 px-5">
            <Text className="heading">{category === 'All' ? 'Quick and easy' : category}</Text>
            {shown.map((r) => (
              <Appear key={r.id}>
                <RecipeRow recipe={r} onOpen={() => setOpen(r)} />
              </Appear>
            ))}
            {shown.length === 0 && (
              <Text className="py-10 text-center font-sans-semibold text-base leading-6 text-dim">
                No recipe by that name yet.
              </Text>
            )}
          </View>
        </Appear>
      </ScrollView>
    </SafeAreaView>
  );
}
