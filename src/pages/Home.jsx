import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { pub } from '../api/client.js';
import { useLang } from '../hooks/lang.jsx';
import Seo from '../components/Seo.jsx';
import Img from '../components/Img.jsx';
import { Lead, Side, Headline, Ranked, Wide, Tile, Overlay, Op, SectionTitle } from '../components/Cards.jsx';
import { AdSlot, NewsletterBox } from '../components/Widgets.jsx';
import { Loading, ErrorBox, Wrap } from '../components/Status.jsx';
import { Reveal, Stagger, Item } from '../components/motion.jsx';

// Each category block uses a different editorial layout (rotating) so the page never repeats one card pattern.
function CategoryBlock({ s, i }) {
  const { to } = useLang(); const [a, ...rest] = s.articles; const link = to(`/category/${s.category.slug}`); const v = i % 4;
  const head = <SectionTitle to={link}>{s.category.name}</SectionTitle>;
  if (v === 0) return <Reveal><section>{head}<div className="grid md:grid-cols-3 gap-8"><div className="md:col-span-2"><Tile a={a} ratio="aspect-[16/9]" /></div><div>{rest.slice(0, 4).map((x) => <Headline key={x.id} a={x} />)}</div></div></section></Reveal>;
  if (v === 1) return <Reveal><section>{head}<Stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{s.articles.slice(0, 4).map((x) => <Item key={x.id}><Tile a={x} ratio="aspect-[4/3]" /></Item>)}</Stagger></section></Reveal>;
  if (v === 2) return <Reveal><section>{head}<div className="grid md:grid-cols-2 gap-x-10"><div><Side a={a} />{rest[0] && <Side a={rest[0]} />}</div><div>{rest.slice(1, 4).map((x) => <Side key={x.id} a={x} />)}</div></div></section></Reveal>;
  return <Reveal><section>{head}<div className="grid lg:grid-cols-5 gap-8"><div className="lg:col-span-3"><Wide a={a} /></div><div className="lg:col-span-2">{rest.slice(0, 4).map((x) => <Headline key={x.id} a={x} />)}</div></div></section></Reveal>;
}
export default function Home() {
  const { lang, t, to } = useLang();
  const { data, isLoading, isError } = useQuery({ queryKey: ['home', lang], queryFn: () => pub('/home', { lang }) });
  if (isLoading) return <Loading />; if (isError) return <ErrorBox />;
  const feat = data.featured.length ? data.featured : data.latest; const [lead, s1, s2, s3, ...more] = feat;
  const latest = data.latest.filter((a) => !feat.slice(0, 4).some((f) => f.id === a.id));
  const sections = data.sections.filter((s) => s.category.slug !== 'opinion');
  const picks = data.editorsPicks;
  return (
    <>
      <Seo seo={data.seo} />
      <Wrap className="pt-6">
        {/* Hero */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">{lead && <Lead a={lead} />}</div>
          <aside className="lg:col-span-4 flex flex-col"><div className="flex items-center gap-2 mb-1"><span className="relative flex w-2.5 h-2.5"><span className="absolute inline-flex w-full h-full rounded-full bg-accent opacity-75 animate-ping" /><span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-accent" /></span><h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em]">{t('latest')}</h2></div>
            <Stagger>{[s1, s2, s3].filter(Boolean).map((a) => <Item key={a.id}><Side a={a} /></Item>)}</Stagger>
            <div className="mt-auto pt-2">{more.slice(0, 2).map((a) => <Headline key={a.id} a={a} />)}</div></aside>
        </section>
        <AdSlot placement="homepage-mid" className="my-10" />
        {/* Latest + Trending + Most read */}
        <section className="grid lg:grid-cols-12 gap-10 mt-6">
          <div className="lg:col-span-6"><SectionTitle>{t('latest')}</SectionTitle>{latest.slice(0, 6).map((a) => <Side key={a.id} a={a} />)}</div>
          <div className="lg:col-span-3"><SectionTitle>{t('trending')}</SectionTitle><Ranked items={data.trending.length ? data.trending : data.latest.slice(0, 5)} /></div>
          <div className="lg:col-span-3"><div className="bg-navy-900 text-white p-5 sticky top-28"><SectionTitle light>{t('mostRead')}</SectionTitle><Ranked dark items={data.mostRead.slice(0, 5)} /></div><AdSlot placement="sidebar" className="mt-6" /></div>
        </section>
      </Wrap>
      {/* Editor's picks — dark full-bleed band */}
      {picks.length > 0 && <section className="bg-navy-900 text-white mt-14 py-12 relative overflow-hidden"><div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-accent/20 blur-3xl" />
        <Wrap><Reveal><SectionTitle light>{t('editorsPicks')}</SectionTitle></Reveal>
          <Stagger className="grid lg:grid-cols-4 lg:grid-rows-2 gap-4 lg:h-[34rem]"><Item className="lg:col-span-2 lg:row-span-2"><Overlay a={picks[0]} tall /></Item>{picks.slice(1, 5).map((a) => <Item key={a.id} className="lg:col-span-1"><Overlay a={a} /></Item>)}</Stagger></Wrap></section>}
      <Wrap>
        {/* Category sections */}
        <div className="mt-14 space-y-14">{sections.map((s, i) => <CategoryBlock key={s.category.id} s={s} i={i} />)}</div>
        {/* Opinion */}
        {data.opinion.length > 0 && <Reveal><section className="mt-16 bg-white border-t-4 border-gold -mx-4 sm:mx-0 px-4 sm:px-8 py-10"><SectionTitle to={to('/category/opinion')}>{t('opinion')}</SectionTitle><Stagger className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 pt-3">{data.opinion.map((a) => <Item key={a.id}><Op a={a} /></Item>)}</Stagger></section></Reveal>}
        <NewsletterBox />
      </Wrap>
    </>
  );
}
