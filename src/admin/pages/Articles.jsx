import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { adm, errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Card, Spinner, Empty, Pill, Pager, inp, btn, btn2, useToast, confirmAsk } from '../ui.jsx';
const STATUSES = ['', 'draft', 'pending_review', 'approved', 'scheduled', 'published', 'unpublished', 'archived'];
export default function Articles() {
  const { can } = useAuth(); const toast = useToast(); const qc = useQueryClient(); const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['articles', q, status, page], queryFn: () => adm.get('/articles', { params: { q, status, page, limit: 15 } }).then((r) => r.data), placeholderData: (previousData) => previousData });
  const del = async (a) => { if (!confirmAsk(`Delete "${a.translations.en.title}" permanently?`)) return; try { await adm.delete(`/articles/${a._id}`); toast('Article deleted'); qc.invalidateQueries({ queryKey: ['articles'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  return (
    <div className="space-y-4"><div className="flex items-center justify-between"><h1 className="text-xl font-bold">News articles</h1>{can('article:create') && <Link to="/admin/news/create" className={btn}><Plus size={16} />New article</Link>}</div>
      <Card><div className="flex flex-wrap gap-2 mb-4"><input aria-label="Search articles" className={inp + ' max-w-xs'} placeholder="Search headline or tag…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select aria-label="Filter by status" className={inp + ' max-w-[11rem]'} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{STATUSES.map((s) => <option key={s} value={s}>{s ? s.replace('_', ' ') : 'All statuses'}</option>)}</select></div>
        {isLoading ? <Spinner /> : !data.items.length ? <Empty>No articles found.</Empty> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">Headline</th><th>Category</th><th>Author</th><th>Status</th><th>हिन्दी</th><th className="text-right">Views</th><th>Updated</th><th /></tr></thead>
          <tbody>{data.items.map((a) => <tr key={a._id} className="border-b last:border-0 hover:bg-slate-50"><td className="py-2.5 pr-3 max-w-md"><Link className="font-medium hover:underline" to={`/admin/news/edit/${a._id}`}>{a.translations.en.title}</Link>{Object.entries(a.flags || {}).filter(([, v]) => v).map(([k]) => <span key={k} className="ml-1 text-[10px] uppercase bg-slate-100 px-1 rounded">{k}</span>)}</td><td>{a.category?.name?.en}</td><td>{a.author?.name?.en}</td><td><Pill s={a.status} /></td><td><Pill s={a.translations.hi.reviewStatus} /></td><td className="text-right">{a.views}</td><td className="text-slate-500 whitespace-nowrap">{new Date(a.updatedAt).toLocaleDateString()}</td>
            <td className="text-right whitespace-nowrap"><Link to={`/admin/news/edit/${a._id}`} className={btn2 + ' !py-1'}>Edit</Link>{can('article:delete') && <button className="ml-1 text-red-600 text-xs hover:underline" onClick={() => del(a)}>Delete</button>}</td></tr>)}</tbody></table></div>}
        <Pager page={page} pages={data?.pages} onChange={setPage} /></Card></div>
  );
}
