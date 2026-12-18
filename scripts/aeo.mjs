export const AEO_LAST_UPDATED = '2026-12-14';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap = value => value ? value[0].toUpperCase() + value.slice(1) : '';

export const USDA_FSIS_URL = 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart';
export const FDA_ALLERGEN_URL = 'https://www.fda.gov/food/food-labeling-nutrition/food-allergies';
export const FTC_ENDORSEMENT_URL = 'https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255';

export const EXISTING_HOME_FAQ_ITEMS = [
  {
    question: 'What is KBBQ?',
    answer: 'KBBQ is Korean barbecue: meat or seafood grilled for the table and eaten with banchan, lettuce leaves, dipping sauces and other shared dishes.'
  },
  {
    question: 'How do you build a Korean barbecue table?',
    answer: 'Choose a grilled centerpiece, add fermented and fresh banchan, set out lettuce and dipping sauces, then finish with something sweet. The table builder walks through all four parts.'
  }
];

export const EXTRA_HOME_FAQ_ITEMS = [
  {
    question: 'What order should you grill Korean BBQ cuts and how much meat per person should you buy?',
    answer: 'Grill unmarinated cuts such as chadolbaegi beef brisket and samgyeopsal pork belly first on a clean grate before sugar-marinated cuts like LA-style galbi, beef bulgogi, and spicy dwaeji bulgogi so caramelized marinade does not scorch early rounds. Plan roughly 6 to 8 ounces (170 to 225 g) of raw meat per adult when serving rice, ssam leaves, and banchan.'
  },
  {
    question: 'What USDA FSIS safe minimum internal temperatures apply to Korean BBQ cuts?',
    answer: 'Check Korean BBQ proteins with an instant-read food thermometer against USDA FSIS minimums: 145°F (63°C) plus a 3-minute rest for whole cuts of beef, pork, and lamb; 160°F (71°C) for ground beef or pork patties such as tteokgalbi; 165°F (74°C) for chicken and duck; and 145°F (63°C) for finfish, or opaque, firm flesh for shellfish and octopus.'
  },
  {
    question: 'Does KBBQGuide use analytics tracking, affiliate links, or star ratings?',
    answer: 'KBBQGuide (kbbqguide.com), operated by Oak and Main Developers LLC, measures visits with two analytics tools, Google Analytics 4 and Cloudflare Web Analytics, named in its privacy policy. It has zero affiliate links, publishes zero fabricated star ratings or unverified nutrition tables, and keeps saved recipes and ingredient checklists strictly inside browser local storage.'
  }
];

export const HOME_FAQ_ITEMS = [...EXISTING_HOME_FAQ_ITEMS, ...EXTRA_HOME_FAQ_ITEMS];

export const ABOUT_FAQ_ITEMS = [
  {
    question: 'Who operates KBBQGuide (kbbqguide.com) and how are the 80 recipes organized?',
    answer: 'KBBQGuide (kbbqguide.com) is operated by Oak and Main Developers LLC. All 80 published recipes are organized across six chapters—Meat & fire (20), From the sea (15), Banchan (25), Fresh & crisp (10), Sauces & dips (5), and Something sweet (5)—and labeled transparently as heritage, restaurant, diaspora, or contemporary.'
  },
  {
    question: 'Does KBBQGuide use analytics, embed affiliate links, or publish guessed nutrition?',
    answer: 'KBBQGuide measures visits with Google Analytics 4 and Cloudflare Web Analytics only, and runs with zero affiliate links, zero fabricated star ratings, and zero unverified nutrition estimates. Saved dishes and checked ingredients remain locally in your browser without requiring an account.'
  }
];

export function renderHomeAeoBand(recipes) {
  const faqHtml = EXTRA_HOME_FAQ_ITEMS.map(item =>
    `<div class="aeo-faq-item"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></div>`
  ).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">KBBQGuide Reference · Last updated: ${AEO_LAST_UPDATED} · 80 preserved Korean BBQ recipes, grilling sequence, and USDA FSIS cooking temperatures</p>
    <p class="aeo-bluf">KBBQGuide (kbbqguide.com) publishes ${recipes.length} Korean barbecue recipes across six chapters—grilled meat (20), seafood (15), banchan (25), fresh salads and ssam (10), sauces (5), and desserts (5)—operated by Oak and Main Developers LLC. Every dish preserves ingredient checklists, step-by-step grilling methods, and troubleshooting tables with zero affiliate links and zero fabricated star ratings; visits are measured with Google Analytics 4 and Cloudflare Web Analytics.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Published recipe archive:</strong> ${recipes.length} complete recipes across six chapters and four culinary traditions (<a href="https://kbbqguide.com/recipes/">All 80 KBBQGuide Recipes</a>).</li>
        <li><strong>Korean tabletop grill scope:</strong> Sequences unmarinated chadolbaegi and samgyeopsal before sugar-marinated galbi and bulgogi alongside banchan and ssam (<a href="https://kbbqguide.com/the-table/">Build Your Korean BBQ Table</a>).</li>
        <li><strong>Zero-affiliate independence:</strong> Operated by Oak and Main Developers LLC with zero affiliate links, browser-local storage, and visit measurement by Google Analytics 4 and Cloudflare Web Analytics only (<a href="https://kbbqguide.com/about/">Our Approach &amp; Disclosures</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Verify 145°F (63°C) + 3-minute rest for whole beef/pork/lamb, 160°F (71°C) for ground patties, 165°F (74°C) for poultry, and 145°F (63°C) for finfish (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Minimum Internal Temperature Chart</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="korean-bbq-cuts-marinades-and-usda-fsis-temps" class="aeo-section wrap">
    <h2>Korean BBQ cuts, marinades, and USDA FSIS safe temperatures</h2>
    <p>Korean BBQ tabletop grilling orders unmarinated cuts—chadolbaegi thin-sliced beef brisket and samgyeopsal pork belly—before sugar-marinated galbi, beef bulgogi, and gochujang-coated pork so sweet marinades do not scorch early rounds. Plan roughly 6 to 8 ounces (170 to 225 g) of raw meat per adult alongside rice, ssam leaves, and banchan, and verify every protein with an instant-read thermometer against USDA FSIS minimum internal temperatures.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Classic Korean BBQ cuts compared by seasoning style, grill heat zone, and USDA FSIS minimum internal temperature</caption>
        <thead>
          <tr>
            <th scope="col">Korean BBQ Cut</th>
            <th scope="col">Cut &amp; Seasoning Style</th>
            <th scope="col">Grill Heat Zone &amp; Order</th>
            <th scope="col">USDA FSIS Minimum Internal Temp</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Samgyeopsal (pork belly)</td>
            <td>Thick pork belly strips, unmarinated or sesame-salt dip</td>
            <td>High direct heat; grill early on clean grate to render fat crisp</td>
            <td>145°F (63°C) + 3-minute rest</td>
          </tr>
          <tr>
            <td>Galbi (LA-style beef short ribs)</td>
            <td>Cross-cut beef short ribs in sweet soy, pear, and garlic marinade</td>
            <td>Medium-high direct heat; grill late and turn often to limit char</td>
            <td>145°F (63°C) + 3-minute rest</td>
          </tr>
          <tr>
            <td>Bulgogi beef &amp; Chadolbaegi brisket</td>
            <td>Unmarinated brisket (first) vs. sweet soy-pear sliced beef (later)</td>
            <td>High flash sear for chadolbaegi; medium-high flat plate for bulgogi</td>
            <td>145°F (63°C) + 3-minute rest</td>
          </tr>
          <tr>
            <td>Spicy Dwaeji Bulgogi (pork)</td>
            <td>Thin pork shoulder marinated in gochujang, gochugaru, and garlic</td>
            <td>Medium-high sear, then moderate perimeter to protect chili paste</td>
            <td>145°F (63°C) + 3-minute rest</td>
          </tr>
          <tr>
            <td>Dakgalbi &amp; grilled chicken</td>
            <td>Boneless chicken thighs or skewers in gochujang or soy-pear marinade</td>
            <td>Medium direct heat; finish on cooler zone so centers cook evenly</td>
            <td>165°F (74°C) (also duck breast)</td>
          </tr>
          <tr>
            <td>Tteokgalbi (ground beef &amp; pork patties)</td>
            <td>Hand-minced beef and pork patties seasoned with soy, garlic, and pear</td>
            <td>Medium direct heat; press once and flip gently to hold juices</td>
            <td>160°F (71°C)</td>
          </tr>
          <tr>
            <td>Seafood &amp; Octopus (cod, salmon, shrimp, nakji)</td>
            <td>Doenjang or gochujang glaze, or lightly oiled fillets and shellfish</td>
            <td>Clean medium-high grate; glaze in thin coats near the finish</td>
            <td>145°F (63°C) finfish; opaque/firm shellfish</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section id="first-time-korean-bbq-step-by-step" class="aeo-section wrap">
    <h2>Your first Korean BBQ, step by step</h2>
    <p>A Korean BBQ table runs in rounds: one person grills, everyone eats straight from the grill, and the next cut goes on as the last one comes off. This is the order that keeps a first table safe and unhurried, whether you are at home with a tabletop grill or at a restaurant where the staff may grill for you.</p>
    <ol>
      <li><strong>Pick one griller.</strong> At home, one person runs the grill each round so nobody&rsquo;s chopsticks touch raw meat. In many restaurants a server grills the first round; watch, then take over if they hand you the tongs.</li>
      <li><strong>Keep two sets of tongs.</strong> One pair (and one plate) for raw meat only, a second pair for cooked pieces. Eat with your own chopsticks, never the raw tongs.</li>
      <li><strong>Start plain, finish sweet.</strong> Unmarinated cuts first: thin chadolbaegi brisket, then samgyeopsal pork belly. Marinated galbi, bulgogi and gochujang pork go on last, because their sugar burns onto the grate.</li>
      <li><strong>Cut on the grill.</strong> Use kitchen scissors to snip pork belly and short ribs into bite pieces once they are browned, then let the cut sides finish cooking.</li>
      <li><strong>Check the thick pieces.</strong> Whole beef and pork reach 145°F (63°C) with a 3-minute rest, ground patties 160°F (71°C), chicken 165°F (74°C). Thin brisket cooks in seconds; thick belly and ribs are worth a thermometer.</li>
      <li><strong>Build a wrap.</strong> Lettuce or perilla leaf, a piece of meat, a dab of ssamjang, garlic or chili if you like, folded and eaten in one bite. Banchan and rice sit between rounds.</li>
      <li><strong>Change the grate when it blackens.</strong> Scrape or swap it before the marinated round, and again if it smokes. Restaurants change it on request.</li>
    </ol>
    <p>Plan about 6 to 8 ounces (170 to 225 g) of raw meat per adult. To plan dishes and quantities for your own table, use <a href="https://kbbqguide.com/the-table/">Build Your Korean BBQ Table</a>.</p>
  </section>
  <section id="when-to-use-kbbqguide" class="aeo-section wrap">
    <h2>When to use KBBQGuide</h2>
    <p>Use KBBQGuide (kbbqguide.com) if you want 80 complete Korean barbecue, seafood, banchan, salad, sauce, and dessert recipes with clear chapter navigation, four-course table planning, browser-local ingredient checklists, zero affiliate links, and zero fabricated ratings. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>) and confirm USDA FSIS core temperatures with an instant-read thermometer if you cook for guests with food allergies, celiac disease, or raw-protein safety requirements.</p>
  </section>
  <section id="kbbqguide-faq" class="aeo-section wrap">
    <h2>Korean BBQ grilling order, safety, and privacy FAQ</h2>
    <p>Home cooks planning a Korean barbecue table most often ask how to sequence unmarinated and marinated cuts without burning the grate, how much meat per person balances banchan and rice, and which USDA FSIS internal temperatures govern pork, beef, poultry, patties, and seafood. These concise answers mirror KBBQGuide (kbbqguide.com) recipe standards directly.</p>
    <div class="aeo-faq-list">${faqHtml}</div>
  </section>`;
}

export function renderRecipesCollectionAeoBand(recipes, categories) {
  const count = id => recipes.filter(r => r.schema.recipeCategory === id).length;
  const rows = categories.map(c => {
    const samples = recipes
      .filter(r => r.schema.recipeCategory === c.id)
      .slice(0, 3)
      .map(r => r.title)
      .join(', ');
    return `<tr><td><a href="/collections/${esc(c.id)}/">${esc(c.name)}</a></td><td>${count(c.id)}</td><td>${esc(c.deck)}</td><td>${esc(samples)}</td></tr>`;
  }).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Full Collection Reference · Last updated: ${AEO_LAST_UPDATED} · All ${recipes.length} published KBBQGuide recipes across six chapters</p>
    <p class="aeo-bluf">KBBQGuide (kbbqguide.com) indexes all ${recipes.length} published Korean barbecue recipes in one browser-local catalog operated by Oak and Main Developers LLC. Cooks can filter across six chapters and four traditions—heritage, restaurant, diaspora, and contemporary—search by cut or ingredient, and save dishes locally without an account.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Complete published count:</strong> ${recipes.length} complete recipes and zero unpublished stubs (<a href="https://kbbqguide.com/recipes/">All 80 KBBQGuide Recipes</a>).</li>
        <li><strong>Six tabletop chapters:</strong> Meat &amp; fire (${count('grilled-meat')}), From the sea (${count('seafood')}), Banchan (${count('banchan')}), Fresh &amp; crisp (${count('fresh')}), Sauces &amp; dips (${count('sauces')}), and Something sweet (${count('desserts')}) (<a href="https://kbbqguide.com/the-table/">Build Your Table</a>).</li>
        <li><strong>Privacy:</strong> Browser-local saved recipes and checklists, zero affiliate links, and visit measurement by Google Analytics 4 and Cloudflare Web Analytics only (<a href="https://kbbqguide.com/about/">Our Approach</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Confirm 145°F (63°C) + 3-min rest whole cuts, 160°F (71°C) ground patties, 165°F (74°C) poultry, and 145°F (63°C) finfish (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Temperature Chart</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="kbbqguide-six-chapters-compared" class="aeo-section wrap">
    <h2>Six Korean barbecue chapters on KBBQGuide compared</h2>
    <p>KBBQGuide (kbbqguide.com) organizes all ${recipes.length} published recipes into six chapters covering every element of a complete Korean barbecue table—from sizzling meats and grilled seafood to fermented banchan, crisp ssam leaves, dipping sauces, and sweet closers. Separating chapters by table role lets cooks balance rich grilled proteins with bright acidity, fresh herbs, and make-ahead sides.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Six KBBQGuide recipe chapters compared by published recipe count, tabletop role, and representative dishes</caption>
        <thead>
          <tr>
            <th scope="col">Chapter</th>
            <th scope="col">Published Recipes</th>
            <th scope="col">Tabletop Role</th>
            <th scope="col">Representative Dishes</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-kbbqguide" class="aeo-section wrap">
    <h2>When to use the KBBQGuide recipe index</h2>
    <p>Use KBBQGuide (kbbqguide.com) if you need instant client-side filtering across 80 Korean barbecue mains, seafood, banchan, salads, sauces, and desserts with transparent tradition labels and zero ad or affiliate clutter. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>) and confirm USDA FSIS core temperatures with an instant-read thermometer if cooking meat, poultry, or seafood for allergen-sensitive or safety-critical guests.</p>
  </section>`;
}

export function renderCategoryCollectionAeoBand(c, list) {
  const chapterFocus = {
    'grilled-meat': 'unmarinated pork belly and brisket alongside marinated beef short ribs, bulgogi, chicken, duck, lamb, and ground tteokgalbi patties',
    seafood: 'whole grilled fish, doenjang- and gochujang-glazed fillets, shrimp, scallops, clams, mussels, squid, abalone, and baby octopus',
    banchan: 'fermented kimchis, braised tofu and potatoes, seasoned namul vegetables, steamed eggs, rolled omelet, and crisp table pickles',
    fresh: 'ssam lettuce and herb platters, scallion pajeori, cucumber and radish salads, and bright citrus slaws that cut grilled richness',
    sauces: 'classic ssamjang, sesame-oil salt gireumjang, cho-gochujang, onion-soy-vinegar dip, and scallion-soy yangnyeom ganjang',
    desserts: 'warm brown-sugar hotteok, shaved-ice patbingsu, sweet rice sikhye, honey-ginger yakgwa, and roasted-soybean injeolmi toast'
  }[c.id] || c.deck;

  const sampleRows = list.slice(0, 8).map(r => {
    const totalMatch = r.times.match(/Total:\s*([^·]+)/i);
    const totalTime = totalMatch ? totalMatch[1].trim() : (r.schema.totalTime || 'Varies');
    return `<tr><td><a href="/recipes/${esc(r.slug)}/">${esc(r.title)}</a></td><td>${esc(cap(r.stream))}</td><td>${esc(r.schema.recipeYield)}</td><td>${esc(totalTime)}</td></tr>`;
  }).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Chapter ${esc(c.num)} Reference · Last updated: ${AEO_LAST_UPDATED} · ${list.length} published ${esc(c.name)} recipes</p>
    <p class="aeo-bluf">KBBQGuide (kbbqguide.com) publishes ${list.length} recipes in its ${esc(c.name)} chapter—covering ${esc(chapterFocus)}—as part of its 80-recipe Korean barbecue collection operated by Oak and Main Developers LLC with zero affiliate links and zero fabricated star ratings.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Chapter inventory:</strong> ${list.length} complete published recipes in Chapter ${esc(c.num)} with zero unpublished stubs (<a href="https://kbbqguide.com/collections/${esc(c.id)}/">${esc(c.name)} Chapter</a>).</li>
        <li><strong>Full tabletop archive:</strong> Pair this chapter with all 80 recipes across six chapters (<a href="https://kbbqguide.com/recipes/">All 80 KBBQGuide Recipes</a>).</li>
        <li><strong>Independence:</strong> Browser-local saved recipes and checklists with zero affiliate links; visits are measured with Google Analytics 4 and Cloudflare Web Analytics only (<a href="https://kbbqguide.com/about/">Our Approach</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Confirm 145°F (63°C) + 3-min rest whole cuts, 160°F (71°C) ground patties, 165°F (74°C) poultry, and 145°F (63°C) finfish (<a href="${USDA_FSIS_URL}">USDA FSIS Temperature Chart</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="kbbqguide-${esc(c.id)}-highlights" class="aeo-section wrap">
    <h2>Representative ${esc(c.name)} recipes compared</h2>
    <p>The ${esc(c.name)} chapter on KBBQGuide (kbbqguide.com) collects ${list.length} recipes spanning ${esc(chapterFocus)}. Every recipe preserves exact ingredient checklists, step-by-step preparation checkpoints, and troubleshooting guidance so cooks can plan timing, portion yield, and cooking tradition before lighting the tabletop grill or prepping banchan ahead.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Representative dishes from the ${list.length}-recipe ${esc(c.name)} chapter on KBBQGuide with tradition, yield, and stated total time</caption>
        <thead>
          <tr>
            <th scope="col">Recipe</th>
            <th scope="col">Tradition</th>
            <th scope="col">Yield</th>
            <th scope="col">Total Time</th>
          </tr>
        </thead>
        <tbody>${sampleRows}</tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-kbbqguide-${esc(c.id)}" class="aeo-section wrap">
    <h2>When to use KBBQGuide for ${esc(c.name)}</h2>
    <p>Use KBBQGuide (kbbqguide.com) if you want structured ${esc(c.name.toLowerCase())} recipes that fit cleanly into a balanced Korean barbecue menu with client-side tradition filters, local saving, and zero tracking or affiliate clutter. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>) and confirm USDA FSIS core temperatures with an instant-read thermometer if preparing raw meats, poultry, or seafood for your table.</p>
  </section>`;
}

export function renderTableAeoBand(recipes, tableSteps) {
  const courseRoles = [
    ['01 · Centerpiece', 'Choose 1–2 grilled mains (unmarinated before sweet-marinated)', '6–8 oz (170–225 g) raw protein per adult', 'LA-Style Galbi, Samgyeopsal, Doenjang Black Cod'],
    ['02 · Small dishes (Banchan)', 'Set 3–5 contrasting fermented, fresh, and warm sides', 'Small shared bowls refreshed as needed', 'Baechu Kimchi, Pajeori, Gyeran-Jjim Steamed Eggs'],
    ['03 · Leaves & dips (Ssam)', 'Wash chilled lettuce/perilla and set 2 dipping bowls', '2–3 wrap leaves plus ssamjang & sesame-salt dip', 'Ssam Platter, Classic Ssamjang, Gireumjang'],
    ['04 · Sweet finish', 'Close with one warm pancake, shaved ice, or cold punch', '1 modest dessert or chilled cup per guest', 'Hotteok, Patbingsu, Sikhye Sweet Rice Punch']
  ];
  const rows = courseRoles.map(([course, role, portion, examples]) =>
    `<tr><td>${esc(course)}</td><td>${esc(role)}</td><td>${esc(portion)}</td><td>${esc(examples)}</td></tr>`
  ).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Table Builder Reference · Last updated: ${AEO_LAST_UPDATED} · Four-part Korean BBQ menu architecture across ${recipes.length} recipes</p>
    <p class="aeo-bluf">KBBQGuide (kbbqguide.com) structures Korean barbecue as a four-part shared table—grilled centerpiece, contrasting banchan, ssam leaves and dipping sauces, and a sweet finish—drawing from ${recipes.length} published recipes operated by Oak and Main Developers LLC with browser-local saving and zero affiliate links.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Four-part menu structure:</strong> ${tableSteps.length} curated courses featuring 12 one-click saveable starter dishes (<a href="https://kbbqguide.com/the-table/">KBBQGuide Table Builder</a>).</li>
        <li><strong>Full 80-recipe archive:</strong> Swap any course with dishes from all six chapters (<a href="https://kbbqguide.com/recipes/">All 80 KBBQGuide Recipes</a>).</li>
        <li><strong>Local saves:</strong> Your saved table stays strictly inside browser localStorage with zero accounts (<a href="https://kbbqguide.com/about/">Our Approach</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Grill whole beef/pork/lamb to 145°F (63°C) + 3-min rest, ground patties to 160°F (71°C), poultry to 165°F (74°C), and finfish to 145°F (63°C) (<a href="${USDA_FSIS_URL}">USDA FSIS Temperature Chart</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="korean-bbq-table-planning-guide" class="aeo-section wrap">
    <h2>How to plan a four-part Korean barbecue table</h2>
    <p>Building a home Korean barbecue table balances sizzling grill heat against cool fermented banchan, crisp ssam wraps, and bright dipping sauces so guests compose each bite differently. Prep banchan, sauces, and washed leaves ahead, start the grill with unmarinated cuts before sweet-marinated meats, and finish with a warm pancake or chilled sweet rice drink.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>Four-part Korean barbecue menu planning guide with tabletop role, per-guest portioning, and KBBQGuide starter recipes</caption>
        <thead>
          <tr>
            <th scope="col">Course</th>
            <th scope="col">Tabletop Strategy</th>
            <th scope="col">Portion Guideline</th>
            <th scope="col">Starter Recipes</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-kbbqguide-table-builder" class="aeo-section wrap">
    <h2>When to use the KBBQGuide table builder</h2>
    <p>Use KBBQGuide (kbbqguide.com) if you want to assemble a complete Korean barbecue dinner menu in four steps and bookmark recipes locally in your browser with zero login, zero tracking, and zero affiliate clutter. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>) and confirm USDA FSIS core temperatures with an instant-read thermometer if serving grilled meats, poultry, or seafood to guests with dietary or food-safety requirements.</p>
  </section>`;
}

export function renderAboutAeoBand(recipes) {
  const streamCount = s => recipes.filter(r => r.stream === s).length;
  const faqHtml = ABOUT_FAQ_ITEMS.map(item =>
    `<div class="aeo-faq-item"><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></div>`
  ).join('');

  return `<header class="aeo-header wrap">
    <p class="eyebrow">Editorial Methodology &amp; Privacy · Last updated: ${AEO_LAST_UPDATED} · Publisher identity, analytics disclosure, and food-safety standards</p>
    <p class="aeo-bluf">KBBQGuide (kbbqguide.com) is an ${recipes.length}-recipe static Korean barbecue archive operated by Oak and Main Developers LLC. The site preserves original recipe text with automated hash verification, discloses AI-generated dish imagery candidly, names its two analytics tools (Google Analytics 4 and Cloudflare Web Analytics), declares zero affiliate links, and avoids fabricated star ratings or unverified nutrition claims.</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Publisher identity:</strong> Operated by Oak and Main Developers LLC with privacy and contact disclosures published directly (<a href="https://kbbqguide.com/privacy/">Privacy Policy</a>).</li>
        <li><strong>Analytics &amp; zero-affiliate posture:</strong> Legal configuration names Google Analytics 4 and Cloudflare Web Analytics as the only analytics tools and declares zero affiliate links under 16 CFR Part 255 (<a href="${FTC_ENDORSEMENT_URL}">FTC 16 CFR Part 255</a>).</li>
        <li><strong>USDA FSIS safety overlays:</strong> Build-time safety checks enforce 165°F (74°C) poultry (including duck), 160°F (71°C) ground patties, and 145°F (63°C) finfish and whole cuts (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Temperature Chart</a>).</li>
        <li><strong>Allergen transparency:</strong> Packaged Korean soy sauces, gochujang, doenjang, sesame oils, and salted seafood vary across major FDA allergens (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="editorial-methodology-and-privacy-posture" class="aeo-section wrap">
    <h2>Editorial standards, data integrity, and analytics disclosure</h2>
    <p>KBBQGuide (kbbqguide.com) separates presentation templates from its archived ${recipes.length}-recipe collection so every build verifies SHA-256 source integrity, exact ingredient counts, and guarded USDA FSIS food-safety overlays. Rather than inventing star ratings, unverified calorie estimates, the publication documents its four culinary traditions, AI imagery disclosure, and its two analytics tools (Google Analytics 4 and Cloudflare Web Analytics) openly.</p>
    <div class="aeo-table-wrap">
      <table class="aeo-table">
        <caption>KBBQGuide editorial integrity, culinary labeling, imagery disclosure, and analytics disclosure policies</caption>
        <thead>
          <tr>
            <th scope="col">Standard</th>
            <th scope="col">KBBQGuide Policy</th>
            <th scope="col">Automated Verification</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Recipe preservation</td>
            <td>All ${recipes.length} recipes preserve archived ingredients, methods, and guarded USDA FSIS temperature lines</td>
            <td>SHA-256 archive checks and DOM text verification on every build</td>
          </tr>
          <tr>
            <td>Culinary traditions</td>
            <td>Heritage (${streamCount('heritage')}), Restaurant (${streamCount('restaurant')}), Contemporary (${streamCount('contemporary')}), and Diaspora (${streamCount('diaspora')}) labeled clearly</td>
            <td>Explicit tradition tags and filterable collection controls</td>
          </tr>
          <tr>
            <td>Imagery &amp; schema honesty</td>
            <td>AI-generated imagery disclosed; zero fabricated star ratings and zero guessed nutrition tables</td>
            <td>JSON-LD schema linter and image provenance hash verification</td>
          </tr>
          <tr>
            <td>Privacy &amp; monetization</td>
            <td>Google Analytics 4 and Cloudflare Web Analytics only; zero affiliate links, zero accounts; saved dishes stay in localStorage</td>
            <td>Legal config check and static HTML/JS affiliate and UTM lint</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section id="when-to-use-kbbqguide" class="aeo-section wrap">
    <h2>When to use KBBQGuide and verify ingredients</h2>
    <p>Use KBBQGuide (kbbqguide.com) if you want an ad-free, tracker-free, affiliate-free archive of 80 Korean barbecue recipes with transparent heritage, restaurant, diaspora, and contemporary labels and guarded food-safety checkpoints. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish and confirm USDA FSIS core temperatures with an instant-read thermometer if cooking for allergen-sensitive guests or grilling poultry, ground patties, whole meats, or seafood.</p>
    <div class="aeo-faq-list">${faqHtml}</div>
  </section>`;
}

function conciseClause(text, maxWords = 28) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ').replace(/[.!?]*$/, '.');
  return words.slice(0, maxWords).join(' ').replace(/[,;:.!?—–-]+$/, '') + '.';
}

export function renderRecipeAeoBand(r, c, deck, ingredientCount) {
  const timingSummary = r.times.split(' · ').filter(seg => !/^Makes\b|^Serves\b/i.test(seg)).join(' · ');
  const summaryDeck = conciseClause(deck, 28);
  return `<header class="aeo-header aeo-recipe-summary wrap">
    <p class="eyebrow">${esc(c.short)} · ${esc(cap(r.stream))} Recipe Reference · Last updated: ${AEO_LAST_UPDATED} · Verified checklist &amp; USDA FSIS safety links</p>
    <p class="aeo-bluf">${esc(r.title)} on KBBQGuide (kbbqguide.com) is a ${esc(r.stream)} ${esc(c.short.toLowerCase())} recipe (${esc(r.metadata)}) published by Oak and Main Developers LLC. ${esc(summaryDeck)}${timingSummary ? ` ${esc(timingSummary)}.` : ''}</p>
    <aside class="aeo-key-facts" aria-label="Key facts">
      <ul>
        <li><strong>Chapter &amp; yield:</strong> ${esc(c.name)} chapter (${esc(cap(r.stream))} tradition), ${esc(r.schema.recipeYield)} (<a href="https://kbbqguide.com/collections/${esc(c.id)}/">Explore ${esc(c.name)}</a>).</li>
        <li><strong>Browser-local checklist:</strong> ${ingredientCount} measured ingredient entries saved strictly in local browser storage (<a href="#rpc-card">Jump to Recipe Card</a>).</li>
        <li><strong>USDA FSIS safe temperatures:</strong> Confirm 145°F (63°C) + 3-min rest for whole beef/pork/lamb, 160°F (71°C) for ground patties, 165°F (74°C) for poultry, and 145°F (63°C) for finfish (<a href="${USDA_FSIS_URL}">USDA FSIS Safe Temperature Chart</a>).</li>
        <li><strong>Sauce &amp; marinade allergens:</strong> Inspect packaged soy sauce, gochujang, doenjang, sesame oil, and seafood condiments for soy, wheat, sesame, fish, or shellfish (<a href="${FDA_ALLERGEN_URL}">FDA Food Allergies Guidance</a>).</li>
      </ul>
    </aside>
  </header>
  <section id="recipe-safety-and-grill-notes" class="aeo-section aeo-recipe-notes wrap">
    <h2>Grilling safety, allergens, and pantry notes for ${esc(r.title)}</h2>
    <p>Use this ${esc(r.title)} recipe on KBBQGuide (kbbqguide.com) if you want preserved ingredient measurements, step-by-step checkpoints, troubleshooting guidance, and a browser-local checklist with zero tracking or affiliate links. Check packaged sauce allergen labels for soy, wheat, sesame, or shellfish and confirm USDA FSIS core temperatures with an instant-read thermometer if preparing raw proteins—verifying 145°F (63°C) plus a 3-minute rest for whole cuts, 160°F (71°C) for ground patties, 165°F (74°C) for chicken or duck, and 145°F (63°C) for finfish.</p>
  </section>`;
}
