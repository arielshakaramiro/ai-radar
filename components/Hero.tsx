'use client';
import type { ReactNode } from 'react';
import Radar from './vendor/Radar';

export function Hero({ children }: { children: ReactNode }) {
  return (
    <div className="hero">
      <div className="hero__radar" aria-hidden="true">
        <Radar color="#ff6a3d" speed={0.7} trail={0.4} scale={0.94} ringCount={5} targets={7} clutter={0.25} glow={0.9} />
      </div>
      <div className="hero__body">{children}</div>
    </div>
  );
}
