// Refreshes assets/data/whats-new.json with the newest Shopify product and the
// newest ISZ Dispatch issue. Each source is independent: if one fails, its
// previous entry is kept. The file is only rewritten when an item changes.
import { readFile, writeFile } from 'node:fs/promises';

const OUT = 'assets/data/whats-new.json';
const SHOP = 'https://shop.isz.one';
const PUB_ID = process.env.BEEHIIV_PUBLICATION_ID || 'pub_5b868baf-f8df-431d-ae28-dc198c7e7201';
const BEEHIIV_KEY = process.env.BEEHIIV_API_KEY || '';
const RSS_URL = process.env.BEEHIIV_RSS_URL || '';
const UA = { 'User-Agent': 'isz-whats-new/1.0 (+https://isz.one)' };

async function getJson(url, headers = {}) {
  const r = await fetch(url, { headers: { ...UA, ...headers }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

async function latestProduct() {
  const { products } = await getJson(`${SHOP}/products.json?limit=50`);
  const p = products
    .filter((x) => x.published_at)
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))[0];
  if (!p) throw new Error('no products');
  const img = p.images?.[0]?.src;
  const price = p.variants?.[0]?.price;
  return {
    type: 'product',
    kicker: 'New in the shop',
    title: p.title,
    url: `${SHOP}/products/${p.handle}`,
    image: img ? `${img}${img.includes('?') ? '&' : '?'}width=160` : null,
    date: p.published_at,
    meta: price ? `$${Number(price).toFixed(2)}` : null,
  };
}

async function latestIssueFromApi() {
  const q = 'status=confirmed&order_by=publish_date&direction=desc&limit=1';
  const { data } = await getJson(`https://api.beehiiv.com/v2/publications/${PUB_ID}/posts?${q}`, {
    Authorization: `Bearer ${BEEHIIV_KEY}`,
  });
  const p = data?.[0];
  if (!p) throw new Error('no posts');
  return {
    type: 'newsletter',
    kicker: 'Latest Dispatch',
    title: p.title,
    url: p.web_url,
    image: p.thumbnail_url || null,
    date: new Date((p.publish_date || p.displayed_date) * 1000).toISOString(),
    meta: 'ISZ Dispatch',
  };
}

async function latestIssueFromRss() {
  const r = await fetch(RSS_URL, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`rss -> ${r.status}`);
  const xml = await r.text();
  const item = xml.match(/<item[\s\S]*?<\/item>/)?.[0];
  if (!item) throw new Error('rss has no items');
  const tag = (t) => {
    const m = item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`));
    return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : null;
  };
  const img = item.match(/<enclosure[^>]+url="([^"]+)"/)?.[1] || null;
  return {
    type: 'newsletter',
    kicker: 'Latest Dispatch',
    title: tag('title'),
    url: tag('link'),
    image: img,
    date: new Date(tag('pubDate')).toISOString(),
    meta: 'ISZ Dispatch',
  };
}

async function latestIssue() {
  if (BEEHIIV_KEY) return latestIssueFromApi();
  if (RSS_URL) return latestIssueFromRss();
  throw new Error('no BEEHIIV_API_KEY or BEEHIIV_RSS_URL set');
}

const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{"items":[]}'));
const prevOf = (type) => prev.items?.find((i) => i.type === type) || null;

const results = await Promise.allSettled([latestProduct(), latestIssue()]);
const items = [];
for (const [i, type] of ['product', 'newsletter'].entries()) {
  const r = results[i];
  if (r.status === 'fulfilled' && r.value.title && r.value.url) items.push(r.value);
  else {
    console.warn(`${type}: kept previous entry (${r.reason?.message || 'incomplete data'})`);
    const old = prevOf(type);
    if (old) items.push(old);
  }
}

if (JSON.stringify(items) === JSON.stringify(prev.items)) {
  console.log('No change.');
} else {
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), items }, null, 2) + '\n');
  console.log('Updated', OUT, items.map((i) => `${i.type}: ${i.title}`));
}
