/* HANS — an Orlov Trotter stallion (~1.6 m at the withers, physics.ts REAL.horse), drawn in the Doodle Folk style:
   one clean ink silhouette (outline-union trick: every part stroked first, then every part filled), our white eye with a
   pupil + lid, flat dark-bay coat with ONE shadow tone and a rim from the scene light, black mane and tail.
   He faces LEFT so his near foreleg is his RIGHT fore — the leg he tapped with (Pfungst 1907).
   Units: metres, converted with pm = px per metre (a Doodle adult at scale 1 is 1.75 m = 640 px → 366 px/m).
   TAPPING: pass the hoof-contact times `taps`; the foreleg lifts (knee forward) before each contact and strikes down ON it. */
import React from 'react';
import {INK} from '../Stick';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const rot = (p: Pt, o: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c];
};

/** closed smooth path through points (Catmull-Rom → cubic Bézier) */
export function smooth(pts: Pt[], closed = true, k = 0.5): string {
  const n = pts.length;
  const P = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) * k) / 3, p1[1] + ((p2[1] - p0[1]) * k) / 3];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) * k) / 3, p2[1] - ((p3[1] - p1[1]) * k) / 3];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? d + ' Z' : d;
}

/** 0..1 lift of the tapping leg at time t: up quickly, then a fast strike that lands exactly on each contact time */
export function tapLift(t: number, taps: number[]): {a: number; since: number} {
  let a = 0, since = 99;
  for (let i = 0; i < taps.length; i++) {
    const c = taps[i];
    const gap = i > 0 ? c - taps[i - 1] : 0.5;
    const L = clamp(gap * 0.82, 0.1, 0.42);
    if (t >= c - L && t < c) {
      const u = (t - (c - L)) / L;
      a = Math.max(a, u < 0.6 ? Math.sin((u / 0.6) * Math.PI / 2) : Math.cos(((u - 0.6) / 0.4) * Math.PI / 2));
    }
    if (t >= c) since = Math.min(since, t - c);
  }
  return {a, since};
}

export type HansProps = {
  x: number; y: number; // ground point under the middle of the body
  pm: number; // px per metre
  t: number;
  taps?: number[];
  lookX?: number; lookY?: number; // pupil −1..1
  nod?: number; // head + neck pitch, degrees (+ = head down)
  ears?: number; // −1 pinned back … 0 relaxed … 1 pricked forward
  blink?: boolean;
  lid?: number; // 0 open … 1 shut (calm / sleepy)
  id: string;
  coat?: string;
  rim?: string; // rim-light colour from the scene light (drawn along the top/right edges)
  shadow?: boolean;
  grey?: number; // desaturate (silence drop)
  walk?: number; // not used for tapping shots; small idle weight shift only
};

export const Hans: React.FC<HansProps> = (p) => {
  const {t, pm} = p;
  const coat = p.coat ?? '#5A3A26';
  const coatDk = '#3A2418', coatHi = '#7A5236', mane = '#1E1614', hoof = '#2E2A2C';
  const M = (q: Pt): Pt => [q[0] * pm, q[1] * pm];
  const breath = Math.sin(t * Math.PI * 2 / 3.2) * 0.006;
  const {a: lift, since} = tapLift(t, p.taps ?? []);
  // the head dips a touch with every strike (weight goes onto the forehand) and rises on the lift
  const strikeNod = since < 0.25 ? 3 * Math.exp(-since * 12) : 0;
  const nod = (p.nod ?? 0) + Math.sin(t * 1.1) * 1.2 - lift * 2 + strikeNod;
  const neckO: Pt = [-0.82, -1.42]; // neck pivot (base of the neck)

  // ── torso (closed) ──
  const torso: Pt[] = [
    [-0.55, -1.62], [0.05, -1.47 - breath], [0.62, -1.57], [0.98, -1.43], [1.05, -1.16], [0.93, -0.93],
    [0.55, -0.85 + breath], [0.0, -0.82 + breath], [-0.5, -0.86], [-0.8, -0.97], [-0.98, -1.18], [-0.92, -1.44],
  ];
  // ── neck: the upper points rotate with the head ──
  const R = (q: Pt) => rot(q, neckO, -nod * 0.6);
  const poll = R([-1.2, -2.1]);
  const neck: Pt[] = [
    [-0.93, -1.40], [-1.0, -1.17], R([-1.17, -1.46]), R([-1.32, -1.8]), poll, R([-1.0, -2.04]), R([-0.76, -1.84]), [-0.56, -1.66],
  ];
  // ── head: local frame at the poll, axis pointing down-left ──
  const th = ((125 - nod) * Math.PI) / 180;
  const d: Pt = [Math.cos(th), Math.sin(th)];
  const nrm: Pt = [-d[1], d[0]].map((v) => -v) as Pt; // toward the jaw (down-right)
  const HS = 1.32; // Doodle Folk proportion: a bigger, friendlier head
  const H = (u: number, v: number): Pt => [poll[0] + (d[0] * u + nrm[0] * v) * HS, poll[1] + (d[1] * u + nrm[1] * v) * HS];
  const head: Pt[] = [
    H(-0.04, -0.06), H(0.18, -0.12), H(0.42, -0.1), H(0.58, -0.075), H(0.66, -0.02), H(0.665, 0.06), H(0.6, 0.115),
    H(0.5, 0.12), H(0.34, 0.17), H(0.16, 0.19), H(0.02, 0.15), H(-0.06, 0.06),
  ];
  // ── legs: [top, joint1, joint2, hoof-top] in metres ──
  // the carpus (knee) is a hinge that flexes BACKWARD: at the top of the lift the forearm swings forward-up and the cannon
  // hangs down and BACK under the knee (hoof tucked), then the leg extends and the hoof strikes the ground in front
  const nearFore: Pt[] = [[-0.74, -1.0], lerpP([-0.75, -0.5], [-0.98, -0.64], lift), lerpP([-0.75, -0.15], [-0.86, -0.33], lift), lerpP([-0.77, -0.02], [-0.8, -0.2], lift)];
  const farFore: Pt[] = [[-0.62, -1.0], [-0.63, -0.5], [-0.63, -0.15], [-0.65, -0.02]];
  const nearHind: Pt[] = [[0.72, -0.98], [0.88, -0.5], [0.8, -0.15], [0.78, -0.02]];
  const farHind: Pt[] = [[0.6, -0.98], [0.76, -0.5], [0.68, -0.15], [0.66, -0.02]];
  // tail
  const sway = Math.sin(t * 1.6) * 0.05 + Math.sin(t * 3.7) * 0.02;
  const tail: Pt[] = [[0.98, -1.44], [1.12, -1.3], [1.17 + sway, -1.0], [1.13 + sway * 1.6, -0.72]];

  const O = 0.028 * pm; // outline half-thickness
  const leg = (L: Pt[], col: string, w: number, outline: boolean, key: string) => {
    const [a, b, c, e] = L.map(M);
    const ws = [w * 1.0, w * 0.62, w * 0.55];
    const segs: [Pt, Pt, number][] = [[a, b, ws[0]], [b, c, ws[1]], [c, e, ws[2]]];
    return (
      <g key={key}>
        {segs.map(([s0, s1, ww], i) => (
          <path key={i} d={`M ${s0[0]} ${s0[1]} L ${s1[0]} ${s1[1]}`} stroke={outline ? INK : col} strokeWidth={outline ? ww * pm + O * 2 : ww * pm} strokeLinecap="round" />
        ))}
        {/* knee / hock knob */}
        <circle cx={b[0]} cy={b[1]} r={(ws[0] * 0.5 * pm) + (outline ? O : 0)} fill={outline ? INK : col} />
        {/* hoof: a short trapezoid under the fetlock */}
        {(() => {
          const dx = e[0] - c[0], dy = e[1] - c[1], len = Math.hypot(dx, dy) || 1;
          const ux = dx / len, uy = dy / len, hw = 0.06 * pm, hh = 0.09 * pm;
          const q = (s: number, f: number): string => `${e[0] + ux * f * hh - uy * s * hw} ${e[1] + uy * f * hh + ux * s * hw}`;
          return <path d={`M ${q(-0.85, -0.1)} L ${q(0.85, -0.1)} L ${q(1.15, 1)} L ${q(-1.25, 1)} Z`} fill={outline ? INK : hoof} stroke={outline ? INK : 'none'} strokeWidth={outline ? O * 2 : 0} strokeLinejoin="round" />;
        })()}
      </g>
    );
  };
  const shapes = (fill: string | null) => (
    <>
      <path d={smooth(torso.map(M))} fill={fill ?? INK} stroke={fill ? 'none' : INK} strokeWidth={fill ? 0 : O * 2} strokeLinejoin="round" />
      <path d={smooth(neck.map(M))} fill={fill ?? INK} stroke={fill ? 'none' : INK} strokeWidth={fill ? 0 : O * 2} strokeLinejoin="round" />
      <path d={smooth(head.map(M))} fill={fill ?? INK} stroke={fill ? 'none' : INK} strokeWidth={fill ? 0 : O * 2} strokeLinejoin="round" />
    </>
  );
  const ears = p.ears ?? 0.4;
  const ear = (side: number) => {
    // base at the poll; tip points up and (ears>0) forward over the forehead
    const base = H(0.02 + side * 0.03, -0.05 + side * 0.02);
    const ang = -100 - ears * 28 + side * 6 + Math.sin(t * 2.3 + side) * 2; // degrees from +x
    const r = (ang * Math.PI) / 180;
    const tip: Pt = [base[0] + Math.cos(r) * 0.24, base[1] + Math.sin(r) * 0.24];
    const pr: Pt = [-Math.sin(r) * 0.05, Math.cos(r) * 0.05];
    const pts: Pt[] = [[base[0] + pr[0], base[1] + pr[1]], [(base[0] + tip[0]) / 2 + pr[0] * 1.2, (base[1] + tip[1]) / 2 + pr[1] * 1.2], tip, [(base[0] + tip[0]) / 2 - pr[0] * 1.1, (base[1] + tip[1]) / 2 - pr[1] * 1.1], [base[0] - pr[0], base[1] - pr[1]]];
    return <path d={smooth(pts.map(M), true, 0.4)} fill={side < 0 ? coatDk : coat} stroke={INK} strokeWidth={O * 1.4} strokeLinejoin="round" />;
  };
  // eye (our Doodle eye: white, pupil, highlight, upper lid)
  const eyeC = M(H(0.2, -0.035));
  const er = 0.072 * 1.32 * pm;
  const blinkK = p.blink ? 1 : (() => {
    const ph = (t + 0.7) % 3.9; // natural blink ~ every 4 s, 0.15 s long
    return ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
  })();
  const lid = clamp(Math.max(p.lid ?? 0.12, blinkK), 0, 1);
  const px = clamp(p.lookX ?? -0.4, -1, 1) * er * 0.38, py = clamp(p.lookY ?? 0, -1, 1) * er * 0.32;
  const uid = p.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const grey = p.grey ?? 0;
  const mainShapes = (
    <>
      {/* far legs first (darker), then the outline pass of everything near, then fills */}
      {leg(farHind, INK, 0.15, true, 'fho')}{leg(farFore, INK, 0.13, true, 'ffo')}
      {leg(farHind, coatDk, 0.15, false, 'fh')}{leg(farFore, coatDk, 0.13, false, 'ff')}
      {ear(-1)}
      {/* tail behind the rump */}
      <path d={smooth(tail.map(M), false)} stroke={INK} strokeWidth={0.16 * pm + O * 2} fill="none" strokeLinecap="round" />
      <path d={smooth(tail.map(M), false)} stroke={mane} strokeWidth={0.16 * pm} fill="none" strokeLinecap="round" />
      {[-0.03, 0.03].map((o, i) => <path key={i} d={smooth(tail.map(([a, b]) => M([a + o, b])), false)} stroke="#3A302C" strokeWidth={0.012 * pm} fill="none" opacity={0.7} />)}
      {/* outline pass */}
      {shapes(null)}
      {leg(nearHind, INK, 0.17, true, 'nho')}{leg(nearFore, INK, 0.14, true, 'nfo')}
      {/* fill pass */}
      {shapes(coat)}
      {leg(nearHind, coat, 0.17, false, 'nh')}{leg(nearFore, coat, 0.14, false, 'nf')}
      {/* the hind thigh / shoulder muscle masses + belly shadow (ONE shadow tone), clipped to the silhouette */}
      <defs>
        <clipPath id={`hb-${uid}`}><path d={smooth(torso.map(M))} /></clipPath>
      </defs>
      <g clipPath={`url(#hb-${uid})`}>
        <ellipse cx={0} cy={-0.8 * pm} rx={1.2 * pm} ry={0.16 * pm} fill={coatDk} opacity={0.75} />
        <path d={smooth(([[0.45, -1.5], [0.8, -1.48], [0.98, -1.2], [0.85, -0.95], [0.55, -1.05]] as Pt[]).map(M))} fill="none" stroke={coatDk} strokeWidth={0.02 * pm} opacity={0.55} />
        <path d={`M ${M([-0.7, -1.55]).join(' ')} Q ${M([-0.55, -1.25]).join(' ')} ${M([-0.66, -1.0]).join(' ')}`} fill="none" stroke={coatDk} strokeWidth={0.018 * pm} opacity={0.5} />
        <ellipse cx={0.1 * pm} cy={-1.52 * pm} rx={0.6 * pm} ry={0.05 * pm} fill={coatHi} opacity={0.55} />
      </g>
      {/* muzzle: soft darker nose, nostril, mouth line, chin */}
      <path d={smooth([H(0.5, -0.09), H(0.64, -0.05), H(0.67, 0.05), H(0.6, 0.12), H(0.48, 0.12), H(0.46, 0.0)].map(M))} fill="#3A2A22" opacity={0.85} />
      <path d={smooth([H(0.58, -0.02), H(0.615, -0.03), H(0.62, 0.0), H(0.59, 0.01)].map(M))} fill="#120C0A" />
      <path d={`M ${M(H(0.62, 0.095)).join(' ')} Q ${M(H(0.56, 0.11)).join(' ')} ${M(H(0.5, 0.105)).join(' ')}`} stroke="#120C0A" strokeWidth={0.014 * pm} fill="none" strokeLinecap="round" />
      {/* cheek (jaw) curve */}
      <path d={`M ${M(H(0.08, 0.15)).join(' ')} Q ${M(H(0.2, 0.06)).join(' ')} ${M(H(0.34, 0.15)).join(' ')}`} stroke={coatDk} strokeWidth={0.016 * pm} fill="none" opacity={0.7} />
      {ear(1)}
      {/* mane: one black mass lying along the crest with a ragged lower edge + a few strand lines, forelock */}
      {(() => {
        const n = 8, top: Pt[] = [], bot: Pt[] = [];
        for (let i = 0; i <= n; i++) {
          const k = i / n;
          const root = lerpP(R([-1.12, -2.1]), [-0.55, -1.66], k);
          const sw = Math.sin(t * 2 + i * 0.9) * 0.012;
          top.push([root[0] - 0.01, root[1] - 0.035]);
          bot.push([root[0] + 0.06 + sw, root[1] + 0.13 + (i % 2) * 0.04 - k * 0.03]);
        }
        const pts = [...top, ...bot.reverse()];
        return (
          <g>
            <path d={smooth(pts.map(M), true, 0.35)} fill={mane} stroke={INK} strokeWidth={O * 1.2} strokeLinejoin="round" />
            {[0.2, 0.45, 0.7].map((k) => {
              const r0 = lerpP(R([-1.12, -2.1]), [-0.55, -1.66], k);
              return <path key={k} d={`M ${M(r0).join(' ')} q ${0.04 * pm} ${0.05 * pm} ${0.05 * pm} ${0.11 * pm}`} stroke="#4A3E3A" strokeWidth={0.01 * pm} fill="none" strokeLinecap="round" />;
            })}
          </g>
        );
      })()}
      <path d={`M ${M(H(-0.02, -0.06)).join(' ')} Q ${M(H(0.04, -0.13)).join(' ')} ${M(H(0.08, -0.115)).join(' ')}`} stroke={mane} strokeWidth={0.045 * pm} strokeLinecap="round" fill="none" />
      {/* eye */}
      <ellipse cx={eyeC[0]} cy={eyeC[1]} rx={er} ry={er * 1.05} fill="#FFFFFF" stroke={INK} strokeWidth={O * 0.9} />
      <circle cx={eyeC[0] + px} cy={eyeC[1] + py} r={er * 0.58} fill="#1A1210" />
      <circle cx={eyeC[0] + px - er * 0.2} cy={eyeC[1] + py - er * 0.22} r={er * 0.17} fill="#FFFFFF" />
      <defs><clipPath id={`he-${uid}`}><ellipse cx={eyeC[0]} cy={eyeC[1]} rx={er} ry={er * 1.05} /></clipPath></defs>
      {lid > 0.02 && (
        <g clipPath={`url(#he-${uid})`}>
          <path d={`M ${eyeC[0] - er * 1.2} ${eyeC[1] - er * 1.2} L ${eyeC[0] + er * 1.2} ${eyeC[1] - er * 1.2} L ${eyeC[0] + er * 1.2} ${eyeC[1] - er * 1.05 + lid * er * 2.1} Q ${eyeC[0]} ${eyeC[1] - er * 0.8 + lid * er * 2.3} ${eyeC[0] - er * 1.2} ${eyeC[1] - er * 1.05 + lid * er * 2.1} Z`} fill={coat} />
          <path d={`M ${eyeC[0] + er * 1.2} ${eyeC[1] - er * 1.05 + lid * er * 2.1} Q ${eyeC[0]} ${eyeC[1] - er * 0.8 + lid * er * 2.3} ${eyeC[0] - er * 1.2} ${eyeC[1] - er * 1.05 + lid * er * 2.1}`} fill="none" stroke={INK} strokeWidth={O * 0.8} />
        </g>
      )}
      <ellipse cx={eyeC[0]} cy={eyeC[1]} rx={er} ry={er * 1.05} fill="none" stroke={INK} strokeWidth={O * 0.9} />
      {/* brow ridge — gives Hans an expression */}
      <path d={`M ${M(H(0.11, -0.12)).join(' ')} Q ${M(H(0.2, -0.135)).join(' ')} ${M(H(0.29, -0.1)).join(' ')}`} stroke={coatDk} strokeWidth={0.02 * pm} fill="none" strokeLinecap="round" />
      {/* rim light along the back and crest */}
      {p.rim && <path d={smooth(([[-0.5, -1.62], [0.05, -1.48], [0.6, -1.58], [0.95, -1.45]] as Pt[]).map(M), false)} stroke={p.rim} strokeWidth={0.022 * pm} fill="none" strokeLinecap="round" opacity={0.7} />}
    </>
  );
  return (
    <g transform={`translate(${p.x} ${p.y})`} style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      {p.shadow !== false && (
        <ellipse cx={0} cy={0} rx={1.25 * pm} ry={0.14 * pm} fill="#2A2030" opacity={0.28} style={{filter: `blur(${0.03 * pm}px)`}} />
      )}
      {mainShapes}
    </g>
  );
};

/** where the tapping hoof is (screen px, relative to Hans's x/y) — for dust puffs and the SFX */
export const hoofPoint = (pm: number): Pt => [-0.79 * pm, 0];
/** the head (eye) position for framing close-ups (nod 0) */
export const hansEye = (pm: number): Pt => {
  const th = (125 * Math.PI) / 180, d: Pt = [Math.cos(th), Math.sin(th)], n: Pt = [d[1], -d[0]];
  const poll: Pt = [-1.2, -2.1];
  return [(poll[0] + (d[0] * 0.2 + n[0] * -0.035) * 1.32) * pm, (poll[1] + (d[1] * 0.2 + n[1] * -0.035) * 1.32) * pm];
};

/** dust puff where a hoof strikes the cobbles (seeded, deterministic) */
export const HoofDust: React.FC<{t: number; taps: number[]; x: number; y: number; pm: number}> = ({t, taps, x, y, pm}) => (
  <g>
    {taps.map((c, i) => {
      const a = t - c;
      if (a < 0 || a > 0.5) return null;
      return (
        <g key={i}>
          {[-1, -0.4, 0.4, 1].map((s, j) => (
            <circle key={j} cx={x + s * (0.06 + a * 0.5) * pm} cy={y - (0.02 + a * 0.18 * (1 - Math.abs(s) * 0.3)) * pm} r={(0.025 + a * 0.06) * pm} fill="#D8C8A8" opacity={0.6 * (1 - a / 0.5)} />
          ))}
        </g>
      );
    })}
  </g>
);
