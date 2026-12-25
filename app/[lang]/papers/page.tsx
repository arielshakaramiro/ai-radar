import { SplitWords } from '@/components/SplitWords';
import { pageTitle } from '@/lib/metadata';
import { PapersView } from '@/components/PapersView';
import { Freshness } from '@/components/Freshness';
import { loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang, Meta } from '@/lib/types';

export const generateMetadata = pageTitle('papers');

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1><SplitWords text={t(lang, 'papers')} /></h1>
      <Freshness lang={lang} date={loadData<Meta>('meta').latest.papers} maxDays={3} />
      <PapersView lang={lang} />
    </>
  );
}
