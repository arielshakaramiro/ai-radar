import { expect, test } from 'vitest';
import { filterBy } from '@/lib/filter';
const rows = [{ a: 'x', t: ['p', 'q'] }, { a: 'y', t: ['q'] }];
const get = (r: (typeof rows)[number], k: string) => (k === 'a' ? r.a : r.t);
test('empty filters return everything', () => expect(filterBy(rows, { a: '', t: '' }, get)).toEqual(rows));
test('matches inside an array column', () => expect(filterBy(rows, { t: 'p' }, get)).toEqual([rows[0]]));
test('filters combine', () => expect(filterBy(rows, { a: 'y', t: 'p' }, get)).toEqual([]));
