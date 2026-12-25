import type { Lang } from '../types';
import type { FactItem, Facts } from './facts';

export interface Section { title: Record<Lang, string>; body: Record<Lang, string>; refs: string[] }
export interface Brief {
  week: Facts['week']; generatedAt: string; mode: 'llm' | 'template';
  counts: Facts['counts']; sections: Section[]; items: FactItem[];
}
