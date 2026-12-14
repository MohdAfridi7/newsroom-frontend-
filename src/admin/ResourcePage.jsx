import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { adm, errMsg, getIn, setIn } from './api.js';
import RichEditor from './RichEditor.jsx';
import { Card, Label, Spinner, Empty, Modal, MediaField, Check2, Pager, inp, btn, btn2, useToast, confirmAsk, toLocalInput, fromLocalInput } from './ui.jsx';

// Field types: text, number, check, select(options), bi (en/hi input), bi-area, bi-rich, media, datetime, url, seo, social
const SEO_KEYS = [['title', 'SEO title'], ['description', 'Meta description'], ['canonical', 'Canonical URL']];
function init(fields, item) {
  let v = {};
  for (const fl of fields) {
    const raw = item ? getIn(item, fl.name) : undefined;
    if (fl.type === 'media') v = setIn(v, fl.name, raw && typeof raw === 'object' ? raw : null);
    else if (fl.type === 'seo') { for (const l of ['en', 'hi']) { const s = raw?.[l] || {}; v = setIn(v, `${fl.name}.${l}`, { title: s.title || '', description: s.description || '', canonical: s.canonical || '', noindex: !!s.noindex, nofollow: !!s.nofollow, ogImage: s.ogImage && typeof s.ogImage === 'object' ? s.ogImage : null }); } }
    else if (fl.type === 'bi' || fl.type === 'bi-area' || fl.type === 'bi-rich') v = setIn(v, fl.name, { en: raw?.en || '', hi: raw?.hi || '' });
    else if (fl.type === 'social') v = setIn(v, fl.name, { twitter: '', facebook: '', linkedin: '', instagram: '', website: '', ...(raw || {}) });
    else if (fl.type === 'check') v = setIn(v, fl.name, raw ?? fl.default ?? false);
    else if (fl.type === 'datetime') v = setIn(v, fl.name, raw || '');
    else v = setIn(v, fl.name, raw ?? fl.default ?? (fl.type === 'number' ? 0 : ''));
  }
  return v;
}
function out(fields, v) {
  let o = {};
  for (const fl of fields) {
    let x = getIn(v, fl.name);
    if (fl.type === 'media') x = x?._id || null;
    else if (fl.type === 'datetime') x = x ? new Date(x).toISOString() : null;
    else if (fl.type === 'number') x = Number(x) || 0;
    else if (fl.type === 'seo') x = Object.fromEntries(['en', 'hi'].map((l) => [l, { ...x[l], ogImage: x[l].ogImage?._id || null }]));
    else if (fl.type === 'select' && fl.nullable && !x) x = null;
    if (x === '' && fl.optionalEmpty) continue;
    o = setIn(o, fl.name, x);
  }
  return o;
}
function FieldInput({ fl, v, set }) {
  const val = getIn(v, fl.name); const lbl = fl.label + (fl.required ? ' *' : '');
  switch (fl.type) {
    case 'bi': return <div><Label>{lbl}</Label><div className="grid sm:grid-cols-2 gap-2"><input aria-label={`${fl.label} (English)`} placeholder="English" className={inp} value={val.en} onChange={(e) => set(`${fl.name}.en`, e.target.value)} /><input aria-label={`${fl.label} (Hindi)`} placeholder="हिन्दी" lang="hi" className={inp} value={val.hi} onChange={(e) => set(`${fl.name}.hi`, e.target.value)} /></div></div>;
    case 'bi-area': return <div><Label>{lbl}</Label><div className="grid sm:grid-cols-2 gap-2"><textarea rows={4} aria-label={`${fl.label} (English)`} placeholder="English" className={inp} value={val.en} onChange={(e) => set(`${fl.name}.en`, e.target.value)} /><textarea rows={4} aria-label={`${fl.label} (Hindi)`} placeholder="हिन्दी" lang="hi" className={inp} value={val.hi} onChange={(e) => set(`${fl.name}.hi`, e.target.value)} /></div></div>;
    case 'bi-rich': return <div><Label>{lbl}</Label>{['en', 'hi'].map((l) => <div key={l} className="mb-3"><p className="text-xs font-semibold text-slate-500 mb-1">{l === 'en' ? 'English' : 'हिन्दी'}</p><RichEditor lang={l} value={val[l]} onChange={(h) => set(`${fl.name}.${l}`, h)} /></div>)}</div>;
    case 'check': return <Check2 checked={val} onChange={(c) => set(fl.name, c)}>{fl.label}</Check2>;
    case 'select': return <div><Label>{lbl}</Label><select aria-label={fl.label} className={inp} value={val || ''} onChange={(e) => set(fl.name, e.target.value)}>{fl.nullable && <option value="">—</option>}{(fl.options || []).map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}</select></div>;
    case 'media': return <MediaField label={fl.label} usage={fl.usage} value={val} onChange={(m) => set(fl.name, m)} />;
    case 'datetime': return <div><Label>{lbl}</Label><input type="datetime-local" aria-label={fl.label} className={inp} value={toLocalInput(val)} onChange={(e) => set(fl.name, fromLocalInput(e.target.value) || '')} /></div>;
    case 'social': return <div><Label>{lbl}</Label><div className="grid sm:grid-cols-2 gap-2">{Object.keys(val).map((k) => <input key={k} aria-label={k} placeholder={k} className={inp} value={val[k] || ''} onChange={(e) => set(`${fl.name}.${k}`, e.target.value)} />)}</div></div>;
    case 'seo': return <details className="border rounded p-3"><summary className="cursor-pointer text-sm font-semibold">{fl.label}</summary><div className="grid lg:grid-cols-2 gap-4 mt-3">{['en', 'hi'].map((l) => <div key={l} className="space-y-2"><p className="text-xs font-bold text-slate-500">{l === 'en' ? 'English' : 'हिन्दी'}</p>
      {SEO_KEYS.map(([k, n]) => <div key={k}><Label>{n}</Label>{k === 'description' ? <textarea rows={2} className={inp} value={val[l][k]} onChange={(e) => set(`${fl.name}.${l}.${k}`, e.target.value)} /> : <input className={inp} value={val[l][k]} onChange={(e) => set(`${fl.name}.${l}.${k}`, e.target.value)} />}</div>)}
      <MediaField label="Open Graph image" usage="general" value={val[l].ogImage} onChange={(m) => set(`${fl.name}.${l}.ogImage`, m)} /><div className="flex gap-4"><Check2 checked={val[l].noindex} onChange={(c) => set(`${fl.name}.${l}.noindex`, c)}>noindex</Check2><Check2 checked={val[l].nofollow} onChange={(c) => set(`${fl.name}.${l}.nofollow`, c)}>nofollow</Check2></div></div>)}</div></details>;
    default: return <div><Label>{lbl}</Label><input aria-label={fl.label} type={fl.type === 'number' ? 'number' : fl.type === 'url' ? 'url' : fl.type === 'email' ? 'email' : fl.type === 'password' ? 'password' : 'text'} className={inp} value={val ?? ''} onChange={(e) => set(fl.name, e.target.value)} /></div>;
  }
}
export default function ResourcePage({ title, path, columns, fields, searchable = true, rowActions, canCreate = true, singular }) {
  const toast = useToast(); const qc = useQueryClient(); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [edit, setEdit] = useState(null); const [form, setForm] = useState({}); const [busy, setBusy] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: [path, q, page], queryFn: () => adm.get('/' + path, { params: { q: q || undefined, page, limit: 20 } }).then((r) => r.data) });
  const open = (item) => { setEdit(item || {}); setForm(init(fields, item)); };
  const set = (p, v) => setForm((s) => setIn(s, p, v));
  const save = async (e) => { e.preventDefault(); setBusy(true); try { const body = out(fields, form); if (edit._id) await adm.put(`/${path}/${edit._id}`, body); else await adm.post('/' + path, body); toast('Saved'); setEdit(null); qc.invalidateQueries({ queryKey: [path] }); qc.invalidateQueries({ queryKey: ['lookups'] }); } catch (x) { toast(errMsg(x), 'err'); } finally { setBusy(false); } };
  const del = async (it) => { if (!confirmAsk('Delete this item?')) return; try { await adm.delete(`/${path}/${it._id}`); toast('Deleted'); qc.invalidateQueries({ queryKey: [path] }); } catch (x) { toast(errMsg(x), 'err'); } };
  return (
    <div className="space-y-4"><div className="flex items-center justify-between"><h1 className="text-xl font-bold">{title}</h1>{canCreate && <button className={btn} onClick={() => open(null)}><Plus size={16} />New {singular || title.toLowerCase().replace(/s$/, '')}</button>}</div>
      <Card>{searchable && <input aria-label="Search" className={inp + ' max-w-xs mb-4'} placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />}
        {isLoading ? <Spinner /> : !data.items.length ? <Empty /> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500 border-b">{columns.map((c) => <th key={c.label} className="py-2 pr-3">{c.label}</th>)}<th /></tr></thead>
          <tbody>{data.items.map((it) => <tr key={it._id} className="border-b last:border-0 hover:bg-slate-50">{columns.map((c) => <td key={c.label} className="py-2.5 pr-3">{c.render(it)}</td>)}<td className="text-right whitespace-nowrap">{rowActions?.(it, () => qc.invalidateQueries({ queryKey: [path] }))}<button className={btn2 + ' !py-1 ml-1'} onClick={() => open(it)}>Edit</button><button className="ml-2 text-red-600 text-xs hover:underline" onClick={() => del(it)}>Delete</button></td></tr>)}</tbody></table></div>}
        <Pager page={page} pages={data?.pages} onChange={setPage} /></Card>
      {edit && <Modal title={`${edit._id ? 'Edit' : 'New'} ${singular || title.toLowerCase().replace(/s$/, '')}`} onClose={() => setEdit(null)} wide><form onSubmit={save} className="space-y-4">{fields.map((fl) => <FieldInput key={fl.name} fl={fl} v={form} set={set} />)}<div className="flex justify-end gap-2 pt-2 border-t"><button type="button" className={btn2} onClick={() => setEdit(null)}>Cancel</button><button className={btn} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div></form></Modal>}
    </div>
  );
}
