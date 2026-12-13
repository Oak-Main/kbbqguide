import { correctSeafoodLamb } from './seafood-lamb-safety.mjs';
import { renderHome, renderHeader, renderTable } from './presentation.mjs';
import { HOME_META } from './home-metadata.mjs';
import { correctDuckRecipe } from './duck-safety-correction.mjs';
import { addThermometerLines } from './thermometer-lines.mjs';
import { fillRequiredRecipeFields } from './recipe-required-fields.mjs';
import { optimizeStyles, enhanceSite } from './seo.mjs';
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFile(path.join(root,file),'utf8');
const recipes=JSON.parse(await read('src/content/recipes.json')).map(correctDuckRecipe).map(correctSeafoodLamb).map(addThermometerLines).map(fillRequiredRecipeFields);
const editorial=JSON.parse(await read('src/content/editorial.json'));
const images=JSON.parse(await read('src/content/images.json').catch(()=>'{}'));
const atmospheres=JSON.parse(await read('src/content/editorial-images.json'));
const codes=JSON.parse(await read('src/content/recipe-codes.json').catch(()=>'{}'));
const draft=process.argv.includes('--draft');
if(!draft&&recipes.some(r=>!images[r.slug]))throw new Error('Every recipe needs its verified saved image before publishing.');
const out=path.join(root,'dist');
if(path.relative(root,out)!=='dist')throw new Error('Unexpected output path');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
await cp(path.join(root,'public'),out,{recursive:true,filter:p=>!/-master\.(png|jpe?g|webp)$/i.test(p)});
const baseStyles=await read('src/styles/site.css');
const refinedStyles=baseStyles.replace('@media(prefers-reduced-motion:reduce)',(await read('src/styles/refinement.css'))+'\n@media(prefers-reduced-motion:reduce)');
const css=await optimizeStyles(root,refinedStyles);
const js=(await read('src/scripts/site.js')).replace(/\r\n/g,'\n');
const version=createHash('sha256').update(css+js).digest('hex').slice(0,10);
await mkdir(path.join(out,'assets'),{recursive:true});
await writeFile(path.join(out,`assets/site-${version}.css`),css);await writeFile(path.join(out,`assets/site-${version}.js`),js);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const url=slug=>`/recipes/${slug}/`;
const find=slug=>recipes.find(r=>r.slug===slug);
const arrow='<span aria-hidden="true">↗</span>';
const searchIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
const brand='<span class="brand-kbbq">KBBQ<span class="brand-ember">•</span></span><span class="brand-guide">GUIDE</span>';
const categories=[
 {id:'grilled-meat',name:'Meat & fire',short:'Meat',num:'01',deck:'Bulgogi, galbi, pork belly, and the dishes that draw everyone to the grill.',image:'la-style-galbi'},
 {id:'seafood',name:'From the sea',short:'Seafood',num:'02',deck:'Whole fish, shellfish, and a different side of the Korean grill.',image:'doenjang-glazed-grilled-black-cod'},
 {id:'banchan',name:'Banchan',short:'Banchan',num:'03',deck:'Fermented, pickled, braised, and seasoned. Small dishes with a place of their own.',image:'baechu-kimchi'},
 {id:'fresh',name:'Fresh & crisp',short:'Fresh',num:'04',deck:'Leaves, herbs, and bright salads to bring balance to the table.',image:'ssam-lettuce-and-herb-platter'},
 {id:'sauces',name:'Sauces & dips',short:'Sauces',num:'05',deck:'The small bowls that finish the bite, from ssamjang to sesame-salt dip.',image:'classic-ssamjang'},
 {id:'desserts',name:'Something sweet',short:'Sweets',num:'06',deck:'A warm pancake, a cold spoonful, or a sweet closing cup.',image:'hotteok-brown-sugar-seed-pancakes'}
];
const category=id=>categories.find(c=>c.id===id);
const count=id=>recipes.filter(r=>r.schema.recipeCategory===id).length;
const categoryUrl=id=>`/collections/${id}/`;
const preferred=['la-style-galbi','classic-samgyeopsal-with-sesame-salt-seasoning','classic-korean-pear-beef-bulgogi','spicy-gochujang-grilled-chicken-thighs','doenjang-glazed-grilled-black-cod','gochujang-grilled-shrimp','baechu-kimchi','gyeran-jjim-steamed-eggs','ssam-lettuce-and-herb-platter','pajeori-korean-scallion-salad','classic-ssamjang','hotteok-brown-sugar-seed-pancakes'];
const ordered=[...preferred.map(find),...recipes.filter(r=>!preferred.includes(r.slug))];
const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });

function recipeIntro(r) {
  const $ = load(`<div>${r.blocks.find(block => block.name === 'intro').html}</div>`, null, false);
  if ($('strong').first().text().startsWith('Stream:')) $('strong').first().remove();
  return $('div').text().trim().replace(/\s+/g, ' ');
}

function recipeDescription(r, intro, deck) {
  if (deck.length <= 160) return deck;
  const firstClause = deck.split(/[:;]\s/, 1)[0];
  if (firstClause.length >= 65 && firstClause.length < 160 && firstClause !== deck) {
    return firstClause + '.';
  }
  const prefix = `${r.title}. `;
  for (const { segment } of sentences.segment(intro)) {
    const text = segment.trim();
    if (text.length >= 35 && prefix.length + text.length <= 160 && /[.!?][”’"')]*$/.test(text) && !/#[A-Z]+\d{2}/.test(text)) {
      return prefix + text;
    }
  }
  return prefix.trim();
}
function enhance(html){const $=load(`<div id="fragment">${html}</div>`,null,false);function walk(node){for(const child of [...(node.children||[])]){if(child.type==='text'&&/#(?:SA|SF|M|S|B|F|D)\d{2}/.test(child.data)){$(child).replaceWith(esc(child.data).replace(/#((?:SA|SF|M|S|B|F|D)\d{2})/g,(match,code)=>{const slug=typeof codes[code]==='string'?codes[code]:codes[code]?.slug;return slug&&find(slug)?`<a class="recipe-reference" href="${url(slug)}">${match}</a>`:match;}));}else if(child.name!=='a')walk(child);}}walk($('#fragment')[0]);return $('#fragment').html();}
const ingredientHTML=value=>enhance(esc(value).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>'));
function photo(slug,cls='',eager=false,sizes='(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw'){
 const i=images[slug];if(!i)return `<div class="image-pending ${cls}" aria-label="Saved recipe image being prepared"></div>`;
 return `<img class="${cls}" src="${esc(i.src)}" srcset="${esc(i.srcset)}" sizes="${sizes}" width="${i.width}" height="${i.height}" alt="${esc(i.alt)}" loading="${eager?'eager':'lazy'}" decoding="async" ${eager?'fetchpriority="high"':''} style="object-position:${esc(i.position||'center')}">`;
}
function card(r,index='',saveControl=false){
 const c=category(r.schema.recipeCategory),e=editorial[r.slug];
 return `<article class="recipe-tile" data-recipe data-category="${c.id}" data-stream="${r.stream}" data-slug="${r.slug}" data-search="${esc(`${r.title} ${c.name} ${r.stream} ${r.schema.recipeIngredient.join(' ')}`.toLowerCase())}"><a class="card-image" href="${url(r.slug)}" tabindex="-1" aria-hidden="true">${photo(r.slug)}<span class="card-arrow">${arrow}</span></a><div class="card-meta"><span>${esc(c.short)}</span><span>${esc(cap(r.stream))}${index?` / ${index}`:''}</span></div><h3><a href="${url(r.slug)}">${esc(e?.shortTitle||r.title)}</a></h3><p>${esc(e?.note||r.metadata)}</p>${saveControl?`<button class="card-save" data-save="${r.slug}" aria-pressed="false"><span aria-hidden="true">＋</span><span data-save-label>Save recipe</span></button>`:''}</article>`;
}
const header=renderHeader({brand,categories,count,categoryUrl,arrow,searchIcon});
const footer=`<footer class="site-footer"><div class="wrap"><div class="footer-callout"><span class="eyebrow">A little more fire. A little more together.</span><a href="/recipes/">MAKE IT <em>a feast.</em> ${arrow}</a></div><div class="footer-columns"><div><a class="brand" href="/" aria-label="KBBQGuide home">${brand}</a><p>Korean barbecue.<br>Every part of the table.</p></div><div><p class="eyebrow">The collection</p><a href="${categoryUrl('grilled-meat')}">Meat & fire</a><a href="${categoryUrl('seafood')}">Seafood</a><a href="${categoryUrl('banchan')}">Banchan</a></div><div><p class="eyebrow">Beyond the grill</p><a href="${categoryUrl('fresh')}">Fresh & crisp</a><a href="${categoryUrl('sauces')}">Sauces & dips</a><a href="${categoryUrl('desserts')}">Something sweet</a></div><div><p class="eyebrow">Around the table</p><a href="/the-table/">Build your table</a><a href="/recipes/?saved=1">Your saved recipes</a><a href="/about/">Our approach</a><a href="https://gochujang.net/">Gochujang · The Seoul Table ${arrow}</a></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} KBBQGuide</span><span>Ember & Ink / 80 recipes</span><a href="#top">Back to top ↑</a></div></div></footer>`;
const search=`<dialog id="search-dialog" aria-labelledby="search-title"><div class="dialog-top"><p class="eyebrow">Find your place at the table</p><button class="icon-button search-close" aria-label="Close search">×</button></div><h2>WHAT’S <em>cooking?</em></h2><form action="/recipes/" method="get"><label for="global-search" id="search-title" class="sr-only">Search recipes or ingredients</label><div class="search-field">${searchIcon}<input id="global-search" name="q" type="search" placeholder="Try galbi, kimchi, scallops…" autocomplete="off"><button class="button ember" type="submit">Search →</button></div></form><p class="search-help">80 recipes. Six ways into the collection.</p><div class="search-suggestions">${categories.map(c=>`<a href="${categoryUrl(c.id)}">${c.short}</a>`).join('')}</div></dialog><div class="toast" role="status" aria-live="polite"></div>`;
function layout({title,description,route,body,image,bodyClass='',schema}){
 const share=images[image]?.jpg||images[image]?.src;const canonical=`https://kbbqguide.com${route}`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#191c18"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="${schema?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="KBBQGuide">${share?`<meta property="og:image" content="https://kbbqguide.com${share}"><meta name="twitter:card" content="summary_large_image">`:''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/barlow-condensed.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site-${version}.css"><script src="/assets/site-${version}.js" defer></script>${schema?`<script type="application/ld+json">${json(schema)}</script>`:''}</head><body id="top" class="${bodyClass}">${header}<main id="main">${body}</main>${footer}${search}</body></html>`;
}
function atmosphere(){const i=atmospheres['ember-grill'];const sizes='(max-width:760px) 1156px, (max-width:1100px) 1227px, max(100vw, 1315px)';return `<img src="${esc(i.src)}" srcset="${esc(i.srcset)}" sizes="${sizes}" data-display-sizes="${sizes}" width="${i.width}" height="${i.height}" alt="${esc(i.alt)}" loading="eager" decoding="async" fetchpriority="high">`;}
const home=renderHome({photo,atmosphere,card,find,categories,count,categoryUrl,arrow});
await page('/',layout({...HOME_META,route:'/',body:home,image:'la-style-galbi'}));
function collection(c){const list=c?ordered.filter(r=>r.schema.recipeCategory===c.id):ordered;const route=c?categoryUrl(c.id):'/recipes/';const title=c?`${c.name} Recipes — KBBQGuide`:'All 80 Recipes — KBBQGuide';const intro=c?c.deck:'From the grill to the small dishes. Find the recipe that belongs at your table.';
const body=`<section class="collection-heading wrap"><div><p class="eyebrow">${c?`Chapter ${c.num} / ${list.length} recipes`:'80 recipes / Six chapters'}</p><h1>${c?esc(c.name).toUpperCase():'FIND YOUR'}${c?'':`<br><em>next feast.</em>`}</h1><p>${intro}</p></div>${c?`<div class="category-cover">${photo(c.image,'',true,'(max-width:760px) 100vw, 40vw')}</div>`:`<div class="collection-contact-sheet">${['la-style-galbi','baechu-kimchi','hotteok-brown-sugar-seed-pancakes'].map(slug=>photo(slug)).join('')}<span>80 recipes. Every part of the meal.</span></div>`}</section><section class="collection wrap" data-collection data-initial-category="${c?.id||'all'}"><div class="collection-controls"><div class="filter-buttons" role="group" aria-label="Filter recipes by category"><button data-filter="all" aria-pressed="true">${c?'This chapter':'All recipes'}</button>${c?'':categories.map(x=>`<button data-filter="${x.id}" aria-pressed="false">${x.short} <span>${count(x.id)}</span></button>`).join('')}<button data-filter="saved" aria-pressed="false">Saved <span data-saved-count>0</span></button></div><div class="collection-options"><div class="collection-search">${searchIcon}<label for="collection-query" class="sr-only">Search recipes or ingredients</label><input id="collection-query" type="search" placeholder="Search a dish or ingredient"></div><label class="stream-label">Cooking tradition <select id="stream-filter"><option value="all">All traditions</option><option value="heritage">Heritage</option><option value="restaurant">Restaurant</option><option value="diaspora">Diaspora</option><option value="contemporary">Contemporary</option></select></label></div></div><div class="collection-status"><p data-result-count aria-live="polite">${list.length} recipes to explore</p><button class="text-button" data-clear hidden>Clear filters ×</button></div><div class="recipe-grid collection-grid">${list.map((r,i)=>card(r,String(i+1).padStart(2,'0'))).join('')}</div><div class="no-results" hidden><h2>TRY ANOTHER <em>craving.</em></h2><p>No recipes match those filters. Try another ingredient or reset the collection.</p><button class="button ember" data-reset>Reset filters →</button></div><noscript><p>Every recipe in this collection is shown. Enable JavaScript to search, filter, and use saved recipes.</p></noscript>${c?`<a class="button outline collection-all" href="/recipes/">Back to all 80 recipes ${arrow}</a>`:''}</section>`;
return layout({title,description:intro,route,body,image:c?.image||'la-style-galbi',bodyClass:'is-collection'});}
await page('/recipes/',collection());for(const c of categories)await page(categoryUrl(c.id),collection(c));
function related(r){const group=r.schema.recipeCategory;const choices=['grilled-meat','seafood'].includes(group)?['classic-ssamjang','pajeori-korean-scallion-salad','baechu-kimchi']:group==='desserts'?['la-style-galbi','doenjang-glazed-grilled-black-cod','sikhye-sweet-rice-punch']:['classic-samgyeopsal-with-sesame-salt-seasoning','ssam-lettuce-and-herb-platter','classic-ssamjang'];return choices.filter(s=>s!==r.slug).concat(ordered.filter(x=>x.schema.recipeCategory===group&&x.slug!==r.slug).map(x=>x.slug)).slice(0,3);}
function recipePage(r){const c=category(r.schema.recipeCategory),i=images[r.slug],block=name=>enhance(r.blocks.find(b=>b.name===name)?.html||'');let ingredientIndex=0;
const intro = recipeIntro(r);
const deck = editorial[r.slug]?.deck || intro.match(/^.*?[.!?](?=\s|$)/)?.[0] || intro;

const ingredients=r.groups.map(g=>`<fieldset><legend>${esc(g.title)}</legend>${g.items.map(item=>`<label class="ingredient"><input type="checkbox" data-ingredient="${ingredientIndex++}"><span>${ingredientHTML(item)}</span></label>`).join('')}</fieldset>`).join('');
const steps=r.blocks.filter(b=>b.name==='step').map(b=>`<li class="method-step" data-content-block="step-${b.step}"><span class="step-number" aria-hidden="true">${String(b.step).padStart(2,'0')}</span><div>${enhance(b.html.replace(/<\/?figcaption>/g,'').replace(/<strong>Step \d+\.<\/strong>/,''))}</div></li>`).join('');
const extra=r.blocks.filter(b=>['doneness','finish-plate'].includes(b.name)).map(b=>`<section class="recipe-prose extra-block" data-content-block="${b.name}">${enhance(b.html)}</section>`).join('');
const schema={...r.schema,description:deck,image:i?[`https://kbbqguide.com${i.jpg||i.src}`]:[],url:`https://kbbqguide.com${url(r.slug)}`,mainEntityOfPage:`https://kbbqguide.com${url(r.slug)}`};
const lead = r.slug === "baechu-kimchi"
  ? `<p class="recipe-deck">Salt the napa cabbage, rinse and drain it, then coat the leaves with the seasoning paste.</p><p class="recipe-meta">${esc(r.schema.recipeYield)}</p><p><strong>Plan ahead</strong> for 2 hours of salting, 30 minutes of draining and 1–3 days for fermentation before refrigeration. <a href="#rpc-method"><u>Read the method</u></a></p>`
  : `<p class="recipe-deck">${esc(deck)}</p><p class="recipe-meta">${esc(r.metadata)}</p>`;
const body=`<article class="recipe-page" data-recipe-slug="${r.slug}"><div class="wrap"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/recipes/">Recipes</a><span>/</span><a href="${categoryUrl(c.id)}">${c.name}</a></nav><div class="recipe-opening"><div class="recipe-heading"><p class="eyebrow">${c.short} / ${cap(r.stream)}</p><h1>${esc(r.title)}</h1>${lead}<div class="recipe-actions"><a href="#rpc-card" class="button ember">Jump to recipe ↓</a><button class="button outline" data-save="${r.slug}" aria-pressed="false"><span aria-hidden="true">♡</span><span data-save-label>Save recipe</span></button><button class="text-button" data-print>Print recipe ${arrow}</button><button class="text-button" data-copy-link>Copy link <span aria-hidden="true">↗</span></button></div><a class="recipe-category-link" href="${categoryUrl(c.id)}">Chapter ${c.num} / ${count(c.id)} ${c.short.toLowerCase()} recipes ${arrow}</a></div><figure class="recipe-hero ${i&&i.height>i.width?'portrait':''}">${photo(r.slug,'',true,'(max-width:760px) 100vw, 60vw')}<figcaption>${esc(r.title)}</figcaption></figure></div></div><div class="paper-reading"><div class="wrap recipe-story"><div><p class="eyebrow">Behind the dish</p><h2>A PLACE AT <br><em>the table.</em></h2></div><div class="recipe-prose" data-content-block="intro">${block('intro')}</div></div><div class="recipe-jump wrap"><span class="eyebrow">In the kitchen</span><nav aria-label="Recipe sections"><a href="#rpc-card">Ingredients</a><a href="#rpc-method">Method</a><a href="#rpc-troubleshooting">Troubleshooting</a><a href="#rpc-storage">Storage & variations</a></nav></div><section class="recipe-body wrap" id="rpc-card"><aside class="ingredients-panel"><p class="eyebrow">The recipe</p><h2>GATHER <em>the good stuff.</em></h2><p class="yield">${esc(r.schema.recipeYield)}</p><div class="recipe-timing">${r.times.split(' · ').map(t=>`<p>${esc(t)}</p>`).join('')}</div><p class="ingredient-help">Tap each ingredient as you go.</p><p class="ingredient-progress" data-ingredient-progress aria-live="polite">0 of ${ingredientIndex} ingredients checked</p>${ingredients}<button class="text-button" data-reset-ingredients>Reset checklist ↺</button></aside><div class="method-panel"><section class="before-cooking recipe-prose" data-content-block="before-you-cook"><p class="eyebrow">Set yourself up</p><h2>Before you cook</h2>${block('before-you-cook')}</section><section id="rpc-method"><div class="method-heading"><h2>LET’S <em>make it.</em></h2><button class="text-button" data-cook-mode aria-pressed="false">Larger text ＋</button></div><ol class="method-list">${steps}</ol></section>${extra}<details class="ingredient-notes"><summary>More on the ingredients <span aria-hidden="true">＋</span></summary><div class="recipe-prose" data-content-block="ingredient-notes">${block('ingredient-notes')}</div></details><section class="recipe-prose trouble-block" id="rpc-troubleshooting" data-content-block="troubleshooting">${block('troubleshooting')}</section><section class="recipe-prose storage-block" id="rpc-storage" data-content-block="storage-variations">${block('storage-variations')}</section></div></section></div></article><section class="section related wrap"><div class="section-heading"><div><p class="eyebrow">The next part of the meal</p><h2>BETTER <em>together.</em></h2></div><a class="text-link" href="/the-table/">Build your table ${arrow}</a></div><div class="recipe-grid">${related(r).map(s=>card(find(s))).join('')}</div></section>`;
return layout({title:`${r.title} — KBBQGuide`,description:recipeDescription(r,intro,deck),route:url(r.slug),body,image:r.slug,schema,bodyClass:'is-recipe'});}
for(const r of recipes)await page(url(r.slug),recipePage(r));
const tableSteps=[{label:'Choose your centerpiece',text:'Start with a dish for the grill. These three recipes offer different places to begin.',slugs:['la-style-galbi','classic-samgyeopsal-with-sesame-salt-seasoning','doenjang-glazed-grilled-black-cod']},{label:'Make room for the small dishes',text:'Add contrast around the centerpiece: something fermented, something fresh, and something comforting.',slugs:['baechu-kimchi','pajeori-korean-scallion-salad','gyeran-jjim-steamed-eggs']},{label:'Bring the bite together',text:'Set leaves and the small bowls within reach. Choose the combinations that suit your main.',slugs:['ssam-lettuce-and-herb-platter','classic-ssamjang','gireumjang-sesame-oil-salt-dip']},{label:'Leave a little room',text:'A warm finish, a cold spoonful, or a closing cup. Take the meal in your own direction.',slugs:['hotteok-brown-sugar-seed-pancakes','patbingsu-red-bean-shaved-ice','sikhye-sweet-rice-punch']}];
const table=renderTable({photo,tableSteps,card,find,arrow});
await page('/the-table/',layout({title:'Build Your Korean BBQ Table — KBBQGuide',description:'Explore a curated Korean barbecue menu: choose a grill centerpiece, add banchan, set out leaves and sauces, and find something sweet.',route:'/the-table/',body:table,image:'ssam-lettuce-and-herb-platter'}));
const streams=[['Heritage','Recipes rooted in the household table, fermentation, and the small dishes that support the meal.'],['Restaurant','The grill hall, the tabletop, and the dishes shaped by eating together in Korean restaurants.'],['Diaspora','The Korean-American chapter, including the distinctive cut and marinade of LA-style galbi.'],['Contemporary','New combinations and adaptations, identified clearly alongside the other traditions.']];
const about=`<section class="editorial-heading wrap"><p class="eyebrow">Our approach / Ember & Ink</p><h1>THE WHOLE MEAL.<br><em>The whole story.</em></h1><p>KBBQGuide is a collection of 80 recipes for Korean barbecue and the food around it. The grill is the beginning. The rest of the table matters just as much.</p></section><div class="about-photo wrap">${photo('home-gathering','',true,'100vw')}</div><section class="section about-content wrap"><div><p class="eyebrow">Know the tradition</p><h2>ROOTED.<br><em>Still growing.</em></h2><p>The collection keeps its original labels—heritage, restaurant, diaspora, and contemporary—so you can see which kind of cooking each recipe represents.</p></div><div>${streams.map(([name,text])=>`<section class="stream-note"><h3>${name}</h3><p>${text}</p><a class="text-link" href="/recipes/?stream=${name.toLowerCase()}">Explore ${name.toLowerCase()} recipes ${arrow}</a></section>`).join('')}</div></section><section class="about-footnote wrap"><h2>A note on the collection</h2><p>The editorial grill scene was created with AI to evoke the shared table. This edition restores the saved, AI-generated recipe imagery and presents the existing recipe collection in a new design. Selected images have been refined to match the written ingredients and preparation more closely. Follow the written ingredients, methods, and checkpoints for each dish. Images illustrate the recipes and do not imply independent kitchen testing.</p><p>For more ways with Korean pantry ingredients, visit our companion site, <a href="https://gochujang.net/">Gochujang — The Seoul Table</a>.</p><a class="button ember" href="/recipes/">Explore all 80 recipes ${arrow}</a></section>`;
await page('/about/',layout({title:'Our Approach — KBBQGuide',description:'Discover the heritage, restaurant, diaspora, and contemporary traditions represented in the KBBQGuide recipe collection.',route:'/about/',body:about,image:'ssam-lettuce-and-herb-platter'}));
await page('/404/',layout({title:'Off the Menu — KBBQGuide',description:'Find your next dish in the KBBQGuide collection of 80 recipes.',route:'/404/',body:'<section class="not-found wrap"><p class="eyebrow">404 / Page not found</p><h1>A LITTLE<br><em>off the menu.</em></h1><p>There’s plenty of good food back at the table.</p><a class="button ember" href="/recipes/">Explore the recipes ↗</a></section>'}));
await cp(path.join(out,'404/index.html'),path.join(out,'404.html'));
const routes=['/','/recipes/','/the-table/','/about/',...categories.map(c=>categoryUrl(c.id)),...recipes.map(r=>url(r.slug))];
await writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r=>`<url><loc>https://kbbqguide.com${r}</loc></url>`).join('')}</urlset>`);
await writeFile(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://kbbqguide.com/sitemap.xml\n');
console.log(`Built ${routes.length} pages, ${recipes.length} preserved recipes, ${recipes.filter(r=>images[r.slug]).length} recipe images${draft?' (draft)':''}.`);
async function page(route,html){const file=path.join(out,route.replace(/^\//,''),'index.html');await mkdir(path.dirname(file),{recursive:true});await writeFile(file,html);}

await enhanceSite({root,recipes,images,editorial,domain:"https://kbbqguide.com",brand:"KBBQGuide"});

