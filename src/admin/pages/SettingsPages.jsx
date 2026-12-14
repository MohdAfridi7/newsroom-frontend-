import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { adm, errMsg, setIn, getIn } from '../api.js';
import { Card, Label, Spinner, MediaField, Check2, inp, btn, btn2, useToast } from '../ui.jsx';

function useGroup(key) {
  const toast = useToast(); const qc = useQueryClient(); const [v, setV] = useState(null);
  const q = useQuery({ queryKey: ['setting', key], queryFn: () => adm.get(`/settings/${key}`).then((r) => r.data.value) });
  useEffect(() => { if (q.data) setV(q.data); }, [q.data]);
  const set = (p, x) => setV((s) => setIn(s || {}, p, x));
  const save = async () => { try { await adm.put(`/settings/${key}`, { value: v }); toast('Settings saved'); qc.invalidateQueries({ queryKey: ['setting', key] }); qc.invalidateQueries({ queryKey: ['settings'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  return { v, set, save, loading: q.isLoading, error: q.error };
}
const Bi = ({ label, name, v, set, area }) => { const T = area ? 'textarea' : 'input'; return <div><Label>{label}</Label><div className="grid sm:grid-cols-2 gap-2"><T rows={3} aria-label={`${label} (English)`} placeholder="English" className={inp} value={getIn(v, name + '.en') || ''} onChange={(e) => set(name + '.en', e.target.value)} /><T rows={3} lang="hi" aria-label={`${label} (Hindi)`} placeholder="हिन्दी" className={inp} value={getIn(v, name + '.hi') || ''} onChange={(e) => set(name + '.hi', e.target.value)} /></div></div>; };
const Txt = ({ label, name, v, set, ph }) => <div><Label>{label}</Label><input aria-label={label} className={inp} placeholder={ph} value={getIn(v, name) || ''} onChange={(e) => set(name, e.target.value)} /></div>;

export function SeoSettings() {
  const { v, set, save, loading, error } = useGroup('seo'); if (loading || (!v && !error)) return <Spinner />; if (error) return <p className="text-red-600">{errMsg(error)}</p>;
  return <div className="space-y-4 max-w-4xl"><h1 className="text-xl font-bold">Global SEO</h1>
    <Card title="Defaults (used when a page has no specific SEO)"><div className="space-y-4">
      <Bi label="Default meta title" name="defaultTitle" v={v} set={set} /><Bi label="Default meta description" name="defaultDescription" v={v} set={set} area />
      <MediaField label="Default Open Graph image" usage="general" value={v.defaultOgImage ? { secure_url: v.defaultOgImage, urls: { thumb: v.defaultOgImage } } : null} onChange={(m) => set('defaultOgImage', m ? m.urls.lg : '')} />
      <div className="flex gap-6"><Check2 checked={v.noindex} onChange={(c) => set('noindex', c)}>Default noindex</Check2><Check2 checked={v.nofollow} onChange={(c) => set('nofollow', c)}>Default nofollow</Check2></div>
      <div><Label hint="served at /robots.txt; leave empty for sensible defaults">robots.txt</Label><textarea rows={5} className={inp + ' font-mono'} value={v.robotsTxt || ''} onChange={(e) => set('robotsTxt', e.target.value)} /></div>
      <p className="text-xs text-slate-500">Canonical host / website URL is set by the backend <code>SITE_URL</code> environment variable; organization, logo and social profiles are under Settings. The XML sitemap (with hreflang alternates) is generated automatically at <code>/sitemap.xml</code>.</p>
      <button className={btn} onClick={save}>Save SEO settings</button></div></Card></div>;
}
export function SiteSettings() {
  const { v, set, save, loading, error } = useGroup('site'); if (loading || (!v && !error)) return <Spinner />; if (error) return <p className="text-red-600">{errMsg(error)}</p>;
  return <div className="space-y-4 max-w-4xl"><h1 className="text-xl font-bold">Settings</h1>
    <Card title="Publication"><div className="space-y-4"><Bi label="Site name" name="name" v={v} set={set} /><Bi label="Tagline" name="tagline" v={v} set={set} />
      <MediaField label="Logo" usage="logo" value={v.logo ? { secure_url: v.logo, urls: { thumb: v.logo } } : null} onChange={(m) => set('logo', m ? m.secure_url : '')} /><Txt label="Contact email" name="contactEmail" v={v} set={set} /></div></Card>
    <Card title="Organization (structured data)"><div className="grid sm:grid-cols-2 gap-3"><Txt label="Legal name" name="organization.legalName" v={v} set={set} /><Txt label="Phone" name="organization.phone" v={v} set={set} /><Txt label="Address" name="organization.address" v={v} set={set} /><Txt label="Founding year" name="organization.founded" v={v} set={set} /></div></Card>
    <Card title="Social profiles (shown as logo buttons in the website footer & top bar)"><div className="grid sm:grid-cols-2 gap-3">{['facebook', 'twitter', 'instagram', 'youtube', 'linkedin', 'telegram', 'whatsapp'].map((k) => <Txt key={k} label={k[0].toUpperCase() + k.slice(1) + ' URL'} name={`social.${k}`} v={v} set={set} ph="https://" />)}<Txt label="X/Twitter handle" name="social.twitterHandle" v={v} set={set} ph="@yourhandle" /></div></Card>
    <button className={btn} onClick={save}>Save settings</button></div>;
}
export function Menus() {
  const toast = useToast(); const qc = useQueryClient(); const { data, isLoading } = useQuery({ queryKey: ['menus-admin'], queryFn: () => adm.get('/menus').then((r) => r.data.items) }); const [key, setKey] = useState('header'); const [items, setItems] = useState([]);
  const cur = data?.find((m) => m.key === key);
  useEffect(() => { setItems(JSON.parse(JSON.stringify(cur?.items || []))); }, [cur?._id, key, data]); // eslint-disable-line
  if (isLoading) return <Spinner />;
  const upd = (i, p, val) => setItems((s) => s.map((it, j) => (j === i ? setIn(it, p, val) : it)));
  const save = async () => { const body = { items: items.map((it) => ({ label: { en: it.label?.en || '', hi: it.label?.hi || '' }, url: it.url || '/', newTab: !!it.newTab })) }; try { if (cur) await adm.put(`/menus/${cur._id}`, body); else await adm.post('/menus', { key, ...body }); toast('Menu saved'); qc.invalidateQueries({ queryKey: ['menus-admin'] }); qc.invalidateQueries({ queryKey: ['menus'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  const move = (i, d) => setItems((s) => { const a = [...s]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });
  return <div className="space-y-4 max-w-4xl"><h1 className="text-xl font-bold">Menus</h1><Card><div className="flex gap-2 mb-4">{[['header', 'Header (sections)'], ['footer', 'Footer — Company'], ['footer-legal', 'Footer — Legal']].map(([k, l]) => <button key={k} className={key === k ? btn : btn2} onClick={() => setKey(k)}>{l}</button>)}</div>
    <p className="text-xs text-slate-500 mb-3">URLs are language-less paths (e.g. <code>/category/sports</code>); the site adds <code>/en</code> or <code>/hi</code> automatically.</p>
    <ul className="space-y-2">{items.map((it, i) => <li key={i} className="grid grid-cols-[1fr_1fr_1.2fr_auto] gap-2 items-center"><input aria-label="Label EN" placeholder="Label (EN)" className={inp} value={it.label?.en || ''} onChange={(e) => upd(i, 'label.en', e.target.value)} /><input aria-label="Label HI" lang="hi" placeholder="लेबल (HI)" className={inp} value={it.label?.hi || ''} onChange={(e) => upd(i, 'label.hi', e.target.value)} /><input aria-label="URL" placeholder="/category/slug" className={inp} value={it.url || ''} onChange={(e) => upd(i, 'url', e.target.value)} />
      <span className="flex gap-1"><button className={btn2 + ' !px-2'} aria-label="Move up" onClick={() => move(i, -1)}>↑</button><button className={btn2 + ' !px-2'} aria-label="Move down" onClick={() => move(i, 1)}>↓</button><button className={btn2 + ' !px-2 text-red-600'} aria-label="Remove" onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 size={14} /></button></span></li>)}</ul>
    <div className="flex gap-2 mt-4"><button className={btn2} onClick={() => setItems([...items, { label: { en: '', hi: '' }, url: '/' }])}><Plus size={14} />Add item</button><button className={btn} onClick={save}>Save menu</button></div></Card></div>;
}
