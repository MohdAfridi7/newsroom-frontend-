import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { adm } from '../api.js';
import { Card, Spinner, Pill } from '../ui.jsx';
import { useAuth } from '../AuthContext.jsx';
const Stat = ({ label, value, to }) => { const c = <div className="bg-white border rounded-lg p-4 hover:border-navy transition-colors"><p className="text-xs text-slate-500">{label}</p><p className="text-2xl font-bold mt-1">{Number(value ?? 0).toLocaleString()}</p></div>; return to ? <Link to={to}>{c}</Link> : c; };
export default function Dashboard() {
  const { can } = useAuth();
  const s = useQuery({ queryKey: ['stats'], queryFn: () => adm.get('/stats').then((r) => r.data) });
  const a = useQuery({ queryKey: ['analytics'], queryFn: () => adm.get('/analytics').then((r) => r.data), enabled: can('analytics:view') });
  if (s.isLoading) return <Spinner />; const { stats, popular, recent } = s.data;
  return (
    <div className="space-y-5"><h1 className="text-xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
        <Stat label="Total articles" value={stats.total} to="/admin/news" /><Stat label="Published articles" value={stats.published} /><Stat label="Draft articles" value={stats.draft} /><Stat label="Pending reviews" value={stats.pendingReview} to="/admin/news/review" /><Stat label="Scheduled articles" value={stats.scheduled} /><Stat label="Total views" value={stats.totalViews} />
        <Stat label="Total authors" value={stats.authors} /><Stat label="Total categories" value={stats.categories} /><Stat label="Hindi to review" value={stats.pendingTranslations} /><Stat label="Approved" value={stats.approved} /><Stat label="Archived" value={stats.archived} />
      </div>
      {a.data && <div className="grid lg:grid-cols-3 gap-4">
        <Card title="Daily views (30 days)" className="lg:col-span-2"><div className="h-64"><ResponsiveContainer><AreaChart data={a.data.daily}><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Area type="monotone" dataKey="views" stroke="#0b2a55" fill="#0b2a5522" /></AreaChart></ResponsiveContainer></div></Card>
        <Card title="Views by category"><div className="h-64"><ResponsiveContainer><BarChart data={a.data.categories} layout="vertical"><XAxis type="number" allowDecimals={false} fontSize={11} /><YAxis type="category" dataKey="name" width={90} fontSize={11} /><Tooltip /><Bar dataKey="views" fill="#0b2a55" /></BarChart></ResponsiveContainer></div></Card>
      </div>}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Popular articles">{popular.length ? <ol className="space-y-2 text-sm">{popular.map((p) => <li key={p._id} className="flex justify-between gap-3"><Link to={`/admin/news/edit/${p._id}`} className="hover:underline truncate">{p.translations.en.title}</Link><span className="text-slate-500 shrink-0">{p.views} views</span></li>)}</ol> : <p className="text-sm text-slate-400">No data yet</p>}</Card>
        <Card title="Recent publishing activity"><ul className="space-y-2 text-sm">{recent.map((r) => <li key={r._id} className="flex justify-between gap-3 items-center"><Link to={`/admin/news/edit/${r._id}`} className="hover:underline truncate">{r.translations.en.title}</Link><span className="flex items-center gap-2 shrink-0"><Pill s={r.status} /><span className="text-slate-400 text-xs">{new Date(r.updatedAt).toLocaleDateString()}</span></span></li>)}</ul></Card>
      </div>
    </div>
  );
}
