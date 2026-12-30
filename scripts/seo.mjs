import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';
import { coverAwareSizes } from './responsive-sizes.mjs';
import { HOME_META } from './home-metadata.mjs';
import { AEO_LAST_UPDATED, HOME_FAQ_ITEMS, ABOUT_FAQ_ITEMS } from './aeo.mjs';

const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const escapeXML = value => String(value).replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const cap = value => value[0].toUpperCase() + value.slice(1);
const concise = value => {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= 160) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…';
};

export async function optimizeStyles(root, css) {
  const fonts = JSON.parse(await readFile(path.join(root, 'src/content/optimized-fonts.json'), 'utf8'));
  for (const font of fonts) css = css.replaceAll(font.original, font.optimized);
  // The picture wrapper must not become a grid/flex item or change any image geometry.
  return css.replace(/\r\n/g, '\n') + '\npicture{display:contents}picture>source{display:none}\n';
}

export async function enhanceSite({root, recipes, images, editorial, domain, brand}) {
  const out = path.join(root, 'dist');
  const gochujang = brand === 'Gochujang';
  const read = file => readFile(path.join(root, file), 'utf8');
  const optimized = JSON.parse(await read('src/content/optimized-images.json'));
  const fonts = JSON.parse(await read('src/content/optimized-fonts.json'));
  const atmospheres=JSON.parse(await read('src/content/editorial-images.json'));
  const editorialBySrc=new Map(Object.values(atmospheres).map(i=>[i.src,{...i,srcset:i.avifSrcset}]));
  const imageBySrc = new Map(Object.entries(images).map(([slug, image]) => [image.src, slug]));
  const lanes = {
    traditional: ['Traditional Korean Recipes', 'Explore traditional Korean recipes, including dolsot bibimbap, kimchi jjigae, and doenjang jjigae. Find ingredients and step-by-step methods.'],
    modern: ['Modern Korean & Gochujang Recipes', 'Explore modern Korean recipes, from buldak fire noodles and yangnyeom chicken to gochujang-glazed galbi. Find ingredients, methods, and cooking notes.'],
    fusion: ['Gochujang Fusion Recipes', 'Cook with gochujang beyond the classics: discover bolognese, birria tacos, shakshuka, miso black cod, and dark chocolate tart recipes.']
  };
  if (gochujang) {
    const template = await read('dist/recipes/index.html');
    for (const [lane, [title, description]] of Object.entries(lanes)) {
      const $ = load(template);
      $('[data-recipe]').each((_, el) => { if ($(el).attr('data-lane') !== lane) $(el).remove(); });
      const count = $('[data-recipe]').length;
      $('.collection-header h1').html(`${cap(lane)} <em>recipes.</em>`);
      $('.collection-header>p').last().text(description);
      $('[data-filter]').each((_, el) => { if ($(el).attr('data-filter') !== 'all') $(el).remove(); });
      $('[data-filter="all"]').html(`This collection <span>${count}</span>`);
      $('[data-result-count]').text(`${count} recipes to explore`);
      $('noscript p').text(`All ${count} recipes are shown. Enable JavaScript to search this collection.`);
      $('.collection').append('<p class="collection-all"><a class="text-link" href="/recipes/">Explore all 14 recipes <span aria-hidden="true">↗</span></a></p>');
      $('link[rel="canonical"]').attr('href', `${domain}/collections/${lane}/`);
      $('title').text(`${title} | ${brand}`);
      $('meta[name="description"]').attr('content', description);
      const folder = path.join(out, 'collections', lane);
      await mkdir(folder, {recursive:true});
      await writeFile(path.join(folder, 'index.html'), $.html());
    }
  }

  const files = [];
  async function walk(dir) {
    for (const item of await readdir(dir, {withFileTypes:true})) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) await walk(file);
      else if (item.name.endsWith('.html')) files.push(file);
    }
  }
  await walk(out);
  const sitemap = [];
  for (const file of files) {
    const $ = load(await readFile(file, 'utf8'));
    const canonical = $('link[rel="canonical"]').attr('href');
    const route = new URL(canonical).pathname;
    const recipe = recipes.find(r => route === `/recipes/${r.slug}/`);
    const notFound = route === '/404/';
    const isCollection = Boolean($('[data-collection]').length);
    let title = $('title').text();
    let description = $('meta[name="description"]').attr('content');
    if (route === '/') {
      title = gochujang ? 'Gochujang Recipes & Korean Cooking | The Seoul Table' : HOME_META.title;
      description = gochujang
        ? 'Explore 14 Korean and gochujang recipes: traditional classics, modern favorites, and inventive fusion dishes. Ingredients, methods, and cooking notes.'
        : HOME_META.description;
    } else if (route === '/recipes/') {
      title = gochujang ? 'Korean & Gochujang Recipes | The Seoul Table' : '80 Korean BBQ Recipes & Side Dishes | KBBQGuide';
      description = gochujang
        ? 'Browse all 14 Korean and gochujang recipes. Find traditional dishes, modern favorites, and fusion ideas, with ingredients and step-by-step instructions.'
        : 'Browse all 80 Korean BBQ recipes by dish, ingredient, or tradition. Find grilled meats, seafood, Korean side dishes, dipping sauces, and desserts.';
    } else if (recipe) {
      const shortTitle = editorial[recipe.slug]?.shortTitle || recipe.title;
      title = `${shortTitle}${/\brecipe\b/i.test(shortTitle) ? '' : ' Recipe'} | ${brand}`;
      if (gochujang && recipe.slug === 'baechu-kimchi') title = 'Modern Baechu Kimchi with Gochujang Recipe | Gochujang';
      if (description.length < 95) description += ' Find the ingredients, step-by-step method, and cooking notes.';
      if (!gochujang && recipe.slug === 'gireumjang-sesame-oil-salt-dip') {
        title = 'Gireumjang Recipe (Korean BBQ Sesame Oil Dip) | KBBQGuide';
        description = 'Make gireumjang, a Korean BBQ dipping sauce, in 5 minutes with toasted sesame oil, coarse salt and black pepper. Get the ratios for one shared bowl.';
      }
    } else if (!gochujang && route.startsWith('/collections/')) {
      // Search previews describe the real chapter inventory while the visible
      // editorial deck keeps the site's voice.
      const categoryMetadata = {
        'grilled-meat': ['Korean BBQ Meat Recipes: Galbi, Pork & Chicken', 'Explore 20 Korean BBQ meat recipes, from LA-style galbi and beef bulgogi to samgyeopsal and gochujang chicken. Find marinades and grilling methods.'],
        seafood: ['Korean BBQ Seafood Recipes', 'Explore 15 Korean BBQ seafood recipes, including grilled black cod, scallops, shrimp, squid, and clams. Find ingredients and step-by-step methods.'],
        banchan: ['Korean Banchan & Side Dish Recipes', 'Browse 25 Korean banchan recipes, from baechu kimchi and braised tofu to steamed eggs and seasoned spinach. Complete your Korean BBQ table.'],
        fresh: ['Korean Salads, Ssam & Fresh Side Dishes', 'Explore 10 Korean salads and fresh side dishes, including pajeori, ssam leaves, cucumber salad, and yuja slaw. Find ingredients and methods.'],
        sauces: ['Korean BBQ Sauce & Dipping Sauce Recipes', 'Make 5 Korean BBQ dipping sauces, including ssamjang, sesame-oil salt dip, cho-gochujang, and scallion-soy sauce. Find ingredients and methods.'],
        desserts: ['Korean Dessert & Sweet Drink Recipes', 'Explore 5 Korean desserts and sweet drinks: hotteok, patbingsu, sikhye, yakgwa, and injeolmi toast. Find ingredients and step-by-step methods.']
      };
      const metadata = categoryMetadata[route.split('/')[2]];
      if (metadata) {
        title = `${metadata[0]} | ${brand}`;
        description = metadata[1];
      }
    }
    description = concise(description);
    $('title').text(title);
    const meta = (key, value, attr='name') => {
      let node = $(`meta[${attr}="${key}"]`);
      if (!node.length) { node=$('<meta>').attr(attr,key); $('head').append(node); }
      node.attr('content', value);
    };
    meta('description', description);
    meta('robots', notFound ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    meta('og:title', title, 'property'); meta('og:description',description,'property');
    meta('og:url',canonical,'property'); meta('og:locale','en_US','property');
    meta('twitter:title',title); meta('twitter:description',description);
    const share = $('meta[property="og:image"]').attr('content');
    if (share) {
      const image = Object.values(images).find(i => `${domain}${i.jpg || i.src}` === share);
      meta('twitter:image', share);
      if (image) {
        meta('og:image:alt',image.alt,'property'); meta('twitter:image:alt',image.alt);
        // Keep the existing social JPEG and its descriptive alt text.
      }
    }
    if (gochujang) $('a[href]').each((_, el) => {
      const href = $(el).attr('href');
      const lane = href.match(/^\/recipes\/\?lane=(traditional|modern|fusion)$/)?.[1];
      if (lane) $(el).attr('href', `/collections/${lane}/`);
    });
    for (const font of fonts) $(`link[href="${font.original}"]`).attr('href',font.optimized);
    if (!gochujang && $('h1 em').length) {
      const italic = fonts.find(font => font.original === '/fonts/newsreader-italic.woff2');
      // The large italic heading is otherwise discovered only after CSS loads.
      // Recipe pages have no italic heading and need no extra font preload.
      $('head').append($('<link>').attr({rel:'preload',href:italic.optimized,as:'font',type:'font/woff2',crossorigin:''}));
    }

    // Preserve each original fallback image, its crop, dimensions, alt text, and styling.
    $('img').each((_, el) => {
      const img = $(el), slug = imageBySrc.get(img.attr('src')), asset = optimized[slug] || editorialBySrc.get(img.attr('src'));
      if (!asset) return;
      const mobile = 'calc(100vw - 40px)';
      let sizes = img.attr('sizes') || '100vw';
      if (img.attr('data-display-sizes')) sizes=img.attr('data-display-sizes');
      else if (img.closest('.chapter-image').length) sizes='(max-width:380px) calc((100vw - clamp(20px, 4.5vw, 76px) * 2) / 2 - 24px), (max-width:760px) calc((100vw - clamp(20px, 4.5vw, 76px) * 2) / 2 - 32px), 100px';
      else if (img.closest('.collection-contact-sheet').length) sizes='(max-width:760px) 1px, 180px';
      else if (img.closest('.gathering-image').length) sizes='(max-width:760px) 100vw, max(100vw, 930px)';
      else if (img.closest('.fire-editorial').length) sizes=img.closest('.recipe-tile').is(':first-child')?'(max-width:760px) calc(100vw - 40px), (max-width:1480px) 40vw, 600px':'(max-width:760px) calc((100vw - 60px) / 2), (max-width:1480px) 25vw, 360px';
      else if (img.hasClass('hero-photo')) sizes = `(max-width:760px) ${mobile}, (max-width:1480px) 47vw, 640px`;
      else if (img.closest('.recipe-hero').length) sizes = gochujang
        ? `(max-width:760px) ${mobile}, (max-width:1440px) 91vw, 1280px`
        : `(max-width:760px) ${mobile}, (max-width:1480px) 43vw, 630px`;
      else if (img.closest('.recipe-tile').length) {
        const tile = img.closest('.recipe-tile'), grid = tile.parent();
        const fullMobile = !grid.hasClass('collection-grid') && tile.is(':last-child') && grid.children('.recipe-tile').length % 2;
        sizes = `(max-width:760px) ${fullMobile ? mobile : 'calc((100vw - 60px) / 2)'}, (max-width:1480px) 29vw, 430px`;
      } else if (img.closest('.about-photo,.about-image').length) sizes = `(max-width:760px) ${mobile}, (max-width:1480px) 91vw, 1328px`;
      else if (img.closest('.category-cover').length) sizes = `(max-width:760px) ${mobile}, (max-width:1480px) 32vw, 450px`;
      else if (img.closest('.sea-row').length) sizes = '(max-width:760px) 40vw, 20vw';
      else sizes = `(max-width:760px) ${mobile}, (max-width:1480px) 46vw, 640px`;
      sizes = coverAwareSizes(sizes, { width: img.attr('width'), height: img.attr('height') }, { $, img, gochujang });
      img.attr('sizes', sizes).wrap('<picture></picture>');
      img.before($('<source>').attr({type:'image/avif',srcset:asset.srcset,sizes}));
      if (img.attr('fetchpriority') === 'high' && !$('link[rel="preload"][as="image"]').length) {
        $('head').append($('<link>').attr({rel:'preload',as:'image',type:'image/avif',imagesrcset:asset.srcset,imagesizes:sizes,fetchpriority:'high'}));
      }
    });

    const org = {'@type':'Organization','@id':`${domain}/#organization`,name:'Oak and Main Developers LLC',alternateName:gochujang?'Gochujang — The Seoul Table':'KBBQGuide — Ember & Ink',url:`${domain}/`,email:'admin@oakandmain.dev'};
    const website = {'@type':'WebSite','@id':`${domain}/#website`,url:`${domain}/`,name:brand,alternateName:gochujang?'Gochujang — The Seoul Table':'KBBQGuide — Ember & Ink',inLanguage:'en',publisher:{'@id':org['@id']}};
    const graph = [org, website];
    const page = {'@type':recipe?'WebPage':route==='/about/'?'AboutPage':isCollection?'CollectionPage':'WebPage','@id':`${canonical}#webpage`,url:canonical,name:title,description,inLanguage:'en',dateModified:recipe?.schema.dateModified ?? AEO_LAST_UPDATED,isPartOf:{'@id':website['@id']}};
    if (!notFound) graph.push(page);
    if (recipe) {
      const node = $('script[type="application/ld+json"]').first();
      const schema = JSON.parse(node.text());
      delete schema.aggregateRating;
      delete schema.review;
      delete schema.nutrition;
      schema['@id'] = `${canonical}#recipe`;
      schema.inLanguage = 'en';
      schema.author = {'@type':'Organization','@id':org['@id'],name:org.name,url:`${domain}/about/`};
      schema.publisher = {'@id':org['@id']};
      schema.mainEntityOfPage = {'@id':page['@id']};
      schema.recipeInstructions = schema.recipeInstructions.map((step,index) => ({...step,url:`${canonical}#step-${index+1}`}));
      $('.method-step').each((index, el) => $(el).attr('id',`step-${index+1}`));
      node.text(json(schema));
      page.mainEntity = {'@id':schema['@id']};
    }
    if (!notFound && route !== '/') {
      let crumbs = $('.breadcrumbs a').map((_, el) => ({name:$(el).text().trim(),item:new URL($(el).attr('href'),domain).href})).get();
      if (!crumbs.length) crumbs = [{name:'Home',item:`${domain}/`}];
      if (route.startsWith('/collections/') && !crumbs.some(c=>c.item===`${domain}/recipes/`)) crumbs.push({name:'Recipes',item:`${domain}/recipes/`});
      crumbs.push({name:recipe?.title || title.split(' | ')[0],item:canonical});
      graph.push({'@type':'BreadcrumbList','@id':`${canonical}#breadcrumb`,itemListElement:crumbs.map((c,index)=>({'@type':'ListItem',position:index+1,...c}))});
      page.breadcrumb={'@id':`${canonical}#breadcrumb`};
    }
    if (isCollection) {
      const slugs = $('[data-recipe]').map((_,el)=>$(el).attr('data-slug')).get();
      graph.push({'@type':'ItemList','@id':`${canonical}#recipes`,name:title.split(' | ')[0],numberOfItems:slugs.length,itemListElement:slugs.map((slug,index)=>({'@type':'ListItem',position:index+1,url:`${domain}/recipes/${slug}/`}))});
      page.mainEntity={'@id':`${canonical}#recipes`};
    } else if (!gochujang && route === '/') {
      graph.push({'@type':'ItemList','@id':`${canonical}#recipes`,name:'KBBQGuide Published Korean BBQ Recipe Collection',numberOfItems:recipes.length,itemListElement:recipes.map((r,index)=>({'@type':'ListItem',position:index+1,name:r.title,url:`${domain}/recipes/${r.slug}/`}))});
      graph.push({'@type':'FAQPage','@id':`${canonical}#faq`,mainEntity:HOME_FAQ_ITEMS.map(item=>({'@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer}}))});
    } else if (!gochujang && route === '/about/') {
      graph.push({'@type':'FAQPage','@id':`${canonical}#faq`,mainEntity:ABOUT_FAQ_ITEMS.map(item=>({'@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer}}))});
    } else if (!gochujang && route === '/the-table/') {
      const slugs = $('[data-recipe]').map((_,el)=>$(el).attr('data-slug')).get();
      graph.push({'@type':'ItemList','@id':`${canonical}#table-courses`,name:'KBBQGuide Four-Part Korean BBQ Table Courses',numberOfItems:slugs.length,itemListElement:slugs.map((slug,index)=>({'@type':'ListItem',position:index+1,url:`${domain}/recipes/${slug}/`}))});
      page.mainEntity={'@id':`${canonical}#table-courses`};
    }
    $('head').append(`<script type="application/ld+json" data-site-schema>${json({'@context':'https://schema.org','@graph':graph})}</script>`);
    await writeFile(file, $.html());
    if (!notFound) sitemap.push({url:canonical,recipe});
  }
  await writeFile(path.join(out,'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${sitemap.map(({url,recipe})=>`<url><loc>${escapeXML(url)}</loc>${recipe?`<image:image><image:loc>${escapeXML(domain+images[recipe.slug].jpg)}</image:loc></image:image>`:''}</url>`).join('')}</urlset>`);
  console.log(`SEO: ${sitemap.length} indexable pages, ${recipes.length} recipe images in sitemap, responsive AVIF and subset fonts.`);
}

