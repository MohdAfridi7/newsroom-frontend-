import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import { ToastProvider, Spinner } from './ui.jsx';
import AdminLayout from './AdminLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Analytics from './pages/Analytics.jsx';
import Articles from './pages/Articles.jsx';
import ArticleEditor from './pages/ArticleEditor.jsx';
import ReviewQueue from './pages/ReviewQueue.jsx';
import Media from './pages/Media.jsx';
import Comments from './pages/Comments.jsx';
import Users from './pages/Users.jsx';
import Roles from './pages/Roles.jsx';
import Logs from './pages/Logs.jsx';
import { SeoSettings, SiteSettings, Menus } from './pages/SettingsPages.jsx';
import { Categories, Authors, Breaking, Ads, Pages, Newsletters } from './pages/resources.jsx';

function Guard({ perm, children }) {
  const { can } = useAuth();
  return can(...perm) ? children : <div className="p-10 text-center"><h1 className="text-xl font-bold">403 — Access denied</h1><p className="text-slate-500 mt-1">Your role does not have permission to view this page.</p></div>;
}
function Protected() {
  const { user, ready } = useAuth(); const loc = useLocation();
  if (!ready) return <Spinner />;
  return user ? <AdminLayout /> : <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
}
const G = (perm, el) => <Guard perm={perm}>{el}</Guard>;
const ART = ['article:create', 'article:edit_own', 'article:edit_any'];
export default function AdminApp() {
  return (
    <AuthProvider><ToastProvider>
      <Helmet><title>Newsroom CMS</title><meta name="robots" content="noindex,nofollow" /></Helmet>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<Protected />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="news" element={G(ART, <Articles />)} />
          <Route path="news/create" element={G(['article:create'], <ArticleEditor />)} />
          <Route path="news/edit/:id" element={G(ART.concat('article:review'), <ArticleEditor />)} />
          <Route path="news/review" element={G(['article:review'], <ReviewQueue />)} />
          <Route path="categories" element={G(['category:manage'], <Categories />)} />
          <Route path="authors" element={G(['author:manage'], <Authors />)} />
          <Route path="media" element={G(['media:manage'], <Media />)} />
          <Route path="breaking-news" element={G(['breaking:manage'], <Breaking />)} />
          <Route path="comments" element={G(['comment:moderate'], <Comments />)} />
          <Route path="advertisements" element={G(['ad:manage'], <Ads />)} />
          <Route path="pages" element={G(['page:manage'], <Pages />)} />
          <Route path="analytics" element={G(['analytics:view'], <Analytics />)} />
          <Route path="users" element={G(['user:manage'], <Users />)} />
          <Route path="roles" element={G(['role:manage'], <Roles />)} />
          <Route path="seo" element={G(['seo:manage'], <SeoSettings />)} />
          <Route path="menus" element={G(['menu:manage'], <Menus />)} />
          <Route path="newsletters" element={G(['newsletter:manage'], <Newsletters />)} />
          <Route path="settings" element={G(['settings:manage'], <SiteSettings />)} />
          <Route path="activity-logs" element={G(['logs:view'], <Logs />)} />
          <Route path="*" element={<p className="p-10">Page not found.</p>} />
        </Route>
      </Routes>
    </ToastProvider></AuthProvider>
  );
}
