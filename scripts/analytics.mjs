// Google Analytics 4 measurement for kbbqguide.com.
//
// One source of truth for the measurement ID and for the event names the site script
// sends. build.mjs emits the tags on every page from here, src/scripts/site.js reads the
// ID off that tag at run time, and scripts/verify-analytics.mjs checks the built pages,
// this file and the privacy page against each other.
//
// The ID belongs to the site's own property ("kbbqguide.com", web stream
// https://kbbqguide.com), not to the portfolio roll-up property.
export const ANALYTICS = Object.freeze({
  provider: 'Google Analytics 4',
  measurementId: 'G-PD2CXJ4Z0C',
  // GA4 counts an event as a key event only once it is marked as one in Admin > Events.
  // That is an account setting, so listing a name here does not by itself make it one.
  // The link event is deliberately not named "outbound_click": GA4's own enhanced
  // measurement can send an event of that name, and two senders would double-count.
  events: Object.freeze(['save_recipe', 'print_recipe', 'copy_link', 'external_link_click', 'affiliate_click'])
});

// The queue stub is inline so it exists before the loader can run; the deferred site
// script sends the config command and every event through the same queue. Loading the
// tag sends nothing to Google on its own. site.js decides when to configure it.
export function ga4Tags() {
  const { measurementId } = ANALYTICS;
  return `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}</script><script async src="https://www.googletagmanager.com/gtag/js?id=${measurementId}" data-analytics="ga4" data-measurement-id="${measurementId}"></script>`;
}
