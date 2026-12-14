import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import Seo from '../components/Seo.jsx';
import { Loading, NotFound, ErrorBox, Wrap } from '../components/Status.jsx';
export default function StaticPage() {
  const { slug } = useParams(); const { lang, t } = useLang();
  const q = useQuery({ queryKey: ['page', slug, lang], queryFn: () => pub(`/pages/${slug}`, { lang }), retry: false });
  if (q.isLoading) return <Loading />; if (q.isError) return q.error?.response?.status === 404 ? <NotFound /> : <ErrorBox />;
  const { page, seo } = q.data;
  return <Wrap className="py-10 max-w-3xl"><Seo seo={seo} /><h1 className="font-head text-4xl font-extrabold border-b-4 border-navy pb-3">{page.title}</h1>{!page.translationAvailable && <p className="bg-amber-50 border border-amber-300 text-sm p-3 mt-4">{t('transMissingPage')}</p>}<div className="prose prose-lg font-serif mt-6 max-w-none prose-headings:font-head" dangerouslySetInnerHTML={{ __html: page.content }} /></Wrap>;
}
