// Required Recipe JSON-LD filled at build time. The imported record and the
// original archive stay intact. Exact-match guards stop publication if the source changes.
// cookTime is added only where the times line states exactly one "Cook: 0 minutes" segment.
const ZERO_COOK = new Set([
  'asian-pear-and-cucumber-salad',
  'baechu-geotjeori-fresh-kimchi',
  'baechu-kimchi',
  'cho-gochujang-sweet-tangy-chili-sauce',
  'gireumjang-sesame-oil-salt-dip',
  'gochugaru-yuja-cabbage-slaw',
  'kkakdugi-radish-kimchi',
  'korean-bbq-onion-soy-vinegar-dipping-sauce',
  'musaengchae-spicy-radish-salad',
  'oi-muchim-spicy-cucumber-banchan',
  'oi-sobagi-cucumber-kimchi',
  'pajeori-korean-scallion-salad',
  'patbingsu-red-bean-shaved-ice',
  'radish-sprout-and-perilla-salad',
  'sangchu-geotjeori-fresh-lettuce-salad',
  'ssam-lettuce-and-herb-platter',
  'tomato-onion-sesame-salad',
  'watercress-apple-yuja-salad',
  'yangnyeom-ganjang-scallion-soy-dipping-sauce',
]);

const SEGMENT = ' · ';
const STATED_COOK = 'Cook: 0 minutes';
const COOK_TIME = 'PT0M';

export function fillRequiredRecipeFields(source) {
  const recipe = fillStatedCookTime(source);
  // A single ISO duration cannot express the fermentation window on the recipe card.
  if (recipe.schema.totalTime && recipe.schema.totalTime === recipe.schema.prepTime &&
      /\bthen \d+[–-]\d+ days fermenting\b/i.test(recipe.times)) {
    const schema = { ...recipe.schema };
    delete schema.totalTime;
    return { ...recipe, schema };
  }
  return recipe;
}

function fillStatedCookTime(source) {
  if (!ZERO_COOK.has(source.slug)) return source;
  const segments = typeof source.times === 'string' ? source.times.split(SEGMENT) : [];
  const stated = segments.filter((part) => part === STATED_COOK);
  if (stated.length !== 1) throw new Error(`Recipe time source changed (${source.slug}): ${STATED_COOK}`);
  if (source.schema.cookTime === COOK_TIME) return source;
  if (source.schema.cookTime !== undefined && source.schema.cookTime !== null && source.schema.cookTime !== '') {
    throw new Error(`Recipe cookTime already set (${source.slug})`);
  }
  if (!Object.hasOwn(source.schema, 'prepTime')) throw new Error(`Recipe time source changed (${source.slug}): prepTime`);
  const r = structuredClone(source);
  const schema = {};
  for (const [key, value] of Object.entries(r.schema)) {
    schema[key] = value;
    if (key === 'prepTime') schema.cookTime = COOK_TIME;
  }
  r.schema = schema;
  return r;
}
