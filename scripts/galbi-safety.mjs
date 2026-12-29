import { createHash } from 'node:crypto';

// Keep the archived source and the import immutable. Fail on any changed input,
// including divergence between the source card, captions and Recipe JSON-LD.
// https://www.foodsafety.gov/blog/how-grill-safely-summer
// https://ask.fsis.usda.gov/article/How-to-use-a-food-thermometer
// https://ask.fsis.usda.gov/article/Can-you-reuse-meat-marinade
// https://www.beefitswhatsfordinner.com/cuts/cut/44478/flanken-style-short-ribs
const IMPORT_DIGEST = '0f90fc8f42ea8369ee5e6988cd6bbee37799e9da1db146b3bf3b2032d3a7df12';

export function correctGalbi(source) {
  if (source.slug !== 'la-style-galbi') return source;
  if (createHash('sha256').update(JSON.stringify(source)).digest('hex') !== IMPORT_DIGEST) {
    throw new Error('Galbi safety source changed. Review the imported recipe before rendering.');
  }
  const r = structuredClone(source);
  r.schema.dateModified = '2026-12-29';
  r.updateNote = 'Updated rib cut, thermometer placement and rest guidance';
  const block = (name, step = null) => r.blocks.find(b => b.name === name && b.step === step);

  // A strip with several bone sections can still be too thick for this recipe.
  const prep = block('before-you-cook');
  prep.html = prep.html
    .replace('<ul>', '<ul><li><strong>Check the cut before mixing the marinade.</strong> Look for a thin ribbon of beef with several small ovals of bone across it. Ask for flanken strips 8–10 mm thick. A thick English-cut rib runs along one bone. Save it for a slow braise. Even a cross-cut strip that is much thicker needs another method. Ask the butcher to slice it thinner or choose a recipe for thick ribs.</li>')
    .replace('The scores let the marinade reach the center and stop the strips from cupping on the grill.', 'Keep the cuts shallow so the strips lie flat and stay in one piece.')
    .replace('Pull the ribs out 30 minutes before grilling; cold galbi on hot charcoal steams gray at the bone before the surface lacquers.', 'If you want a finishing sauce, reserve some marinade before adding raw beef. Discard the marinade that touched the ribs. Keep the cooked platter, scissors and serving tongs separate from raw meat.');

  // Use one source of wording for each visible instruction and its machine copy.
  const steps = [
    ['Set up two heat zones.', 'Preheat the grill according to its instructions. Leave a cooler side for the sweet marinade. Lift the ribs from the dish, let excess marinade drain and arrange them in a single layer over medium-high heat. If fat flares up, move the strips away from the flame with tongs.'],
    ['Turn the strips and check the center.', 'Grill for about 3–4 minutes per side as a guide. If the glaze darkens early, move the strip to the cooler side and close the lid. For each strip, slide a thin-tip instant-read thermometer in from the side into the thickest meat between two bones. Keep the sensing area in the center, clear of bone and fat. Cook whole-cut beef to at least 145°F (63°C) before taking it off the grill. Check again if the reading is lower. Color and grill marks cannot tell you when the beef is safe.'],
    ['Rest before cutting.', 'Use clean tongs to move each finished strip to a clean platter. Let it rest for at least 3 minutes before cutting, tasting or serving. With clean kitchen scissors, snip between the bones. Add sesame and scallion. For one bite of ssam, fold a leaf around a piece of beef, a little ssamjang and a strand of pajeori.'],
  ];
  steps.forEach(([heading, body], index) => {
    const step = String(index + 1);
    const text = heading + ' ' + body;
    const caption = block('step', step);
    caption.html = '<figcaption><strong>Step ' + step + '.</strong> <strong>' + heading + '</strong> ' + body + '</figcaption>';
    caption.originalText = 'Step ' + step + '. ' + text;
    r.originalInstructions[index] = '<strong>' + heading + '</strong> ' + body;
    r.schema.recipeInstructions[index].text = text;
  });

  const done = block('doneness');
  done.html = done.html
    .replace('The grill: mahogany lacquer, char in the scores, no raw red at the bone, a sliver of pink allowed.', 'Check the thickest meat from the side with a food thermometer. Whole-cut beef must reach at least 145°F (63°C) on the grill, then rest for at least 3 minutes before cutting or eating.')
    .replace('The table: scissors to single bones, ssam while hot, bones gnawed.', 'At the table, cut between bones with clean kitchen scissors after the rest.');

  const trouble = block('troubleshooting');
  trouble.html = trouble.html
    .replace('Lacquer blackens, bone-end raw', 'Glaze darkens before the center reaches 145°F (63°C)')
    .replace('Two-zone fire; finish 90 seconds on the cool side, lid closed', 'Move to indirect heat and close the lid. Recheck the center with a thermometer. Rest for at least 3 minutes once the strip is safely cooked.')
    .replace('Marinade didn\'t reach the center</td><td>Chopped, not blended</td><td>Blitz completely smooth; score deeper next batch', 'Probe touches bone</td><td>Angle too steep</td><td>Insert a thin tip horizontally from a different edge into the meat between the bones. Wait for a stable reading.')
    .replace('Grilled cold or fire too weak</td><td>30 minutes at room temp; coals to gray-edge before the first strip', 'Too much liquid on the grate</td><td>Drain excess marinade and leave space between strips. Check the temperature even when the glaze looks pale.');
  for (const changed of [prep, done, trouble]) {
    changed.originalText = changed.html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  return r;
}
