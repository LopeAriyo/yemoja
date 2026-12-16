interface Recipe {
  symptoms: string[];
  title: string;
  lines: string[];
}

/** Ideas to try, never treatments. Tagged by the symptom they suit. */
export const RECIPES: Recipe[] = [
  {
    symptoms: ['sugar_cravings', 'chocolate_cravings'],
    title: 'Dark chocolate and banana oats',
    lines: [
      'Porridge oats, milk and a sliced banana',
      'Two squares of dark chocolate melted on top',
      'Ready in 10 minutes',
    ],
  },
  {
    symptoms: ['salty_cravings', 'greasy_cravings'],
    title: 'Crispy roast chickpeas',
    lines: [
      'A tin of chickpeas, dried well',
      'Olive oil, smoked paprika and a pinch of salt',
      'Roast for 30 minutes until crisp',
    ],
  },
  {
    symptoms: ['fatigue', 'energy_low'],
    title: 'Lentil and spinach stew',
    lines: [
      'Red lentils, tinned tomatoes and spinach',
      'A squeeze of lemon at the end',
      'Makes enough to freeze for a tired day',
    ],
  },
  {
    symptoms: ['cramps', 'pelvic_pain', 'bloating', 'bowel_pain'],
    title: 'Ginger and carrot soup',
    lines: [
      'Carrots, fresh ginger and stock',
      'Blend until smooth and keep it warm in a flask',
      'Gentle when you do not fancy much',
    ],
  },
];
