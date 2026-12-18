import { useQuery } from "@tanstack/react-query";
import { useLang } from "../hooks/lang.jsx";
import { pub } from "../api/client.js";
import Seo from "../components/Seo.jsx";
import {
  Lead,
  Side,
  Headline,
  Ranked,
  Wide,
  Tile,
  Overlay,
  Op,
  SectionTitle,
} from "../components/Cards.jsx";
import { AdSlot, NewsletterBox } from "../components/Widgets.jsx";
import { Wrap } from "../components/Status.jsx";
import { Reveal, Stagger, Item } from "../components/motion.jsx";

// Reusable loading placeholders
function Skeleton({ className = "" }) {
  return (
    <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />
  );
}

function HeroSkeleton() {
  return (
    <section className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8">
        <Skeleton className="aspect-[16/9] w-full" />
        <Skeleton className="h-5 w-3/4 mt-4" />
        <Skeleton className="h-4 w-1/2 mt-3" />
      </div>

      <aside className="lg:col-span-4 space-y-5">
        <Skeleton className="h-5 w-28" />
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex gap-4">
            <Skeleton className="w-24 h-20 shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </aside>
    </section>
  );
}

function FeedSkeleton() {
  return (
    <section className="grid lg:grid-cols-12 gap-10 mt-6">
      <div className="lg:col-span-6 space-y-5">
        <Skeleton className="h-7 w-40" />
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex gap-4">
            <Skeleton className="w-28 h-24 shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        ))}
      </div>

      <div className="lg:col-span-3 space-y-5">
        <Skeleton className="h-7 w-32" />
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-12 w-full" />
        ))}
      </div>

      <div className="lg:col-span-3 space-y-5">
        <Skeleton className="h-7 w-32" />
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-12 w-full" />
        ))}
      </div>
    </section>
  );
}

function SectionsSkeleton() {
  return (
    <div className="mt-14 space-y-14">
      {[1, 2].map((n) => (
        <section key={n}>
          <Skeleton className="h-7 w-44 mb-6" />
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-3">
                <Skeleton className="aspect-[16/9] w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// Category layout rotates between different editorial patterns.
function CategoryBlock({ s, i }) {
  const { to } = useLang();
  const [a, ...rest] = s.articles;
  const link = to(`/category/${s.category.slug}`);
  const v = i % 4;

  const head = <SectionTitle to={link}>{s.category.name}</SectionTitle>;

  if (v === 0) {
    return (
      <Reveal>
        <section>
          {head}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              {a && <Tile a={a} ratio="aspect-[16/9]" />}
            </div>
            <div>
              {rest.slice(0, 4).map((x) => (
                <Headline key={x.id} a={x} />
              ))}
            </div>
          </div>
        </section>
      </Reveal>
    );
  }

  if (v === 1) {
    return (
      <Reveal>
        <section>
          {head}
          <Stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {s.articles.slice(0, 4).map((x) => (
              <Item key={x.id}>
                <Tile a={x} ratio="aspect-[4/3]" />
              </Item>
            ))}
          </Stagger>
        </section>
      </Reveal>
    );
  }

  if (v === 2) {
    return (
      <Reveal>
        <section>
          {head}
          <div className="grid md:grid-cols-2 gap-x-10">
            <div>
              {a && <Side a={a} />}
              {rest[0] && <Side a={rest[0]} />}
            </div>
            <div>
              {rest.slice(1, 4).map((x) => (
                <Side key={x.id} a={x} />
              ))}
            </div>
          </div>
        </section>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <section>
        {head}
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">{a && <Wide a={a} />}</div>
          <div className="lg:col-span-2">
            {rest.slice(0, 4).map((x) => (
              <Headline key={x.id} a={x} />
            ))}
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export default function Home() {
  const { lang, t, to } = useLang();

  // Three independent requests: each homepage area can render separately.
  const heroQuery = useQuery({
    queryKey: ["home", "hero", lang],
    queryFn: () => pub("/home/hero", { lang }),
  });

  const feedQuery = useQuery({
    queryKey: ["home", "feed", lang],
    queryFn: () => pub("/home/feed", { lang }),
  });

  const sectionsQuery = useQuery({
    queryKey: ["home", "sections", lang],
    queryFn: () => pub("/home/sections", { lang }),
  });

  const hero = heroQuery.data;
  const feed = feedQuery.data;
  const sectionsData = sectionsQuery.data;

  const featured = hero?.featured || [];
  const latestNews = hero?.latest || [];

  const feat = featured.length ? featured : latestNews;
  const [lead, s1, s2, s3, ...more] = feat;

  const latest = latestNews.filter(
    (a) => !feat.slice(0, 4).some((f) => f.id === a.id),
  );

  const trending = feed?.trending?.length
    ? feed.trending
    : latestNews.slice(0, 5);

  const picks = feed?.editorsPicks || [];
  const sections = (sectionsData?.sections || []).filter(
    (s) => s.category.slug !== "opinion",
  );
  const opinion = feed?.opinion || [];

  return (
    <>
      {hero?.seo && <Seo seo={hero.seo} />}

      <Wrap className="pt-6">
        {/* Hero */}
        {heroQuery.isLoading ? (
          <HeroSkeleton />
        ) : heroQuery.isError ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Unable to load top stories. Please refresh the page.
          </div>
        ) : (
          <section className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">{lead && <Lead a={lead} />}</div>

            <aside className="lg:col-span-4 flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="relative flex w-2.5 h-2.5">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-accent opacity-75 animate-ping" />
                  <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-accent" />
                </span>
                <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em]">
                  {t("latest")}
                </h2>
              </div>

              <Stagger>
                {[s1, s2, s3].filter(Boolean).map((a) => (
                  <Item key={a.id}>
                    <Side a={a} />
                  </Item>
                ))}
              </Stagger>

              <div className="mt-auto pt-2">
                {more.slice(0, 2).map((a) => (
                  <Headline key={a.id} a={a} />
                ))}
              </div>
            </aside>
          </section>
        )}

        <AdSlot placement="homepage-mid" className="my-10" />

        {/* Latest + Trending + Most read */}
        {feedQuery.isLoading && hero ? (
          <FeedSkeleton />
        ) : feedQuery.isError ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Unable to load news feed.
          </div>
        ) : feed ? (
          <section className="grid lg:grid-cols-12 gap-10 mt-6">
            <div className="lg:col-span-6">
              <SectionTitle>{t("latest")}</SectionTitle>
              {latest.slice(0, 6).map((a) => (
                <Side key={a.id} a={a} />
              ))}
            </div>

            <div className="lg:col-span-3">
              <SectionTitle>{t("trending")}</SectionTitle>
              <Ranked items={trending} />
            </div>

            <div className="lg:col-span-3">
              <div className="bg-navy-900 text-white p-5 sticky top-28">
                <SectionTitle light>{t("mostRead")}</SectionTitle>
                <Ranked dark items={feed.mostRead.slice(0, 5)} />
              </div>
              <AdSlot placement="sidebar" className="mt-6" />
            </div>
          </section>
        ) : (
          <FeedSkeleton />
        )}
      </Wrap>

      {/* Editor's picks */}
      {feedQuery.isLoading && (
        <section className="bg-navy-900 mt-14 py-12">
          <Wrap>
            <Skeleton className="h-7 w-44 mb-6 bg-white/20" />
            <div className="grid lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-56 w-full bg-white/10" />
              ))}
            </div>
          </Wrap>
        </section>
      )}

      {picks.length > 0 && (
        <section className="bg-navy-900 text-white mt-14 py-12 relative overflow-hidden">
          <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-accent/20 blur-3xl" />

          <Wrap>
            <Reveal>
              <SectionTitle light>{t("editorsPicks")}</SectionTitle>
            </Reveal>

            <Stagger className="grid lg:grid-cols-4 lg:grid-rows-2 gap-4 lg:h-[34rem]">
              <Item className="lg:col-span-2 lg:row-span-2">
                <Overlay a={picks[0]} tall />
              </Item>

              {picks.slice(1, 5).map((a) => (
                <Item key={a.id} className="lg:col-span-1">
                  <Overlay a={a} />
                </Item>
              ))}
            </Stagger>
          </Wrap>
        </section>
      )}

      <Wrap>
        {/* Category sections */}
        {sectionsQuery.isLoading ? (
          <SectionsSkeleton />
        ) : sectionsQuery.isError ? (
          <div className="mt-14 py-8 text-center text-sm text-slate-500">
            Unable to load category stories.
          </div>
        ) : (
          <div className="mt-14 space-y-14">
            {sections.map((s, i) => (
              <CategoryBlock key={s.category.id} s={s} i={i} />
            ))}
          </div>
        )}

        {/* Opinion */}
        {feedQuery.isLoading && (
          <section className="mt-16">
            <Skeleton className="h-7 w-36 mb-6" />
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-48 w-full" />
              ))}
            </div>
          </section>
        )}

        {opinion.length > 0 && (
          <Reveal>
            <section className="mt-16 bg-white border-t-4 border-gold -mx-4 sm:mx-0 px-4 sm:px-8 py-10">
              <SectionTitle to={to("/category/opinion")}>
                {t("opinion")}
              </SectionTitle>

              <Stagger className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 pt-3">
                {opinion.map((a) => (
                  <Item key={a.id}>
                    <Op a={a} />
                  </Item>
                ))}
              </Stagger>
            </section>
          </Reveal>
        )}

        <NewsletterBox />
      </Wrap>
    </>
  );
}
