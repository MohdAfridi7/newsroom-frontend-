import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adm } from '../api.js';
import { Card, Spinner, Empty, Pager, inp } from '../ui.jsx';
export default function Logs() {
  const [action, setAction] = useState(''); const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['logs', action, page], queryFn: () => adm.get('/activity-logs', { params: { action: action || undefined, page } }).then((r) => r.data) });
  return <div className="space-y-4"><h1 className="text-xl font-bold">Activity logs</h1><Card><input aria-label="Filter action" className={inp + ' max-w-xs mb-4'} placeholder="Filter by action prefix, e.g. article." value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} />
    {isLoading ? <Spinner /> : !data.items.length ? <Empty /> : <table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">When</th><th>User</th><th>Action</th><th>Entity</th><th>IP</th></tr></thead><tbody>{data.items.map((l) => <tr key={l._id} className="border-b last:border-0"><td className="py-2 text-slate-500 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td><td>{l.user?.name || '—'}</td><td className="font-mono text-xs">{l.action}</td><td className="text-xs text-slate-500">{l.entity} {l.entityId?.slice(-6)}</td><td className="text-xs text-slate-400">{l.ip}</td></tr>)}</tbody></table>}
    <Pager page={page} pages={data?.pages} onChange={setPage} /></Card></div>;
}
