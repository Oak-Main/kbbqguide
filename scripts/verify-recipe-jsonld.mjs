import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { load } from 'cheerio';

// IMP-12: every built recipe page carries one valid Recipe JSON-LD object with the fields
// Google's Recipe structured data guidance requires (name, image) and recommends.
// Reads the pages pnpm build writes to dist/, so a missing or stale build fails loudly.
const root=fileURLToPath(new URL('../',import.meta.url));
const recipes=JSON.parse(await readFile(path.join(root,'src/content/recipes.json'),'utf8'));
const images=JSON.parse(await readFile(path.join(root,'src/content/images.json'),'utf8'));
const domain=recipes.length===14?'https://gochujang.net':'https://kbbqguide.com';
const ISO_DURATION=/^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/;
const ISO_DATE=/^\d{4}-\d{2}-\d{2}(T[0-9:.+Z-]+)?$/;
const text=value=>typeof value==='string'&&value.trim().length>0;
let checked=0,steps=0,ingredients=0,withoutCook=0,withoutTotal=0;

for(const recipe of recipes){
 const file=path.join(root,'dist','recipes',recipe.slug,'index.html');
 assert((await stat(file).catch(()=>null))?.isFile(),`${recipe.slug}: recipe page is not built (run pnpm build first)`);
 const html=await readFile(file,'utf8');
 const $=load(html);
 const blocks=$('script[type="application/ld+json"]').map((_,el)=>$(el).text()).get();
 // JSON.parse throws on invalid JSON, which fails the test for that page.
 const parsed=blocks.map(block=>JSON.parse(block));
 const objects=parsed.flatMap(node=>{
   const found=[];
   const visit=value=>{if(Array.isArray(value))value.forEach(visit);else if(value&&typeof value==='object'){if(value['@type']==='Recipe')found.push(value);if(value['@graph'])visit(value['@graph']);if(value.mainEntity)visit(value.mainEntity);}};
   visit(node);return found;
 });
 assert.equal(objects.length,1,`${recipe.slug}: expected exactly one Recipe object, found ${objects.length}`);
 const [schema]=objects;
 checked++;
 assert.equal(schema['@context'],'https://schema.org',`${recipe.slug}: @context`);
 // Required by Google: name and image.
 assert(text(schema.name),`${recipe.slug}: missing required name`);
 assert.equal(schema.name,$('h1').text().trim(),`${recipe.slug}: name must match the visible h1`);
 assert.ok(Array.isArray(schema.image)&&schema.image.length>0,`${recipe.slug}: missing required image`);
 for(const src of schema.image){
   assert.match(src,/^https?:\/\/[^/]+\//i,`${recipe.slug}: image must be an absolute URL (${src})`);
   const absolute=new URL(src);
   assert.equal(absolute.origin,domain,`${recipe.slug}: image must be on ${domain} (${src})`);
   assert((await stat(path.join(root,'dist',absolute.pathname))).isFile(),`${recipe.slug}: image file is not in dist/ (${src})`);
 }
 // Recommended by Google; each is mapped from data the recipe already holds.
 assert.equal(schema.author?.['@type'],'Organization',`${recipe.slug}: author @type`);
 assert(text(schema.author?.name),`${recipe.slug}: missing author name`);
 assert(text(schema.description),`${recipe.slug}: missing description`);
 assert.equal(typeof schema.recipeCuisine,'string',`${recipe.slug}: recipeCuisine`);
 assert.equal(typeof schema.recipeCategory,'string',`${recipe.slug}: recipeCategory`);
 assert.equal(typeof schema.keywords,'string',`${recipe.slug}: keywords`);
 assert.match(schema.prepTime,ISO_DURATION,`${recipe.slug}: prepTime must be ISO 8601 (${schema.prepTime})`);
 // A recipe whose stated cook or total time varies has no single duration, so the field is left out, never guessed.
 for(const [key,counter] of [['cookTime','withoutCook'],['totalTime','withoutTotal']]){
   if(schema[key]===undefined){counter==='withoutCook'?withoutCook++:withoutTotal++;continue;}
   assert.match(schema[key],ISO_DURATION,`${recipe.slug}: ${key} must be ISO 8601 (${schema[key]})`);
 }
 if(schema.datePublished!==undefined)assert.match(schema.datePublished,ISO_DATE,`${recipe.slug}: datePublished must be an ISO 8601 date`);
 assert(text(schema.recipeYield),`${recipe.slug}: missing recipeYield`);
 assert.equal(schema.recipeYield,$('.yield').text().trim(),`${recipe.slug}: recipeYield must match the visible yield`);
 assert.ok(Array.isArray(schema.recipeIngredient)&&schema.recipeIngredient.length>0,`${recipe.slug}: missing recipeIngredient`);
 assert.equal(schema.recipeIngredient.length,$('.ingredient').length,`${recipe.slug}: ingredient count must match the visible checklist`);
 for(const line of schema.recipeIngredient)assert(text(line),`${recipe.slug}: blank ingredient line`);
 ingredients+=schema.recipeIngredient.length;
 assert.ok(Array.isArray(schema.recipeInstructions)&&schema.recipeInstructions.length>0,`${recipe.slug}: missing recipeInstructions`);
 assert.equal(schema.recipeInstructions.length,$('.method-step').length,`${recipe.slug}: step count must match the visible method`);
 for(const step of schema.recipeInstructions){
   assert.equal(step['@type'],'HowToStep',`${recipe.slug}: every instruction must be a HowToStep`);
   assert(text(step.name),`${recipe.slug}: step missing name`);
   assert(text(step.text),`${recipe.slug}: step missing text`);
   assert.doesNotMatch(step.text,/^\s*(step\s*\d+|directions?|watch the video)\b/i,`${recipe.slug}: step text must not open with a label such as "Step 1"`);
   steps++;
 }
 for(const key of ['aggregateRating','review','nutrition'])assert.equal(key in schema,false,`${recipe.slug}: ${key} must not be emitted`);
}
const built=(await readdir(path.join(root,'dist','recipes'),{withFileTypes:true})).filter(entry=>entry.isDirectory()).length;
assert.equal(checked,recipes.length,`checked ${checked} recipes, expected ${recipes.length}`);
console.log(`PASS Recipe JSON-LD: ${checked} recipe pages with one valid Recipe object each (required name and absolute image, author, description, ISO 8601 times, yield, ${ingredients} ingredients, ${steps} HowToStep items); ${withoutCook} without cookTime and ${withoutTotal} without totalTime because the stated time varies or spans fermentation; no ratings, reviews or nutrition; ${built} recipe folders built.`);
