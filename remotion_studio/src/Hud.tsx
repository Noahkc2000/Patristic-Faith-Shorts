// HUD layer for the 3D explainer channel: callouts that FOLLOW a 3D point (ring + pulsing ring + leader line +
// 1–2 word label), gauges, a countdown and telemetry readouts. Every piece pops in with a back-out overshoot,
// lines draw on, nothing moves linearly, everything stays inside the safe area (x 5–85 %, y 7–70 %).
import React from 'react';
import {CAPTION_FONT, MONO_FONT} from './fonts';
import {backOut, clamp01, keyed, outCubic, outExpo, ramp} from './motion';
import type {Callout as CalloutT, Countdown as CountdownT, Gauge as GaugeT, Readout as ReadoutT} from './types';

const SAFE = {x0: 0.05, x1: 0.85, y0: 0.07, y1: 0.7};
const textFx = (px: number): React.CSSProperties => ({
  fontFamily: CAPTION_FONT, fontWeight: 900, color: '#fff', WebkitTextStroke: `${Math.max(4, px * 0.16)}px #000`,
  paintOrder: 'stroke fill', textShadow: `0 ${px * 0.06}px 0 rgba(0,0,0,0.5)`, whiteSpace: 'nowrap', textTransform: 'uppercase',
});

/** One callout. `f` = frames since it appears, `len` = its length in frames, `p` = the anchor in PIXELS. */
export const Callout: React.FC<{c: CalloutT; f: number; len: number; p: [number, number]; W: number; H: number; accent: string}> =
  ({c, f, len, p, W, H, accent}) => {
    if (f < 0 || f > len) return null;
    const col = c.color ?? accent;
    const out = clamp01((f - (len - 6)) / 6);              // last 6 frames: shrink away
    const fade = 1 - outCubic(out);
    const ring = backOut(clamp01(f / 6), 2.0) * fade;
    const draw = ramp(f, 3, 11, 0, 1, outExpo);
    const lab = backOut(clamp01((f - 8) / 5), 2.2) * fade;  // label pops in as the line arrives (1.08 overshoot)
    const fs = 58;
    const labW = c.text.length * fs * 0.7 + 20;
    const side = c.side ?? (p[0] > W * 0.5 ? 'left' : 'right');
    const dx = side === 'right' ? 1 : -1;
    // elbow leader: up-and-out 45°, then horizontal to the label
    let ex = p[0] + dx * 120;
    let ey = p[1] - 120 - (c.rise ?? 0);  // rise (opt-in): move the label up (+) or down (−) to avoid another label
    ey = Math.max(H * SAFE.y0 + fs, Math.min(H * SAFE.y1 - fs, ey));
    let lx = ex + dx * 90;
    if (side === 'right') lx = Math.min(lx, W * SAFE.x1 + 80 - labW);
    else lx = Math.max(lx - labW, W * SAFE.x0);
    ex = side === 'right' ? Math.min(ex, lx - 20) : Math.max(ex, lx + labW + 20);
    const endX = side === 'right' ? lx - 14 : lx + labW + 14;
    const segA = Math.hypot(ex - p[0], ey - p[1]);
    const segB = Math.abs(endX - ex);
    const total = segA + segB;
    const pulseK = (f % 24) / 24;
    return (
      <>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={`M ${p[0]} ${p[1]} L ${ex} ${ey} L ${endX} ${ey}`} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={11}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={total} strokeDashoffset={total * (1 - draw)} opacity={fade} />
          <path d={`M ${p[0]} ${p[1]} L ${ex} ${ey} L ${endX} ${ey}`} fill="none" stroke="#fff" strokeWidth={5}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={total} strokeDashoffset={total * (1 - draw)} opacity={fade} />
          {/* pulsing ring (repeats every 0.8 s) + steady ring + dot */}
          <circle cx={p[0]} cy={p[1]} r={22 + 46 * outCubic(pulseK)} fill="none" stroke={col} strokeWidth={5} opacity={(1 - pulseK) * 0.8 * fade} />
          <circle cx={p[0]} cy={p[1]} r={24 * ring} fill="none" stroke="#000" strokeWidth={11} opacity={0.5 * fade} />
          <circle cx={p[0]} cy={p[1]} r={24 * ring} fill="none" stroke={col} strokeWidth={6} />
          <circle cx={p[0]} cy={p[1]} r={7 * ring} fill="#fff" stroke="#000" strokeWidth={3} />
        </svg>
        <div style={{position: 'absolute', left: lx, top: ey, transform: `translateY(-50%) scale(${lab})`,
          transformOrigin: side === 'right' ? 'left center' : 'right center', ...textFx(fs), fontSize: fs}}>
          {c.text}
          <div style={{height: 7, marginTop: 4, width: `${100 * draw}%`, background: col, borderRadius: 4, border: '2px solid #000'}} />
        </div>
      </>
    );
  };

/** Arc gauge with a red zone, ticks, an eased needle and a number readout. `t` = seconds into the shot. */
export const Gauge: React.FC<{g: GaugeT; t: number; f: number; cx: number; cy: number; r?: number; accent: string}> =
  ({g, t, f, cx, cy, r = 150, accent}) => {
    const lo = g.min ?? 0;
    const v = keyed(t, g.keys);
    const k = clamp01((v - lo) / (g.max - lo));
    const a0 = Math.PI * 0.8;
    const a1 = Math.PI * 2.2;
    const ang = (q: number) => a0 + (a1 - a0) * q;
    const pt = (q: number, rr: number) => [cx + rr * Math.cos(ang(q)), cy + rr * Math.sin(ang(q))];
    const arc = (q0: number, q1: number, rr: number) => {
      const [x0, y0] = pt(q0, rr);
      const [x1, y1] = pt(q1, rr);
      return `M ${x0} ${y0} A ${rr} ${rr} 0 ${(q1 - q0) * (a1 - a0) > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
    };
    const s = backOut(clamp01(f / 7), 1.6);
    const redQ = g.red !== undefined ? clamp01((g.red - lo) / (g.max - lo)) : 2;
    const hot = k >= redQ;
    const [nx, ny] = pt(k, r * 0.78);
    return (
      <div style={{position: 'absolute', left: cx - r - 30, top: cy - r - 30, width: 2 * r + 60, height: 2 * r + 60, transform: `scale(${s})`}}>
        <svg width={2 * r + 60} height={2 * r + 60} viewBox={`${cx - r - 30} ${cy - r - 30} ${2 * r + 60} ${2 * r + 60}`}>
          <circle cx={cx} cy={cy} r={r + 18} fill="rgba(10,12,16,0.72)" stroke="#000" strokeWidth={4} />
          <path d={arc(0, 1, r)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={18} strokeLinecap="round" />
          {redQ <= 1 && <path d={arc(redQ, 1, r)} fill="none" stroke="#FF4D4D" strokeWidth={18} strokeLinecap="round" opacity={0.85} />}
          <path d={arc(0, Math.max(0.001, k), r)} fill="none" stroke={hot ? '#FF4D4D' : accent} strokeWidth={18} strokeLinecap="round" />
          {Array.from({length: 11}, (_, i) => {
            const [x0, y0] = pt(i / 10, r - 22);
            const [x1, y1] = pt(i / 10, r - (i % 5 === 0 ? 44 : 34));
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeWidth={i % 5 === 0 ? 5 : 3} opacity={0.8} />;
          })}
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#000" strokeWidth={12} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={13} fill="#fff" stroke="#000" strokeWidth={4} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: r + 52, textAlign: 'center', ...textFx(54), fontSize: 54,
          color: hot ? '#FF4D4D' : '#fff', fontVariantNumeric: 'tabular-nums'}}>
          {v.toFixed(g.decimals ?? 0)}<span style={{fontSize: 30}}> {g.unit ?? ''}</span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: r + 116, textAlign: 'center', ...textFx(30), fontSize: 30}}>{g.label}</div>
      </div>
    );
  };

/** Big countdown numbers (each pops in with a tick sound from the cue list; ≤ 3 turns red). */
export const Countdown: React.FC<{c: CountdownT; t: number; fps: number; W: number; H: number}> = ({c, t, fps, W, H}) => {
  const every = c.every ?? 1;
  const k = Math.floor((t - (c.at ?? 0)) / every);
  if (k < 0 || k >= c.from) return null;
  const n = c.from - k;
  const f = (t - (c.at ?? 0) - k * every) * fps;
  const s = 0.6 + 0.4 * backOut(clamp01(f / 4), 2.4);
  const o = 1 - clamp01((f - every * fps + 4) / 4);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: H * 0.17, textAlign: 'center', transform: `translateY(-50%) scale(${s})`,
      opacity: o, ...textFx(220), fontSize: 220, color: n <= 3 ? '#FF4D4D' : '#fff', fontVariantNumeric: 'tabular-nums'}}>
      {n}
    </div>
  );
};

/** Telemetry lines that count up (label ……… value unit). */
export const Readouts: React.FC<{items: ReadoutT[]; t: number; f: number; x: number; y: number; w: number; accent: string}> =
  ({items, t, f, x, y, w, accent}) => (
    <div style={{position: 'absolute', left: x, top: y, width: w}}>
      {items.map((r, i) => {
        const s = backOut(clamp01((f - i * 3) / 5), 1.8);
        return (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', transform: `scaleY(${s})`,
            fontFamily: MONO_FONT, fontWeight: 700, fontSize: 40, color: '#fff', padding: '6px 18px', marginBottom: 8,
            background: 'rgba(10,12,16,0.72)', borderLeft: `8px solid ${accent}`, borderRadius: 8}}>
            <span style={{opacity: 0.8}}>{r.label}</span>
            <span style={{fontVariantNumeric: 'tabular-nums'}}>{keyed(t, r.keys).toFixed(r.decimals ?? 0)} {r.unit ?? ''}</span>
          </div>
        );
      })}
    </div>
  );
