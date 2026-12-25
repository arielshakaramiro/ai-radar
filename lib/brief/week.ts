import { mondayOf } from '../trends';

export interface Week { id: string; from: string; to: string }
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function previousIsoWeek(now: Date): Week {
  const jakarta = iso(now.getTime() + 7 * 3_600_000);
  const from = iso(Date.parse(mondayOf(jakarta)) - 7 * DAY);
  const thursday = new Date(Date.parse(from) + 3 * DAY);
  const year = thursday.getUTCFullYear();
  const n = Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;
  return { id: `${year}-W${String(n).padStart(2, '0')}`, from, to: iso(Date.parse(from) + 6 * DAY) };
}
