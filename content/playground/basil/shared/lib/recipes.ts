// The recipes. Each one's colors are its tone (components draw it), amounts are for `serves`.

export type Tone = 'tomato' | 'basil' | 'saffron' | 'berry' | 'ocean';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  emoji: string;
  category: string;
  minutes: number;
  kcal: number;
  level: 'Easy' | 'Medium';
  rating: number;
  tone: Tone;
  serves: number;
  ingredients: Ingredient[];
  steps: string[];
}

export const CATEGORIES = ['All', 'Pasta', 'Bowls', 'Breakfast', 'Sweet'];

export const RECIPES: Recipe[] = [
  {
    id: 'pomodoro',
    title: 'Spaghetti al pomodoro',
    emoji: '🍝',
    category: 'Pasta',
    minutes: 25,
    kcal: 540,
    level: 'Easy',
    rating: 4.9,
    tone: 'tomato',
    serves: 2,
    ingredients: [
      { name: 'Spaghetti', amount: 200, unit: 'g' },
      { name: 'Ripe tomatoes', amount: 500, unit: 'g' },
      { name: 'Garlic cloves', amount: 2, unit: '' },
      { name: 'Olive oil', amount: 3, unit: 'tbsp' },
      { name: 'Basil leaves', amount: 12, unit: '' },
    ],
    steps: [
      'Bring a big pot of salted water to the boil.',
      'Warm the oil with the sliced garlic until it smells sweet, not brown.',
      'Add the chopped tomatoes and simmer for 15 minutes, pressing them down.',
      'Cook the spaghetti a minute short, then finish it in the sauce with a splash of its water.',
      'Tear in the basil and serve at once.',
    ],
  },
  {
    id: 'green-bowl',
    title: 'Green goddess bowl',
    emoji: '🥗',
    category: 'Bowls',
    minutes: 15,
    kcal: 420,
    level: 'Easy',
    rating: 4.7,
    tone: 'basil',
    serves: 1,
    ingredients: [
      { name: 'Cooked quinoa', amount: 150, unit: 'g' },
      { name: 'Avocado', amount: 0.5, unit: '' },
      { name: 'Edamame', amount: 60, unit: 'g' },
      { name: 'Herb dressing', amount: 2, unit: 'tbsp' },
    ],
    steps: [
      'Fill a bowl with the quinoa.',
      'Fan the avocado on top with the edamame.',
      'Pour over the dressing.',
    ],
  },
  {
    id: 'shakshuka',
    title: 'Saffron shakshuka',
    emoji: '🍳',
    category: 'Breakfast',
    minutes: 30,
    kcal: 380,
    level: 'Medium',
    rating: 4.8,
    tone: 'saffron',
    serves: 2,
    ingredients: [
      { name: 'Eggs', amount: 4, unit: '' },
      { name: 'Peppers', amount: 2, unit: '' },
      { name: 'Tomato passata', amount: 400, unit: 'ml' },
      { name: 'Saffron threads', amount: 1, unit: 'pinch' },
    ],
    steps: [
      'Soften the peppers in a wide pan.',
      'Add the passata and saffron; simmer 10 minutes.',
      'Make four wells, crack in the eggs, cover until just set.',
    ],
  },
  {
    id: 'berry-tart',
    title: 'Berry galette',
    emoji: '🥧',
    category: 'Sweet',
    minutes: 50,
    kcal: 310,
    level: 'Medium',
    rating: 4.6,
    tone: 'berry',
    serves: 6,
    ingredients: [
      { name: 'Pastry', amount: 1, unit: 'sheet' },
      { name: 'Mixed berries', amount: 400, unit: 'g' },
      { name: 'Sugar', amount: 3, unit: 'tbsp' },
    ],
    steps: [
      'Pile the berries and sugar in the middle of the pastry.',
      'Fold up the edges.',
      'Bake at 200°C for 35 minutes.',
    ],
  },
  {
    id: 'poke',
    title: 'Salmon poke',
    emoji: '🍣',
    category: 'Bowls',
    minutes: 20,
    kcal: 510,
    level: 'Easy',
    rating: 4.8,
    tone: 'ocean',
    serves: 2,
    ingredients: [
      { name: 'Sushi rice', amount: 200, unit: 'g' },
      { name: 'Fresh salmon', amount: 250, unit: 'g' },
      { name: 'Soy sauce', amount: 3, unit: 'tbsp' },
    ],
    steps: [
      'Cook and cool the rice.',
      'Cube the salmon and toss it in the soy.',
      'Build the bowls.',
    ],
  },
];
