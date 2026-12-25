import { LeaderboardView } from '@/components/LeaderboardView';
import { loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang, Leaderboard } from '@/lib/types';

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1>{t(lang, 'leaderboard')}</h1>
      <LeaderboardView lang={lang} board={loadData<Leaderboard>('leaderboard')} />
    </>
  );
}
