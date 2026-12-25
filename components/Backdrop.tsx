'use client';
import { useEffect, useState } from 'react';
import Topography from './vendor/Topography';

export function Backdrop() {
  const [still, setStill] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(query.matches);
    // the terrain is heavy: skip it where WebGL is emulated in software, and start it after the page is usable
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const timer = window.setTimeout(update, 300);
    query.addEventListener('change', update);
    return () => {
      window.clearTimeout(timer);
      query.removeEventListener('change', update);
    };
  }, []);
  return (
    <div className="backdrop" aria-hidden="true">
      {still !== null && (
        <Topography color="#ff6a3d" lineCount={18} lineWidth={1.1} speed={still ? 0 : 0.22} morph={still ? 0 : 0.2}
          glow={0.6} fog={0.3} brightness={1.5} dpr={1} intro={!still} mouseInteraction={!still}
          clickEffect={still ? 'none' : 'pulse'} markers="plus" />
      )}
    </div>
  );
}
