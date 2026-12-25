import { SplitWords } from '@/components/SplitWords';
import { pageTitle } from '@/lib/metadata';
import { LeaderboardView } from '@/components/LeaderboardView';
import { loadData } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Lang, Leaderboard, Meta } from '@/lib/types';

export const generateMetadata = pageTitle('leaderboard');

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <>
      <h1><SplitWords text={t(lang, 'leaderboard')} /></h1>
      <LeaderboardView lang={lang} board={loadData<Leaderboard>('leaderboard')} dates={loadData<Meta>('meta').arenas} />
    </>
  );
}
