'use client';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Series } from '@/lib/types';

export interface Key { name: string; label: string; slot: number; dash?: boolean }

export function LineFigure({ title, data, keys, fit }: { title: string; data: Series[]; keys: Key[]; fit?: boolean }) {
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="date" stroke="var(--muted)" tickFormatter={(d: string) => d.slice(2)} minTickGap={24} />
          <YAxis stroke="var(--muted)" width={44} allowDecimals={false}
            domain={fit ? [(min: number) => Math.floor(min - 10), (max: number) => Math.ceil(max + 10)] : [0, 'auto']} />
          <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px 4px' }} itemStyle={{ color: 'var(--ink)' }} />
          <Legend formatter={(v) => <span style={{ color: 'var(--ink)' }}>{v}</span>} />
          {[...keys].sort((a, b) => a.slot - b.slot).map((k) => (
            <Line key={k.name} dataKey={k.name} name={k.label} stroke={k.slot ? `var(--series-${k.slot})` : 'var(--muted)'}
              strokeWidth={2} strokeDasharray={k.dash ? '6 4' : undefined} dot={data.length < 3} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
