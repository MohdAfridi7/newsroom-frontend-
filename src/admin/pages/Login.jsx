import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errMsg } from '../api.js';
import { inp, btn, Label } from '../ui.jsx';
export default function Login() {
  const { user, login } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={loc.state?.from || '/admin/dashboard'} replace />;
  const go = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await login(f.email, f.password); nav(loc.state?.from || '/admin/dashboard', { replace: true }); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); } };
  return <div className="min-h-screen grid place-items-center bg-navy-900 p-4"><form onSubmit={go} className="bg-white rounded-lg shadow-xl p-8 w-full max-w-sm space-y-4"><div className="text-center"><h1 className="font-head text-2xl font-extrabold text-navy">Newsroom CMS</h1><p className="text-sm text-slate-500">Sign in to continue</p></div>
    {err && <p role="alert" className="text-sm text-red-600 bg-red-50 p-2 rounded">{err}</p>}
    <div><Label htmlFor="em">Email</Label><input id="em" type="email" required autoComplete="username" className={inp} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
    <div><Label htmlFor="pw">Password</Label><input id="pw" type="password" required autoComplete="current-password" className={inp} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
    <button className={btn + ' w-full'} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form></div>;
}
