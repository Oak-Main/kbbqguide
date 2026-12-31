import { correctSeafoodLamb } from './seafood-lamb-safety.mjs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import sharp from 'sharp';
import { correctDuckRecipe } from './duck-safety-correction.mjs';
import { addThermometerLines } from './thermometer-lines.mjs';
import { fillRequiredRecipeFields } from './recipe-required-fields.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFile(path.join(root,file),'utf8');
const recipes=JSON.parse(await read('src/content/recipes.json'));
const images=JSON.parse(await read('src/content/images.json'));
const failures=[];let ingredients=0,blocks=0,links=0;
const check=(condition,message)=>{if(!condition)failures.push(message);};
const normalized=text=>text.replace(/Step \d+\./g,'').replace(/[\s\-–—]+/g,'') .replace(/\*+/g,'');
assert.equal(recipes.length,80,'Recipe count must stay 80.');
for(const recipe of recipes){
 const source=await readFile(path.join(root,`source/original-recipes/${recipe.slug}/index.html`));
 check(createHash('sha256').update(source).digest('hex')===recipe.sourceSha256,`${recipe.slug}: source hash changed`);
 const original=load(source.toString());const originalSchema=JSON.parse(original('script[type="application/ld+json"]').first().text());
 const corrected=fillRequiredRecipeFields(addThermometerLines(correctSeafoodLamb(correctDuckRecipe(recipe))));
 const html=await read(`dist/recipes/${recipe.slug}/index.html`);const $=load(html);const schema=JSON.parse($('script[type="application/ld+json"]').first().text());
 for(const key of ['name','recipeIngredient','recipeInstructions','recipeYield','prepTime','cookTime','totalTime']) {
  check(JSON.stringify(recipe.schema[key])===JSON.stringify(originalSchema[key]),`${recipe.slug}: imported recipe ${key} differs from archive`);
  check(JSON.stringify(key==='recipeInstructions'?schema[key].map(({url,...step})=>step):schema[key])===JSON.stringify(corrected.schema[key]),`${recipe.slug}: rendered recipe ${key} differs from approved content`);
 }
 const rendered=$('.ingredient span').map((_,el)=>$(el).text()).get();
 check(JSON.stringify(rendered.map(normalized))===JSON.stringify(recipe.groups.flatMap(g=>g.items).map(normalized)),`${recipe.slug}: rendered ingredients differ`);ingredients+=rendered.length;
 for(const block of recipe.blocks){const name=block.name==='step'?`step-${block.step}`:block.name;const dom=$(`[data-content-block="${name}"]`);check(dom.length===1,`${recipe.slug}: block ${name} not present exactly once`);const content=dom.clone();content.find('.step-number').remove();if(block.name==='before-you-cook'){content.find('.eyebrow,h2').remove();}const selector=`[data-block="${block.name}"]${block.step?`[data-step="${block.step}"]`:''}`;check(normalized(block.originalText)===normalized(original(selector).text()),`${recipe.slug}: imported content changed in ${name}`);check(normalized(load(`<div>${block.html}</div>`)('div').first().text())===normalized(original(selector).text()),`${recipe.slug}: imported HTML changed in ${name}`);const expected=corrected.blocks.find(b=>b.name===block.name && b.step===block.step);check(normalized(content.text())===normalized(load(`<div>${expected.html}</div>`)('div').first().text()),`${recipe.slug}: rendered content changed in ${name}`);blocks++;}
 check(!$('.recipe-page').text().includes('**'),`${recipe.slug}: raw markdown in recipe`);
 const image=images[recipe.slug];check(Boolean(image),`${recipe.slug}: missing approved image`);
 if(image){const metadata=await sharp(path.join(root,'public',image.src)).metadata();check(metadata.width===image.width && metadata.height===image.height,`${recipe.slug}: image dimensions incorrect`);check(metadata.width>=900,`${recipe.slug}: image below display requirement`);check(schema.image[0]===`https://kbbqguide.com${image.jpg}`,`${recipe.slug}: wrong schema image`);for(const variant of image.srcset.split(', ')){const [file,width]=variant.split(' ');const meta=await sharp(path.join(root,'dist',file)).metadata();check(meta.width===Number(width.slice(0,-1)),`${recipe.slug}: incorrect responsive width ${variant}`);}}
}
const htmlFiles=[];
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(entry.name.endsWith('.html'))htmlFiles.push(file);}}
await walk(path.join(root,'dist'));
for(const file of htmlFiles){const $=load(await readFile(file,'utf8'));check($('h1').length===1,`${file}: expected one h1`);check($('meta[name="description"]').attr('content')?.length>30,`${file}: missing description`);check($('link[rel="canonical"]').attr('href')?.startsWith('https://kbbqguide.com/'),`${file}: missing canonical`);
 for(const el of $('a[href],img[src],link[href],script[src]').toArray()){const ref=$(el).attr('href')||$(el).attr('src');if(!ref||/^(https?:|mailto:|tel:|data:)/.test(ref))continue;if(ref.startsWith('#')){check($(`[id="${ref.slice(1)}"]`).length>0,`${file}: missing anchor ${ref}`);continue;}const target=path.join(root,'dist',ref.split(/[?#]/)[0]);try{const item=await stat(target);if(item.isDirectory())await stat(path.join(target,'index.html'));links++;}catch{failures.push(`${file}: broken local reference ${ref}`);}}
 for(const img of $('img').toArray()){check(Boolean($(img).attr('alt')),`${file}: image missing alt`);check(Boolean($(img).attr('width')&&$(img).attr('height')),`${file}: image dimensions missing`);}
}
check((await read('dist/sitemap.xml')).match(/<url>/g)?.length===93,'Sitemap route count mismatch');
check(ingredients===759,'Original ingredient count changed');
check(blocks===659,'Original content block count changed');
{
 const slug='la-style-galbi';
 const input=recipes.find(r=>r.slug===slug);
 const amended=addThermometerLines(input);
 for(const mutate of [
  recipe=>{recipe.blocks.find(b=>b.name==='step' && b.step==='2').html='changed';},
  recipe=>{recipe.schema.recipeInstructions[0].text='changed';},
 ]){
  const altered=structuredClone(input);mutate(altered);
  assert.throws(()=>addThermometerLines(altered),/Galbi safety source changed/);
 }
 const page=load(await read('dist/recipes/'+slug+'/index.html'));
 const schema=JSON.parse(page('script[type="application/ld+json"]').first().text());
 const steps=schema.recipeInstructions.map(s=>s.text);
 assert.equal(steps.length,3);
 steps.forEach((s,i)=>assert.equal(page('[data-content-block="step-'+(i+1)+'"] div').first().text().trim(),s));
 for(const text of [page('.recipe-page').text(),await read('dist/recipes/'+slug+'.md'),steps.join(' ')]){
  assert.match(text,/from the side/i);
  assert.match(text,/145°F \(63°C\)/);
  assert.match(text,/rest for at least 3 minutes/i);
  assert.doesNotMatch(text,/hold your hand|test piece eaten|sliver of pink|no raw red|90 seconds on the cool side|bone-end is still red/i);
 }
 const prep=page('[data-content-block="before-you-cook"]').text();
 assert.match(prep,/English-cut/);assert.match(prep,/Discard the marinade/);
 assert.equal(schema.dateModified,amended.schema.dateModified);
}
const alteredDuck=structuredClone(recipes.find(r=>r.slug==='korean-style-grilled-duck-breast'));
alteredDuck.blocks.find(b=>b.name==='step' && b.step==='2').html='Changed source';
assert.throws(()=>correctDuckRecipe(alteredDuck), /Duck correction source changed/, 'Duck correction must fail closed on changed source');
const duck=load(await read('dist/recipes/korean-style-grilled-duck-breast/index.html'));
const duckPage=duck('.recipe-page').text();
const duckSchema=JSON.parse(duck('script[type="application/ld+json"]').first().text());
check(duckPage.includes('165 °F (74 °C)') && duckSchema.recipeInstructions[1].text.includes('165 °F (74 °C)'), 'Duck safety temperature missing from page or schema');
check(!/54–56|rosy|2–3 minutes only|Cooked to chicken.s rule/i.test(duckPage+' '+JSON.stringify(duckSchema)), 'Unsafe duck doneness instruction remains');
check(!duckSchema.cookTime && !duckSchema.totalTime && duckPage.includes('Cook: Varies'), 'Unverified duck cooking times remain');
check(duckPage.includes('reserve the serving portion separately before cooking') && duckPage.includes('using a clean brush') && duckSchema.recipeInstructions[1].text.includes('using a clean brush; reserve the serving sauce separately before cooking'), 'Duck brush and serving sauce separation missing');
for (const slug of ['doenjang-glazed-grilled-black-cod','gochujang-glazed-grilled-salmon','contemporary-doenjang-gochujang-lamb-shoulder']) {
 const source=recipes.find(r=>r.slug===slug);const changed=structuredClone(source);changed.blocks.find(b=>b.name==='step' && b.step==='2').html='changed';assert.throws(()=>correctSeafoodLamb(changed), /Safety overlay source changed/);
 const page=load(await read(`dist/recipes/${slug}/index.html`));const text=page('.recipe-page').text();const schema=JSON.parse(page('script[type="application/ld+json"]').first().text());
 check(text.includes('145 °F (63 °C)') && schema.recipeInstructions[1].text.includes('145 °F (63 °C)'),`${slug}: measured target missing`);
 check(!/50 °C|55 °C|58 °C|57–60 °C|translucent-glossy center|fully safe at the flake stage/i.test(text+' '+JSON.stringify(schema)),`${slug}: unsafe target remains`);
 check(!schema.cookTime && !schema.totalTime && text.includes('Cook: Varies'),`${slug}: untested duration remains`);
 if (slug.includes('lamb')) {
  const steps=schema.recipeInstructions;
  for (const name of ['before-you-cook','storage-variations']) {
   const drift=structuredClone(source);
   drift.blocks.find(b=>b.name===name).html='changed';
   assert.throws(()=>correctSeafoodLamb(drift), /Safety overlay source changed/);
  }
  check(text.includes('before adding raw lamb') && text.includes('two clean bowls') && text.includes('Discard the marinade that touched raw lamb'), 'Lamb: separate clean sauce before marinating');
  for (const item of ['brushing bowl','Discard any sauce left','at least 3 minutes','untouched sauce with a clean spoon']) {
   check(text.includes(item) && steps.some(s=>s.text.includes(item)), 'Lamb: missing from page or structured instructions '+item);
  }
  const storage=page('[data-content-block="storage-variations"]').text();
  for (const item of ['shallow containers','within 2 hours','1 hour above 90 °F','40 °F (4 °C) or below','within 3 days','reheat the lamb to 165 °F (74 °C)','fresh sauce']) {
   check(storage.includes(item), 'Lamb: missing storage instruction '+item);
  }
  check(!/last reserved marinade|mushroom caps in the reserved marinade/i.test(text), 'Lamb: ambiguous sauce reuse');
 }
}
const zeroCook=structuredClone(recipes.find(r=>r.slug==='pajeori-korean-scallion-salad'));
zeroCook.times=zeroCook.times.replace('Cook: 0 minutes','Cook: 5 minutes');
assert.throws(()=>fillRequiredRecipeFields(zeroCook), /Recipe time source changed/, 'Zero-cook overlay must fail closed on changed source');
const scallion=load(await read('dist/recipes/pajeori-korean-scallion-salad/index.html'));
for (const [slug, prep, fermentation] of [
  ['baechu-kimchi', 'PT2H', '1–3 days fermenting'],
  ['kkakdugi-radish-kimchi', 'PT45M', '1–2 days fermenting'],
]) {
  const page = load(await read('dist/recipes/' + slug + '/index.html'));
  const ld = JSON.parse(page('script[type="application/ld+json"]').first().text());
  check(!ld.totalTime && ld.prepTime === prep && ld.cookTime === 'PT0M', slug + ': active prep must not be reported as elapsed time');
  check(page('.recipe-page').text().includes(fermentation), slug + ': visible fermentation range missing');
}
const freshKimchi = fillRequiredRecipeFields(recipes.find(r => r.slug === 'baechu-geotjeori-fresh-kimchi'));
check(freshKimchi.schema.totalTime === 'PT20M', 'Same-day fresh kimchi lost its verified total');
const scallionSchema=JSON.parse(scallion('script[type="application/ld+json"]').first().text());
check(scallionSchema.cookTime==='PT0M' && !scallionSchema.aggregateRating && !scallionSchema.review && !scallionSchema.video, 'Stated zero cook time missing from schema');
check(!JSON.parse(load(await read('dist/recipes/classic-ssamjang/index.html'))('script[type="application/ld+json"]').first().text()).cookTime, 'Ambiguous ssamjang cook time was filled');
const collection=load(await read('dist/recipes/index.html'));
check(collection('[data-recipe]').length===80,'Collection must expose all 80 recipes without JavaScript');
check(new Set(collection('[data-recipe]').map((_,el)=>collection(el).attr('data-slug')).get()).size===80,'Duplicate collection recipe');
check(!(await readdir(path.join(root,'dist/images/recipes'))).some(n=>n.includes('-master.')),'Archival master included in published assets');
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}else console.log(`PASS: 80 source hashes and imported schemas unchanged; guarded duck, fish and lamb corrections rendered; ${ingredients} ingredients; ${blocks} content blocks; ${htmlFiles.length} HTML files; ${links} local references; 80 matching responsive images; canonical URLs and sitemap.`);

// Keep kimchi prep and fermentation distinct in the summary above the story.
{
  const { readFileSync } = await import("node:fs");
  const kimchi = readFileSync(new URL("../dist/recipes/baechu-kimchi/index.html", import.meta.url), "utf8");
  const top = kimchi.split("Behind the dish")[0];
  for (const marker of ["Makes 1 large jar", "2 hours of salting", "1–3 days for fermentation", 'href="#rpc-method"', 'href="#rpc-card"']) {
    if (!top.includes(marker)) throw Error("Missing kimchi detail " + marker);
  }
  if (kimchi.split('id="rpc-method"').length !== 2) throw Error("Expected a single kimchi method");
}
