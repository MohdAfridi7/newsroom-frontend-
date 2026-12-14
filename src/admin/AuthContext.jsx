import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { authApi, refreshSession, setLogoutHandler } from './api.js';
const Ctx = createContext(null); export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [perms, setPerms] = useState([]); const [ready, setReady] = useState(false);
  const apply = useCallback((u, p) => { setUser(u); setPerms(p || []); }, []);
  useEffect(() => {
    setLogoutHandler(() => { setUser(null); setPerms([]); });
    refreshSession().then(() => authApi.me()).then((d) => apply(d.user, d.permissions)).catch(() => {}).finally(() => setReady(true));
  }, [apply]);
  const value = useMemo(() => ({
    user, perms, ready, can: (...p) => !p.length || perms.includes('*') || p.some((x) => perms.includes(x)),
    login: async (e, p) => { await authApi.login(e, p); const d = await authApi.me(); apply(d.user, d.permissions); },
    logout: async () => { await authApi.logout().catch(() => {}); apply(null, []); },
  }), [user, perms, ready, apply]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
