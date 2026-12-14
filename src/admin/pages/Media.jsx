import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, Copy } from 'lucide-react';
import { adm, errMsg } from '../api.js';
import { Card, Label, Spinner, Empty, Pager, Modal, inp, btn, btn2, btnDanger, useToast, confirmAsk } from '../ui.jsx';
const fmt = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB');
function Detail({ m, onClose, refresh }) {
  const toast = useToast(); const [f, setF] = useState({ alt_en: m.alt?.en || '', alt_hi: m.alt?.hi || '', caption_en: m.caption?.en || '', caption_hi: m.caption?.hi || '', credit: m.credit || '' }); const rep = useRef(); const [busy, setBusy] = useState(false);
  const run = (fn) => async () => { setBusy(true); try { await fn(); } catch (e) { toast(errMsg(e), 'err'); } finally { setBusy(false); } };
  const save = run(async () => { await adm.patch(`/media/${m._id}`, f); toast('Saved'); refresh(); });
  const replace = async (e) => { const file = e.target.files[0]; if (!file) return; await run(async () => { const fd = new FormData(); fd.append('file', file); await adm.put(`/media/${m._id}/replace`, fd); toast('Replaced (all references updated)'); refresh(); onClose(); })(); };
  const del = run(async () => {
    const { data } = await adm.get(`/media/${m._id}/usage`); const r = data.references;
    const msg = r.total ? `This file is used by ${r.articles} article(s), ${r.categories} categor(ies), ${r.authors} author(s), ${r.ads} ad(s). Deleting will remove it from all of them. Continue?` : 'Delete this file permanently (also removed from Cloudinary)?';
    if (!confirmAsk(msg)) return; await adm.delete(`/media/${m._id}`, { params: { force: r.total ? 'true' : undefined } }); toast('Deleted'); refresh(); onClose();
  });
  const copy = async () => { try { await navigator.clipboard.writeText(m.secure_url); toast('URL copied'); } catch { toast(m.secure_url); } };
  return <Modal title={m.originalName || 'Media'} onClose={onClose} wide><div className="grid md:grid-cols-2 gap-5">
    <div>{m.resource_type === 'image' ? <img src={m.urls.md} alt={m.alt?.en || ''} className="w-full rounded-xl border" /> : <video src={m.secure_url} controls className="w-full rounded" />}
      <dl className="text-xs text-slate-600 mt-3 grid grid-cols-2 gap-1"><dt>Type</dt><dd>{m.resource_type} / {m.format}</dd><dt>Dimensions</dt><dd>{m.width ? `${m.width} × ${m.height}` : '—'}</dd><dt>Size</dt><dd>{fmt(m.bytes || 0)}</dd><dt>Uploaded</dt><dd>{new Date(m.createdAt).toLocaleString()}</dd><dt>Usage</dt><dd>{m.usage}</dd></dl></div>
    <div className="space-y-3">{[['alt_en', 'Alt text (EN)'], ['alt_hi', 'Alt text (हिन्दी)'], ['caption_en', 'Caption (EN)'], ['caption_hi', 'Caption (हिन्दी)'], ['credit', 'Image credit']].map(([k, l]) => <div key={k}><Label>{l}</Label><input className={inp} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
      <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy} onClick={save}>Save details</button><button className={btn2} onClick={copy}><Copy size={14} />Copy URL</button><input ref={rep} type="file" hidden accept="image/*,video/*" onChange={replace} /><button className={btn2} disabled={busy} onClick={() => rep.current.click()}>Replace file</button><button className={btnDanger} disabled={busy} onClick={del}>Delete</button></div></div></div></Modal>;
}
export default function Media() {
  const toast = useToast(); const qc = useQueryClient(); const [q, setQ] = useState(''); const [type, setType] = useState(''); const [page, setPage] = useState(1); const [sel, setSel] = useState(null); const [usage, setUsage] = useState('general'); const [busy, setBusy] = useState(false); const file = useRef();
  const { data, isLoading } = useQuery({ queryKey: ['media', q, page, type], queryFn: () => adm.get('/media', { params: { q, page, type: type || undefined, limit: 24 } }).then((r) => r.data) });
  const refresh = () => qc.invalidateQueries({ queryKey: ['media'] });
  const up = async (files) => { if (!files.length) return; setBusy(true); const fd = new FormData(); fd.append('usage', usage); [...files].forEach((x) => fd.append('files', x)); try { const r = await adm.post('/media/upload', fd); toast(`${r.data.items.length} uploaded`); refresh(); } catch (e) { toast(errMsg(e), 'err'); } finally { setBusy(false); } };
  return <div className="space-y-4"><h1 className="text-xl font-bold">Media library</h1><Card>
    <div className="flex flex-wrap gap-2 mb-4"><input aria-label="Search media" className={inp + ' max-w-xs'} placeholder="Search file name, alt, credit…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      <select aria-label="Media type" className={inp + ' max-w-[9rem]'} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}><option value="">All types</option><option value="image">Images</option><option value="video">Videos</option></select>
      <div className="flex-1" /><select aria-label="Upload as" className={inp + ' max-w-[11rem]'} value={usage} onChange={(e) => setUsage(e.target.value)}>{['general', 'featured', 'inline', 'author', 'category', 'logo', 'advertisement'].map((u) => <option key={u} value={u}>Upload as: {u}</option>)}</select>
      <input ref={file} type="file" multiple accept="image/*,video/mp4,video/webm" hidden onChange={(e) => { up(e.target.files); e.target.value = ''; }} /><button className={btn} disabled={busy} onClick={() => file.current.click()}><Upload size={15} />{busy ? 'Uploading…' : 'Upload'}</button></div>
    {isLoading ? <Spinner /> : !data.items.length ? <Empty>No media yet. Upload images or videos (images ≤ 10 MB).</Empty> : <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">{data.items.map((m) => <button key={m._id} onClick={() => setSel(m)} className="text-left border rounded overflow-hidden hover:ring-2 ring-navy bg-white"><div className="aspect-[4/3] bg-slate-100">{m.resource_type === 'image' ? <img src={m.urls.thumb} alt={m.alt?.en || ''} loading="lazy" className="w-full h-full object-cover rounded-lg" /> : <div className="h-full grid place-items-center text-xs text-slate-500">VIDEO</div>}</div><div className="p-1.5 text-[11px]"><p className="truncate font-medium">{m.originalName}</p><p className="text-slate-500">{m.width ? `${m.width}×${m.height} · ` : ''}{fmt(m.bytes || 0)}</p><p className="text-slate-400">{new Date(m.createdAt).toLocaleDateString()}</p></div></button>)}</div>}
    <Pager page={page} pages={data?.pages} onChange={setPage} /></Card>
    {sel && <Detail m={sel} onClose={() => setSel(null)} refresh={refresh} />}</div>;
}
