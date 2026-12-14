import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adm, errMsg } from '../api.js';
import { Card, Spinner, Empty, Pill, Pager, inp, btn2, useToast } from '../ui.jsx';
export default function Comments() {
  const toast = useToast(); const qc = useQueryClient(); const [status, setStatus] = useState('pending'); const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['comments', status, page], queryFn: () => adm.get('/comments', { params: { status: status || undefined, page } }).then((r) => r.data) });
  const act = async (c, s) => { try { if (s === 'delete') await adm.delete(`/comments/${c._id}`); else await adm.patch(`/comments/${c._id}`, { status: s }); toast('Done'); qc.invalidateQueries({ queryKey: ['comments'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  return <div className="space-y-4"><h1 className="text-xl font-bold">Comments</h1><Card><select aria-label="Status" className={inp + ' max-w-[10rem] mb-4'} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{['pending', 'approved', 'spam', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select>
    {isLoading ? <Spinner /> : !data.items.length ? <Empty>No comments.</Empty> : <ul className="divide-y">{data.items.map((c) => <li key={c._id} className="py-3 flex flex-wrap justify-between gap-3"><div className="min-w-0"><p className="text-sm"><b>{c.name}</b> <span className="text-slate-400">&lt;{c.email}&gt;</span> <Pill s={c.status} /></p><p className="text-sm mt-1 whitespace-pre-line">{c.body}</p><p className="text-xs text-slate-400 mt-1">on {c.article?.translations?.en?.title || '(deleted article)'} · {new Date(c.createdAt).toLocaleString()}</p></div>
      <div className="flex gap-1 items-start">{['approved', 'spam', 'rejected'].filter((s) => s !== c.status).map((s) => <button key={s} className={btn2 + ' !py-1 capitalize'} onClick={() => act(c, s)}>{s === 'approved' ? 'Approve' : s}</button>)}<button className="text-red-600 text-xs ml-1 hover:underline" onClick={() => act(c, 'delete')}>Delete</button></div></li>)}</ul>}
    <Pager page={page} pages={data?.pages} onChange={setPage} /></Card></div>;
}
