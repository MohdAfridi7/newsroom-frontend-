import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adm, errMsg } from '../api.js';
import { Card, Spinner, btn, useToast } from '../ui.jsx';
export default function Roles() {
  const toast = useToast(); const qc = useQueryClient(); const { data, isLoading } = useQuery({ queryKey: ['roles'], queryFn: () => adm.get('/roles').then((r) => r.data) }); const [m, setM] = useState({});
  useEffect(() => { if (data) setM(Object.fromEntries(data.items.map((r) => [r.name, r.permissions]))); }, [data]);
  if (isLoading) return <Spinner />;
  const toggle = (role, p) => setM((s) => ({ ...s, [role]: s[role].includes(p) ? s[role].filter((x) => x !== p) : [...s[role], p] }));
  const save = async (role) => { try { await adm.put(`/roles/${role}`, { permissions: m[role].filter((p) => p !== '*') }); toast(`${role} updated`); qc.invalidateQueries({ queryKey: ['roles'] }); } catch (e) { toast(errMsg(e), 'err'); } };
  return <div className="space-y-4"><h1 className="text-xl font-bold">Roles & permissions</h1><Card><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">Permission</th>{data.items.map((r) => <th key={r.name} className="capitalize px-2 text-center">{r.name.replace('_', ' ')}</th>)}</tr></thead>
    <tbody>{data.allPermissions.map((p) => <tr key={p} className="border-b last:border-0"><td className="py-1.5 font-mono text-xs">{p}</td>{data.items.map((r) => <td key={r.name} className="text-center"><input type="checkbox" aria-label={`${r.name} ${p}`} className="accent-navy" disabled={r.name === 'super_admin'} checked={r.name === 'super_admin' || (m[r.name] || []).includes(p)} onChange={() => toggle(r.name, p)} /></td>)}</tr>)}
      <tr><td /> {data.items.map((r) => <td key={r.name} className="text-center py-2">{r.name !== 'super_admin' && <button className={btn + ' !py-1 !px-2 text-xs'} onClick={() => save(r.name)}>Save</button>}</td>)}</tr></tbody></table></div></Card></div>;
}
