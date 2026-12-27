-- CookCraft API — Sample Seed Data (SQLite)
-- Safe to run multiple times because INSERT OR IGNORE skips existing IDs.

INSERT OR IGNORE INTO recipes (
  id, name, description, category, ingredients, instructions,
  prep_time, cook_time, servings, created_at, updated_at
) VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Chicken Adobo',
    'A classic Filipino savory dish braised in soy sauce, vinegar, and garlic.',
    'Dinner',
    '["1 kg chicken thighs","1/2 cup soy sauce","1/3 cup cane vinegar","6 cloves garlic, crushed","2 bay leaves","1 tsp black peppercorns"]',
    '1. Marinate chicken in soy sauce and crushed garlic for 30 minutes.\n2. Simmer chicken with bay leaves and peppercorns for 25 minutes.\n3. Add vinegar and simmer uncovered for 10 more minutes.',
    15,
    35,
    4,
    '2026-12-01T08:00:00.000Z',
    '2026-12-01T08:00:00.000Z'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Pork Sinigang',
    'Comforting sour tamarind soup with tender pork belly and fresh vegetables.',
    'Dinner',
    '["750 g pork belly, cubed","1 pack tamarind soup mix","2 tomatoes, quartered","1 onion, wedged","1 bunch kangkong","2 long green chilies"]',
    '1. Boil pork belly with onions and tomatoes until tender.\n2. Stir in tamarind soup mix and simmer for 5 minutes.\n3. Add green chilies and kangkong; cook 2 more minutes.',
    20,
    45,
    5,
    '2026-12-02T09:00:00.000Z',
    '2026-12-02T09:00:00.000Z'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Garlic Fried Rice',
    'Crispy golden garlic rice perfect as a Filipino breakfast staple.',
    'Breakfast',
    '["4 cups day-old cooked rice","6 cloves garlic, minced","3 tbsp cooking oil","1 tsp salt","2 tbsp chopped spring onions"]',
    '1. Saute minced garlic in oil until light golden and fragrant.\n2. Add day-old rice and break apart any clumps.\n3. Season with salt, toss over high heat, and top with spring onions.',
    10,
    10,
    4,
    '2026-12-03T06:30:00.000Z',
    '2026-12-03T06:30:00.000Z'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Mango Float',
    'No-bake chilled Filipino dessert layered with graham crackers, sweet cream, and ripe mangoes.',
    'Dessert',
    '["3 ripe mangoes, sliced","2 cups all-purpose cream, chilled","1 can condensed milk","1 pack graham crackers"]',
    '1. Whip chilled cream and condensed milk together until smooth.\n2. Layer graham crackers, cream mixture, and mango slices in a dish.\n3. Repeat layers and chill overnight before serving.',
    20,
    0,
    6,
    '2026-12-04T14:00:00.000Z',
    '2026-12-04T14:00:00.000Z'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Crispy Lumpiang Shanghai',
    'Golden fried pork spring rolls filled with carrots, garlic, and seasoning.',
    'Snack',
    '["500 g ground pork","1 carrot, finely grated","1 onion, finely chopped","20 lumpia wrappers","Cooking oil for frying"]',
    '1. Mix pork, grated carrot, onion, salt, and pepper.\n2. Spoon filling onto wrappers, roll tightly, and seal edges with water.\n3. Deep-fry until golden brown and drain on paper towels.',
    25,
    15,
    6,
    '2026-12-05T11:00:00.000Z',
    '2026-12-05T11:00:00.000Z'
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'Iced Calamansi Juice',
    'Refreshing citrus drink sweetened with honey and served over ice.',
    'Drink',
    '["12 fresh calamansi fruits","4 cups cold water","3 tbsp honey or sugar","Ice cubes"]',
    '1. Slice and squeeze calamansi fruits, straining out the seeds.\n2. Stir calamansi juice with cold water and honey until dissolved.\n3. Pour into glasses filled with ice and serve cold.',
    5,
    0,
    4,
    '2026-12-06T12:00:00.000Z',
    '2026-12-06T12:00:00.000Z'
  );
