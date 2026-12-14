import { Link } from 'react-router-dom';
import { useLang } from '../hooks/lang.jsx';
export const Loading = () => { const { t } = useLang(); return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-ink/50" role="status">{t('loading')}</div>; };
export function NotFound() {
  const { t, to } = useLang();
  return <div className="max-w-xl mx-auto px-4 py-24 text-center"><p className="kicker">404</p><h1 className="font-head text-4xl font-extrabold mt-2">{t('notFound')}</h1><p className="mt-3 text-ink/70">{t('notFoundSub')}</p><Link to={to()} className="btn mt-6">{t('backHome')}</Link></div>;
}
export function ErrorBox() { const { t } = useLang(); return <div className="max-w-xl mx-auto px-4 py-20 text-center text-accent">{t('error')}</div>; }
export const Wrap = ({ children, className = '' }) => <div className={`max-w-7xl mx-auto px-4 ${className}`}>{children}</div>;
