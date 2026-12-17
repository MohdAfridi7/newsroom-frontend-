import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// Renders the backend-provided SEO object (title, canonical, hreflang, OG, Twitter, JSON-LD). Nothing is hardcoded here.
// JSON-LD is injected straight into <head> (react-helmet-async v3 leaves script tags in the body).
function JsonLd({ data }) {
  const json = data ? JSON.stringify(data) : '';
  useEffect(() => {
    if (!json) return undefined;
    const el = document.createElement('script'); el.type = 'application/ld+json'; el.setAttribute('data-seo', '1'); el.text = json; document.head.appendChild(el);
    return () => el.remove();
  }, [json]);
  return null;
}
export default function Seo({ seo }) {
  if (!seo) return null;
  const { og = {}, twitter = {} } = seo;
  return (
    <>
    <JsonLd data={seo.jsonLd} />
    <Helmet>
      <title>{seo.title}</title>
      {seo.description && <meta name="description" content={seo.description} />}
      <meta name="robots" content={seo.robots} />
      <link rel="canonical" href={seo.canonical} />
      {(seo.hreflang || []).map((h) => <link key={h.lang} rel="alternate" hrefLang={h.lang} href={h.href} />)}
      <meta property="og:type" content={og.type} /><meta property="og:title" content={og.title} /><meta property="og:description" content={og.description} />
      <meta property="og:url" content={og.url} /><meta property="og:site_name" content={og.siteName} /><meta property="og:locale" content={og.locale} />
      {og.image && <meta property="og:image" content={og.image} />}
      {og.imageMeta?.width && <meta property="og:image:width" content={String(og.imageMeta.width)} />}
      {og.imageMeta?.height && <meta property="og:image:height" content={String(og.imageMeta.height)} />}
      {og.imageMeta?.alt && <meta property="og:image:alt" content={og.imageMeta.alt} />}
      <meta name="twitter:card" content={twitter.card} /><meta name="twitter:title" content={twitter.title} /><meta name="twitter:description" content={twitter.description} />
      {twitter.image && <meta name="twitter:image" content={twitter.image} />}
      {seo.article?.publishedTime && <meta property="article:published_time" content={seo.article.publishedTime} />}
      {seo.article?.modifiedTime && <meta property="article:modified_time" content={seo.article.modifiedTime} />}
      {seo.article?.section && <meta property="article:section" content={seo.article.section} />}
    </Helmet>
    </>
  );
}
