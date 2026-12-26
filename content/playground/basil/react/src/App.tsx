import { useState } from 'react';
import { RECIPES, type Recipe } from './lib/recipes';
import { RecipeList } from './components/RecipeList';
import { RecipePage } from './components/RecipePage';

// Basil: a cookbook. Two pages, the list and a recipe, switched with state (an app would use a
// router). Each part is a component in components/; the recipes are in lib/recipes.ts. Colors like
// bg-plate and text-dim come from kbach.config.js and follow dark mode by themselves.
export default function App() {
  const [open, setOpen] = useState<Recipe | null>(null);
  const show = (recipe: Recipe | null) => {
    setOpen(recipe);
    scrollTo(0, 0);
  };
  return (
    <div className="min-h-screen px-safe pt-safe pb-safe">
      {open ? (
        <RecipePage key={open.id} recipe={open} onBack={() => show(null)} />
      ) : (
        <RecipeList recipes={RECIPES} onOpen={show} />
      )}
    </div>
  );
}
