import React, { useMemo } from 'react';
import { loadDistribution } from './loadDistribution';
import { fmtNum } from './boxInfo';
const modes = [['off', 'Off'], ['halves', 'Left / right'], ['layers', 'Height layers']];
const labels = { left: 'Left (x < midpoint)', right: 'Right (x ≥ midpoint)', lower: 'Lower third', middle: 'Middle third', upper: 'Upper third' };
export default function LoadDistributionPanel({ mode, onChange, items, width, height, binCount, moving }) {
  const stats = useMemo(() => mode === 'off' ? [] : Array.from({ length: binCount }, (_, bin) =>
    loadDistribution(items.filter(it => Number(it.bin_id ?? 0) === bin), width, height)), [mode, items, width, height, binCount]);
  return <section aria-label="Load distribution" style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, marginBottom: 8, background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: 13 }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
      <strong>Load distribution (M-7)</strong><div className="tabs-inline">{modes.map(([k, name]) => <button key={k} type="button" aria-pressed={mode === k} className={mode === k ? 'active' : ''} onClick={() => onChange(k)}>{name}</button>)}</div>
    </div>
    {mode !== 'off' && <>
      <div style={{ marginTop: 8, color: 'var(--text-dim)' }}>Visible, settled boxes only; filters and playback apply. {moving ? 'Moving box excluded. ' : ''}Assigned by box centre. Descriptive only — not dynamic vehicle stability.</div>
      {stats.map((s, bin) => s && <div key={bin} style={{ marginTop: 10 }}>
        {binCount > 1 && <strong>Container {bin + 1}</strong>}
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead><tr><th scope="col">Region</th><th scope="col" style={{ textAlign: 'right' }}>Boxes</th><th scope="col" style={{ textAlign: 'right' }}>Mass (kg)</th></tr></thead>
          <tbody>{Object.entries(mode === 'halves' ? s.halves : s.layers).map(([k,g]) => <tr key={k} style={{ borderTop: '1px solid var(--border)' }}><td style={{ padding: '5px 0' }}>{labels[k]}</td><td style={{ textAlign: 'right' }}>{g.count}</td><td style={{ textAlign: 'right' }}>{fmtNum(g.mass,2)}{g.missingMass ? ' (known only)' : ''}</td></tr>)}</tbody>
        </table>
        {mode === 'halves' && <div style={{ marginTop: 6, fontWeight: 600 }}>Left-right mass imbalance: {s.imbalance === null ? 'Unavailable' : fmtNum(s.imbalance,2) + '%'}</div>}
        {(s.missingMass > 0 || s.skipped > 0) && <div style={{ color: 'var(--amber)' }}>{s.missingMass} missing mass; {s.skipped} missing valid geometry.</div>}
      </div>)}
    </>}
  </section>;
}
export function DistributionPlanes({ mode, L, H, D }) {
  if (mode === 'off' || !(L > 0 && H > 0 && D > 0)) return null;
  const plane = (key, position, rotation, size) => <mesh key={key} position={position} rotation={rotation} raycast={() => null}><planeGeometry args={size} /><meshBasicMaterial color="#38bdf8" transparent opacity={0.16} depthWrite={false} side={2} /></mesh>;
  return <group>{mode === 'halves' ? plane('mid',[L/2,H/2,D/2],[0,Math.PI/2,0],[D,H]) : [1,2].map(i => plane(i,[L/2,H*i/3,D/2],[-Math.PI/2,0,0],[L,D]))}</group>;
}
