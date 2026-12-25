'use client';
import { useState } from 'react';
import { t } from '@/lib/i18n';
import { latestPerRepo, weeklyCounts } from '@/lib/trends';
import type { Lang, Repo } from '@/lib/types';
import { LineFigure } from './charts/LineFigure';
import { DataTable, ExternalLink, options } from './DataTable';
import { useData } from './useData';

export function TrendingView({ lang }: { lang: Lang }) {
  const { data, error } = useData<Repo[]>('trending');
  const [aiOnly, setAiOnly] = useState(true);
  if (!data) return <p>{t(lang, error ? 'loadError' : 'loading')}</p>;
  const rows = latestPerRepo(data).filter((r) => !aiOnly || r.isAi)
    .sort((a, b) => b.date.localeCompare(a.date) || a.rank - b.rank);
  const figure = (field: 'topics' | 'language', title: string) => {
    const series = weeklyCounts(data, field, 12);
    // Eight lines are unreadable; six is what the validated palette covers.
    const names = Object.keys(series.at(-1) ?? {}).filter((k) => k !== 'date').slice(0, 6);
    return <LineFigure title={title} data={series} keys={names.map((n, i) => ({ name: n, label: n, slot: i + 1 }))} />;
  };
  return (
    <>
      <div className="figures">
        {figure('topics', t(lang, 'topTopics'))}
        {figure('language', t(lang, 'topLanguages'))}
      </div>
      <label className="check">
        <input type="checkbox" checked={aiOnly} onChange={(e) => setAiOnly(e.target.checked)} /> {t(lang, 'aiOnly')}
      </label>
      <DataTable key={String(aiOnly)} lang={lang} rows={rows} rowKey={(r) => r.repo} get={(r) => r.language}
        filters={[{ key: 'language', label: t(lang, 'language'), options: options(rows.map((r) => r.language)) }]}
        columns={[
          { head: t(lang, 'repo'), cell: (r) => (<><ExternalLink href={r.url}>{r.repo}</ExternalLink><p className="desc">{r.description}</p></>) },
          { head: t(lang, 'language'), cell: (r) => r.language || '–' },
          { head: t(lang, 'stars'), num: true, cell: (r) => r.stars.toLocaleString(lang) },
          { head: t(lang, 'daysSeen'), num: true, cell: (r) => r.days },
          { head: t(lang, 'date'), cell: (r) => <span className="nowrap">{r.date}</span> },
        ]} />
    </>
  );
}
