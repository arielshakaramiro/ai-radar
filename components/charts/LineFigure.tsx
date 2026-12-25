'use client';
import { useEffect, useRef, useState } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { latestValues } from '@/lib/chart';
import type { Series } from '@/lib/types';

export interface Key { name: string; label: string; slot: number; dash?: boolean }

const colorOf = (slot: number) => (slot ? `var(--series-${slot})` : 'var(--muted)');

export function LineFigure({ title, data, keys, fit }: { title: string; data: Series[]; keys: Key[]; fit?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [focus, setFocus] = useState<string | null>(null);

  // mount the lines only once the chart scrolls into view, so the draw-in is visible
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); observer.disconnect(); }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const latest = latestValues(data, keys.map((k) => k.name));
  const ranked = [...keys].sort((a, b) => (latest[b.name] ?? -Infinity) - (latest[a.name] ?? -Infinity));
  const shown = [...keys].sort((a, b) => a.slot - b.slot).filter((k) => !hidden.includes(k.name));
  const toggle = (name: string) => setHidden((now) =>
    now.includes(name) ? now.filter((n) => n !== name) : shown.length > 1 ? [...now, name] : now);
  const dim = (name: string) => (focus && focus !== name && !hidden.includes(focus) ? 0.14 : 1);
  const area = keys.length <= 2;

  return (
    <figure className="chart" ref={ref}>
      <figcaption>{title}</figcaption>
      <div className="legend">
        {ranked.map((k) => (
          <button key={k.name} type="button" aria-pressed={!hidden.includes(k.name)} onClick={() => toggle(k.name)}
            onMouseEnter={() => setFocus(k.name)} onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(k.name)} onBlur={() => setFocus(null)}>
            <i style={{ background: colorOf(k.slot) }} />
            {k.label}
            {latest[k.name] !== null && <b>{Math.round(latest[k.name]!)}</b>}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 8, right: 14, bottom: 0, left: 0 }}>
          <defs>
            {keys.map((k) => (
              <linearGradient key={k.name} id={`fill-${k.slot}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: colorOf(k.slot), stopOpacity: 0.3 }} />
                <stop offset="100%" style={{ stopColor: colorOf(k.slot), stopOpacity: 0 }} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="var(--line)" strokeDasharray="2 6" vertical={false} />
          <XAxis dataKey="date" stroke="var(--line)" tick={{ fill: 'var(--muted)' }} tickLine={false} tickMargin={10}
            tickFormatter={(d: string) => d.slice(2)} minTickGap={32} />
          <YAxis stroke="var(--line)" tick={{ fill: 'var(--muted)' }} axisLine={false} tickLine={false} width={44} allowDecimals={false}
            domain={fit ? [(min: number) => Math.floor(min - 10), (max: number) => Math.ceil(max + 10)] : [0, 'auto']} />
          <Tooltip contentStyle={{ background: 'rgb(6 20 26 / 0.94)', border: '1px solid var(--line)', borderRadius: '12px 4px' }}
            itemStyle={{ color: 'var(--ink)' }} itemSorter={(item) => -Number(item.value)}
            cursor={{ stroke: 'var(--accent)', strokeDasharray: '4 4' }} />
          {seen && shown.map((k) => {
            const common = {
              dataKey: k.name, name: k.label, type: 'monotone' as const, stroke: colorOf(k.slot), strokeWidth: focus === k.name ? 3.5 : 2,
              strokeDasharray: k.dash ? '6 4' : undefined, strokeOpacity: dim(k.name), dot: data.length < 3,
              activeDot: { r: 5, stroke: 'var(--bg)', strokeWidth: 2 }, isAnimationActive: 'auto' as const,
              animationDuration: 1400, animationEasing: 'ease-out' as const,
            };
            return area ? <Area key={k.name} {...common} fill={`url(#fill-${k.slot})`} /> : <Line key={k.name} {...common} />;
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </figure>
  );
}
