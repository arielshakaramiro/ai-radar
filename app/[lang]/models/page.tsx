import { SplitWords } from '@/components/SplitWords';
import { pageTitle } from '@/lib/metadata';
import { ModelsView } from '@/components/ModelsView';
import { Freshness } from '@/components/Freshness';
import { loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang, Meta } from '@/lib/types';

export const generateMetadata = pageTitle('models');

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1><SplitWords text={t(lang, 'models')} /></h1>
      <Freshness lang={lang} date={loadData<Meta>('meta').latest.models} maxDays={3} />
      <ModelsView lang={lang} />
    </>
  );
}
