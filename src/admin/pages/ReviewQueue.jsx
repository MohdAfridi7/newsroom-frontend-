import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { adm, errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Card, Spinner, Empty, Pill, btn, btn2, useToast } from '../ui.jsx';
export default function ReviewQueue() {
  const { can } = useAuth(); const toast = useToast(); const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['review'], queryFn: () => adm.get('/articles/review-queue').then((r) => r.data.items) });
  const act = async (a, path, body, msg) => { try { await adm.post(`/articles/${a._id}/${path}`, body); toast(msg); qc.invalidateQueries({ queryKey: ['review'] }); qc.invalidateQueries({ queryKey: ['stats'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  return <div className="space-y-4"><h1 className="text-xl font-bold">Review queue</h1><Card>{isLoading ? <Spinner /> : !data.length ? <Empty>Nothing waiting for review 🎉</Empty> : <ul className="divide-y">{data.map((a) => <li key={a._id} className="py-3 flex flex-wrap items-center justify-between gap-3"><div><Link to={`/admin/news/edit/${a._id}`} className="font-medium hover:underline">{a.translations.en.title}</Link><p className="text-xs text-slate-500 mt-0.5">by {a.createdBy?.name} · {a.category?.name?.en} · updated {new Date(a.updatedAt).toLocaleString()}</p><div className="flex gap-2 mt-1"><Pill s={a.status} />{a.translations.hi.reviewStatus === 'pending' && <span className="text-xs text-amber-700">Hindi translation awaiting review</span>}</div></div>
      <div className="flex gap-2">{a.status === 'pending_review' && can('article:review') && <><button className={btn} onClick={() => act(a, 'transition', { action: 'approve' }, 'Approved')}>Approve</button><button className={btn2} onClick={() => { const notes = window.prompt('Reason for sending back'); if (notes !== null) act(a, 'transition', { action: 'reject', notes }, 'Sent back to draft'); }}>Send back</button></>}
        {a.translations.hi.reviewStatus === 'pending' && can('translation:review') && <button className={btn2} onClick={() => act(a, 'translation/review', { action: 'approve' }, 'Hindi translation approved')}>Approve Hindi</button>}</div></li>)}</ul>}</Card></div>;
}
