// Narrow editorial overlays. Preserved archival recipes and imported data are never mutated.
export function correctSeafoodLamb(source) {
 const configs = {
 'doenjang-glazed-grilled-black-cod': {
  replacements: [
   ['before-you-cook', null, "and it is why the day-of work is fifteen minutes", "and it gives the fish its seasoning"],
   ['step','2', "Brush the caramelized first face with the finishing glaze, two minutes on the second side, glaze the second face, and pull at the flake stage: the flesh at the thickest point parts along the grain with a fork's weight and no force, still translucent-glossy at the very center (black cod's fat keeps it silky well past where other fish dry — around 55 °C internal at the center if you measure).", "Brush the caramelized first face with finishing glaze, turn as needed, and continue cooking until a food thermometer inserted into the thickest part of each fillet reads at least 145 °F (63 °C). Cooking time varies with thickness and heat."],
   ['doneness', null, "The pull: parts at a fork's weight, translucent-glossy center — custard-soft, fully safe at the flake stage.", "The pull: a food thermometer reads at least 145 °F (63 °C) in the thickest part of each fillet."],
   ['troubleshooting', null, "<td>Fillets dry, not silky</td><td>Overcooked past the flake stage</td><td>Pull when it parts at a fork's weight</td>", "<td>Fillets dry</td><td>Cooking beyond the safe endpoint</td><td>Check each fillet with a food thermometer and cook to at least 145 °F (63 °C)</td>"],
   ['step','3', "salted at this ratio and refrigerated, the curing fish is comfortably good for 48 hours", "keep the curing fish refrigerated throughout the stated 24–48-hour cure"],
   ['storage-variations',null, "; the scraped-off excess cure, simmered with a splash of water and strained, is a spoon-sauce for the platter — the zero-waste finish", ""],
  ]
 },
 'gochujang-glazed-grilled-salmon': {
  replacements: [
   ['before-you-cook',null,"It goes on in the last three minutes, both faces, thin coats.","Brush on thin coats while cooking; keep any glaze intended for serving separate from utensils that touch raw fish."],
   ['step','1',"pull the fillet early elsewhere but never on the skin", "keep the skin in contact with the grate while it crisps"],
   ['step','2',"Flip once, 2 minutes on the flesh side, then the glaze: brush, 45 seconds, second thin brush-stroke, and pull at the table's preferred center — salmon's window is wide, from just-translucent at 50 °C to opaque-flaky at 58 °C, and this glaze suits the juicier end.","Flip and brush with thin coats of glaze, then continue cooking until a food thermometer inserted into the thickest part of each fillet reads at least 145 °F (63 °C). Cooking time varies with thickness and heat."],
   ['step','2',"a test flake at the thick end: it parts along the grain with no force, still glossy inside, glaze set brick-tacky on the outside", "check the thickest part with a food thermometer; the glaze should be set brick-tacky on the outside"],
   ['troubleshooting',null,"<td>Dry, chalky center</td><td>Pulled at opaque-through</td><td>Pull at the flake-with-no-force stage</td>","<td>Dry center</td><td>Cooking beyond the safe endpoint</td><td>Check each fillet with a food thermometer and cook to at least 145 °F (63 °C)</td>"],
   ['troubleshooting',null,"Glaze in the final 3 minutes; move fillets to moderate","Use thin coats and move fillets to moderate heat"],
   ['storage-variations',null,"glaze in the last 3 minutes", "glaze in thin coats and cook to 145 °F (63 °C)"],
  ]
 },
 // https://ask.fsis.usda.gov/article/Can-you-reuse-meat-marinade
 // https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling
 // https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures
 'contemporary-doenjang-gochujang-lamb-shoulder': {
  dateModified: '2026-12-31',
  updateNote: 'Separated brushing and serving sauces and clarified leftover storage and reheating',
  replacements: [
   ['before-you-cook',null, "Marinate 8–24 hours, refrigerated.</strong> Lamb shoulder is a thick, working muscle; the long window is not optional, and the pear's enzyme work is doing half the tenderizing. Reserve a third of the marinade before the meat goes in as the finishing brush.", "Divide the marinade before adding raw lamb.</strong> Set aside one third and split it between two clean bowls, one for brushing and one for serving. Cover and refrigerate both at 40 °F (4 °C) or below. Marinate the lamb in the remaining two thirds in the refrigerator for 8–24 hours. Discard the marinade that touched raw lamb."],
   ['step','2',"2–3 minutes a side for medium-rare to medium (lamb's just-pink center at 57–60 °C is where the juiciness lives; well-done lamb shoulder is a lost cause at any heat), a stroke of the reserved marinade on the hot slices as they come off.","cook each strip until a food thermometer in the thickest part reads at least 145 °F (63 °C). Use clean tongs and a clean brush. Brush only from the brushing bowl set aside before the raw lamb went in. Discard any sauce left in that bowl after the final batch. Cooking time varies with thickness and heat."],
   ['step','2',"a test strip cut at the grill station: crust, then just-pink juicy center", "a test strip at the grill station: a browned crust"],
   ['step','3', "Rest the batches 3 minutes on a warm platter as they come off, sesame over, and the platter goes to the table's center", "Rest each batch for at least 3 minutes on a clean, warm platter. Serve the untouched sauce with a clean spoon. Scatter sesame over the lamb and take the platter to the table's center"],
   ['storage-variations',null, "Marinated shoulder keeps 24 hours, freezes 1 month. Cooked, 3 days — leftover slices into a gimbap-style roll or a rice bowl with the last reserved marinade warmed as sauce.", "Refrigerate cooked lamb in shallow containers within 2 hours, or 1 hour above 90 °F (32 °C). Keep at 40 °F (4 °C) or below and use within 3 days. Tuck chilled slices into a gimbap-style roll or reheat the lamb to 165 °F (74 °C) in the center for a rice bowl. Check with a food thermometer and serve with fresh sauce."],
   ['storage-variations',null, "mushroom caps in the reserved marinade grill alongside for the table's vegetarians.", "for mushroom caps, use a fresh batch of marinade and separate utensils."],
  ]
 }
 };
 const config=configs[source.slug]; if(!config) return source;
 const r=structuredClone(source);
 const once=(text,old,updated)=>{ if(typeof text!=='string'||text.split(old).length!==2) throw new Error(`Safety overlay source changed (${source.slug}): ${old}`); return text.replace(old,updated); };
 for (const [name,step,old,updated] of config.replacements) {
  const b=r.blocks.find(b=>b.name===name && (!step||b.step===step));
  if(!b) throw new Error(`Safety overlay block missing: ${source.slug}/${name}/${step}`);
  b.html=once(b.html,old,updated);
  if (config.updateNote) {
   b.originalText=b.html.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
   if (step) r.originalInstructions[Number(step)-1]=once(r.originalInstructions[Number(step)-1],old,updated);
  }
  if(name==='step' && !(source.slug==='doenjang-glazed-grilled-black-cod' && step==='3')) r.schema.recipeInstructions[Number(step)-1].text=once(r.schema.recipeInstructions[Number(step)-1].text,old,updated);
 }
 if (config.updateNote) {
  r.schema.dateModified=config.dateModified;
  r.updateNote=config.updateNote;
 }
 // Previous estimates describe an unverified lower-temperature endpoint.
 r.times=r.times.replace(/Cook: [^·]+· Total: [^·]+/, 'Cook: Varies; check temperature · Total: Varies ');
 delete r.schema.cookTime; delete r.schema.totalTime;
 return r;
}
