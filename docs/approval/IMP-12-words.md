# IMP-12 words sheet — KBBQGuide (kbbqguide.com)

Task: repair the Recipe structured data. Audited 2026-12-18 and 2026-12-19 (America/Los_Angeles) against
https://developers.google.com/search/docs/appearance/structured-data/recipe (opened 2026-12-18).

## Reader-facing words added or changed

**None.** No title, meta description, heading, sentence, label or alt text changed on any page, and no
Recipe JSON-LD value changed. The generator needed no repair on this site, so `dist/` is byte-identical
to `main` after a clean `pnpm build` (staging the rebuilt output shows zero changes).

| file | where it shows | old words | new words | the fact and source it rests on |
| --- | --- | --- | --- | --- |
| (none) | (none) | (none) | (none) | No word or data value was added, removed or changed in any Recipe JSON-LD object. |

## What was checked, per recipe (80 pages in `dist/recipes/`)

| field | state on `main` | action |
| --- | --- | --- |
| `name` (required) | present, equals the visible `h1` | none |
| `image` (required) | one absolute `https://kbbqguide.com/images/recipes/<slug>-1600.jpg` URL; file exists | none. The 16x9, 4x3 and 1x1 crops Google's page suggests do not exist: `public/images/recipes/` holds only 3:2 masters at 640, 960 and 1600 px wide |
| `author` | Organization `Oak and Main Developers LLC` | none |
| `datePublished` | not emitted | **left out: no publish date is held.** No recipe record, source file or content file carries one. A first-commit date is not a publish date, so nothing is guessed. UNKNOWN |
| `description` | the editorial deck (the lead sentence of the meta description) | none |
| `prepTime` | ISO 8601 on all 80 | none |
| `cookTime` | ISO 8601 on 75 | left out on 5: `classic-ssamjang` states two builds ("0 minutes (raw blend) or 5 (cooked build)"); the lamb shoulder, black cod, salmon and duck breast pages state "Cook: Varies; check temperature", and the safety overlays in `scripts/seafood-lamb-safety.mjs` and `scripts/duck-safety-correction.mjs` delete the field on purpose |
| `totalTime` | ISO 8601 on 73 | left out on 7: the same four "Total: Varies" pages, `gosari-namul` ("Overnight soak, then about 30 minutes") and two kimchis whose total spans 1 to 3 days of fermentation |
| `recipeYield` | present, equals the visible yield line | none |
| `recipeIngredient` | 759 lines across 80 recipes, one per visible checklist row | none |
| `recipeInstructions` | 229 HowToStep items with `name` and `text`; count equals the visible method steps; no step text opens with "Step 1" | none |
| `recipeCategory` | the chapter id (`grilled-meat`, `banchan`, `fresh`, `sauces`, `seafood`, `desserts`) | none. See note |
| `recipeCuisine` | `Korean` or `Korean-American` | none |
| `keywords` | e.g. `Korean, fresh` | none. See note |
| `nutrition` | not emitted | left out: the site holds no nutrition data and `AGENTS.md` forbids unverified `NutritionInformation` |
| `aggregateRating`, `review` | not emitted | left out: no real ratings or reviews |

Home page: one `@graph` block (Organization, WebSite, WebPage, ItemList, FAQPage). No Recipe object, no duplicate block.

## Notes for the owner (no change made)

- `keywords` repeats the cuisine and the chapter id (`Korean, fresh`). Google's page advises against
  repeating `recipeCuisine` or `recipeCategory` as keywords. Choosing different keywords is editorial, so
  the values are left as they are.
- `recipeCategory` carries the chapter id rather than the visible chapter name ("Meat & fire", "Banchan",
  "Fresh & crisp", "Sauces & dips", "Something sweet"). Left as is.
