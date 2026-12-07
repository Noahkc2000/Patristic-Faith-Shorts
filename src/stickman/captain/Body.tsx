/* The captain's body OUTSIDE the aircraft, drawn so it can BEND (the Stick rig's torso is rigid).
   Physics (AAIB 1/92, ASN): he is pulled out head first through the windscreen frame; his legs stay inside (knees caught
   on the controls). The ~300–390 kt airflow (dynamic pressure ≈ 10 kPa — far more than his weight) folds him BACKWARD
   over the top of the frame and pins him flat against the fuselage: his waist stays in the frame, his back lies on the
   skin, his arms and tie trail DOWNWIND (toward the tail), his shirt flutters at high frequency (small amplitude — fast
   air makes fast, tight flapping, never slow waving). Later his body slid along the side: the crew saw his head and torso
   through the left side window.
   Geometry: the torso is a quadratic curve waist W → control K → neck N, as thick as the rig's torso; the head is the
   rig's own head (a clipped <Stick>), so the face matches every other shot; arms use the rig's IK and mittens. */
import React from 'react';
import {Stick, Mitten, ik, INK, LIMB, type Expr, type Pt} from '../Stick';
import {CAPTAIN_BARE} from './cast';

const SHIRT = '#F4F6F8', SHIRT_SH = '#D3D9E1', BELT = '#2B1E18', TROUSER = '#1E2640';
const q = (a: Pt, c: Pt, b: Pt, u: number): Pt => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
const unit = (v: Pt): Pt => {
  const d = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / d, v[1] / d];
};

export type BodyPose = {W: Pt; K: Pt; N: Pt};
export const lerpPose = (a: BodyPose, b: BodyPose, k: number): BodyPose => {
  const L = (p: Pt, r: Pt): Pt => [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k];
  return {W: L(a.W, b.W), K: L(a.K, b.K), N: L(a.N, b.N)};
};
/** curve length (for keeping the torso the rig's length while it bends) */
export const poseLength = (p: BodyPose) => {
  let L = 0, prev = p.W;
  for (let i = 1; i <= 20; i++) {
    const v = q(p.W, p.K, p.N, i / 20);
    L += Math.hypot(v[0] - prev[0], v[1] - prev[1]);
    prev = v;
  }
  return L;
};

/** the bent captain. s = rig scale. side: which perpendicular is 'away from the fuselage' (sky = up for the roof pose).
    flap 0..1 = how hard the airflow buffets him; limp = eyes shut, arms loose (still pinned by the wind). */
export const BentCaptain: React.FC<{
  t: number; pose: BodyPose; s: number; id: string; expr?: Expr; limp?: boolean; flap?: number; away?: 1 | -1;
  hands?: [Pt, Pt]; belt?: boolean; armsBehind?: boolean; stub?: number;
}> = ({t, pose, s, id, expr = 'scared', limp = false, flap = 1, away = -1, hands, belt = true, armsBehind = false, stub = 60}) => {
  const {W, K, N} = pose;
  const hw = 62 * s; // half the rig torso width (126 at the chest, 142 at the hips → ~62–71)
  const tanN = unit([N[0] - K[0], N[1] - K[1]]);
  const tanW = unit([K[0] - W[0], K[1] - W[1]]);
  // the perpendicular pointing AWAY from the skin (the sky side). For a body lying toward +x, 'away' = −y.
  const perp = (v: Pt): Pt => (away < 0 ? [v[1], -v[0]] : [-v[1], v[0]]);
  const upN = perp(tanN);
  const rotN = (Math.atan2(tanN[0], -tanN[1]) * 180) / Math.PI; // rig 'up' → along the neck direction
  const d = `M ${W[0]} ${W[1]} Q ${K[0]} ${K[1]} ${N[0]} ${N[1]}`;
  const buf = (k: number, a = 1) => Math.sin(t * 47 + k) * a * flap * (limp ? 0.5 : 1); // fast, small buffeting
  // fold lines + flutter along the shirt
  const folds = [0.25, 0.45, 0.65].map((u, i) => {
    const p = q(W, K, N, u), tg = unit([q(W, K, N, u + 0.02)[0] - p[0], q(W, K, N, u + 0.02)[1] - p[1]]);
    const pp = perp(tg);
    const a: Pt = [p[0] + pp[0] * hw * 0.85, p[1] + pp[1] * hw * 0.85];
    const b: Pt = [p[0] + pp[0] * hw * 0.2 + tg[0] * 26 * s, p[1] + pp[1] * hw * 0.2 + tg[1] * 26 * s];
    return <path key={i} d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + buf(i * 3, 6 * s)} ${(a[1] + b[1]) / 2 + buf(i * 5, 6 * s)} ${b[0]} ${b[1]}`} stroke={SHIRT_SH} strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
  });
  // flapping shirt edge on the sky side (little triangles that ripple downwind)
  const ripples = [0.3, 0.5, 0.7, 0.85].map((u, i) => {
    const p = q(W, K, N, u), tg = unit([q(W, K, N, u + 0.02)[0] - p[0], q(W, K, N, u + 0.02)[1] - p[1]]);
    const pp = perp(tg);
    const base: Pt = [p[0] + pp[0] * hw, p[1] + pp[1] * hw];
    const h = (8 + 6 * Math.abs(Math.sin(t * 53 + i * 1.7))) * s * flap;
    return <path key={i} d={`M ${base[0] - tg[0] * 16 * s} ${base[1] - tg[1] * 16 * s} L ${base[0] + pp[0] * h + tg[0] * 10 * s} ${base[1] + pp[1] * h + tg[1] * 10 * s} L ${base[0] + tg[0] * 18 * s} ${base[1] + tg[1] * 18 * s} Z`} fill={SHIRT} stroke={INK} strokeWidth={3.5 * s} strokeLinejoin="round" />;
  });
  // shoulders + arms (trail downwind; the sky arm lifts and flails, the skin-side arm lies along the fuselage)
  const S1: Pt = [N[0] + upN[0] * hw * 0.8 - tanN[0] * 14 * s, N[1] + upN[1] * hw * 0.8 - tanN[1] * 14 * s];
  const S2: Pt = [N[0] - upN[0] * hw * 0.8 - tanN[0] * 14 * s, N[1] - upN[1] * hw * 0.8 - tanN[1] * 14 * s];
  const H1: Pt = hands?.[0] ?? [S1[0] + tanN[0] * 140 * s + upN[0] * (limp ? 30 : 58) * s + buf(1, 10 * s), S1[1] + tanN[1] * 140 * s + upN[1] * (limp ? 30 : 58) * s + buf(2, 10 * s)];
  const H2: Pt = hands?.[1] ?? [S2[0] + tanN[0] * 150 * s - upN[0] * 6 * s + buf(3, 4 * s), S2[1] + tanN[1] * 150 * s - upN[1] * 6 * s + buf(4, 4 * s)];
  const arm = (S: Pt, H: Pt, side: number, k: string) => {
    const r = ik(S, H, 92 * s, 88 * s, side);
    const C: Pt = [2 * r.E[0] - (S[0] + r.T[0]) / 2, 2 * r.E[1] - (S[1] + r.T[1]) / 2];
    const ang = Math.atan2(r.T[1] - r.E[1], r.T[0] - r.E[0]);
    return (
      <g key={k}>
        <path d={`M ${S[0]} ${S[1]} Q ${C[0]} ${C[1]} ${r.T[0]} ${r.T[1]}`} stroke={LIMB} strokeWidth={13.5 * s} fill="none" strokeLinecap="round" />
        <Mitten W={r.T} ang={ang} shape={limp ? 'open' : 'open'} s={1.22 * s} up={-1} />
      </g>
    );
  };
  // tie: from the collar, blown downwind past his shoulder, fluttering
  const collar: Pt = [N[0] - tanN[0] * 30 * s, N[1] - tanN[1] * 30 * s];
  const tieEnd: Pt = [collar[0] + tanN[0] * 40 * s + upN[0] * 95 * s + buf(7, 14 * s), collar[1] + tanN[1] * 40 * s + upN[1] * 95 * s + buf(8, 14 * s)];
  const tieMid: Pt = [(collar[0] + tieEnd[0]) / 2 + buf(9, 12 * s), (collar[1] + tieEnd[1]) / 2 + buf(10, 12 * s)];
  // the rig head, clipped to the head circle, placed so the rig's neck (topY ≈ −358 units) sits on N
  const headCY = -79 * s, R = 110 * s;
  return (
    <g>
      {/* skin-side arm first (behind the torso) */}
      {arm(S2, H2, 1, 'a2')}
      {armsBehind && arm(S1, H1, -1, 'a1')}
      <path d={d} stroke={INK} strokeWidth={hw * 2 + 11 * s} fill="none" strokeLinecap="round" />
      <path d={d} stroke={SHIRT} strokeWidth={hw * 2} fill="none" strokeLinecap="round" />
      {/* the skin side of the torso in shadow */}
      <path d={d} stroke={SHIRT_SH} strokeWidth={hw * 0.7} fill="none" strokeLinecap="round" transform={`translate(${-upN[0] * hw * 0.62} ${-upN[1] * hw * 0.62})`} opacity={0.9} />
      {folds}
      {ripples}
      {/* buttons down the placket */}
      {[0.35, 0.55, 0.75].map((u) => {
        const p = q(W, K, N, u);
        return <circle key={u} cx={p[0]} cy={p[1]} r={4 * s} fill="#C9CED6" stroke={INK} strokeWidth={1.5 * s} />;
      })}
      {/* waistband + belt at the frame (the crew's hands grip HERE) */}
      {belt && (() => {
        const pw = perp(tanW);
        const a: Pt = [W[0] + pw[0] * (hw + 8 * s), W[1] + pw[1] * (hw + 8 * s)], b: Pt = [W[0] - pw[0] * (hw + 8 * s), W[1] - pw[1] * (hw + 8 * s)];
        const off = (p: Pt, k: number): Pt => [p[0] + tanW[0] * k, p[1] + tanW[1] * k];
        const t0 = off(a, -10 * s), t1 = off(b, -10 * s), t2 = off(b, 12 * s), t3 = off(a, 12 * s);
        const tr0 = off(a, -stub * s), tr1 = off(b, -stub * s);
        const bk = off(W, 1 * s);
        return (
          <g>
            <path d={`M ${tr0[0]} ${tr0[1]} L ${tr1[0]} ${tr1[1]} L ${t1[0]} ${t1[1]} L ${t0[0]} ${t0[1]} Z`} fill={TROUSER} stroke={INK} strokeWidth={5 * s} strokeLinejoin="round" />
            <path d={`M ${t0[0]} ${t0[1]} L ${t1[0]} ${t1[1]} L ${t2[0]} ${t2[1]} L ${t3[0]} ${t3[1]} Z`} fill={BELT} stroke={INK} strokeWidth={5 * s} strokeLinejoin="round" />
            <rect x={bk[0] - 13 * s} y={bk[1] - 13 * s} width={26 * s} height={26 * s} rx={4 * s} fill="#C9A227" stroke={INK} strokeWidth={3 * s} transform={`rotate(${rotN} ${bk[0]} ${bk[1]})`} />
          </g>
        );
      })()}
      {/* tie */}
      <path d={`M ${collar[0]} ${collar[1]} Q ${tieMid[0]} ${tieMid[1]} ${tieEnd[0]} ${tieEnd[1]}`} stroke={INK} strokeWidth={22 * s} fill="none" strokeLinecap="round" />
      <path d={`M ${collar[0]} ${collar[1]} Q ${tieMid[0]} ${tieMid[1]} ${tieEnd[0]} ${tieEnd[1]}`} stroke="#1C2340" strokeWidth={14 * s} fill="none" strokeLinecap="round" />
      {/* head (rig face) */}
      <g transform={`translate(${N[0]} ${N[1]}) rotate(${rotN})`}>
        <defs><clipPath id={`${id}hc`}><circle cx={0} cy={headCY} r={R * 1.04} /></clipPath></defs>
        {/* hair streaming off the crown, downwind */}
        {[-0.5, -0.15, 0.2, 0.5].map((o, i) => (
          <path key={i} d={`M ${o * R} ${headCY - R * 0.86} q ${buf(11 + i, 10 * s)} ${-R * 0.35} ${o * R * 0.4 + buf(13 + i, 14 * s)} ${-R * 0.6}`} stroke="#5A3E2B" strokeWidth={12 * s} fill="none" strokeLinecap="round" />
        ))}
        <g clipPath={`url(#${id}hc)`}>
          <Stick look={CAPTAIN_BARE} x={0} y={358 * s} scale={s} t={t} seed={4} id={`${id}st`} noLegs shadow={false} armSides={[]} layer="body"
            expression={limp ? 'tired' : expr} eyesClosed={limp} lookY={-0.2} />
        </g>
      </g>
      {/* sky-side arm on top (unless both trail behind the head) */}
      {!armsBehind && arm(S1, H1, -1, 'a1')}
    </g>
  );
};
