import { z } from 'zod';
import type { Facts } from './facts';
import type { Section } from './types';

const text = z.object({ en: z.string().trim().min(1).max(900), id: z.string().trim().min(1).max(900) });
const schema = z.object({
  sections: z.array(z.object({ title: text, body: text, refs: z.array(z.string()).min(1) })).min(2).max(4),
});

const LINK = /https?:|www\.|\]\(|\b[\w-]+\.(com|net|org|io|ai|co|dev|xyz|id|example)\b/i;
const numbers = (s: string) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/[.,]/g, ''));

export function validateDraft(raw: string, facts: Facts): Section[] {
  const json = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const { sections } = schema.parse(JSON.parse(json));
  const known = new Set(facts.items.map((i) => i.ref));
  const source = [...Object.values(facts.counts), ...facts.items.flatMap((i) => [i.title, i.note])].join(' ');
  const allowed = new Set(numbers(source));
  const names = facts.items.map((i) => i.title.toLowerCase()).join(' ');

  for (const s of sections) {
    const unknown = s.refs.find((r) => !known.has(r));
    if (unknown) throw new Error(`unknown ref: ${unknown}`);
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
