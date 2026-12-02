// Verifies the GA4 measurement wiring of the built site: one loader per page carrying the
// configured ID and nothing else from a third party, a site script that sends exactly the
// configured events, and a privacy page that names the tool and its measurement ID.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { ANALYTICS } from './analytics.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { provider, measurementId, events } = ANALYTICS;
assert.match(measurementId, /^G-[A-Z0-9]+$/, 'Measurement ID must be a GA4 web stream ID');
const loader = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
const stub = 'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}';
const config = JSON.parse(await readFile(path.join(root, 'legal/legal.config.json'), 'utf8'));
// The legal pages are rendered from their own templates and carry no tracker.
const legalPages = new Set(config.pages.map(page => path.join(root, 'dist', page, 'index.html')));

const htmlFiles = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.name.endsWith('.html')) htmlFiles.push(file);
  }
}
await walk(path.join(root, 'dist'));

let tagged = 0;
for (const file of htmlFiles) {
  const $ = load(await readFile(file, 'utf8'));
  const name = path.relative(root, file);
  const loaders = $('script[data-analytics="ga4"]');
  if (legalPages.has(file)) {
    assert.equal(loaders.length, 0, `${name}: legal pages must not carry the tracker`);
    continue;
  }
  tagged++;
  assert.equal(loaders.length, 1, `${name}: expected exactly one GA4 loader`);
  assert.equal(loaders.attr('src'), loader, `${name}: loader must use the configured measurement ID`);
  assert.equal(loaders.attr('data-measurement-id'), measurementId, `${name}: loader must declare the configured measurement ID`);
  assert.notEqual(loaders.attr('async'), undefined, `${name}: loader must not block rendering`);
  for (const el of $('script[src]').toArray()) {
    if (/^https?:\/\//.test(el.attribs.src)) assert.equal(el.attribs.src, loader, `${name}: unexpected third-party script ${el.attribs.src}`);
  }
  const inline = $('script:not([src])').filter((_, el) => el.attribs.type !== 'application/ld+json');
  assert.equal(inline.length, 1, `${name}: the dataLayer stub must be the only executable inline script`);
  assert.equal(inline.text(), stub, `${name}: dataLayer stub changed`);
  const head = $('head').html();
  assert.ok(head.indexOf(stub) < head.indexOf(loader), `${name}: the dataLayer stub must precede the loader`);
}
assert.ok(tagged > 0, 'No built pages found');

const assets = (await readdir(path.join(root, 'dist/assets'))).filter(file => /^site-[a-f0-9]{10}\.js$/.test(file));
assert.equal(assets.length, 1, 'Expected exactly one fingerprinted site script');
const script = await readFile(path.join(root, 'dist/assets', assets[0]), 'utf8');
for (const event of events) assert.ok(script.includes(`'${event}'`), `Site script must send ${event}`);
assert.ok(script.includes('debug_mode:true'), 'Site script must flag test traffic as developer traffic');
assert.ok(script.includes('allow_ad_personalization_signals:false'), 'Site script must switch off ad personalisation signals');
assert.ok(script.includes('allow_google_signals:false'), 'Site script must switch off Google signals');
assert.ok(!script.includes(measurementId), 'Site script must read the measurement ID from the page, not carry a copy');

const privacy = (await readFile(path.join(root, 'dist/privacy/index.html'), 'utf8')).replace(/\s+/g, ' ');
assert.ok(privacy.includes(provider), 'Privacy page must name the analytics provider');
assert.ok(privacy.includes(measurementId), 'Privacy page must state the measurement ID');
assert.ok(config.analytics.some(entry => entry.includes(provider) && entry.includes(measurementId)), 'legal.config.json must describe the analytics provider and its measurement ID');
console.log(`Analytics: ${tagged} pages carry one GA4 loader for ${measurementId}, ${htmlFiles.length - tagged} legal pages carry none, the site script sends ${events.length} configured events, and the privacy page discloses it.`);
