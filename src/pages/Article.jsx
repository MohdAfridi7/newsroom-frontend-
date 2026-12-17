import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api, pub } from '../api/client.js';
import { useLang, useAlternates } from '../hooks/lang.jsx';
import { LANGS } from '../i18n/strings.js';
import Seo from '../components/Seo.jsx';
import Img from '../components/Img.jsx';
import { Badge, Tile, Ranked, SectionTitle } from '../components/Cards.jsx';
import { ShareBar, AdSlot } from '../components/Widgets.jsx';
import { Loading, ErrorBox, NotFound, Wrap } from '../components/Status.jsx';
import { motion, Reveal } from '../components/motion.jsx';
import { useScroll, useSpring } from 'framer-motion';

function ReadingProgress() { const { scrollYProgress } = useScroll(); const x = useSpring(scrollYProgress, { stiffness: 120, damping: 28 }); return <motion.div style={{ scaleX: x }} className="fixed top-0 left-0 right-0 h-1 bg-accent origin-left z-[60] no-print" aria-hidden />; }

function Unavailable({ err }) {
  const { t, lang } = useLang(); const d = err.response.data; useAlternates(null);
  return (
    <Wrap className="py-20 text-center max-w-2xl"><p className="kicker">{LANGS[lang]}</p><h1 className="font-head text-3xl font-extrabold mt-2">{t('transTitle')}</h1><p className="mt-3 text-ink/70">{t('transSub')}</p>
      <div className="mt-6 flex gap-3 justify-center">{(d.availableLangs || []).map((l) => <Link key={l} to={d.alternates[l]} className="btn" hrefLang={l}>{t('readIn')} {LANGS[l]}</Link>)}</div></Wrap>
  );
}
function Comments({ id }) {
  const { t } = useLang(); const [f, setF] = useState({ name: '', email: '', body: '' }); const [st, setSt] = useState('idle');
  const { data } = useQuery({ queryKey: ['comments', id], queryFn: () => pub(`/articles/${id}/comments`) });
  const send = async (e) => { e.preventDefault(); setSt('loading'); try { await api.post(`/public/articles/${id}/comments`, f); setSt('done'); setF({ name: '', email: '', body: '' }); } catch { setSt('error'); } };
  const inp = 'border border-rule px-3 py-2 w-full bg-white focus:border-navy outline-none';
  return (
    <section className="mt-10 no-print" aria-label={t('comments')}><SectionTitle>{t('comments')} ({data?.comments?.length || 0})</SectionTitle>
      {data?.comments?.length ? data.comments.map((c) => <div key={c.id} className="py-3 border-b border-rule"><p className="text-sm font-bold">{c.name}</p><p className="font-serif mt-1 whitespace-pre-line">{c.body}</p></div>) : <p className="text-ink/50 text-sm">{t('noComments')}</p>}
      <form onSubmit={send} className="mt-6 grid gap-3 max-w-xl"><h3 className="font-sans font-bold">{t('leaveComment')}</h3>
        <input required className={inp} placeholder={t('name')} aria-label={t('name')} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input required type="email" className={inp} placeholder={t('emailPh')} aria-label={t('emailPh')} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <textarea required minLength={2} rows={4} className={inp} placeholder={t('comment')} aria-label={t('comment')} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
        <button className="btn w-fit" disabled={st === 'loading'}>{t('submit')}</button>{st === 'done' && <p className="text-green-700 text-sm">{t('commentPending')}</p>}{st === 'error' && <p className="text-accent text-sm">{t('error')}</p>}
      </form></section>
  );
}
export default function Article() {
  const { slug } = useParams(); const { lang, t, to, fmtDate } = useLang();
  const q = useQuery({ queryKey: ['article', slug, lang], queryFn: () => pub(`/articles/${slug}`, { lang }), retry: false });
  const pop = useQuery({ queryKey: ['popular', lang], queryFn: () => pub('/articles', { lang, sort: 'views', limit: 5 }), staleTime: 300000 });
  useAlternates(q.data?.article?.alternates);
  const id = q.data?.article?.id;
  useEffect(() => { if (id) { const k = 'v_' + id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* ignore */ } api.post(`/public/articles/${id}/view`).catch(() => {}); } }, [id]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [slug]);
  useEffect(() => {
    const fallback = q.data?.article?.image?.fallback;
    const container = document.querySelector('.article-body');
    if (!fallback || !container) return undefined;
    const images = [...container.querySelectorAll('img')];
    const handleError = (event) => {
      if (event.currentTarget.src !== fallback) {
        event.currentTarget.removeAttribute('srcset');
        event.currentTarget.src = fallback;
      }
    };
    images.forEach((img) => img.addEventListener('error', handleError));
    return () => images.forEach((img) => img.removeEventListener('error', handleError));
  }, [q.data?.article?.content, q.data?.article?.image?.fallback]);
  if (q.isLoading) return <Loading />;
  if (q.isError) { const r = q.error?.response; if (r?.data?.code === 'TRANSLATION_UNAVAILABLE') return <Unavailable err={q.error} />; return r?.status === 404 ? <NotFound /> : <ErrorBox />; }
  const { article: a, seo, related, prev, next } = q.data; const url = seo.canonical;
  return (
    <Wrap className="py-8"><Seo seo={seo} /><ReadingProgress />
      <div className="grid lg:grid-cols-12 gap-10">
        <article className="lg:col-span-8">
          <nav className="text-xs text-ink/60 mb-3" aria-label="Breadcrumb"><Link to={to()} className="hover:underline">{t('home')}</Link>{a.category && <> / <Link to={to(`/category/${a.category.slug}`)} className="hover:underline">{a.category.name}</Link></>}</nav>
          <Badge a={a} />
          <h1 className="font-head text-3xl sm:text-5xl font-extrabold leading-[1.1] mt-2">{a.title}</h1>
          {a.subtitle && <p className="font-serif text-xl text-ink/75 mt-3">{a.subtitle}</p>}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm py-4 my-4 border-y border-rule">
            {a.author && <span className="flex items-center gap-2">{a.author.photo && <Img img={a.author.photo} ratio="aspect-square" className="!w-9 !h-9 rounded-full" sizes="36px" />}<span>{t('by')} <Link to={to(`/author/${a.author.slug}`)} className="font-bold text-navy hover:underline">{a.author.name}</Link>{a.coAuthors.map((c) => <span key={c.id}>, <Link to={to(`/author/${c.slug}`)} className="font-bold text-navy hover:underline">{c.name}</Link></span>)}</span></span>}
            <time dateTime={a.publishedAt} className="text-ink/70">{fmtDate(a.publishedAt, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
            {new Date(a.updatedAt) - new Date(a.publishedAt) > 6e4 && <span className="text-ink/60">{t('updated')}: {fmtDate(a.updatedAt)}</span>}
            <span className="text-ink/60">{a.readingTime} {t('minRead')}</span>
          </div>
          <ShareBar url={url} title={a.title} />
          {a.image && <motion.figure className="my-6 -mx-4 sm:mx-0" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}><div className="overflow-hidden"><Img img={a.image} ratio="aspect-[16/9]" sizes="(min-width:1024px) 66vw, 100vw" eager /></div><figcaption className="text-xs text-ink/60 mt-2 flex justify-between gap-4"><span>{a.image.caption}</span>{a.image.credit && <span className="shrink-0">{t('credit')}: {a.image.credit}</span>}</figcaption></motion.figure>}
          <AdSlot placement="article-top" className="my-4" />
          <div className="article-body drop-cap prose prose-lg max-w-none font-serif prose-headings:font-head prose-a:text-navy prose-img:my-4" dangerouslySetInnerHTML={{ __html: a.content }} />
          <AdSlot placement="article-bottom" className="my-6" />
          {a.tags?.length > 0 && <div className="mt-8 flex flex-wrap gap-2 items-center"><span className="text-xs font-bold uppercase">{t('tags')}</span>{a.tags.map((tg) => <Link key={tg} to={to(`/search?q=${encodeURIComponent(tg)}`)} className="btn-ghost">#{tg}</Link>)}</div>}
          <div className="mt-8"><ShareBar url={url} title={a.title} /></div>
          <nav className="grid sm:grid-cols-2 gap-4 mt-10 border-t-2 border-ink pt-4 no-print" aria-label="Previous and next">
            {prev ? <Link to={to(`/news/${prev.slug}`)} className="group"><span className="kicker">← {t('previous')}</span><p className="font-head font-bold group-hover:underline">{prev.title}</p></Link> : <span />}
            {next && <Link to={to(`/news/${next.slug}`)} className="group sm:text-right"><span className="kicker">{t('next')} →</span><p className="font-head font-bold group-hover:underline">{next.title}</p></Link>}
          </nav>
          <Comments id={a.id} />
        </article>
        <aside className="lg:col-span-4 space-y-8 no-print"><AdSlot placement="sidebar" /><div><SectionTitle>{t('popular')}</SectionTitle><Ranked items={pop.data?.items || []} /></div></aside>
      </div>
      {related.length > 0 && <section className="mt-12 no-print"><SectionTitle>{t('related')}</SectionTitle><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{related.slice(0, 3).map((r) => <Tile key={r.id} a={r} ratio="aspect-[3/2]" />)}</div></section>}
    </Wrap>
  );
}
