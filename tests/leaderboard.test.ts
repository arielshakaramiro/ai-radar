import { describe, expect, test } from 'vitest';
import { frontierByOrg, openVsClosed, parseLeaderboard } from '@/lib/sources/leaderboard';
const head = 'date,model,organization,license,rating,rating_lower,rating_upper,votes,rank\n';
const s = parseLeaderboard(head +
  '2026-01-01,a1,a,Proprietary,1500,0,0,1,1\n' +
  '2026-01-01,a2,a,Proprietary,1400,0,0,1,3\n' +
  '2026-01-01,b1,b,MIT,1450,0,0,1,2\n' +
  '2026-01-08,a1,a,Proprietary,1510,0,0,1,1\n', 'text');
describe('leaderboard', () => {
  test('Proprietary is closed', () => expect([s[0].open, s[2].open]).toEqual([false, true]));
  test('openVsClosed gives null when a side is missing', () =>
    expect(openVsClosed(s)).toEqual([{ date: '2026-01-01', open: 1450, closed: 1500 }, { date: '2026-01-08', open: null, closed: 1510 }]));
  test('frontier takes best rating per org per date', () =>
    expect(frontierByOrg([...s, { ...s[2], date: '2026-01-08' }], 6)).toEqual([
      { date: '2026-01-01', a: 1500, b: 1450 }, { date: '2026-01-08', a: 1510, b: 1450 },
    ]));
  test('frontier keeps only orgs leading in the latest snapshot', () =>
    expect(frontierByOrg(s, 1)[0]).toEqual({ date: '2026-01-01', a: 1500 }));
});
