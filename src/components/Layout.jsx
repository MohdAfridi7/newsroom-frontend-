import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Menu, X, ArrowUp } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import { LANGS } from '../i18n/strings.js';
import { AdSlot } from './Widgets.jsx';
import SocialLinks from './Social.jsx';
import { motion, MotionRoot } from './motion.jsx';
import { NewsletterInline } from './Widgets.jsx';

const useSite = () => useQuery({ queryKey: ['settings'], queryFn: () => pub('/settings'), staleTime: 600000 });
const useMenus = () => useQuery({ queryKey: ['menus'], queryFn: () => pub('/menus'), staleTime: 600000 });

const externalMenuUrl = (url = '') => /^(https?:|mailto:|tel:)/i.test(url);
function MenuDestination({ item, lang, className = '', children }) {
  const url = item?.url || '';
  const label = children ?? item?.label?.[lang] ?? item?.label?.en ?? '';
  const target = item?.newTab ? '_blank' : undefined;
  const rel = target ? 'noopener noreferrer' : undefined;
  if (externalMenuUrl(url)) return <a href={url} target={target} rel={rel} className={className}>{label}</a>;
  const to = /^\/(en|hi)(\/|$)/.test(url) ? url : (url.startsWith('/') ? `/${lang}${url}` : `/${lang}/${url}`);
  return <Link to={to} target={target} rel={rel} className={className}>{label}</Link>;
}


function Ticker() {
  const { lang, t } = useLang();
  const { data } = useQuery({ queryKey: ['breaking', lang], queryFn: () => pub('/breaking', { lang }), refetchInterval: 60000 });
  const items = data?.items || []; if (!items.length) return null;
  const row = (k) => items.map((b) => <span key={k + b.id} className="mx-8 inline-flex items-center gap-8">{b.url ? (/^https?:\/\//i.test(b.url) ? <a href={b.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{b.text}</a> : <Link to={b.url} className="hover:underline">{b.text}</Link>) : b.text}<span className="text-white/40">◆</span></span>);
  return (
    <div className="bg-accent text-white text-sm flex items-center overflow-hidden" role="region" aria-label={t('breaking')}>
      <span className="bg-ink px-3 py-2 font-bold uppercase tracking-wider text-xs shrink-0 z-10 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent animate-ping absolute opacity-75" /><span className="w-2 h-2 rounded-full bg-accent relative" />{t('breaking')}</span>
      <div className="overflow-hidden flex-1"><div className="ticker-track whitespace-nowrap inline-block py-2">{row('a')}{row('b')}</div></div>
    </div>
  );
}
function LangSwitch() {
  const { lang, alts } = useLang(); const loc = useLocation();
  const target = (l) => (alts?.[l] ? alts[l] : loc.pathname.replace(/^\/(en|hi)/, `/${l}`)) + (alts ? '' : loc.search);
  return (
    <div className="flex bg-white/10 rounded-full p-0.5 text-xs font-semibold" role="group" aria-label="Language">
      {Object.entries(LANGS).map(([l, n]) => (
        <Link key={l} to={target(l)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} className={`relative px-3 py-1 rounded-full ${l === lang ? 'text-navy' : 'text-white/80 hover:text-white'}`}>
          {l === lang && <motion.span layoutId="lang-pill" className="absolute inset-0 bg-white rounded-full" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}<span className="relative">{n}</span>
        </Link>))}
    </div>
  );
}
export function Header() {
  const { lang, t, to, fmtDate } = useLang(); const nav = useNavigate(); const [q, setQ] = useState(''); const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  const menus = useMenus(); const site = useSite(); const loc = useLocation();


useEffect(() => {
  const COMPACT_AT = 180;
  const EXPAND_AT = 20;

  let compact = window.scrollY >= COMPACT_AT;
  let frameId = null;

  setScrolled(compact);

  const handleScroll = () => {
    if (frameId !== null) return;

    frameId = window.requestAnimationFrame(() => {
      frameId = null;

      const currentY = window.scrollY;

      if (!compact && currentY >= COMPACT_AT) {
        compact = true;
        setScrolled(true);
      } else if (compact && currentY <= EXPAND_AT) {
        compact = false;
        setScrolled(false);
      }
    });
  };

  window.addEventListener("scroll", handleScroll, {
    passive: true,
  });

  return () => {
    window.removeEventListener("scroll", handleScroll);

    if (frameId !== null) {
      window.cancelAnimationFrame(frameId);
    }
  };
}, []);


  useEffect(() => setOpen(false), [loc.pathname]);
  const items = menus.data?.menus?.header || []; const s = site.data?.site || {}; const name = s.name?.[lang] || 'The Newsroom';
  const submit = (e) => { e.preventDefault(); if (q.trim()) { nav(to(`/search?q=${encodeURIComponent(q.trim())}`)); setOpen(false); } };
  const link = (m) => `/${lang}${m.url}`;
  return (
    <header className={`news-header sticky top-0 z-40 bg-paper shadow-[0_1px_0_rgba(0,0,0,.08)] ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-top bg-navy-900 text-white/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between gap-3">
          <time dateTime={new Date().toISOString()} className="truncate">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time>
          <div className="flex items-center gap-4"><SocialLinks size="sm" social={s.social} className="hidden md:flex" /><Link to={to('/page/advertise')} className="hidden lg:inline hover:text-white">{lang === 'hi' ? 'विज्ञापन' : 'Advertise'}</Link><LangSwitch /></div>
        </div>
      </div>
      <div className="header-brand-row max-w-7xl mx-auto px-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center gap-3"><button className="lg:hidden p-1" onClick={() => setOpen(!open)} aria-label={t('menu')} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
          <form onSubmit={submit} className="hidden sm:flex items-center border-b border-ink/30 focus-within:border-navy transition-colors group" role="search"><button aria-label={t('search')} className="text-ink/60 group-focus-within:text-navy"><Search size={17} /></button><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('search')} className="bg-transparent outline-none text-sm py-1.5 px-2 w-28 focus:w-52 transition-all duration-300" /></form></div>
        <Link to={to()} aria-label={name} className="justify-self-center text-center min-w-0">
          {s.logo ? <img src={s.logo} alt={name} className="header-brand-image h-9 sm:h-11 max-w-[42vw] object-contain mx-auto" /> : <span className="header-brand-text font-head font-extrabold tracking-tight text-navy block leading-none text-2xl sm:text-4xl">{name}</span>}
          {s.tagline?.[lang] && <span className="header-tagline hidden sm:block text-[10px] uppercase tracking-[0.3em] text-ink/50 mt-1.5">{s.tagline[lang]}</span>}
        </Link>
        <div className="justify-self-end flex items-center gap-2"><Link to={to('/search')} className="sm:hidden p-1" aria-label={t('search')}><Search size={20} /></Link><Link to={`${to()}#newsletter`} className="hidden md:inline-flex btn !rounded-full !py-1.5 !text-xs">{t('subscribe')}</Link></div>
      </div>
      <nav className="border-y-2 border-ink/90 hidden lg:block" aria-label="Main"><ul className="max-w-7xl mx-auto px-4 flex justify-center gap-7 text-[13px] font-semibold uppercase tracking-wide overflow-x-auto">
        {[{ url: '', label: { en: t('home'), hi: t('home') } }, ...items].map((m, i) => (
          <li key={i}>
            {m.children?.length ? <details className="relative">
              <summary className="list-none cursor-pointer py-2.5 whitespace-nowrap hover:text-navy">{m.label?.[lang] || m.label?.en}</summary>
              <ul className="absolute left-0 top-full z-50 min-w-48 bg-white shadow-xl border border-rule py-2 normal-case tracking-normal">
                {m.children.map((child, j) => <li key={j}><MenuDestination item={child} lang={lang} className="block px-4 py-2 hover:bg-paper hover:text-navy" /></li>)}
              </ul>
            </details> : externalMenuUrl(m.url) ?
              <MenuDestination item={m} lang={lang} className="relative block py-2.5 whitespace-nowrap transition-colors hover:text-navy" /> :
              <NavLink end={!m.url} to={link(m)} target={m.newTab ? '_blank' : undefined} rel={m.newTab ? 'noopener noreferrer' : undefined} className={({ isActive }) => `relative block py-2.5 whitespace-nowrap transition-colors ${isActive ? 'text-accent' : 'hover:text-navy'}`}>
                {({ isActive }) => <>{m.label?.[lang] || m.label?.en}{isActive && <motion.span className="absolute left-0 right-0 -bottom-[2px] h-[3px] bg-accent" />}</>}
              </NavLink>}
          </li>))}
      </ul></nav>
      <AnimatePresence>{open && <motion.nav key="drawer" className="lg:hidden border-t border-rule bg-paper overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} aria-label="Mobile">
        <form onSubmit={submit} className="p-3 border-b border-rule flex" role="search"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('search')} className="flex-1 border border-rule px-3 py-2 text-sm" /><button className="btn" aria-label={t('search')}><Search size={16} /></button></form>
        <ul className="max-h-[60vh] overflow-auto">{[{ url: '', label: { en: t('home'), hi: t('home') } }, ...items].map((m, i) => <li key={i} className="border-b border-rule">
          {m.children?.length ? <details><summary className="px-4 py-3 font-semibold cursor-pointer">{m.label?.[lang] || m.label?.en}</summary><ul className="bg-white/60">{m.children.map((child, j) => <li key={j}><MenuDestination item={child} lang={lang} className="block px-7 py-2.5 text-sm" /></li>)}</ul></details> :
            <MenuDestination item={m} lang={lang} className="block px-4 py-3 font-semibold" />}
        </li>)}<li className="p-3 bg-navy-900"><LangSwitch /></li></ul>
      </motion.nav>}</AnimatePresence>
      <div className="header-ticker overflow-hidden"><Ticker /></div>
    </header>
  );
}
export function Footer() {
  const { lang, t, to } = useLang(); const menus = useMenus().data?.menus || {}; const s = useSite().data?.site || {}; const name = s.name?.[lang] || 'The Newsroom';
  const col = (title, items) => items?.length > 0 && <nav aria-label={title}><h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-gold mb-4">{title}</h3><ul className="space-y-2.5 text-sm">{items.map((m, i) => <li key={i}><MenuDestination item={m} lang={lang} className="text-white/70 hover:text-white hover:pl-1 transition-all inline-block" /></li>)}</ul></nav>;
  return (
    <footer className="bg-navy-900 text-white/80 mt-16 relative overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-accent via-gold to-navy-700 bg-[length:200%_100%] animate-shimmer" />
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div><Link to={to()} className="font-head text-4xl font-extrabold text-white block leading-none">{name}</Link><p className="mt-3 text-sm max-w-xs text-white/65">{s.tagline?.[lang] || t('aboutUs')}</p>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-gold">{t('follow')}</p><SocialLinks social={s.social} className="mt-3" />
            {s.contactEmail && <a href={`mailto:${s.contactEmail}`} className="mt-5 inline-block text-sm text-white/70 hover:text-white underline underline-offset-4">{s.contactEmail}</a>}</div>
          {col(t('sections'), menus.header)}
          {col(name, menus.footer)}
          <div>{col(lang === 'hi' ? 'कानूनी' : 'Legal', menus['footer-legal'])}<div className="mt-8"><h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-gold mb-3">{t('newsletter')}</h3><NewsletterInline /></div></div>
        </div>
        <div className="mt-10 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50"><span>© {new Date().getFullYear()} {s.organization?.legalName || name}. {t('rights')}</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 hover:text-white" aria-label="Back to top"><ArrowUp size={14} />{lang === 'hi' ? 'ऊपर जाएँ' : 'Back to top'}</button></div>
      </div>
    </footer>
  );
}
export default function Layout() {
  const loc = useLocation();
  return (
    <MotionRoot><div className="min-h-screen flex flex-col"><Header /><div className="max-w-7xl mx-auto px-4 w-full pt-3"><AdSlot placement="header" /></div>
      <motion.main key={loc.pathname} className="flex-1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}><Outlet /></motion.main><Footer /></div></MotionRoot>
  );
}
