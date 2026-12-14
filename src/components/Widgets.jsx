import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import { Link2, Printer, Check } from 'lucide-react';

export function AdSlot({ placement, className = '' }) {
  const { t, lang } = useLang();
  const { data } = useQuery({ queryKey: ['ads', placement], queryFn: () => pub('/ads', { placement }), staleTime: 300000 });
  const ad = data?.ads?.[0]; if (!ad) return null;
  const inner = ad.html ? <div dangerouslySetInnerHTML={{ __html: ad.html }} /> : ad.image ? <img src={ad.image.lg} alt={ad.alt || ''} className="mx-auto max-w-full rounded-2xl" loading="lazy" /> : null;
  return (
    <aside className={`text-center ${className}`} aria-label={t('advertisement')}>
      <p className="text-[10px] uppercase tracking-widest text-ink/40 mb-1">{t('advertisement')}</p>
      {ad.url ? <a href={ad.url} target="_blank" rel="noopener sponsored" onClick={() => api.post(`/public/ads/${ad.id}/click`).catch(() => {})}>{inner}</a> : inner}
    </aside>
  );
}
export function NewsletterBox() {
  const { t, lang } = useLang(); const [email, setEmail] = useState(''); const [st, setSt] = useState('idle');
  const go = async (e) => { e.preventDefault(); setSt('loading'); try { await api.post('/public/newsletter/subscribe', { email, lang }); setSt('done'); } catch { setSt('error'); } };
  return (
    <section id="newsletter" className="relative isolate overflow-hidden bg-navy text-white my-14 px-6 py-12 sm:py-14" aria-label="newsletter">
      <div className="absolute -z-10 -top-24 -right-16 w-80 h-80 rounded-full bg-accent/30 blur-3xl animate-float" /><div className="absolute -z-10 -bottom-28 -left-10 w-72 h-72 rounded-full bg-gold/20 blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
      <div className="max-w-4xl mx-auto md:flex items-center gap-10">
        <div className="md:flex-1"><p className="kicker !text-gold">{lang === 'hi' ? 'दैनिक ब्रीफिंग' : 'Daily briefing'}</p><h2 className="font-head text-3xl sm:text-4xl font-extrabold mt-1 leading-tight">{t('newsletter')}</h2><p className="text-white/70 mt-2">{t('newsletterSub')}</p></div>
        {st === 'done' ? <p className="mt-6 md:mt-0 font-semibold text-emerald-300">{t('subscribed')}</p> : (
          <form onSubmit={go} className="mt-6 md:mt-0 flex md:w-[26rem] shadow-2xl"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('emailPh')} aria-label={t('emailPh')} className="flex-1 px-4 py-3 text-ink outline-none min-w-0" /><button disabled={st === 'loading'} className="bg-accent px-5 font-semibold text-sm hover:bg-white hover:text-accent transition-colors disabled:opacity-50">{t('subscribe')}</button></form>)}
        {st === 'error' && <p className="text-red-300 text-sm mt-2">{t('error')}</p>}
      </div>
    </section>
  );
}
export function NewsletterInline() {
  const { t, lang } = useLang(); const [email, setEmail] = useState(''); const [st, setSt] = useState('idle');
  const go = async (e) => { e.preventDefault(); setSt('loading'); try { await api.post('/public/newsletter/subscribe', { email, lang }); setSt('done'); } catch { setSt('error'); } };
  if (st === 'done') return <p className="text-sm text-emerald-300">{t('subscribed')}</p>;
  return <form onSubmit={go} className="flex" aria-label="footer newsletter"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('emailPh')} aria-label={t('emailPh') + ' (footer)'} className="flex-1 min-w-0 bg-white/10 border border-white/15 px-3 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-gold" /><button disabled={st === 'loading'} className="bg-gold text-ink px-3 text-sm font-semibold hover:bg-white transition-colors disabled:opacity-50" aria-label={t('subscribe') + ' (footer)'}>→</button>{st === 'error' && <span className="sr-only">{t('error')}</span>}</form>;
}
export function Pagination({ page, pages, onChange }) {
  const { t } = useLang(); if (!pages || pages < 2) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="flex items-center justify-center gap-1 mt-8 text-sm" aria-label="pagination">
      <button className="btn-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>← {t('previous')}</button>
      {nums.map((n, i) => <span key={n} className="flex items-center">{i > 0 && n - nums[i - 1] > 1 && <span className="px-1">…</span>}<button onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined} className={`w-9 h-9 border ${n === page ? 'bg-navy text-white border-navy' : 'border-rule hover:border-navy'}`}>{n}</button></span>)}
      <button className="btn-ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('next')} →</button>
    </nav>
  );
}
export function ShareBar({ url, title }) {
  const { t } = useLang(); const [ok, setOk] = useState(false); const u = encodeURIComponent(url), ti = encodeURIComponent(title);
  const links = [['X', `https://twitter.com/intent/tweet?url=${u}&text=${ti}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`], ['WhatsApp', `https://wa.me/?text=${ti}%20${u}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`]];
  return (
    <div className="flex flex-wrap items-center gap-2 no-print" role="group" aria-label={t('share')}>
      <span className="text-xs font-bold uppercase tracking-wide mr-1">{t('share')}</span>
      {links.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer" className="btn-ghost">{n}</a>)}
      <button className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(url); } catch { /* ignore */ } setOk(true); setTimeout(() => setOk(false), 2000); }}>{ok ? <Check size={14} /> : <Link2 size={14} />}{ok ? t('copied') : t('copyLink')}</button>
      <button className="btn-ghost" onClick={() => window.print()}><Printer size={14} />{t('print')}</button>
    </div>
  );
}
