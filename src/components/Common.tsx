import React from 'react';
import { InterpretationResult } from '../types';

export const Lbl: React.FC<{ ch: string; u?: string }> = ({ ch, u }) => (
  <label className="lbl">
    {ch}
    {u && <span className="utag">{u}</span>}
  </label>
);

export const Inp: React.FC<{
  type?: string;
  step?: string;
  ph?: string;
  val: string;
  set: (v: string) => void;
  hi?: boolean;
}> = ({ type = 'text', step, ph, val, set, hi }) => (
  <input
    type={type}
    step={step || (type === 'number' ? 'any' : undefined)}
    placeholder={ph}
    value={val}
    className={`fld${hi ? ' hi' : ''}`}
    onChange={(e) => set(e.target.value)}
  />
);

export const Sel: React.FC<{
  val: string;
  set: (v: string) => void;
  opts: (string | { v: string; l: string })[];
}> = ({ val, set, opts }) => (
  <select className="fld" value={val} onChange={(e) => set(e.target.value)}>
    {opts.map((o, i) => (
      <option key={i} value={typeof o === 'object' ? o.v : o}>
        {typeof o === 'object' ? o.l : o}
      </option>
    ))}
  </select>
);

export const Bdg: React.FC<{ r: InterpretationResult | null }> = ({ r }) => {
  if (!r) return null;
  return <span className={`bdg ${r.c}`}>{r.t}</span>;
};

export const ReadOut: React.FC<{
  val: number | string | null;
  unit?: string;
  sub?: string | null;
  r: InterpretationResult | null;
  color?: string;
}> = ({ val, unit, sub, r, color = 'var(--teal)' }) => (
  <div className="readout">
    <div>
      <div className="rnum" style={{ color }}>
        {val !== null && val !== undefined && val !== '' ? val : '—'}
      </div>
      {unit && <div className="runit">{unit}</div>}
      {sub && <div className="rsub">{sub}</div>}
    </div>
    <Bdg r={r} />
  </div>
);

export const CalcWrap: React.FC<{
  title: string;
  fmla?: string;
  children: React.ReactNode;
}> = ({ title, fmla, children }) => (
  <div className="calcbox">
    <div className="calct">{title}</div>
    {fmla && <div className="fmla">{fmla}</div>}
    {children}
  </div>
);

export const SectBox: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <div className="sect">
    <div className="slbl">{label}</div>
    {children}
  </div>
);

export const Card: React.FC<{
  accent?: string;
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}> = ({ accent, icon, label, children }) => (
  <div className="card" style={{ borderLeft: `3px solid ${accent || 'transparent'}` }}>
    <div className="card-hdr" style={{ color: accent || 'var(--teal)' }}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
    <div className="cbody">{children}</div>
  </div>
);
