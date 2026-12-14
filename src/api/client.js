import axios from 'axios';
export const API_URL = (import.meta.env.VITE_API_URL || '') + '/api';
export const api = axios.create({ baseURL: API_URL, withCredentials: true });
export const pub = (path, params) => api.get('/public' + path, { params }).then((r) => r.data);
