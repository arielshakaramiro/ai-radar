import Link from 'next/link';
import { BriefArticle } from '@/components/BriefArticle';
import { ExternalLink } from '@/components/DataTable';
import { CountUp } from '@/components/CountUp';
import { SplitWords } from '@/components/SplitWords';
import SpotlightCard from '@/components/vendor/SpotlightCard';
import { Freshness } from '@/components/Freshness';
import { loadBriefs, loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import { uniqueById } from '@/lib/search';
import { latestPerRepo } from '@/lib/trends';
import type { Lang, Leaderboard, Meta, Model, Paper, Repo } from '@/lib/types';

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const meta = loadData<Meta>('meta');
  const papers = loadData<Paper[]>('papers').sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score);
  const models = uniqueById(loadData<Model[]>('models')).filter((m) => Date.parse(meta.latest.models) - Date.parse(m.firstSeen) <= 6 * 86_400_000)
    .sort((a, b) => b.likes - a.likes);
  const board = loadData<Leaderboard>('leaderboard').latest.filter((s) => s.arena === 'text');
  const repos = latestPerRepo(loadData<Repo[]>('trending')).filter((r) => r.isAi && r.date === meta.latest.trending)
    .sort((a, b) => b.starsToday - a.starsToday);
  const [brief] = loadBriefs();
  const sources = [
    { key: 'papers', date: meta.latest.papers, max: 3, items: papers.map((p) => ({ name: p.title, url: p.url })) },
    { key: 'models', date: meta.latest.models, max: 3, items: models.map((m) => ({ name: m.id, url: m.url })) },
    { key: 'leaderboard', date: meta.latest.leaderboard, max: 10, items: board.map((s) => ({ name: `${s.model} (${s.org})`, url: '' })) },
    { key: 'trending', date: meta.latest.trending, max: 3, items: repos.map((r) => ({ name: r.repo, url: r.url })) },
  ] as const;
  return (
    <>
      <div className="hero">
        <div className="hero__body">
        <h1><SplitWords text={t(lang, 'tagline')} /></h1>
        {brief && (
          <>
            <dl className="stats">
              {([['countPapers', brief.counts.papers], ['countModels', brief.counts.models], ['countRepos', brief.counts.aiRepos]] as const).map(([k, n]) => (
                <div key={k}><dt>{t(lang, k)}</dt><dd><CountUp value={n} /></dd></div>
              ))}
            </dl>
            <p className="fresh">{brief.week.from} – {brief.week.to}</p>
          </>
        )}
      </div>
      </div>
      {brief ? (
        <div className="latest">
          <BriefArticle lang={lang} brief={brief} heading={t(lang, 'latestBrief')} counts={false} />
          <p><Link className="more" href={`/${lang}/briefs`}>{t(lang, 'briefs')}</Link></p>
        </div>
      ) : <p className="fresh">{t(lang, 'noBrief')}</p>}
      <div className="sources">
        {sources.map((s) => (
          <section key={s.key}>
            <SpotlightCard className="panel" spotlightColor="#ff6a3d" intensity={0.14} spotlightSize={320}>
              <h2><Link href={`/${lang}/${s.key}`}>{t(lang, s.key)}</Link></h2>
              <Freshness lang={lang} date={s.date} maxDays={s.max} />
              <ol>{s.items.slice(0, 5).map((i) => <li key={i.name}><ExternalLink href={i.url}>{i.name}</ExternalLink></li>)}</ol>
            </SpotlightCard>
          </section>
        ))}
      </div>
    </>
  );
}
