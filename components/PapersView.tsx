'use client';
import { t } from '@/lib/i18n';
import type { Lang, Paper } from '@/lib/types';
import { DataTable, ExternalLink, options } from './DataTable';
import { useData } from './useData';

export function PapersView({ lang }: { lang: Lang }) {
  const { data, error } = useData<Paper[]>('papers');
  if (!data) return <p>{t(lang, error ? 'loadError' : 'loading')}</p>;
  const rows = [...data].sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score);
  return (
    <DataTable lang={lang} rows={rows} rowKey={(p) => p.id} get={(p) => p.categories}
      filters={[{ key: 'category', label: t(lang, 'category'), options: options(rows.flatMap((p) => p.categories)) }]}
      columns={[
        { head: t(lang, 'title'), cell: (p) => {
          const s = p.summary[lang];
          return (<>
            <ExternalLink href={p.url}>{p.title}</ExternalLink>
            {s && <details><summary>{t(lang, 'summary')}</summary><p>{s.tldr}</p><p>{s.why}</p></details>}
          </>);
        } },
        { head: t(lang, 'date'), cell: (p) => <span className="nowrap">{p.date}</span> },
        { head: t(lang, 'score'), num: true, cell: (p) => p.score },
      ]} />
  );
}
