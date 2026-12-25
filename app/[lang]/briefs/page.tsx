import { SplitWords } from '@/components/SplitWords';
import { pageTitle } from '@/lib/metadata';
import Link from 'next/link';
import { loadBriefs } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export const generateMetadata = pageTitle('briefs');

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const briefs = loadBriefs();
  return (
    <>
      <h1><SplitWords text={t(lang, 'briefs')} /></h1>
      {briefs.length === 0 ? <p>{t(lang, 'noBrief')}</p> : (
        <ul className="archive">{briefs.map((b) => <li key={b.week.id}><Link href={`/${lang}/briefs/${b.week.id}`}>{b.week.from} – {b.week.to}</Link></li>)}</ul>
      )}
    </>
  );
}
