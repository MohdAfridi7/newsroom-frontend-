import axios from 'axios';
import { API_URL } from '../api/client.js';
// Access token lives in memory only (never localStorage). Session is restored from the httpOnly refresh cookie.
let token = null; let onLogout = () => {};
export const setToken = (t) => { token = t; };
export const setLogoutHandler = (f) => { onLogout = f; };
export const adm = axios.create({ baseURL: API_URL + '/admin', withCredentials: true });
adm.interceptors.request.use((c) => { if (token) c.headers.Authorization = 'Bearer ' + token; return c; });
let refreshing = null;
export const refreshSession = () => (refreshing ||= axios.post(API_URL + '/auth/refresh', null, { withCredentials: true }).then((r) => { token = r.data.accessToken; return r.data; }).finally(() => { refreshing = null; }));
adm.interceptors.response.use((r) => r, async (err) => {
  const cfg = err.config;
  if (err.response?.status === 401 && !cfg._retry && !cfg.url.includes('/auth/')) {
    cfg._retry = true;
    try { await refreshSession(); cfg.headers.Authorization = 'Bearer ' + token; return adm(cfg); } catch { token = null; onLogout(); }
  }
  return Promise.reject(err);
});
export const authApi = {
  login: (email, password) => axios.post(API_URL + '/auth/login', { email, password }, { withCredentials: true }).then((r) => { token = r.data.accessToken; return r.data; }),
  me: () => axios.get(API_URL + '/auth/me', { headers: { Authorization: 'Bearer ' + token }, withCredentials: true }).then((r) => r.data),
  logout: () => axios.post(API_URL + '/auth/logout', null, { withCredentials: true }).finally(() => { token = null; }),
};
export const errMsg = (e) => e?.response?.data?.details?.length ? e.response.data.details.map((d) => `${d.path ? d.path + ': ' : ''}${d.message}`).join('; ') : e?.response?.data?.message || e?.message || 'Request failed';
export const getIn = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
export const setIn = (o, p, v) => { const ks = p.split('.'); const root = Array.isArray(o) ? [...o] : { ...o }; let cur = root; ks.forEach((k, i) => { if (i === ks.length - 1) cur[k] = v; else { cur[k] = cur[k] && typeof cur[k] === 'object' ? (Array.isArray(cur[k]) ? [...cur[k]] : { ...cur[k] }) : {}; cur = cur[k]; } }); return root; };
