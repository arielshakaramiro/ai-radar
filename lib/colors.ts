// Color follows the lab, never its position in a chart.
const KNOWN: Record<string, number> = { google: 1, anthropic: 2, openai: 3, xiaomi: 4, meta: 5, alibaba: 6, xai: 7, deepseek: 8 };

export function labSlots(labs: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  const used = new Set(labs.map((l) => KNOWN[l]).filter(Boolean));
  const free = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => !used.has(n));
  for (const lab of [...labs].sort()) out[lab] = KNOWN[lab] ?? free.shift() ?? 0;
  return out;
}

export const isKnownLab = (lab: string) => lab in KNOWN;
