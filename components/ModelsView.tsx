'use client';
import { t } from '@/lib/i18n';
import type { Lang, Model } from '@/lib/types';
import { DataTable, ExternalLink, options } from './DataTable';
import { useData } from './useData';

export function ModelsView({ lang }: { lang: Lang }) {
  const { data, error } = useData<Model[]>('models');
  if (!data) return <p>{t(lang, error ? 'loadError' : 'loading')}</p>;
  const rows = [...data].sort((a, b) => b.likes - a.likes);
  return (
    <DataTable lang={lang} rows={rows} rowKey={(m) => m.category + m.id}
      get={(m, k) => (k === 'task' ? m.task : k === 'license' ? m.license : m.category)}
      filters={[
        { key: 'category', label: t(lang, 'category'), options: options(rows.map((m) => m.category)) },
        { key: 'task', label: t(lang, 'task'), options: options(rows.map((m) => m.task)) },
        { key: 'license', label: t(lang, 'license'), options: options(rows.map((m) => m.license)) },
      ]}
      columns={[
        { head: t(lang, 'model'), cell: (m) => <ExternalLink href={m.url}>{m.id}</ExternalLink> },
        { head: t(lang, 'task'), cell: (m) => m.task },
        { head: t(lang, 'size'), num: true, cell: (m) => (m.paramsB === null ? '–' : `${m.paramsB}B`) },
        { head: t(lang, 'license'), cell: (m) => m.license || '–' },
        { head: t(lang, 'likes'), num: true, cell: (m) => m.likes.toLocaleString(lang) },
        { head: t(lang, 'downloads'), num: true, cell: (m) => m.downloads.toLocaleString(lang) },
      ]} />
  );
}
