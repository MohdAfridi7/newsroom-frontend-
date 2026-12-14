import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { adm } from '../api.js';
import { Card, Spinner } from '../ui.jsx';
export default function Analytics() {
  const { data, isLoading } = useQuery({ queryKey: ['analytics'], queryFn: () => adm.get('/analytics').then((r) => r.data) });
  if (isLoading) return <Spinner />;
  return <div className="space-y-4"><h1 className="text-xl font-bold">Analytics</h1>
    <Card title="Daily views — last 30 days"><div className="h-72"><ResponsiveContainer><LineChart data={data.daily}><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Line dataKey="views" stroke="#0b2a55" dot={false} strokeWidth={2} /></LineChart></ResponsiveContainer></div></Card>
    <div className="grid lg:grid-cols-2 gap-4"><Card title="Monthly views"><div className="h-64"><ResponsiveContainer><BarChart data={data.monthly}><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="month" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Bar dataKey="views" fill="#0b2a55" /></BarChart></ResponsiveContainer></div></Card>
      <Card title="Top articles (30 days)">{data.topArticles.length ? <table className="w-full text-sm"><tbody>{data.topArticles.map((t) => <tr key={t.id} className="border-b last:border-0"><td className="py-2 pr-2">{t.title}</td><td className="text-right font-semibold">{t.views}</td></tr>)}</tbody></table> : <p className="text-sm text-slate-400">No views recorded yet.</p>}</Card></div></div>;
}
