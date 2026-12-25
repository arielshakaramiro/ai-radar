import { SplitWords } from '@/components/SplitWords';
import { pageTitle } from '@/lib/metadata';
import { TrendingView } from '@/components/TrendingView';
import { Freshness } from '@/components/Freshness';
import { loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang, Meta } from '@/lib/types';

export const generateMetadata = pageTitle('trending');

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1><SplitWords text={t(lang, 'trending')} /></h1>
      <Freshness lang={lang} date={loadData<Meta>('meta').latest.trending} maxDays={3} />
      <TrendingView lang={lang} />
    </>
  );
}
