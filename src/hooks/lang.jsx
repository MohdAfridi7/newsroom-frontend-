import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import S from '../i18n/strings.js';
const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);
export const prefLang = () => { try { return localStorage.getItem('lang') === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } };

export function LangLayout({ lang }) {
  const loc = useLocation(); const [alts, setAlts] = useState(null);
  const valid = lang === 'en' || lang === 'hi';
  useEffect(() => { if (!valid) return; document.documentElement.lang = lang; try { localStorage.setItem('lang', lang); } catch { /* ignore */ } }, [lang, valid]);
  const t = useCallback((k) => S[lang]?.[k] ?? S.en[k] ?? k, [lang]);
  const to = useCallback((p = '') => `/${lang}${p}`, [lang]);
  const value = useMemo(() => ({ lang, t, to, alts, setAlts, fmtDate: (d, o) => (d ? new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', o || { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d)) : '') }), [lang, t, to, alts]);
  if (!valid) return <Navigate to={`/${prefLang()}${loc.pathname}${loc.search}`} replace />;
  return <Ctx.Provider value={value}><Outlet /></Ctx.Provider>;
}
// pages declare per-language URLs (API `alternates`) so the switcher lands on the right slug
export function useAlternates(alternates) {
  const { setAlts } = useLang(); const key = alternates ? JSON.stringify(alternates) : '';
  useEffect(() => { setAlts(alternates ? Object.fromEntries(Object.entries(alternates).map(([l, u]) => { try { return [l, new URL(u).pathname]; } catch { return [l, u]; } })) : null); return () => setAlts(null); }, [key]); // eslint-disable-line
}
// Unknown top-level paths (e.g. legacy /news/slug) -> remembered language
export function LegacyRedirect() { const loc = useLocation(); return <Navigate to={`/${prefLang()}${loc.pathname === '/' ? '' : loc.pathname}${loc.search}`} replace />; }
