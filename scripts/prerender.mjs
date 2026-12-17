import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const origin = (process.env.PRERENDER_API_URL || process.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
if (!origin) {
  console.warn('[prerender] PRERENDER_API_URL/VITE_API_URL is not set; skipped article-specific metadata prerendering.');
  process.exit(0);
}
const apiBase = origin.endsWith('/api') ? origin : `${origin}/api`;
const dist = join(process.cwd(), 'dist');
const template = await readFile(join(dist, 'index.html'), 'utf8');
const esc = (value = '') => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const jsonSafe = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
async function get(path) {
  const response = await fetch(`${apiBase}${path}`, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`${response.status} ${path}`);
  return response.json();
}
function htmlFor(seo) {
  const og = seo.og || {}, twitter = seo.twitter || {};
  const tags = [
    `<title>${esc(seo.title || 'The Newsroom')}</title>`,
    seo.description ? `<meta name="description" content="${esc(seo.description)}">` : '',
    seo.robots ? `<meta name="robots" content="${esc(seo.robots)}">` : '',
    seo.canonical ? `<link rel="canonical" href="${esc(seo.canonical)}">` : '',
    ...(seo.hreflang || []).map((x) => `<link rel="alternate" hreflang="${esc(x.lang)}" href="${esc(x.href)}">`),
    ...[['og:type',og.type],['og:title',og.title],['og:description',og.description],['og:url',og.url],['og:site_name',og.siteName],['og:locale',og.locale],['og:image',og.image],['og:image:width',og.imageMeta?.width],['og:image:height',og.imageMeta?.height],['og:image:alt',og.imageMeta?.alt]].map(([k,v])=>v!==undefined&&v!==null?`<meta property="${k}" content="${esc(v)}">`:''),
    ...[['twitter:card',twitter.card],['twitter:title',twitter.title],['twitter:description',twitter.description],['twitter:image',twitter.image],['twitter:site',twitter.site]].map(([k,v])=>v?`<meta name="${k}" content="${esc(v)}">`:''),
    seo.jsonLd ? `<script type="application/ld+json">${jsonSafe(seo.jsonLd)}</script>` : '',
  ].filter(Boolean).join('\n    ');
  const clean = template
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<link\s+rel="alternate"[^>]*>/gi, '');
  return clean.replace('</head>', `    ${tags}\n  </head>`);
}
async function writeRoute(route, seo) {
  if (!route || !seo) return;
  const file = join(dist, route.replace(/^\/+/, ''), 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, htmlFor(seo));
}
async function pool(items, worker, size = 8) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next++];
      try { await worker(item); } catch (error) { console.warn('[prerender] skipped item:', error.message); }
    }
  }));
}
let generated = 0;
try {
for (const lang of ['en', 'hi']) {
  const [articles, categories, authors, pages] = await Promise.all([
    get(`/public/articles?lang=${lang}&limit=100&page=1`),
    get(`/public/categories?lang=${lang}`),
    get(`/public/authors?lang=${lang}`),
    get(`/public/pages?lang=${lang}`),
  ]);
  const articleItems = [];
  for (let page = 1; page <= (articles.pages || 1); page++) {
    const result = page === 1 ? articles : await get(`/public/articles?lang=${lang}&limit=100&page=${page}`);
    articleItems.push(...(result.items || []));
  }
  await pool(articleItems.filter((a) => a.availableLangs?.includes(lang) && a.slug), async (a) => {
    const detail = await get(`/public/articles/${encodeURIComponent(a.slug)}?lang=${lang}`);
    if (detail.seo) { await writeRoute(`${lang}/news/${a.slug}`, detail.seo); generated++; }
  });
  await pool(categories.categories || [], async (c) => {
    const detail = await get(`/public/categories/${encodeURIComponent(c.slug)}?lang=${lang}`);
    if (detail.seo) { await writeRoute(`${lang}/category/${c.slug}`, detail.seo); generated++; }
  });
  await pool(authors.authors || [], async (a) => {
    const detail = await get(`/public/authors/${encodeURIComponent(a.slug)}?lang=${lang}`);
    if (detail.seo) { await writeRoute(`${lang}/author/${a.slug}`, detail.seo); generated++; }
  });
  await pool(pages.pages || [], async (p) => {
    const detail = await get(`/public/pages/${encodeURIComponent(p.slug)}?lang=${lang}`);
    if (detail.seo) { await writeRoute(`${lang}/page/${p.slug}`, detail.seo); generated++; }
  });
}
console.log(`[prerender] wrote metadata HTML for ${generated} routes.`);
} catch (error) {
  console.warn(`[prerender] API unavailable or incomplete; keeping the SPA build. ${error.message}`);
  process.exit(0);
}
