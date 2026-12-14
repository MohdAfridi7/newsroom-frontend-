# Newsroom — Frontend (React + Vite + Tailwind, JSX)

## Run
```bash
cp .env.example .env     # dev: leave VITE_API_URL empty (Vite proxies /api -> http://localhost:5000)
npm install
npm run dev              # http://localhost:5173  (start the backend first)
npm run build            # production build in dist/
npm test                 # integration tests; needs a running seeded backend (TEST_API_URL, default http://127.0.0.1:5056)
```
Production: set `VITE_API_URL=https://api.yourdomain.com` before build, serve `dist/` with an SPA fallback to `index.html`
(Netlify/Vercel rewrite or nginx `try_files $uri /index.html`), and proxy `/sitemap.xml` + `/robots.txt` to the backend.
Set backend `CLIENT_URL` and `SITE_URL` to your frontend domain (CORS + canonical/hreflang/sitemap URLs).

## Public site (Phase 2 — done)
Routes: `/:lang` (en|hi) → home, `category/:slug`, `news/:slug`, `author/:slug`, `search?q=`, `page/:slug`.
- Language switcher (header) swaps the whole UI + content; preference remembered; `/` redirects to it. On articles the switcher uses the per-language slug.
- All titles/descriptions/canonical/hreflang/x-default/Open Graph/Twitter/JSON-LD come from the backend `seo` object (`components/Seo.jsx`).
- Missing/unreviewed Hindi → clear "not available in this language" page with links to available languages.
- Homepage: utility bar, date, logo, language switch, search, breaking ticker, nav, hero, latest, trending, most read, editor's picks, rotating category layouts, opinion, ads, newsletter, footer.

## SEO note (important)
This is a client-rendered SPA: Google executes JS and will read the tags, but many social-media crawlers (Facebook/WhatsApp/X link previews)
do not. For production-grade previews add pre-rendering/SSR (e.g. a prerender service, or serve bot traffic from a small Express renderer
that uses `/api/public/articles/:slug` -> `seo`). The backend already returns everything needed.

## Admin dashboard (Phase 3 — done)  →  `/admin/login`
Default login (from backend seed): `admin@newsroom.local` / `Admin@12345`.
Access token is kept in memory only; the session is restored from the httpOnly refresh cookie. Navigation and routes are permission-aware (403 screen for blocked pages).

| Route | What it does |
|---|---|
| `/admin/dashboard` | Real stats from MongoDB, daily views + category charts, popular & recent articles |
| `/admin/news`, `/create`, `/edit/:id` | Article list/filter + the bilingual editor: TipTap (headings, lists, quotes, links, captioned images, tables, YouTube, HR, undo/redo), EN/HI tabs, slugs, categories, tags, co-authors, flags, featured image with focal point/alt/caption/credit, schedule, preview, full workflow buttons, translation review, SEO panel with live Google-style preview + NewsArticle JSON |
| `/admin/news/review` | Review queue (approve / send back / approve Hindi) |
| `/admin/categories`, `/authors`, `/pages` | CRUD with EN/HI fields and per-item SEO (title, description, canonical, OG image, robots) |
| `/admin/media` | Cloudinary library: upload, search, filter, replace, delete (with usage warning), alt/caption/credit, copy URL, dimensions/size/date |
| `/admin/breaking-news`, `/comments`, `/advertisements`, `/newsletters` | Ticker, moderation, ad placements, newsletters + subscribers |
| `/admin/analytics`, `/users`, `/roles`, `/seo`, `/menus`, `/settings`, `/activity-logs` | As named |

## Known limitations (be aware)
- Newsletter "Send" only marks as sent; connect an email provider in the backend to deliver.
- Machine translation needs `TRANSLATE_API_URL` on the backend; otherwise enter Hindi manually (always requires human approval before going public).
- Menus: top-level items only (no dropdown children editor yet). Analytics is view-count based (no visitor/referrer data).
- The Cloudinary upload path was verified only up to the "not configured" error (no keys in the test sandbox) — test one real upload with your keys.

## Design & animation (v2)
Editorial redesign: sticky shrinking masthead with animated nav + language pill, overlay hero with slow zoom, dark Editor's Picks band, outlined ranking numerals,
scroll-reveal sections, image hover-zoom, reading-progress bar + drop cap on articles, category banner headers, animated footer with brand-logo social buttons.
All animation (framer-motion) respects the OS "reduce motion" setting. Footer links, social icons, logo, tagline and contact email all come from the backend
(Admin → Settings / Menus). Social icon appears only for the profiles you fill in.
