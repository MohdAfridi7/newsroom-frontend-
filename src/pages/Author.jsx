import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import Seo from '../components/Seo.jsx';
import Img from '../components/Img.jsx';
import { Wide } from '../components/Cards.jsx';
import { Pagination } from '../components/Widgets.jsx';
import { Loading, ErrorBox, NotFound, Wrap } from '../components/Status.jsx';
export default function Author() {
  const { slug } = useParams(); const { lang, t } = useLang(); const [sp, setSp] = useSearchParams(); const page = +sp.get('page') || 1;
  const m = useQuery({ queryKey: ['author', slug, lang], queryFn: () => pub(`/authors/${slug}`, { lang }), retry: false });
  const l = useQuery({ queryKey: ['authorlist', slug, lang, page], queryFn: () => pub('/articles', { lang, author: slug, page, limit: 8 }), placeholderData: (previousData) => previousData });
  if (m.isLoading) return <Loading />; if (m.isError) return m.error?.response?.status === 404 ? <NotFound /> : <ErrorBox />;
  const { author: a, seo } = m.data;
  return (
    <Wrap className="py-8 max-w-4xl"><Seo seo={seo} />
      <header className="flex gap-6 items-center border-b-4 border-navy pb-6 mb-4">
        {a.photo ? <Img img={a.photo} ratio="aspect-square" className="!w-28 !h-28 rounded-full" sizes="112px" eager /> : <div className="w-28 h-28 rounded-full bg-navy text-white grid place-items-center font-head text-4xl">{a.name[0]}</div>}
        <div><h1 className="font-head text-4xl font-extrabold">{a.name}</h1>{a.designation && <p className="kicker mt-1">{a.designation}</p>}{a.bio && <p className="font-serif text-ink/80 mt-2">{a.bio}</p>}
          <div className="flex gap-3 mt-2 text-sm">{Object.entries(a.social).filter(([, v]) => v).map(([k, v]) => <a key={k} href={v} rel="noopener noreferrer me" target="_blank" className="capitalize text-navy underline">{k}</a>)}</div></div>
      </header>
      <h2 className="font-sans text-xs font-bold uppercase tracking-widest mt-6">{t('articlesBy')} {a.name}</h2>
      {l.data?.items?.length ? l.data.items.map((x) => <Wide key={x.id} a={x} />) : !l.isLoading && <p className="py-8 text-ink/60">{t('noResults')}</p>}
      <Pagination page={page} pages={l.data?.pages} onChange={(n) => { setSp(n > 1 ? { page: n } : {}); window.scrollTo({ top: 0 }); }} />
    </Wrap>
  );
}
