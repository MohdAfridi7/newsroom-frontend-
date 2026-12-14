import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { adm, errMsg } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Card, Label, Spinner, Modal, Pill, Check2, inp, btn, btn2, useToast, confirmAsk } from '../ui.jsx';
export default function Users() {
  const { user: me } = useAuth(); const toast = useToast(); const qc = useQueryClient(); const [edit, setEdit] = useState(null); const [f, setF] = useState({});
  const users = useQuery({ queryKey: ['users'], queryFn: () => adm.get('/users').then((r) => r.data.items) });
  const roles = useQuery({ queryKey: ['roles'], queryFn: () => adm.get('/roles').then((r) => r.data) });
  const open = (u) => { setEdit(u || {}); setF(u ? { name: u.name, email: u.email, role: u.role, active: u.active, password: '' } : { name: '', email: '', role: 'contributor', active: true, password: '' }); };
  const save = async (e) => { e.preventDefault(); try { const body = { ...f }; if (edit._id) { if (!body.password) delete body.password; await adm.put(`/users/${edit._id}`, body); } else await adm.post('/users', body); toast('Saved'); setEdit(null); qc.invalidateQueries({ queryKey: ['users'] }); qc.invalidateQueries({ queryKey: ['lookups'] }); } catch (x) { toast(errMsg(x), 'err'); } };
  const del = async (u) => { if (!confirmAsk(`Delete ${u.name}?`)) return; try { await adm.delete(`/users/${u._id}`); qc.invalidateQueries({ queryKey: ['users'] }); } catch (x) { toast(errMsg(x), 'err'); } };
  return <div className="space-y-4"><div className="flex justify-between"><h1 className="text-xl font-bold">Users</h1><button className={btn} onClick={() => open(null)}><Plus size={16} />New user</button></div>
    <Card>{users.isLoading ? <Spinner /> : <table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last login</th><th /></tr></thead><tbody>{users.data.map((u) => <tr key={u._id} className="border-b last:border-0"><td className="py-2.5 font-medium">{u.name}</td><td>{u.email}</td><td className="capitalize">{u.role.replace('_', ' ')}</td><td><Pill s={u.active ? 'published' : 'archived'} /></td><td className="text-slate-500">{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '—'}</td><td className="text-right"><button className={btn2 + ' !py-1'} onClick={() => open(u)}>Edit</button>{u._id !== me._id && <button className="ml-2 text-red-600 text-xs hover:underline" onClick={() => del(u)}>Delete</button>}</td></tr>)}</tbody></table>}</Card>
    {edit && <Modal title={edit._id ? 'Edit user' : 'New user'} onClose={() => setEdit(null)}><form onSubmit={save} className="space-y-3">
      <div><Label htmlFor="u-name">Name</Label><input id="u-name" required className={inp} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div><div><Label htmlFor="u-email">Email</Label><input id="u-email" required type="email" className={inp} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><Label htmlFor="u-pass" hint={edit._id ? '(leave blank to keep)' : '(min 8 chars)'}>Password</Label><input id="u-pass" type="password" autoComplete="new-password" required={!edit._id} minLength={8} className={inp} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
      <div><Label>Role</Label><select aria-label="Role" className={inp} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{(roles.data?.items || []).map((r) => <option key={r.name} value={r.name}>{r.name.replace('_', ' ')}</option>)}</select></div>
      {edit._id && <Check2 checked={f.active} onChange={(v) => setF({ ...f, active: v })}>Account active</Check2>}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className={btn2} onClick={() => setEdit(null)}>Cancel</button><button className={btn}>Save</button></div></form></Modal>}</div>;
}
