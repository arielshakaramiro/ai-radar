import type { Brief } from '@/lib/brief/types';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { ExternalLink } from './DataTable';

export function BriefArticle({ lang, brief, heading, counts = true }: { lang: Lang; brief: Brief; heading: string; counts?: boolean }) {
  const items = new Map(brief.items.map((i) => [i.ref, i]));
  return (
    <article className="brief">
      <h2>{heading}</h2>
      <p className="fresh">{brief.week.from} – {brief.week.to}. {t(lang, brief.mode === 'llm' ? 'modeLlm' : 'modeTemplate')}</p>
      {counts && <p>
        {brief.counts.papers.toLocaleString(lang)} {t(lang, 'countPapers')}, {brief.counts.models.toLocaleString(lang)} {t(lang, 'countModels')}, {brief.counts.aiRepos.toLocaleString(lang)} {t(lang, 'countRepos')}
      </p>}
      {brief.sections.map((s) => (
        <section key={s.title.en}>
          <h3>{s.title[lang]}</h3>
          <p>{s.body[lang]}</p>
          {s.refs.length > 0 && (
            <details>
              <summary>{t(lang, 'sources')} ({s.refs.length})</summary>
              <ul>{s.refs.map((r) => {
                const i = items.get(r);
                return i && <li key={r}><ExternalLink href={i.url}>{i.title}</ExternalLink></li>;
              })}</ul>
            </details>
          )}
        </section>
      ))}
    </article>
  );
}
