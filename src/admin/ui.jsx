import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, X, Search, Check } from 'lucide-react';
import { adm, errMsg } from './api.js';

export const inp = 'w-full border border-slate-300 bg-white px-3 py-2 text-sm rounded outline-none focus:border-navy focus:ring-1 focus:ring-navy';
export const btn = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded bg-navy text-white hover:bg-navy-700 disabled:opacity-50 transition-colors';
export const btn2 = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50';
export const btnDanger = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50';

const ToastCtx = createContext(() => {}); export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((msg, type = 'ok') => { const id = Math.random(); setList((l) => [...l, { id, msg, type }]); setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4500); }, []);
  return <ToastCtx.Provider value={push}>{children}<div className="fixed bottom-4 right-4 z-[100] space-y-2" role="status" aria-live="polite">{list.map((t) => <div key={t.id} className={`px-4 py-2 rounded shadow-lg text-sm text-white max-w-sm ${t.type === 'err' ? 'bg-red-600' : 'bg-emerald-600'}`}>{t.msg}</div>)}</div></ToastCtx.Provider>;
}
export const Label = ({ children, hint, htmlFor }) => <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-600 mb-1">{children}{hint && <span className="font-normal text-slate-400 ml-1">{hint}</span>}</label>;
export const Card = ({ title, children, actions, className = '' }) => <section className={`bg-white border border-slate-200 rounded-lg ${className}`}>{(title || actions) && <header className="flex items-center justify-between px-4 py-3 border-b border-slate-100"><h3 className="font-sans text-sm font-bold text-slate-800">{title}</h3>{actions}</header>}<div className="p-4">{children}</div></section>;
export const Spinner = () => <div className="p-10 text-center text-slate-400 text-sm" role="status">Loading…</div>;
export const Empty = ({ children = 'Nothing here yet.' }) => <div className="p-10 text-center text-slate-400 text-sm">{children}</div>;
const STATUS = { published: 'bg-emerald-100 text-emerald-800', draft: 'bg-slate-100 text-slate-700', pending_review: 'bg-amber-100 text-amber-800', approved: 'bg-blue-100 text-blue-800', scheduled: 'bg-purple-100 text-purple-800', unpublished: 'bg-orange-100 text-orange-800', archived: 'bg-slate-200 text-slate-500', approved_c: '', pending: 'bg-amber-100 text-amber-800', spam: 'bg-red-100 text-red-700', rejected: 'bg-red-100 text-red-700', reviewed: 'bg-emerald-100 text-emerald-800', missing: 'bg-slate-100 text-slate-500' };
export const Pill = ({ s }) => <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${STATUS[s] || 'bg-slate-100 text-slate-700'}`}>{String(s).replace('_', ' ')}</span>;
export function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className={`bg-white rounded-lg shadow-xl w-full ${wide ? 'max-w-5xl' : 'max-w-2xl'} max-h-[90vh] flex flex-col`}><header className="flex justify-between items-center px-5 py-3 border-b"><h2 className="font-sans font-bold">{title}</h2><button onClick={onClose} aria-label="Close"><X size={18} /></button></header><div className="p-5 overflow-auto">{children}</div></div></div>;
}
export const Pager = ({ page, pages, onChange }) => pages > 1 ? <div className="flex items-center justify-end gap-2 text-sm mt-3"><button className={btn2} disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button><span>{page} / {pages}</span><button className={btn2} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button></div> : null;
export const confirmAsk = (m) => window.confirm(m);
export const toLocalInput = (d) => { if (!d) return ''; const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
export const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);

// ---- Media picker / uploader ----
export function MediaPicker({ onSelect, onClose, type = 'image', usage = 'general' }) {
  const qc = useQueryClient(); const toast = useToast(); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [busy, setBusy] = useState(false); const file = useRef();
  const { data, isLoading } = useQuery({ queryKey: ['media', q, page, type], queryFn: () => adm.get('/media', { params: { q, page, type: type || undefined, limit: 18 } }).then((r) => r.data) });
  const up = async (files) => {
    if (!files.length) return; setBusy(true); const fd = new FormData(); fd.append('usage', usage); [...files].forEach((f) => fd.append('files', f));
    try { const r = await adm.post('/media/upload', fd); toast(`${r.data.items.length} file(s) uploaded`); qc.invalidateQueries({ queryKey: ['media'] }); if (r.data.items.length === 1 && onSelect) onSelect(r.data.items[0]); } catch (e) { toast(errMsg(e), 'err'); } finally { setBusy(false); }
  };
  return (
    <Modal title="Media library" onClose={onClose} wide>
      <div className="flex gap-2 mb-4"><div className="relative flex-1"><Search size={14} className="absolute left-2.5 top-3 text-slate-400" /><input aria-label="Search media" className={inp + ' pl-8'} placeholder="Search media…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
        <input ref={file} type="file" multiple accept="image/*,video/mp4,video/webm" hidden onChange={(e) => { up(e.target.files); e.target.value = ''; }} /><button className={btn} disabled={busy} onClick={() => file.current.click()}><Upload size={14} />{busy ? 'Uploading…' : 'Upload'}</button></div>
      {isLoading ? <Spinner /> : !data.items.length ? <Empty>No media. Upload a file to begin.</Empty> : <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">{data.items.map((m) => <button key={m._id} onClick={() => onSelect(m)} className="group text-left border rounded overflow-hidden hover:ring-2 ring-navy" title={m.originalName}><div className="aspect-square bg-slate-100">{m.resource_type === 'image' ? <img src={m.urls.thumb} alt={m.alt?.en || ''} className="w-full h-full object-cover rounded-lg" loading="lazy" /> : <div className="grid place-items-center h-full text-xs text-slate-500">VIDEO</div>}</div><p className="text-[10px] truncate px-1 py-0.5">{m.originalName}</p></button>)}</div>}
      <Pager page={page} pages={data?.pages} onChange={setPage} />
    </Modal>
  );
}
// Single media field: shows preview, choose/remove. value = media object | null
export function MediaField({ value, onChange, usage, label = 'Image' }) {
  const [open, setOpen] = useState(false);
  return <div><Label>{label}</Label>{value ? <div className="flex gap-3 items-center"><img src={value.urls?.thumb || value.secure_url} alt="" className="w-24 h-16 object-cover rounded-xl border" /><div className="flex gap-2"><button type="button" className={btn2} onClick={() => setOpen(true)}>Replace</button><button type="button" className={btn2} onClick={() => onChange(null)}>Remove</button></div></div> : <button type="button" className={btn2} onClick={() => setOpen(true)}>Choose image</button>}
    {open && <MediaPicker usage={usage} onClose={() => setOpen(false)} onSelect={(m) => { onChange(m); setOpen(false); }} />}</div>;
}
export const Check2 = ({ checked, onChange, children }) => <label className="inline-flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} className="accent-navy w-4 h-4" />{children}</label>;
