import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, Newspaper, ClipboardCheck, Tags, Users2, Image, Zap, MessageSquare, Megaphone, BarChart3, UserCog, Shield, Search, Menu as MenuIcon, Mail, Settings, ScrollText, ChevronLeft, Bell, LogOut, ExternalLink, FileText } from 'lucide-react';
import { useAuth } from './AuthContext.jsx';
import { adm } from './api.js';
import { inp } from './ui.jsx';

const NAV = [
  ['/admin/dashboard', 'Dashboard', LayoutDashboard], ['/admin/news', 'News', Newspaper, ['article:create', 'article:edit_own', 'article:edit_any']], ['/admin/news/review', 'Review queue', ClipboardCheck, ['article:review']],
  ['/admin/categories', 'Categories', Tags, ['category:manage']], ['/admin/authors', 'Authors', Users2, ['author:manage']], ['/admin/media', 'Media', Image, ['media:manage']],
  ['/admin/breaking-news', 'Breaking news', Zap, ['breaking:manage']], ['/admin/comments', 'Comments', MessageSquare, ['comment:moderate']], ['/admin/advertisements', 'Advertisements', Megaphone, ['ad:manage']],
  ['/admin/pages', 'Static pages', FileText, ['page:manage']], ['/admin/analytics', 'Analytics', BarChart3, ['analytics:view']], ['/admin/users', 'Users', UserCog, ['user:manage']], ['/admin/roles', 'Roles', Shield, ['role:manage']],
  ['/admin/seo', 'SEO', Search, ['seo:manage']], ['/admin/menus', 'Menus', MenuIcon, ['menu:manage']], ['/admin/newsletters', 'Newsletters', Mail, ['newsletter:manage']], ['/admin/settings', 'Settings', Settings, ['settings:manage']], ['/admin/activity-logs', 'Activity logs', ScrollText, ['logs:view']],
];
function GlobalSearch() {
  const [q, setQ] = useState(''); const nav = useNavigate();
  const { data } = useQuery({ queryKey: ['gsearch', q], queryFn: () => adm.get('/search', { params: { q } }).then((r) => r.data), enabled: q.length >= 2 });
  return <div className="relative w-full max-w-sm"><input aria-label="Global search" className={inp} placeholder="Search articles, users…" value={q} onChange={(e) => setQ(e.target.value)} />
    {q.length >= 2 && data && (data.articles.length || data.users.length) > 0 && <ul className="absolute z-30 mt-1 w-full bg-white border rounded shadow-lg text-sm">{data.articles.map((a) => <li key={a._id}><button className="w-full text-left px-3 py-2 hover:bg-slate-50" onClick={() => { nav(`/admin/news/edit/${a._id}`); setQ(''); }}>📰 {a.translations.en.title}</button></li>)}{data.users.map((u) => <li key={u._id}><button className="w-full text-left px-3 py-2 hover:bg-slate-50" onClick={() => { nav('/admin/users'); setQ(''); }}>👤 {u.name}</button></li>)}</ul>}</div>;
}
function Crumbs() {
  const parts = useLocation().pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean); let acc = '/admin';
  return <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex gap-1.5"><Link to="/admin/dashboard" className="hover:underline">Admin</Link>{parts.map((p, i) => { acc += '/' + p; const last = i === parts.length - 1; return <span key={acc} className="flex gap-1.5">/ {last || /^[a-f\d]{24}$/.test(p) ? <span className="capitalize text-slate-700">{/^[a-f\d]{24}$/.test(p) ? 'item' : p.replace(/-/g, ' ')}</span> : <Link to={acc} className="capitalize hover:underline">{p.replace(/-/g, ' ')}</Link>}</span>; })}</nav>;
}
export default function AdminLayout() {
  const { user, can, logout } = useAuth(); const [collapsed, setCollapsed] = useState(false); const [menu, setMenu] = useState(false); const [bell, setBell] = useState(false); const nav = useNavigate();
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => adm.get('/stats').then((r) => r.data.stats), refetchInterval: 60000 });
  const notes = [stats.data?.pendingReview && { t: `${stats.data.pendingReview} article(s) awaiting review`, to: '/admin/news/review' }, stats.data?.pendingTranslations && { t: `${stats.data.pendingTranslations} Hindi translation(s) to review`, to: '/admin/news/review' }].filter(Boolean);
  return (
    <div className="min-h-screen flex bg-slate-50 font-sans text-slate-800">
      <aside className={`${collapsed ? 'w-16' : 'w-60'} shrink-0 bg-navy-900 text-white/80 flex flex-col transition-all`} aria-label="Admin sidebar">
        <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">{!collapsed && <span className="font-head font-bold text-white text-lg">Newsroom CMS</span>}<button onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar" className="hover:text-white"><ChevronLeft size={18} className={collapsed ? 'rotate-180' : ''} /></button></div>
        <nav className="flex-1 overflow-y-auto py-2">{NAV.filter(([, , , p]) => can(...(p || []))).map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/admin/news'} title={label} className={({ isActive }) => `flex items-center gap-3 px-5 py-2 text-sm ${isActive ? 'bg-white/10 text-white border-l-2 border-accent' : 'hover:bg-white/5 border-l-2 border-transparent'}`}><Icon size={17} className="shrink-0" />{!collapsed && label}</NavLink>)}</nav>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b flex items-center gap-4 px-5"><GlobalSearch /><div className="flex-1" />
          <a href="/en" target="_blank" rel="noreferrer" className="text-sm text-slate-500 hover:text-navy flex items-center gap-1"><ExternalLink size={14} />View site</a>
          <div className="relative"><button onClick={() => { setBell(!bell); setMenu(false); }} aria-label="Notifications" className="relative p-1.5"><Bell size={18} />{notes.length > 0 && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-accent rounded-full" />}</button>
            {bell && <div className="absolute right-0 mt-2 w-72 bg-white border rounded shadow-lg z-30 text-sm">{notes.length ? notes.map((n, i) => <button key={i} className="block w-full text-left px-3 py-2 hover:bg-slate-50" onClick={() => { setBell(false); nav(n.to); }}>{n.t}</button>) : <p className="p-3 text-slate-400">No notifications</p>}</div>}</div>
          <div className="relative"><button onClick={() => { setMenu(!menu); setBell(false); }} className="flex items-center gap-2 text-sm" aria-label="Profile menu"><span className="w-8 h-8 rounded-full bg-navy text-white grid place-items-center font-bold">{user.name[0]}</span><span className="hidden sm:block text-left leading-tight"><span className="block font-medium">{user.name}</span><span className="block text-[11px] text-slate-500 capitalize">{user.role.replace('_', ' ')}</span></span></button>
            {menu && <div className="absolute right-0 mt-2 w-44 bg-white border rounded shadow-lg z-30 text-sm"><button className="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-slate-50" onClick={logout}><LogOut size={14} />Sign out</button></div>}</div>
        </header>
        <main className="p-5 flex-1 overflow-x-hidden"><div className="mb-3"><Crumbs /></div><Outlet /></main>
      </div>
    </div>
  );
}
