import { createHash } from 'node:crypto';

// Match the existing galbi overlay. Keep the imported recipe and archive intact.
// https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures
// https://www.foodsafety.gov/blog/how-grill-safely-summer
export function correctTteokgalbi(source) {
  if (source.slug !== 'tteokgalbi-grilled-beef-and-pork-patties') return source;
  if (createHash('sha256').update(JSON.stringify(source)).digest('hex') !==
      '0a779459639280da24488de2f154ea97b2b5211d0e433df46c8f0f7ac835274d') {
    throw new Error('Tteokgalbi source changed. Review the safety overlay before publishing.');
  }
  const r = structuredClone(source);
  const block = (name, step = null) => r.blocks.find(b => b.name === name && b.step === step);
  r.schema.dateModified = '2026-12-30';
  r.updateNote = 'Clarified thermometer placement, glazing and reheating';
  const target = '160 °F (71 °C)';
  function step(n, heading, body) {
    const b = block('step', String(n));
    const text = heading + ' ' + body;
    r.originalInstructions[n - 1] = '<strong>' + heading + '</strong> ' + body;
    b.html = '<figcaption><strong>Step ' + n + '.</strong> ' + r.originalInstructions[n - 1] + '</figcaption>';
    b.originalText = 'Step ' + n + '. ' + text;
    r.schema.recipeInstructions[n - 1].text = text;
  }
  step(2, 'Turn the patties and press just once.',
    'Turn each patty and press it once with a spatula to give the second side a broad seared face. Let the second side brown undisturbed until the temperature check. Do not press again. After about 4 minutes, slide a thin-tip food thermometer in from the side to the center of each patty, clear of bone or skewer. Clean the probe between checks. Color and cooking time cannot tell you when ground meat is safe.');
  step(3, 'Glaze both faces and check the center.',
    'Keep the serving glaze separate. When the patties are nearly cooked, use the basting portion to glaze only during the final 2 minutes. Spoon a little over the top without touching the meat with the spoon. Turn with tongs to set the glaze, coat the second face the same way and turn again. Allow about 1 minute per glazed side. Do not press again. Discard the entire basting portion. If the glaze darkens too fast, move the patties to indirect heat or lower the heat under the pan. Check each patty again with a clean food thermometer. Cook until the center reaches at least ' + target + ' before removing it from the heat. Move cooked patties to a clean platter with clean tongs.');
  const prep = block('before-you-cook');
  prep.html = prep.html.replace(/whisk the glaze in a small bowl and set it at the grill boss.s station with a brush\./, 'whisk the glaze in a clean bowl. Reserve any serving glaze separately before you start cooking.').replace('</ul>', '<li>Contains soy and sesame. Check soy sauce and ssamjang labels for wheat and other allergens, and kimchi labels for fish or shellfish.</li></ul>');
  const done = block('doneness');
  done.html = done.html.replace(/The doneness: [^<]+/, 'Use a thermometer to check every patty. The ground beef and pork must reach at least ' + target + ' in the center.');
  const trouble = block('troubleshooting');
  trouble.html = trouble.html.replace('Final 2 minutes only; raise the grate', 'Glaze only in the final 2 minutes. Raise the grate or lower the heat under the pan.').replace(/Pink center at the test cut<\/td><td>[^<]+<\/td><td>[^<]+/, 'Center below ' + target + '</td><td>Glaze browns before the meat cooks through</td><td>Move to indirect heat or lower the heat under the pan, keep cooking and recheck the center with a clean thermometer.');
  const storage = block('storage-variations');
  storage.html = storage.html.replace(/The mix holds [^<]+/, 'Keep the mix at 40 °F (4 °C) or below and cook within 1 to 2 days of buying the ground meat. Refrigerate cooked patties within 2 hours, or 1 hour above 90 °F (32 °C). Use within 3 days and reheat to 165 °F (74 °C) in the center.');
  for (const b of [prep, done, trouble, storage]) {
    b.originalText = b.html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  return r;
}
