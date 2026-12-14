import { Link } from 'react-router-dom';
import { useLang } from '../hooks/lang.jsx';
import Img from './Img.jsx';
import { motion, Stagger, Item } from './motion.jsx';

export function Badge({ a, light }) {
  const { t, to } = useLang(); const f = a.flags || {};
  return (
    <span className="flex flex-wrap gap-2 items-center">
      {a.category && <Link to={to(`/category/${a.category.slug}`)} className={`kicker hover:underline ${light ? '!text-gold' : ''}`}>{a.category.name}</Link>}
      {f.breaking && <span className="text-[10px] font-bold uppercase bg-accent text-white px-1.5 py-0.5 animate-pulse">{t('breaking')}</span>}
      {f.exclusive && <span className="text-[10px] font-bold uppercase bg-gold text-ink px-1.5 py-0.5">{t('exclusive')}</span>}
      {f.sponsored && <span className="text-[10px] font-bold uppercase border border-current px-1.5 py-0.5">{t('sponsored')}</span>}
    </span>
  );
}
const useHref = () => { const { to } = useLang(); return (a) => to(`/news/${a.slug}`); };
const Meta = ({ a, light }) => { const { fmtDate, t } = useLang(); return <p className={`text-xs mt-1.5 ${light ? 'text-white/70' : 'text-ink/55'}`}>{fmtDate(a.publishedAt)} · {a.readingTime} {t('minRead')}</p>; };
const Zoom = ({ children, className = '' }) => <div className={`overflow-hidden rounded-2xl ${className}`}><div className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]">{children}</div></div>;

// 1. Hero lead — full-bleed image, text over gradient, slow settle-in zoom
export function Lead({ a }) {
  const href = useHref()(a);
  return (
    <article className="group relative isolate overflow-hidden rounded-2xl bg-navy-900 min-h-[420px] lg:min-h-[560px] flex items-end">
      <motion.div className="absolute inset-0" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}><Link to={href} tabIndex={-1} aria-hidden><Img img={a.image} fill eager sizes="(min-width:1024px) 66vw, 100vw" /></Link></motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <motion.div className="relative p-5 sm:p-8 lg:p-10 text-white max-w-3xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <Badge a={a} light />
        <h2 className="font-head text-3xl sm:text-4xl lg:text-[3.1rem] leading-[1.08] font-extrabold mt-2"><Link to={href} className="bg-gradient-to-r from-white to-white bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">{a.title}</Link></h2>
        <p className="font-serif text-base sm:text-lg text-white/85 mt-3 line-clamp-2 sm:line-clamp-3">{a.excerpt}</p><Meta a={a} light />
      </motion.div>
    </article>
  );
}
// 2. Side story: headline + thumb
export function Side({ a }) {
  const href = useHref()(a);
  return (
    <article className="group grid grid-cols-[1fr_112px] gap-4 py-3.5 border-b border-rule last:border-0">
      <div><Badge a={a} /><h3 className="font-head text-lg leading-snug font-bold mt-1 group-hover:text-navy transition-colors"><Link to={href} className="link-u">{a.title}</Link></h3><Meta a={a} /></div>
      <Link to={href} tabIndex={-1} aria-hidden><Zoom><Img img={a.image} ratio="aspect-square" sizes="112px" /></Zoom></Link>
    </article>
  );
}
// 3. Text-only headline
export function Headline({ a, size = 'text-base' }) {
  const href = useHref()(a);
  return <article className="group py-3 border-b border-rule last:border-0 flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0 transition-transform group-hover:scale-150" /><div><h3 className={`font-head ${size} font-bold leading-snug`}><Link to={href} className="link-u">{a.title}</Link></h3><Meta a={a} /></div></article>;
}
// 4. Ranked list with outlined numerals
export function Ranked({ items, dark }) {
  const mk = useHref();
  return (
    <Stagger as="ol">{items.map((a, i) => (
      <Item as="li" key={a.id} className={`group flex gap-4 py-3 border-b last:border-0 ${dark ? 'border-white/15' : 'border-rule'}`}>
        <span className="font-head text-5xl font-extrabold leading-none w-10 shrink-0 select-none transition-transform group-hover:-translate-y-1" style={{ WebkitTextStroke: `1.5px ${dark ? '#c9a24a' : '#0b2a55'}`, color: 'transparent' }}>{i + 1}</span>
        <Link to={mk(a)} className={`font-head font-bold leading-snug self-center ${dark ? 'hover:text-gold' : 'hover:text-navy'} link-u`}>{a.title}</Link>
      </Item>))}</Stagger>
  );
}
// 5. Horizontal feature
export function Wide({ a }) {
  const href = useHref()(a);
  return (
    <article className="group grid md:grid-cols-5 gap-5 py-5 border-b border-rule">
      <Link to={href} className="md:col-span-2" tabIndex={-1} aria-hidden><Zoom><Img img={a.image} sizes="(min-width:768px) 30vw, 100vw" /></Zoom></Link>
      <div className="md:col-span-3"><Badge a={a} /><h3 className="font-head text-2xl font-bold leading-tight mt-1"><Link to={href} className="link-u">{a.title}</Link></h3><p className="font-serif text-ink/75 mt-2 line-clamp-3">{a.excerpt}</p><Meta a={a} /></div>
    </article>
  );
}
// 6. Vertical tile
export function Tile({ a, ratio }) {
  const href = useHref()(a);
  return <article className="group"><Link to={href} tabIndex={-1} aria-hidden><Zoom><Img img={a.image} ratio={ratio} sizes="(min-width:1024px) 25vw, 50vw" /></Zoom></Link><div className="mt-3"><Badge a={a} /><h3 className="font-head text-lg font-bold leading-snug mt-1"><Link to={href} className="link-u">{a.title}</Link></h3><Meta a={a} /></div></article>;
}
// 7. Overlay tile (dark sections)
export function Overlay({ a, tall }) {
  const href = useHref()(a);
  return (
    <article className={`group relative isolate overflow-hidden rounded-2xl ${tall ? 'min-h-[340px] lg:min-h-full' : 'min-h-[200px]'} flex items-end bg-navy-900`}>
      <Link to={href} tabIndex={-1} aria-hidden className="absolute inset-0 transition-transform duration-[900ms] group-hover:scale-[1.06]"><Img img={a.image} fill sizes="(min-width:1024px) 40vw, 100vw" /></Link>
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />
      <div className="relative p-4 sm:p-5 text-white"><Badge a={a} light /><h3 className={`font-head font-bold leading-snug mt-1 ${tall ? 'text-2xl sm:text-3xl' : 'text-lg'}`}><Link to={href} className="link-u">{a.title}</Link></h3></div>
    </article>
  );
}
// 8. Opinion
export function Op({ a }) {
  const { to } = useLang(); const href = useHref()(a);
  return (
    <article className="group relative border border-rule bg-white p-5 pt-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <span className="absolute -top-1 left-4 font-head text-7xl leading-none text-gold/80 select-none">“</span>
      <h3 className="font-head text-xl italic font-bold leading-snug"><Link to={href} className="link-u">{a.title}</Link></h3>
      {a.author && <Link to={to(`/author/${a.author.slug}`)} className="mt-4 flex items-center gap-3">
        {a.author.photo ? <Img img={a.author.photo} ratio="aspect-square" className="!w-11 !h-11 rounded-full ring-2 ring-gold/60" sizes="44px" /> : <span className="w-11 h-11 rounded-full bg-navy/10 grid place-items-center font-head text-navy">{a.author.name[0]}</span>}
        <span><span className="block text-xs font-bold uppercase tracking-wide text-navy">{a.author.name}</span><span className="block text-[11px] text-ink/50">{a.author.designation}</span></span></Link>}
    </article>
  );
}
export const SectionTitle = ({ children, to: link, light }) => {
  const { t } = useLang();
  return (
    <div className="mb-5">
      <div className="flex items-end justify-between gap-4"><h2 className={`font-head text-2xl font-extrabold flex items-center gap-2.5 ${light ? 'text-white' : ''}`}><span className="w-2.5 h-6 bg-accent inline-block" />{children}</h2>{link && <Link to={link} className={`text-xs font-sans font-semibold hover:underline ${light ? 'text-gold' : 'text-navy'}`}>{t('viewAll')} →</Link>}</div>
      <motion.div className={`h-px mt-2 origin-left ${light ? 'bg-white/30' : 'bg-ink/80'}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
};
