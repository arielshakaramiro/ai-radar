import { z } from 'zod';
import type { Facts } from './facts';
import type { Section } from './types';

const text = z.object({ en: z.string().trim().min(1).max(900), id: z.string().trim().min(1).max(900) });
const schema = z.object({
  sections: z.array(z.object({ title: text, body: text, refs: z.array(z.string()).min(1) })).min(2).max(4),
});

const LINK = /https?:|www\.|\]\(|\b[\w-]+\.(com|net|org|io|ai|co|dev|xyz|id|example)\b/i;
// Thousands separators are dropped; a decimal point stays, so 4.1 is never read as 41.
const numbers = (s: string) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) =>
  /^\d{1,3}([.,]\d{3})+$/.test(n) ? n.replace(/[.,]/g, '') : n.replace(',', '.').replace(/^0+(?=\d)/, ''));

export function validateDraft(raw: string, facts: Facts): Section[] {
  const json = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const { sections } = schema.parse(JSON.parse(json));
  const known = new Set(facts.items.map((i) => i.ref));
  const byRef = new Map(facts.items.map((i) => [i.ref, `${i.title} ${i.note}`]));
  const { id, from, to } = facts.week;
  const weekNumbers = numbers(`${id} ${from} ${to}`.replace(/-/g, ' '));
  // Every day of the week, so "December 21 to 27" or "on the 23rd" is allowed.
  for (let d = Date.parse(from); d <= Date.parse(to); d += 86_400_000) weekNumbers.push(String(new Date(d).getUTCDate()));
  const names = facts.items.map((i) => i.title.toLowerCase()).join(' ');

  for (const s of sections) {
    const unknown = s.refs.find((r) => !known.has(r));
    if (unknown) throw new Error(`unknown ref: ${unknown}`);
    const allowed = new Set([...weekNumbers, ...numbers(s.refs.map((r) => byRef.get(r)).join(' '))]);
    for (const t of [s.title.en, s.title.id, s.body.en, s.body.id]) {
      const link = t.match(LINK)?.[0];
      // A model or repo may legitimately be called something like "x.ai".
      if (link && !names.includes(link.toLowerCase())) throw new Error('link in text');
      const made = numbers(t).find((n) => !allowed.has(n));
      if (made) throw new Error(`number not in facts: ${made}`);
    }
  }
  return sections;
}
