'use client';
import { useState, type ReactNode } from 'react';
import { filterBy } from '@/lib/filter';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export interface Column<T> { head: string; num?: boolean; cell: (r: T) => ReactNode }
export interface Filter { key: string; label: string; options: string[] }
const PAGE = 50;

export function DataTable<T>({ lang, rows, columns, filters, get, rowKey }: {
  lang: Lang; rows: T[]; columns: Column<T>[]; filters: Filter[];
  get: (r: T, k: string) => string | string[]; rowKey: (r: T) => string;
}) {
  const [f, setF] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const shown = filterBy(rows, f, get);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  return (
    <>
      <div className="filters">
        {filters.map((x) => (
          <label key={x.key}>{x.label}
            <select value={f[x.key] ?? ''} onChange={(e) => { setF({ ...f, [x.key]: e.target.value }); setPage(0); }}>
              <option value="">{t(lang, 'all')}</option>
              {x.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ))}
        <output>{shown.length.toLocaleString(lang)} {t(lang, 'results')}</output>
      </div>
      <div className="scroll">
        <table>
          <thead><tr>{columns.map((c) => <th key={c.head} className={c.num ? 'num' : undefined}>{c.head}</th>)}</tr></thead>
          <tbody>
            {shown.slice(page * PAGE, (page + 1) * PAGE).map((r) => (
              <tr key={rowKey(r)}>{columns.map((c) => <td key={c.head} className={c.num ? 'num' : undefined}>{c.cell(r)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>{t(lang, 'previous')}</button>
        <span>{page + 1} / {pages}</span>
        <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>{t(lang, 'next')}</button>
      </div>
    </>
  );
}

export const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort();

export const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) =>
  href ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : <>{children}</>;
