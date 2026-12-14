import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LangLayout, LegacyRedirect, prefLang } from './hooks/lang.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Category from './pages/Category.jsx';
import Article from './pages/Article.jsx';
import Author from './pages/Author.jsx';
import Search from './pages/Search.jsx';
import StaticPage from './pages/StaticPage.jsx';
import { NotFound } from './components/Status.jsx';
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${prefLang()}`} replace />} />
      <Route path="/admin/*" element={<Suspense fallback={<p className="p-10">Loading…</p>}><AdminApp /></Suspense>} />
      {/* Explicit /en and /hi trees so they can never swallow /admin/... paths */}
      {['en', 'hi'].map((l) => (
        <Route key={l} path={`/${l}`} element={<LangLayout lang={l} />}>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="category/:slug" element={<Category />} />
            <Route path="news/:slug" element={<Article />} />
            <Route path="author/:slug" element={<Author />} />
            <Route path="search" element={<Search />} />
            <Route path="page/:slug" element={<StaticPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      ))}
      <Route path="*" element={<LegacyRedirect />} />
    </Routes>
  );
}
