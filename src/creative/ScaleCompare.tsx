// ScaleCompare + UnitGrid — make SIZE and NUMBERS visible (scholar-script FACT_ILLUSTRATION §3: "a scale picture the eye
// can compare … a counter that runs").
//
//   <ScaleCompare at={T.ark} items={[{shape: 'person', h: 1.75, label: 'YOU'}, {shape: 'boat', h: 13.5, w: 135, label: 'THE ARK', at: T.ark + 0.6}]} />
//      a familiar thing first (a person, a house), then the camera PULLS BACK to fit the big thing beside it, to scale.
//   <UnitGrid at={T.mountain} total={60_000_000} per={1_000_000} icon="coin" label="DAYS' WAGES" unitLabel="EACH COIN = 1,000,000 DAYS" />
//      a big number counted out as icons (each icon = `per`), filling row by row while the number runs up.
//
// Always compare with something the viewer KNOWS (a person, a house, a football pitch, a day's wage) — Heath's "make it
// concrete"; never a number alone. Round honestly ("≈") and say the basis small (FACT_ILLUSTRATION §3).
import React from 'react';
import {INK, OFFWHITE, PARCH, YELLOW, cue, easeOut, easeOutBack, lerp, mix, outlined, rnd, smooth, useT} from './core';

/** label colour: the item's colour lifted toward white so dark woods/stones still read on a dark ground */
const mixLight = (c: string) => mix(c, '#FFFFFF', 0.45);

/* ------------------------------------------------------------ ScaleCompare */
export type ScaleShape = 'person' | 'block' | 'heap' | 'boat' | 'tower';
export type ScaleItem = {
  shape?: ScaleShape;
  /** metres */
  h: number;
  /** metres (default from the shape) */
  w?: number;
  label?: string;
  sub?: string;
  /** seconds it appears (default: the compare's `at`) */
  at?: number;
  color?: string;
  /** your own drawing in a w × h px box, feet at the bottom */
  render?: (w: number, h: number) => React.ReactNode;
};

const Shape: React.FC<{shape: ScaleShape; w: number; h: number; color: string; seed: string}> = ({shape, w, h, color, seed}) => {
  const sw = Math.max(3, Math.min(9, h * 0.03));
  if (shape === 'person') {
    // a plain standing figure (generic; never a holy figure) — head 1/7.5 of height
    const hr = h / 15;
    return (
      <g stroke={INK} strokeWidth={sw} strokeLinejoin="round" fill={color}>
        <path d={`M${w * 0.5 - w * 0.3} ${h} L${w * 0.5 - w * 0.36} ${h * 0.42} Q${w * 0.5} ${h * 0.14} ${w * 0.5 + w * 0.36} ${h * 0.42} L${w * 0.5 + w * 0.3} ${h} Z`} />
        <circle cx={w * 0.5} cy={hr * 1.05} r={hr} />
      </g>
    );
  }
  if (shape === 'heap') {
    // a mound of silver: the outline plus a scatter of coin glints
    const coins = Array.from({length: 40}, (_, i) => {
      const u = rnd(`${seed}u${i}`), v = rnd(`${seed}v${i}`);
      const x = u * w, top = h * (1 - Math.sin(Math.PI * u) * 0.98);
      return {x, y: lerp(top + 6, h - 4, v * v), r: Math.max(2, w * 0.018)};
    });
    return (
      <g>
        <path d={`M0 ${h} Q${w * 0.18} ${h * 0.25} ${w * 0.5} ${h * 0.02} Q${w * 0.82} ${h * 0.25} ${w} ${h} Z`} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        {coins.map((c, i) => <ellipse key={i} cx={c.x} cy={c.y} rx={c.r * 1.4} ry={c.r} fill="#F4F6F8" opacity={0.85} />)}
      </g>
    );
  }
  if (shape === 'boat') {
    return (
      <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
        <path d={`M0 ${h * 0.35} L${w} ${h * 0.35} L${w * 0.96} ${h} L${w * 0.04} ${h} Z`} fill={color} />
        <rect x={w * 0.2} y={0} width={w * 0.6} height={h * 0.35} fill={color} />
      </g>
    );
  }
  if (shape === 'tower') {
    return (
      <g stroke={INK} strokeWidth={sw} strokeLinejoin="round" fill={color}>
        <rect x={0} y={h * 0.08} width={w} height={h * 0.92} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={(w / 4) * i + w * 0.04} y={0} width={w / 4 - w * 0.08} height={h * 0.1} />)}
      </g>
    );
  }
  return <rect x={0} y={0} width={w} height={h} rx={Math.min(w, h) * 0.04} fill={color} stroke={INK} strokeWidth={sw} />;
};

const SHAPE_W: Record<ScaleShape, number> = {person: 0.5, block: 1, heap: 2.4, boat: 10, tower: 0.5};

export type ScaleCompareProps = {
  at: number;
  items: ScaleItem[];
  /** seconds the pull-back takes (default 1.1) */
  pullDur?: number;
  /** ground line in px (default 1120 — the bottom of the action zone) */
  ground?: number;
  /** px the tallest item reaches up to (default 330) */
  top?: number;
  /** a background (sky/ground) — default a soft dusk gradient */
  backdrop?: React.ReactNode;
  t?: number;
};

/** Things side by side on one ground line, to scale; the camera starts fitted to the first item and pulls back as each
 *  bigger item arrives, so the viewer FEELS the jump in size. */
export const ScaleCompare: React.FC<ScaleCompareProps> = ({at, items, pullDur = 1.1, ground = 1120, top = 330, backdrop, t: tp}) => {
  const t = useT(tp);
  if (t < at) return null;
  const avail = ground - top;
  const arrivals = items.map((it) => it.at ?? at);
  const mW = items.map((it) => it.w ?? it.h * SHAPE_W[it.shape ?? 'block']);   // metres wide
  const gapPx = 40;
  // one camera STAGE per arrival j (items 0..j on screen): S = px per metre that fits the tallest item AND the whole row
  // inside the safe width; x0 = where the row starts so it is centred. Between stages S eases in log space (a steady
  // pull-back) and x0 eases with it, so a new big item slides in from the right as the camera pulls back — no squashing.
  const stage = (j: number) => {
    const maxH = Math.max(...items.slice(0, j + 1).map((x) => x.h));
    const wm = mW.slice(0, j + 1).reduce((a2, b2) => a2 + b2, 0);
    const S0 = avail / maxH;
    const S = Math.min(S0, (960 - gapPx * j) / wm);
    return {S, x0: 540 - (wm * S + gapPx * j) / 2};
  };
  let {S: pxm, x0} = stage(0);
  for (let j = 1; j < items.length; j++) {
    if (t < arrivals[j]) break;
    const A = stage(j - 1), B = stage(j);
    const k = smooth((t - arrivals[j]) / pullDur);
    pxm = Math.exp(lerp(Math.log(A.S), Math.log(B.S), k));
    x0 = lerp(A.x0, B.x0, k);
  }
  const widths = mW.map((m) => m * pxm);
  let cx = x0;
  const appear = items.map((it) => cue(t, it.at ?? at, 0.35, easeOutBack));
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {backdrop ?? (
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#2B3550 0%, #7A6A78 48%, #D9A77A 66%, #6B5843 66.2%, #4A3D30 100%)'}} />
      )}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <line x1={0} x2={1080} y1={ground} y2={ground} stroke={INK} strokeWidth={8} />
        {items.map((it, i) => {
          const w = widths[i], h = it.h * pxm;
          const x = cx;
          cx += w + gapPx;
          const k = appear[i];
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${x} ${ground - h * k}) scale(1 ${Math.max(0.001, k)})`}>
              <ellipse cx={w / 2} cy={h + 2} rx={w * 0.55} ry={Math.max(4, Math.min(16, w * 0.05))} fill="#000" opacity={0.3} />
              {it.render ? it.render(w, h) : <Shape shape={it.shape ?? 'block'} w={w} h={h} color={it.color ?? '#B9AC94'} seed={`sc${i}`} />}
            </g>
          );
        })}
      </svg>
      {/* labels under the ground line (never on the item). Labels that would collide drop to a lower row and get a
          leader line up to their item; an item smaller than ~40 px gets a ring so the eye still finds it (the person
          beside the ark). */}
      {(() => {
        let lx = x0;
        const rows: [number, number][][] = [];
        const placed = items.map((it, i) => {
          const w = widths[i], hpx = it.h * pxm;
          const mid = lx + w / 2;
          lx += w + gapPx;
          const k = cue(t, (it.at ?? at) + 0.15, 0.25, easeOutBack);
          if (!it.label || k <= 0) return null;
          const lw = Math.max(it.label.length * 44 * 0.8, (it.sub ?? '').length * 30 * 0.72) + 30;
          const x = Math.max(60 + lw / 2, Math.min(920 - lw / 2, mid));
          let row = 0;
          while ((rows[row] ?? []).some(([a, b]) => x - lw / 2 < b && x + lw / 2 > a)) row++;
          (rows[row] = rows[row] ?? []).push([x - lw / 2, x + lw / 2]);
          return {i, it, k, x, mid, hpx, row};
        });
        return (
          <>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              {placed.map((p) => {
                if (!p) return null;
                const ly = ground + 22 + p.row * 96;
                return (
                  <g key={p.i} opacity={Math.min(1, p.k * 2)}>
                    {(p.row > 0 || Math.abs(p.x - p.mid) > 30) && <path d={`M${p.mid} ${ground + 6} L${p.mid} ${ly - 6} L${p.x} ${ly - 6}`} fill="none" stroke={OFFWHITE} strokeOpacity={0.8} strokeWidth={4} />}
                    {p.hpx < 40 && <circle cx={p.mid} cy={ground - p.hpx / 2} r={30 + Math.sin(t * 5) * 3} fill="none" stroke={YELLOW} strokeWidth={6} />}
                  </g>
                );
              })}
            </svg>
            {placed.map((p) => p && (
              <div key={p.i} style={{position: 'absolute', left: p.x, top: ground + 22 + p.row * 96, transform: `translate(-50%, 0) scale(${0.85 + 0.15 * p.k})`, opacity: Math.min(1, p.k * 2), textAlign: 'center'}}>
                <div style={outlined(44, p.it.color && p.it.color !== '#B9AC94' ? mixLight(p.it.color) : OFFWHITE)}>{p.it.label}</div>
                {p.it.sub && <div style={{...outlined(30, PARCH), marginTop: 4}}>{p.it.sub}</div>}
              </div>
            ))}
          </>
        );
      })()}
    </div>
  );
};

/* ---------------------------------------------------------------- UnitGrid */
export type UnitIcon = 'coin' | 'dot' | 'person' | 'day' | 'year';
export type UnitGridProps = {
  at: number;
  /** the real number being shown */
  total: number;
  /** how much one icon stands for */
  per: number;
  /** seconds to fill the grid (default 1.4) */
  dur?: number;
  cols?: number;
  icon?: UnitIcon;
  /** the big label next to the running number ("DAYS' WAGES") */
  label?: string;
  /** the small honest key ("EACH COIN = 1,000,000 DAYS") */
  unitLabel?: string;
  /** prefix for the number, e.g. "≈ " */
  prefix?: string;
  /** grid box (default: x 110–910, y 520–1130 — inside the safe area) */
  box?: {x: number; y: number; w: number; h: number};
  color?: string;
  t?: number;
};

const fmtNum = (n: number) => Math.round(n).toLocaleString('en-US');

const Icon: React.FC<{icon: UnitIcon; s: number; color: string}> = ({icon, s, color}) => {
  const r = s / 2;
  if (icon === 'coin') return (
    <g>
      <ellipse cx={r} cy={r + s * 0.06} rx={r * 0.92} ry={r * 0.92} fill="#5E6570" />
      <circle cx={r} cy={r} r={r * 0.92} fill={color} stroke={INK} strokeWidth={Math.max(2, s * 0.07)} />
      <circle cx={r} cy={r} r={r * 0.58} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={Math.max(1.5, s * 0.05)} />
    </g>
  );
  if (icon === 'person') return (
    <g fill={color} stroke={INK} strokeWidth={Math.max(2, s * 0.06)}>
      <circle cx={r} cy={s * 0.22} r={s * 0.17} />
      <path d={`M${s * 0.2} ${s * 0.95} Q${s * 0.2} ${s * 0.45} ${r} ${s * 0.43} Q${s * 0.8} ${s * 0.45} ${s * 0.8} ${s * 0.95} Z`} />
    </g>
  );
  if (icon === 'day') return (   // a little sun: one day
    <g>
      <circle cx={r} cy={r} r={r * 0.5} fill={color} stroke={INK} strokeWidth={Math.max(2, s * 0.06)} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={r + Math.cos(a) * r * 0.66} y1={r + Math.sin(a) * r * 0.66} x2={r + Math.cos(a) * r * 0.92} y2={r + Math.sin(a) * r * 0.92} stroke={INK} strokeWidth={Math.max(2, s * 0.07)} strokeLinecap="round" />;
      })}
    </g>
  );
  if (icon === 'year') return (   // a tiny calendar page: one year
    <g>
      <rect x={s * 0.12} y={s * 0.16} width={s * 0.76} height={s * 0.72} rx={s * 0.08} fill={PARCH} stroke={INK} strokeWidth={Math.max(2, s * 0.06)} />
      <rect x={s * 0.12} y={s * 0.16} width={s * 0.76} height={s * 0.2} fill={color} stroke={INK} strokeWidth={Math.max(2, s * 0.06)} />
    </g>
  );
  return <circle cx={r} cy={r} r={r * 0.8} fill={color} stroke={INK} strokeWidth={Math.max(2, s * 0.06)} />;
};

export const UnitGrid: React.FC<UnitGridProps> = ({at, total, per, dur = 1.4, cols, icon = 'coin', label, unitLabel, prefix = '', box = {x: 110, y: 520, w: 800, h: 610}, color = '#D9DEE4', t: tp}) => {
  const t = useT(tp);
  if (t < at) return null;
  const n = Math.max(1, Math.round(total / per));
  const c = cols ?? Math.max(4, Math.ceil(Math.sqrt(n * (box.w / box.h))));
  const rows = Math.ceil(n / c);
  const s = Math.min(box.w / c, box.h / rows) * 0.92;
  const gx = box.x + (box.w - c * s / 0.92) / 2;
  const k = cue(t, at, dur, easeOut);
  const shown = k * n;
  const num = Math.min(total, Math.round(shown) * per);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: box.y - 220, textAlign: 'center'}}>
        <div style={outlined(104, YELLOW)}>{prefix}{fmtNum(k >= 1 ? total : num)}</div>
        {label && <div style={{...outlined(52, OFFWHITE), marginTop: 8}}>{label}</div>}
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: n}, (_, i) => {
          const local = shown - i;                                  // each icon pops in when the count reaches it
          if (local <= 0) return null;
          const p = easeOutBack(Math.min(1, local * 1.6));
          const col = i % c, row = Math.floor(i / c);
          const x = gx + col * (s / 0.92), y = box.y + row * (s / 0.92);
          return (
            <g key={i} transform={`translate(${x + s / 2} ${y + s / 2}) scale(${p}) translate(${-s / 2} ${-s / 2})`}>
              <Icon icon={icon} s={s} color={color} />
            </g>
          );
        })}
      </svg>
      {unitLabel && (
        <div style={{position: 'absolute', left: 0, right: 0, top: box.y + rows * (s / 0.92) + 26, textAlign: 'center', opacity: cue(t, at + dur * 0.6, 0.3, smooth)}}>
          <span style={outlined(34, PARCH)}>{unitLabel}</span>
        </div>
      )}
    </div>
  );
};
