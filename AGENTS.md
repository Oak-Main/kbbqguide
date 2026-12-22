# Agent instructions

## Code Review Rules

### Secrets and deploy safety
- Flag any committed secret, token, API key or .env content as P0.
- Flag changes to deploy or routing config (wrangler files, .github/workflows, redirects, DNS or route settings) that the PR description does not explain.

### Search traffic
- Flag removed or altered canonical tags, meta robots, sitemap, robots.txt, redirects or JSON-LD structured data, unless the PR says that is its purpose.
- Flag internal links or call-to-action links that no longer resolve.

### Scope
- In PRs described as visual, UI or polish work, flag any change to calculation logic, data pipelines or formulas.
- Leave formatting and lint issues to CI.

## Master AEO Contract Addendum

All AEO, Agent Experience (AX), WebMCP, and structured-data work in this repository is governed by `.agent/rules/aeo-contract.md` alongside the KBBQGuide (`kbbqguide.com`) guardrails below:

1. **Privacy Posture (analytics and ads allowed, always named):**
   - **Analytics and ads allowed (Kevyn, Dec 22 2026):** the site may run analytics now and ads once it qualifies for an ad network. Name every tool on the privacy page the day it is turned on, and never write that the site runs no analytics, no tracking or no cookies. Prefer tools Cloudflare adds at the edge (Web Analytics, Zaraz) over scripts written into the build, and allow their hosts in any CSP. The rules on `/_aeo/attribution`, UTM parameters and fabricated ratings still hold.
   - `legal/legal.config.json` must list every analytics or ad tool that is live (today: Google Analytics 4 through Zaraz and Cloudflare Web Analytics) and keeps `"amazon": false`. Preserve `legal/templates/*` and `scripts/legal-build.mjs` intact.
   - NEVER add affiliate tags or UTM query parameters anywhere in HTML, JS, `llms.txt`, or Markdown mirrors. Saved recipes and ingredient checklists remain strictly browser-local in `localStorage` with zero account or PII collection.
2. **Strict Portfolio Layout Freeze (Through December 31, 2026):**
   - Preserve the Ember & Ink visual card-grid, masthead, theme tokens (`--ink`, `--paper`, `--ember`, `--muted`, `--line`, `--olive`, `--reading`, `--paper-line`), typography (`Barlow Condensed`, `Newsreader`, `DM Sans`), and responsive layout shells.
   - Deliver AEO strictly via `<main><article id="...">` landmarks, additive CITABLE `<header>` / `<section>` / horizontally scrollable `.aeo-table-wrap` blocks using existing CSS tokens, synchronized JSON-LD, non-PII browser-local WebMCP (`toolname`, `tooldescription`, `toolparamdescription` + `event.agentInvoked` / `event.respondWith`, strictly NO `toolautosubmit`), and static `.md` + `/llms.txt` mirrors.
3. **Recipe Preservation, Food Safety & Zero Fabricated Metadata:**
   - Preserve all 80 published recipes in `source/original-recipes/` and `src/content/recipes.json` and keep all existing verification scripts (`verify.mjs`, `verify-seo.mjs`, `verify-editorial.mjs`, `verify-responsive-sizes.mjs`, `verify-home-layout.mjs`) and safety overlays (`duck-safety-correction.mjs`, `seafood-lamb-safety.mjs`, `thermometer-lines.mjs`, `recipe-required-fields.mjs`) 100% passing.
   - NEVER fabricate `aggregateRating` stars, unverified `NutritionInformation` blocks, or mismatched USDA FoodData Central IDs in `Recipe` JSON-LD.
   - Maintain USDA FSIS safe minimum internal cooking temperatures (`145°F / 63°C + 3-minute rest` whole pork/beef/lamb cuts, `160°F / 71°C` ground beef/pork patties such as tteokgalbi, `165°F / 74°C` poultry including chicken and duck, `145°F / 63°C` finfish / opaque shellfish) and FDA allergen checks (soy, wheat, sesame, shellfish, fish).
   - Sync compiled Markdown mirrors (`*.md` and `llms.txt`, `< 4,096` bytes, zero UTM params) into `public/` so `pnpm build` reproduces `dist/` identically for CI and Vercel.

