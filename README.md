# Newsroom frontend

## Build

```bash
npm ci
npm run build
npm test
```

For article-specific Open Graph/Twitter metadata in crawlers that do not execute JavaScript, set `PRERENDER_API_URL` (or `VITE_API_URL`) to the backend origin before building, for example `https://api.example.com`. The build then writes metadata-only HTML entry points for published articles, active categories/authors, and published pages. If the API is unavailable, the normal SPA build still completes and prints a warning. Rebuild/redeploy after publishing content to refresh prerendered metadata.

The frontend remains a client-rendered React application; this prerender step provides crawler-readable head metadata, not full server-side rendering of article body content.
