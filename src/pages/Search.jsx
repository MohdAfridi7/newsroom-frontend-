import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import { Wide } from '../components/Cards.jsx';
import { Pagination } from '../components/Widgets.jsx';
import { Wrap, Loading } from '../components/Status.jsx';
import { Helmet } from 'react-helmet-async';
export default function Search() {
  const { lang, t, to } = useLang(); const [sp, setSp] = useSearchParams(); const nav = useNavigate();
  const q = sp.get('q') || '', cat = sp.get('category') || '', from = sp.get('from') || '', toD = sp.get('to') || '', page = +sp.get('page') || 1;
  const [input, setInput] = useState(q); const [deb, setDeb] = useState(''); useEffect(() => setInput(q), [q]);
  useEffect(() => { const h = setTimeout(() => setDeb(input), 250); return () => clearTimeout(h); }, [input]);
  const cats = useQuery({ queryKey: ['cats', lang], queryFn: () => pub('/categories', { lang }), staleTime: 600000 });
  const sug = useQuery({ queryKey: ['sug', deb, lang], queryFn: () => pub('/search/suggest', { q: deb, lang }), enabled: deb.length >= 2 && deb !== q });
  const res = useQuery({ queryKey: ['search', q, cat, from, toD, page, lang], queryFn: () => pub('/search', { q, lang, category: cat || undefined, from: from || undefined, to: toD || undefined, page }), enabled: !!q, placeholderData: (previousData) => previousData });
  const set = (o) => { const n = new URLSearchParams(sp); Object.entries(o).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); if (!('page' in o)) n.delete('page'); setSp(n); };
  const inp = 'border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-navy';
  return (
    <Wrap className="py-8 max-w-4xl"><Helmet><title>{q ? `${q} — ${t('search')}` : t('search')}</title><meta name="robots" content="noindex,follow" /></Helmet>
      <h1 className="font-head text-4xl font-extrabold mb-4">{t('search')}</h1>
      <form onSubmit={(e) => { e.preventDefault(); set({ q: input.trim() }); }} className="relative" role="search">
        <input autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('search')} className={`${inp} w-full text-lg`} />
        {sug.data?.suggestions?.length > 0 && input !== q && <ul className="absolute z-10 left-0 right-0 bg-white border border-rule shadow-lg" aria-label={t('suggestions')}>{sug.data.suggestions.map((s, i) => <li key={i}><button type="button" className="w-full text-left px-3 py-2 hover:bg-paper text-sm" onClick={() => (s.type === 'article' ? nav(to(`/news/${s.slug}`)) : set({ q: s.text }))}>{s.type === 'tag' ? '# ' : ''}{s.text}</button></li>)}</ul>}
      </form>
      <div className="flex flex-wrap gap-3 mt-3 text-sm">
        <select aria-label={t('allCategories')} value={cat} onChange={(e) => set({ category: e.target.value })} className={inp}><option value="">{t('allCategories')}</option>{cats.data?.categories?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <label className="flex items-center gap-1">{t('from')} <input type="date" value={from} onChange={(e) => set({ from: e.target.value })} className={inp} /></label>
        <label className="flex items-center gap-1">{t('to')} <input type="date" value={toD} onChange={(e) => set({ to: e.target.value })} className={inp} /></label>
      </div>
      <div className="mt-6">
        {!q ? null : res.isLoading ? <Loading /> : res.data?.items?.length ? <><p className="text-sm text-ink/60 mb-2">{res.data.total} — “{q}”</p>{res.data.items.map((a) => <Wide key={a.id} a={a} />)}<Pagination page={page} pages={res.data.pages} onChange={(n) => set({ page: n > 1 ? String(n) : '' })} /></> : <div className="py-16 text-center"><h2 className="font-head text-2xl font-bold">{t('noResults')}</h2><p className="text-ink/60 mt-2">{t('noResultsSub')}</p><Link to={to()} className="btn mt-4">{t('backHome')}</Link></div>}
      </div>
    </Wrap>
  );
}
