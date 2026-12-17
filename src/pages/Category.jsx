import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import Seo from '../components/Seo.jsx';
import { Lead, Wide, Ranked, SectionTitle } from '../components/Cards.jsx';
import { Pagination, AdSlot } from '../components/Widgets.jsx';
import Img from '../components/Img.jsx';
import { motion } from '../components/motion.jsx';
import { Loading, ErrorBox, NotFound, Wrap } from '../components/Status.jsx';

export default function Category() {
  const { slug } = useParams(); const { lang, t, to } = useLang(); const [sp, setSp] = useSearchParams();
  const page = +sp.get('page') || 1, sort = sp.get('sort') || 'latest';
  const meta = useQuery({ queryKey: ['cat', slug, lang], queryFn: () => pub(`/categories/${slug}`, { lang }), retry: false });
  const list = useQuery({ queryKey: ['catlist', slug, lang, page, sort], queryFn: () => pub('/articles', { lang, category: slug, page, limit: 10, sort: sort === 'views' ? 'views' : undefined }), placeholderData: (previousData) => previousData });
  if (meta.isLoading) return <Loading />; if (meta.isError) return meta.error?.response?.status === 404 ? <NotFound /> : <ErrorBox />;
  const { category, seo, featured, mostRead, relatedCategories } = meta.data; const items = list.data?.items || [];
  const set = (o) => { const n = new URLSearchParams(sp); Object.entries(o).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setSp(n); window.scrollTo({ top: 0 }); };
  return (
    <Wrap className="py-8"><Seo seo={seo} />
      <header className="relative isolate overflow-hidden rounded-2xl bg-navy-900 text-white -mx-4 sm:mx-0 mb-8 min-h-[220px] flex items-end">
        <motion.div className="absolute inset-0" initial={{ scale: 1.15, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}><Img img={category.image} fill eager sizes="100vw" /></motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/20" />
        <div className="relative p-6 sm:p-10 w-full"><nav className="text-xs text-white/70 mb-3"><Link to={to()} className="hover:underline">{t('home')}</Link> / {category.name}</nav>
          <motion.h1 className="font-head text-4xl sm:text-6xl font-extrabold" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }}>{category.name}</motion.h1>
          {category.description && <motion.p className="font-serif text-lg text-white/80 mt-2 max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{category.description}</motion.p>}</div>
      </header>
      {featured && page === 1 && sort === 'latest' && <div className="mb-8 pb-8 border-b border-rule"><Lead a={featured} /></div>}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="flex gap-2 mb-2" role="group" aria-label="Sort">{[['latest', t('sortLatest')], ['views', t('sortViews')]].map(([k, l]) => <button key={k} onClick={() => set({ sort: k === 'latest' ? '' : k, page: '' })} aria-pressed={sort === k} className={`btn-ghost ${sort === k ? '!bg-navy !text-white !border-navy' : ''}`}>{l}</button>)}</div>
          {list.isLoading ? <Loading /> : items.length ? items.map((a) => <Wide key={a.id} a={a} />) : <p className="py-10 text-ink/60">{t('noResults')}</p>}
          <Pagination page={page} pages={list.data?.pages} onChange={(n) => set({ page: n > 1 ? n : '' })} />
        </div>
        <aside className="lg:col-span-4 space-y-8"><div><SectionTitle>{t('mostRead')}</SectionTitle><Ranked items={mostRead} /></div><AdSlot placement="sidebar" />
          {relatedCategories.length > 0 && <div><SectionTitle>{t('relatedCats')}</SectionTitle><ul className="flex flex-wrap gap-2">{relatedCategories.map((c) => <li key={c.id}><Link className="btn-ghost" to={to(`/category/${c.slug}`)}>{c.name}</Link></li>)}</ul></div>}</aside>
      </div>
    </Wrap>
  );
}
