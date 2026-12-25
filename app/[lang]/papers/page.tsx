import { PapersView } from '@/components/PapersView';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1>{t(lang, 'papers')}</h1>
      <PapersView lang={lang} />
    </>
  );
}
