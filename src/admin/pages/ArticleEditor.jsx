import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Send, Eye, CheckCircle2, Rocket, CalendarClock, EyeOff, Archive, Undo2, X } from 'lucide-react';
import { adm, errMsg, setIn } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import RichEditor from '../RichEditor.jsx';
import { Card, Label, Spinner, Pill, Modal, MediaField, Check2, inp, btn, btn2, useToast, toLocalInput, fromLocalInput } from '../ui.jsx';

const TR = { title: '', subtitle: '', excerpt: '', slug: '', content: '', seoTitle: '', metaDescription: '', canonicalUrl: '', ogTitle: '', ogDescription: '' };
const EMPTY = { translations: { en: { ...TR }, hi: { ...TR } }, category: '', categories: [], tags: [], author: '', coAuthors: [], editor: '', featuredImage: null, image: { caption: { en: '', hi: '' }, credit: '', alt: { en: '', hi: '' }, focal: { x: 50, y: 50 } }, flags: {}, seo: { focusKeyword: '', ogImage: null, noindex: false, nofollow: false }, publishAt: '' };
const FLAGS = [['breaking', 'Breaking News'], ['featured', 'Featured Story'], ['editorsPick', "Editor's Pick"], ['trending', 'Trending'], ['exclusive', 'Exclusive'], ['sponsored', 'Sponsored Content'], ['opinion', 'Opinion']];
const id = (x) => (x && typeof x === 'object' ? x._id : x) || '';
function fromServer(a) {
  const t = (l) => ({ ...TR, ...Object.fromEntries(Object.keys(TR).map((k) => [k, a.translations?.[l]?.[k] || ''])) });
  return { translations: { en: t('en'), hi: t('hi') }, category: id(a.category), categories: (a.categories || []).map(id), tags: a.tags || [], author: id(a.author), coAuthors: (a.coAuthors || []).map(id), editor: id(a.editor),
    featuredImage: a.featuredImage || null, image: { caption: { en: a.image?.caption?.en || '', hi: a.image?.caption?.hi || '' }, credit: a.image?.credit || '', alt: { en: a.image?.alt?.en || '', hi: a.image?.alt?.hi || '' }, focal: a.image?.focal || { x: 50, y: 50 } },
    flags: a.flags || {}, seo: { focusKeyword: a.seo?.focusKeyword || '', ogImage: a.seo?.ogImage && typeof a.seo.ogImage === 'object' ? a.seo.ogImage : null, noindex: !!a.seo?.noindex, nofollow: !!a.seo?.nofollow }, publishAt: a.publishAt || '' };
}
function toServer(f) {
  return { translations: f.translations, category: f.category || null, categories: f.categories, tags: f.tags, author: f.author || null, coAuthors: f.coAuthors, editor: f.editor || null, featuredImage: f.featuredImage?._id || null, image: f.image, flags: f.flags,
    seo: { focusKeyword: f.seo.focusKeyword, ogImage: f.seo.ogImage?._id || null, noindex: f.seo.noindex, nofollow: f.seo.nofollow }, ...(f.publishAt ? { publishAt: new Date(f.publishAt).toISOString() } : {}) };
}
const Counter = ({ v = '', max, min = 0 }) => <span className={`text-[11px] ${v.length > max ? 'text-red-600' : v.length >= min && v.length ? 'text-emerald-600' : 'text-slate-400'}`}>{v.length}/{max}</span>;
const SITE = import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');

function SeoPanel({ f, set, lang, slug }) {
  const t = f.translations[lang]; const title = t.seoTitle || t.title; const desc = t.metaDescription || t.excerpt; const url = t.canonicalUrl || `${SITE}/${lang}/news/${slug || 'your-article-slug'}`;
  const kw = f.seo.focusKeyword.trim().toLowerCase(); const plain = (t.content || '').replace(/<[^>]*>/g, ' ').toLowerCase();
  const checks = kw ? [['Keyword in SEO title', title.toLowerCase().includes(kw)], ['Keyword in meta description', desc.toLowerCase().includes(kw)], ['Keyword in content', plain.includes(kw)], ['Keyword in slug', (slug || '').includes(kw.replace(/\s+/g, '-'))]] : [];
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: t.title.slice(0, 110), description: desc, inLanguage: lang, mainEntityOfPage: url, datePublished: 'set on publish', dateModified: 'auto', image: f.seo.ogImage?.secure_url || f.featuredImage?.secure_url, keywords: f.tags.join(', ') };
  const p = (k) => (v) => set(`translations.${lang}.${k}`, v);
  return (
    <Card title={`SEO — ${lang === 'en' ? 'English' : 'हिन्दी'}`}><div className="space-y-3">
      <div><div className="flex justify-between"><Label htmlFor="seo-title">SEO title</Label><Counter v={t.seoTitle} max={70} min={30} /></div><input id="seo-title" className={inp} value={t.seoTitle} onChange={(e) => p('seoTitle')(e.target.value)} placeholder={t.title} /></div>
      <div><div className="flex justify-between"><Label htmlFor="seo-desc">Meta description</Label><Counter v={t.metaDescription} max={160} min={70} /></div><textarea id="seo-desc" rows={3} className={inp} value={t.metaDescription} onChange={(e) => p('metaDescription')(e.target.value)} placeholder={t.excerpt} /></div>
      <div><Label htmlFor="seo-canon">Canonical URL</Label><input id="seo-canon" className={inp} value={t.canonicalUrl} onChange={(e) => p('canonicalUrl')(e.target.value)} placeholder={url} /></div>
      <div><Label htmlFor="og-title">Open Graph title</Label><input id="og-title" className={inp} value={t.ogTitle} onChange={(e) => p('ogTitle')(e.target.value)} /></div>
      <div><Label htmlFor="og-desc">Open Graph description</Label><textarea id="og-desc" rows={2} className={inp} value={t.ogDescription} onChange={(e) => p('ogDescription')(e.target.value)} /></div>
      <div><Label htmlFor="focus-kw">Focus keyword</Label><input id="focus-kw" className={inp} value={f.seo.focusKeyword} onChange={(e) => set('seo.focusKeyword', e.target.value)} />{checks.length > 0 && <ul className="mt-1 text-xs space-y-0.5">{checks.map(([l, ok]) => <li key={l} className={ok ? 'text-emerald-600' : 'text-amber-600'}>{ok ? '✓' : '•'} {l}</li>)}</ul>}</div>
      <MediaField label="Open Graph image (optional — falls back to featured image)" usage="featured" value={f.seo.ogImage} onChange={(m) => set('seo.ogImage', m)} />
      <div className="flex gap-4"><Check2 checked={f.seo.noindex} onChange={(v) => set('seo.noindex', v)}>noindex</Check2><Check2 checked={f.seo.nofollow} onChange={(v) => set('seo.nofollow', v)}>nofollow</Check2></div>
      <div className="border rounded overflow-hidden bg-white" aria-label="Social share preview"><p className="text-[11px] text-slate-500 px-3 pt-2">Social share preview (WhatsApp / Facebook / X)</p>
        {(f.seo.ogImage || f.featuredImage) ? <img src={(f.seo.ogImage || f.featuredImage).urls?.md || (f.seo.ogImage || f.featuredImage).secure_url} alt="" className="w-full aspect-[1.91/1] object-cover rounded-xl mt-1" /> : <div className="aspect-[1.91/1] bg-slate-100 grid place-items-center text-xs text-slate-400 mt-1">No image — add a featured image</div>}
        <div className="p-3 bg-slate-50"><p className="text-[11px] uppercase text-slate-500">{new URL(url, 'http://x').hostname || SITE}</p><p className="font-semibold text-sm leading-snug">{t.ogTitle || title || 'Headline'}</p><p className="text-xs text-slate-600 line-clamp-2">{t.ogDescription || desc}</p></div>
        <p className="text-[11px] px-3 py-1.5 border-t text-slate-500">{f.seo.ogImage ? 'Using the custom Open Graph image.' : f.featuredImage ? 'Using the featured image (default). Choose an Open Graph image below to override.' : ''}</p></div>
      <div className="border rounded p-3 bg-white" aria-label="Search preview"><p className="text-[11px] text-slate-500">Search preview</p><p className="text-xs text-emerald-700 truncate">{url}</p><p className="text-lg text-blue-700 leading-snug">{title || 'Headline will appear here'}</p><p className="text-sm text-slate-600 line-clamp-2">{desc || 'Meta description will appear here.'}</p></div>
      <details className="text-xs"><summary className="cursor-pointer font-semibold">NewsArticle structured data preview</summary><pre className="mt-2 bg-slate-900 text-emerald-200 p-2 rounded overflow-auto max-h-56">{JSON.stringify(ld, null, 2)}</pre></details>
    </div></Card>
  );
}
function FocalPicker({ img, focal, onChange }) {
  const ref = useRef(); if (!img) return null;
  const click = (e) => { const r = ref.current.getBoundingClientRect(); onChange({ x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) }); };
  return <div><Label hint="click the image to set the point that stays visible when cropped">Focal point</Label><div ref={ref} onClick={click} className="relative cursor-crosshair"><img src={img.urls?.md || img.secure_url} alt="" className="w-full rounded border" /><span className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-2 border-white bg-accent/70 shadow" style={{ left: `${focal.x}%`, top: `${focal.y}%` }} /></div></div>;
}
function TagInput({ value, onChange }) {
  const [v, setV] = useState(''); const add = () => { const t = v.trim().replace(/,$/, ''); if (t && !value.includes(t)) onChange([...value, t]); setV(''); };
  return <div><div className="flex flex-wrap gap-1 mb-1">{value.map((t) => <span key={t} className="bg-slate-100 text-xs px-2 py-0.5 rounded flex items-center gap-1">{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}><X size={11} /></button></span>)}</div><input className={inp} placeholder="Type a tag, press Enter" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }} onBlur={add} /></div>;
}
export default function ArticleEditor() {
  const { id: artId } = useParams(); const nav = useNavigate(); const toast = useToast(); const qc = useQueryClient(); const { can, user } = useAuth();
  const [f, setF] = useState(EMPTY); const [rec, setRec] = useState(null); const [lang, setLang] = useState('en'); const [busy, setBusy] = useState(false); const [preview, setPreview] = useState(null); const [dirty, setDirty] = useState(false);
  const lookups = useQuery({ queryKey: ['lookups'], queryFn: () => adm.get('/lookups').then((r) => r.data) });
  const loaded = useQuery({ queryKey: ['article', artId], queryFn: () => adm.get(`/articles/${artId}`).then((r) => r.data.article), enabled: !!artId });
  useEffect(() => { if (loaded.data) { setRec(loaded.data); setF(fromServer(loaded.data)); setDirty(false); } }, [loaded.data]);
  useEffect(() => { if (!artId) { setRec(null); setF(EMPTY); } }, [artId]);
  useEffect(() => { const h = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } }; window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h); }, [dirty]);
  const set = (path, v) => { setF((s) => setIn(s, path, v)); setDirty(true); };
  const status = rec?.status || 'draft'; const hi = rec?.translations?.hi?.reviewStatus || 'missing';
  const mine = !rec || String(id(rec.createdBy)) === String(user._id); const editable = can('article:edit_any') || (can('article:edit_own') && mine);
  const liveLocked = ['published', 'scheduled'].includes(status) && !can('article:publish');

  const save = async (quiet) => {
    const body = toServer(f); const { data } = artId ? await adm.put(`/articles/${artId}`, body) : await adm.post('/articles', body);
    setRec(data.article); setF(fromServer(data.article)); setDirty(false); qc.invalidateQueries({ queryKey: ['articles'] }); qc.setQueryData(['article', data.article._id], data.article);
    if (!artId) nav(`/admin/news/edit/${data.article._id}`, { replace: true }); if (!quiet) toast('Saved'); return data.article;
  };
  const run = (fn) => async () => { setBusy(true); try { await fn(); } catch (e) { toast(errMsg(e), 'err'); } finally { setBusy(false); } };
  const transition = (action, extra = {}, msg) => run(async () => { const a = await save(true); const { data } = await adm.post(`/articles/${a._id}/transition`, { action, ...extra }); setRec(data.article); setF(fromServer(data.article)); qc.invalidateQueries({ queryKey: ['articles'] }); qc.invalidateQueries({ queryKey: ['stats'] }); toast(msg); });
  const tReview = (action, msg) => run(async () => { const a = await save(true); await adm.post(`/articles/${a._id}/translation/review`, { action }); const r = await adm.get(`/articles/${a._id}`); setRec(r.data.article); qc.invalidateQueries({ queryKey: ['review'] }); toast(msg); });
  const generate = run(async () => { const a = await save(true); try { const { data } = await adm.post(`/articles/${a._id}/translation/generate`); setRec(data.article); setF(fromServer(data.article)); toast('Hindi draft generated — review before approving'); } catch (e) { toast(errMsg(e), 'err'); } });
  const openPreview = run(async () => { const a = await save(true); const { data } = await adm.get(`/articles/${a._id}/preview`, { params: { lang } }); setPreview(data); });

  const t = f.translations[lang]; const setT = (k) => (v) => set(`translations.${lang}.${k}`, v);
  const slugShown = t.slug || rec?.translations?.[lang]?.slug || (lang === 'hi' ? f.translations.en.slug || rec?.translations?.en?.slug : '');
  if (artId && loaded.isLoading) return <Spinner />; if (artId && loaded.isError) return <p className="p-6 text-red-600">{errMsg(loaded.error)}</p>;
  const cats = lookups.data?.categories || [], authors = lookups.data?.authors || [], users = lookups.data?.users || [];
  const ro = !editable || liveLocked;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20 bg-slate-50/95 backdrop-blur py-2 -mt-2">
        <div className="flex items-center gap-3"><Link to="/admin/news" className="text-sm text-slate-500 hover:underline">← Articles</Link><h1 className="text-lg font-bold">{artId ? 'Edit article' : 'New article'}</h1><Pill s={status} />{dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}</div>
        <div className="flex flex-wrap gap-2">
          <button className={btn2} disabled={busy} onClick={openPreview}><Eye size={15} />Preview</button>
          {editable && !liveLocked && <button className={btn2} disabled={busy} onClick={run(() => save())}><Save size={15} />Save draft</button>}
          {editable && ['draft', 'unpublished'].includes(status) && can('article:create') && <button className={btn2} disabled={busy} onClick={transition('submit', {}, 'Submitted for review')}><Send size={15} />Submit for review</button>}
          {status === 'pending_review' && can('article:review') && <><button className={btn2} disabled={busy} onClick={transition('approve', {}, 'Approved')}><CheckCircle2 size={15} />Approve</button><button className={btn2} disabled={busy} onClick={() => { const notes = window.prompt('Reason for sending back'); if (notes !== null) transition('reject', { notes }, 'Sent back to draft')(); }}>Send back</button></>}
          {can('article:publish') && status !== 'published' && status !== 'archived' && <button className={btn} disabled={busy} onClick={transition('publish', {}, 'Published')}><Rocket size={15} />Publish now</button>}
          {can('article:publish') && ['draft', 'pending_review', 'approved', 'unpublished'].includes(status) && <button className={btn2} disabled={busy || !f.publishAt} title={f.publishAt ? '' : 'Pick a date/time in the Publish panel'} onClick={transition('schedule', { publishAt: f.publishAt && new Date(f.publishAt).toISOString() }, 'Scheduled')}><CalendarClock size={15} />Schedule</button>}
          {can('article:publish') && ['published', 'scheduled'].includes(status) && <><button className={btn} disabled={busy} onClick={run(() => save())}><Save size={15} />Update</button><button className={btn2} disabled={busy} onClick={transition('unpublish', {}, 'Unpublished')}><EyeOff size={15} />Unpublish</button></>}
          {can('article:publish') && rec && status !== 'archived' && <button className={btn2} disabled={busy} onClick={transition('archive', {}, 'Archived')}><Archive size={15} />Archive</button>}
          {can('article:publish') && status === 'archived' && <button className={btn2} disabled={busy} onClick={transition('restore', {}, 'Restored to draft')}><Undo2 size={15} />Restore</button>}
        </div>
      </div>
      {rec?.reviewNotes && status === 'draft' && <p className="bg-amber-50 border border-amber-200 text-sm p-3 rounded">Editor’s note: {rec.reviewNotes}</p>}
      {liveLocked && <p className="bg-blue-50 border border-blue-200 text-sm p-3 rounded">This article is live. Editing requires publish permission.</p>}
      <div className="grid xl:grid-cols-[1fr_22rem] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <Card>
            <div className="flex items-center justify-between mb-4"><div className="flex border rounded overflow-hidden" role="tablist">{[['en', 'English'], ['hi', 'हिन्दी (Hindi)']].map(([l, n]) => <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={`px-4 py-1.5 text-sm font-medium ${lang === l ? 'bg-navy text-white' : 'bg-white hover:bg-slate-50'}`}>{n}</button>)}</div>
              {lang === 'hi' && <div className="flex items-center gap-2 text-sm"><span className="text-slate-500">Translation:</span><Pill s={hi} /></div>}</div>
            <fieldset disabled={ro} className="space-y-3 min-w-0">
              <div><Label htmlFor="h">{lang === 'en' ? 'Headline' : 'शीर्षक (Hindi headline)'} {lang === 'en' && <span className="text-red-500">*</span>}</Label><input id="h" className={inp + ' !text-lg font-semibold'} value={t.title} onChange={(e) => setT('title')(e.target.value)} lang={lang} /></div>
              <div><Label htmlFor="sh">Subheadline</Label><input id="sh" className={inp} value={t.subtitle} onChange={(e) => setT('subtitle')(e.target.value)} lang={lang} /></div>
              <div><div className="flex justify-between"><Label htmlFor="ex">Excerpt</Label><Counter v={t.excerpt} max={300} /></div><textarea id="ex" rows={2} className={inp} value={t.excerpt} onChange={(e) => setT('excerpt')(e.target.value)} lang={lang} /></div>
              <div><Label htmlFor="sl" hint={lang === 'hi' ? '(blank = same as English)' : '(auto from headline)'}>URL slug</Label><div className="flex items-center gap-1 text-sm"><span className="text-slate-400 shrink-0">/{lang}/news/</span><input id="sl" className={inp} value={t.slug} placeholder={slugShown} onChange={(e) => setT('slug')(e.target.value)} /></div></div>
              <div><Label>Content</Label><RichEditor key={`${artId || 'new'}-${lang}-${rec?._id || ''}`} lang={lang} value={t.content} onChange={setT('content')} placeholder={lang === 'hi' ? 'यहाँ लिखें…' : 'Start writing…'} /></div>
            </fieldset>
            {lang === 'hi' && editable && <div className="mt-4 flex flex-wrap gap-2 border-t pt-3"><button className={btn2} disabled={busy || !f.translations.en.content} onClick={generate}>Generate draft from English</button>
              {can('article:create') && ['draft', 'missing'].includes(hi) && f.translations.hi.title && <button className={btn2} disabled={busy} onClick={tReview('submit', 'Translation submitted for review')}>Submit translation for review</button>}
              {can('translation:review') && ['pending', 'draft'].includes(hi) && <><button className={btn} disabled={busy} onClick={tReview('approve', 'Hindi translation approved — visible once the article is published')}>Approve translation</button>{hi === 'pending' && <button className={btn2} disabled={busy} onClick={tReview('request_changes', 'Changes requested')}>Request changes</button>}</>}
              <p className="text-xs text-slate-500 w-full">Hindi is shown on the public site only after the translation is approved. Until then visitors see “not available in this language”.</p></div>}
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Publish"><div className="space-y-2 text-sm"><div className="flex justify-between"><span className="text-slate-500">Status</span><Pill s={status} /></div>{rec?.publishedAt && <div className="flex justify-between"><span className="text-slate-500">Published</span><span>{new Date(rec.publishedAt).toLocaleString()}</span></div>}
            {can('article:publish') && <div><Label htmlFor="pa">Schedule for</Label><input id="pa" type="datetime-local" className={inp} value={toLocalInput(f.publishAt)} onChange={(e) => set('publishAt', fromLocalInput(e.target.value) || '')} /></div>}</div></Card>
          <Card title="Categories & people"><fieldset disabled={ro} className="space-y-3">
            <div><Label htmlFor="cat">Primary category *</Label><select id="cat" className={inp} value={f.category} onChange={(e) => set('category', e.target.value)}><option value="">Select…</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name.en}</option>)}</select></div>
            <div><Label>Secondary categories</Label><div className="max-h-28 overflow-auto border rounded p-2 space-y-1">{cats.filter((c) => c._id !== f.category).map((c) => <Check2 key={c._id} checked={f.categories.includes(c._id)} onChange={(v) => set('categories', v ? [...f.categories, c._id] : f.categories.filter((x) => x !== c._id))}>{c.name.en}</Check2>)}</div></div>
            <div><Label>Tags</Label><TagInput value={f.tags} onChange={(v) => set('tags', v)} /></div>
            <div><Label htmlFor="au">Author *</Label><select id="au" className={inp} value={f.author} onChange={(e) => set('author', e.target.value)}><option value="">Select…</option>{authors.map((a) => <option key={a._id} value={a._id}>{a.name.en}</option>)}</select></div>
            <div><Label>Co-authors</Label><div className="max-h-24 overflow-auto border rounded p-2 space-y-1">{authors.filter((a) => a._id !== f.author).map((a) => <Check2 key={a._id} checked={f.coAuthors.includes(a._id)} onChange={(v) => set('coAuthors', v ? [...f.coAuthors, a._id] : f.coAuthors.filter((x) => x !== a._id))}>{a.name.en}</Check2>)}</div></div>
            <div><Label htmlFor="ed">Assigned editor</Label><select id="ed" className={inp} value={f.editor} onChange={(e) => set('editor', e.target.value)}><option value="">—</option>{users.filter((u) => u.role !== 'contributor').map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}</select></div></fieldset></Card>
          <Card title="Flags"><fieldset disabled={ro} className="grid gap-2">{FLAGS.map(([k, l]) => <Check2 key={k} checked={f.flags[k]} onChange={(v) => set(`flags.${k}`, v)}>{l}</Check2>)}</fieldset></Card>
          <Card title="Featured image"><fieldset disabled={ro} className="space-y-3"><MediaField label="" usage="featured" value={f.featuredImage} onChange={(m) => { set('featuredImage', m); if (m && !f.image.credit && m.credit) set('image.credit', m.credit); }} />
            {f.featuredImage && <><FocalPicker img={f.featuredImage} focal={f.image.focal} onChange={(v) => set('image.focal', v)} />
              <div><Label htmlFor="img-alt">Alt text ({lang})</Label><input id="img-alt" className={inp} value={f.image.alt[lang]} onChange={(e) => set(`image.alt.${lang}`, e.target.value)} /></div>
              <div><Label htmlFor="img-cap">Caption ({lang})</Label><input id="img-cap" className={inp} value={f.image.caption[lang]} onChange={(e) => set(`image.caption.${lang}`, e.target.value)} /></div>
              <div><Label htmlFor="img-credit">Image credit</Label><input id="img-credit" className={inp} value={f.image.credit} onChange={(e) => set('image.credit', e.target.value)} /></div></>}</fieldset></Card>
          <SeoPanel f={f} set={set} lang={lang} slug={slugShown} />
        </div>
      </div>
      {preview && <Modal title={`Preview (${lang})`} onClose={() => setPreview(null)} wide><article className="max-w-3xl mx-auto"><p className="text-xs uppercase font-bold text-accent">{preview.article.category?.name}</p><h1 className="font-head text-4xl font-extrabold mt-1">{preview.article.title || '(no headline in this language)'}</h1>{preview.article.subtitle && <p className="font-serif text-xl text-slate-600 mt-2">{preview.article.subtitle}</p>}{preview.article.image && <img src={preview.article.image.lg} alt={preview.article.image.alt} className="w-full mt-4 rounded-2xl" />}<div className="prose prose-lg font-serif mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: preview.article.content }} /><p className="text-xs text-slate-400 mt-6 border-t pt-2">Canonical: {preview.seo.canonical}</p></article></Modal>}
    </div>
  );
}
