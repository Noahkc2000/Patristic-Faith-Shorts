/* The CUTAWAY: the flight deck seen from the side (nose LEFT, like every exterior) with the near side wall cut away, so
   the whole situation reads in ONE picture at ONE scale (S = 1.3 px per rig unit; thigh = shin = 88 units, torso 196,
   head radius 110 — the rig's own proportions, no stretched parts):
     • his WAIST sits in the bottom of the empty windscreen frame (the crew hold the belt there);
     • INSIDE: his thighs lie on the glareshield coaming; the RIGHT knee is wedged between the coaming lip and the control
       column; the LEFT foot rests against the seat cushion (AAIB 1/92);
     • OUTSIDE: his back lies against the outside of the frame, shoulders at its top edge, head tipped back over the roof,
       arms, tie and hair streaming AFT (right) in the ~300 kt airflow — small, fast flutter, never slow waving;
     • Ogden stands in the aisle on the far side of the captain's seat (the seat hides his legs) and leans forward to the
       belt; both fists are inside his reach (checked below, ≤ 0.95 × 180 × scale).
   Cockpit sizes are set from the rig (the glareshield at a seated pilot's chest, the windscreen ~187 units ≈ 0.6 m). */
import React from 'react';
import {Mitten, ik, INK, LIMB, type Pt} from '../../Stick';
import {BentCaptain, type BodyPose} from '../Body';

const S = 1.3;
export const CUT = {
  sill: [300, 1040] as Pt, top: [421, 830] as Pt, lip: 400, coamTop: 1040, coamBot: 1085, face: 320,
  cushion: 1200, floor: 1317, seatX: 480,
};
const rotP = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** A crew member whose body stands just AFT of the cut (behind the remaining wall), arms reaching in to the belt.
    sh = the two shoulders (world, hidden behind the wall), fists = where the fists close on the belt. Arms are the rig's
    own arms at scale s (upper 92 / fore 88 units); every fist is checked to be inside reach. */
export type CutArms = {sh: [Pt, Pt]; fists: [Pt, Pt]; s: number; grip?: number; white?: number; shiver?: number; seed: number};
export const reachOK = (a: CutArms) => [0, 1].every((i) => Math.hypot(a.fists[i][0] - a.sh[i][0], a.fists[i][1] - a.sh[i][1]) <= 0.97 * 180 * a.s);
const armOf = (t: number, a: CutArms, i: 0 | 1) => {
  const g = Math.max(0, Math.min(1, a.grip ?? 1));
  const jit = Math.sin(t * 40 + a.seed + i) * 3 * (a.shiver ?? 0) + Math.sin(t * 23 + a.seed * 2 + i) * 1.2;
  const S = a.sh[i];
  const rest: Pt = [S[0] - 60 * a.s, S[1] + 40 * a.s];
  const T: Pt = [rest[0] + (a.fists[i][0] - rest[0]) * g + jit, rest[1] + (a.fists[i][1] - rest[1]) * g];
  const r = ik(S, T, 92 * a.s, 88 * a.s, 1);
  const C: Pt = [2 * r.E[0] - (S[0] + r.T[0]) / 2, 2 * r.E[1] - (S[1] + r.T[1]) / 2];
  return {S, r, C, ang: Math.atan2(r.T[1] - r.E[1], r.T[0] - r.E[0]), g};
};
export const CutArmsDraw: React.FC<{t: number; a: CutArms; part: 'arms' | 'fists'}> = ({t, a, part}) => (
  <g>
    {[0, 1].map((i) => {
      const {S, r, C, ang, g} = armOf(t, a, i as 0 | 1);
      if (part === 'arms') return <path key={i} d={`M ${S[0]} ${S[1]} Q ${C[0]} ${C[1]} ${r.T[0]} ${r.T[1]}`} stroke={LIMB} strokeWidth={13.5 * a.s} fill="none" strokeLinecap="round" />;
      if (g < 0.9) return <Mitten key={i} W={r.T} ang={ang} shape="open" s={1.22 * a.s} up={-1} />;
      const w = a.white ?? 0;
      return (
        <g key={i}>
          <Mitten W={r.T} ang={ang} shape="fist" s={1.22 * a.s} up={-1} color={w > 0 ? '#5B5060' : LIMB} />
          {w > 0 && [0, 1, 2].map((k) => <circle key={k} cx={r.T[0] + Math.cos(ang) * (8 + k * 8) * a.s} cy={r.T[1] + Math.sin(ang) * (8 + k * 8) * a.s - 8 * a.s} r={3 * a.s} fill="#FFFFFF" opacity={0.75 * w} />)}
        </g>
      );
    })}
  </g>
);

/** two crew members' arms (Heward above, Rogers below), shoulders just behind the cut edge at x ≈ 500 */
export const CUT_CREW: CutArms[] = [
  {sh: [[515, 990], [528, 1008]], fists: [[318, 1024], [346, 1034]], s: 1.2, seed: 11},
  {sh: [[520, 1062], [534, 1080]], fists: [[364, 1042], [388, 1050]], s: 1.2, seed: 13},
];

/** the cutaway set + the captain. children = the crew 'body' layers (drawn behind the seat back's near edge? no —
    in the aisle, BEHIND the captain's seat, so the seat hides their legs); fists = drawn last. */
export const Cutaway: React.FC<{t: number; id: string; limp?: boolean; crew?: CutArms[]; frost?: number}> = ({t, id, limp = false, crew = [], frost = 0}) => {
  const C = CUT;
  const j = (a: number, f = 47) => Math.sin(t * f + a) * (limp ? 0.5 : 1);
  const tug = Math.sin(t * 29) * 3 * (limp ? 0.5 : 1);
  // the captain's torso: waist in the frame, back against the outside of the windscreen frame, neck at its top edge
  const pose: BodyPose = {W: [300 + tug * 0.3, 1026], K: [262 + tug, 918], N: [356 + tug, 806]};
  const N = pose.N;
  // arms trail AFT along the roof (right), flapping fast; both inside reach (≤ 0.995 × 180 × S = 233 px)
  const hands: [Pt, Pt] = [[620 + j(1) * 6, 806 + j(2) * 7], [600 + j(3) * 5, 815 + j(4) * 4]]; // lying along the roof, trailing aft
  // left (far) leg, then the coaming, then the right (near) leg
  const limb = 13.5 * S;
  const legR = {h: [305, 1028] as Pt, k: [418, 1048] as Pt, f: [395, 1160] as Pt};
  const legL = {h: [312, 1034] as Pt, k: [398, 1110] as Pt, f: [474, 1194] as Pt};
  const shoe = (f: Pt, k: Pt, col: string) => {
    const a = (Math.atan2(f[1] - k[1], f[0] - k[0]) * 180) / Math.PI - 90;
    return (
      <g transform={`translate(${f[0]} ${f[1]}) rotate(${a}) scale(${S})`}>
        <path d="M -22 -8 Q -22 16 0 14 Q 26 12 26 -8 Z" fill={col} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      </g>
    );
  };
  const leg = (L: {h: Pt; k: Pt; f: Pt}, col: string) => (
    <g>
      <path d={`M ${L.h[0]} ${L.h[1]} L ${L.k[0]} ${L.k[1]} L ${L.f[0]} ${L.f[1]}`} stroke={col} strokeWidth={limb} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {shoe(L.f, L.k, '#15151A')}
    </g>
  );
  const HOLE = 'M 300 1050 L 428 842 L 500 839 L 500 1395 L 226 1395 L 226 1110 Z';
  return (
    <g>
      {/* sky at altitude */}
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#173E86" /><stop offset="0.6" stopColor="#5C93D0" /><stop offset="1" stopColor="#CFE2F2" /></linearGradient>
        <clipPath id={`${id}hole`}><path d={HOLE} /></clipPath>
      </defs>
      <rect x={-400} y={-400} width={1900} height={2800} fill={`url(#${id}sky)`} />
      {/* the nose in profile: roof aft of the windscreen, the nose cone forward/below it, the belly */}
      <path d={`M ${C.top[0]} ${C.top[1]} L 1500 790 L 1500 1640 L 200 1640 Q -60 1600 -160 1330 Q -120 1200 60 1120 L ${C.sill[0]} ${C.sill[1]} Z`} fill="#C9CED6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -170 1420 L 1500 1420" stroke="#C8102E" strokeWidth={10} />
      <path d="M -150 1440 Q 300 1460 1500 1440 L 1500 1640 L 200 1640 Q -40 1600 -150 1440 Z" fill="#1E2B4F" />
      {/* the cut: the inside of the flight deck */}
      <g clipPath={`url(#${id}hole)`}>
        <rect x={200} y={780} width={960} height={640} fill="#6B7584" />
        <rect x={200} y={780} width={960} height={70} fill="#555F6D" />
        {Array.from({length: 7}, (_, i) => <rect key={i} x={470 + i * 90} y={850} width={60} height={26} rx={4} fill="#1E232B" stroke="#4A5260" strokeWidth={2} />)}
        <rect x={200} y={C.floor} width={960} height={120} fill="#3A414C" />
        {/* captain's seat: cushion + back + base (hides the crew's legs) */}
        <path d={`M ${C.seatX} ${C.cushion} L 760 ${C.cushion} L 760 ${C.floor} L 500 ${C.floor} Z`} fill="#2A2F38" stroke="#14171C" strokeWidth={6} />
        <rect x={C.seatX - 6} y={C.cushion - 26} width={286} height={46} rx={20} fill="#353B45" stroke="#14171C" strokeWidth={5} />
        {/* his LEFT (far) leg, under the coaming lip, foot against the cushion */}
        {leg(legL, '#1B151E')}
        {/* glareshield coaming (lip at x 400) over the panel face (x 320): edge-on instrument bezels */}
        <path d={`M 150 ${C.coamTop} L ${C.lip - 12} ${C.coamTop} Q ${C.lip} ${C.coamTop} ${C.lip} ${C.coamTop + 12} L ${C.lip} ${C.coamBot - 10} Q ${C.lip} ${C.coamBot} ${C.lip - 12} ${C.coamBot} L 150 ${C.coamBot} Z`} fill="#1A1D22" stroke={INK} strokeWidth={5} />
        <rect x={150} y={C.coamBot} width={C.face - 150} height={C.floor - C.coamBot} fill="#22252B" stroke={INK} strokeWidth={5} />
        {[1110, 1160, 1210, 1260].map((y) => <rect key={y} x={C.face - 4} y={y} width={14} height={36} rx={3} fill="#2B2F36" stroke={INK} strokeWidth={2.5} />)}
        {/* his RIGHT (near) leg: thigh along the coaming top, knee hooked round the lip, shin under it */}
        {leg(legR, LIMB)}
        {/* control column + yoke horn just aft of the knee */}
        <path d={`M 478 ${C.floor} L 452 1110`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d={`M 478 ${C.floor} L 452 1110`} stroke="#2A2E36" strokeWidth={22} strokeLinecap="round" />
        <path d="M 448 1000 Q 436 1060 450 1118" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 448 1000 Q 436 1060 450 1118" stroke="#3A404A" strokeWidth={17} fill="none" strokeLinecap="round" />
        {/* the crew's arms reaching in from behind the cut edge (their bodies are just aft of it) */}
        {crew.map((a, i) => <CutArmsDraw key={i} t={t} a={a} part="arms" />)}
      </g>
      {/* the cut edge (skin thickness) + the empty windscreen frame with its bolt holes */}
      <path d={HOLE} fill="none" stroke="#E4E8EE" strokeWidth={12} strokeLinejoin="round" />
      <path d={HOLE} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${C.sill[0]} ${C.sill[1]} L ${C.top[0]} ${C.top[1]}`} stroke="#7E8692" strokeWidth={18} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={C.sill[0] + (C.top[0] - C.sill[0]) * (i + 0.5) / 6} cy={C.sill[1] + (C.top[1] - C.sill[1]) * (i + 0.5) / 6} r={4} fill="#3A3F46" />)}
      {/* OUTSIDE: the captain, waist in the frame, blown back */}
      <BentCaptain t={t} pose={pose} s={S} id={`${id}cap`} expr="scared" limp={limp} hands={hands} away={-1} armsBehind />
      {crew.map((a, i) => <CutArmsDraw key={i} t={t} a={a} part="fists" />)}
      {/* frost on the crew's knuckles and sleeves */}
      {frost > 0 && <g opacity={frost}>{Array.from({length: 22}, (_, i) => {
        const x = 300 + ((i * 53) % 160), y = 990 + ((i * 37) % 90), s = 4 + (i % 4) * 2;
        return <path key={i} d={`M ${x - s} ${y} L ${x + s} ${y} M ${x} ${y - s} L ${x} ${y + s}`} stroke="#F2FAFF" strokeWidth={2.5} strokeLinecap="round" />;
      })}</g>}
      {/* airflow streaks rushing aft */}
      <g opacity={0.75}>
        {Array.from({length: 16}, (_, i) => {
          const y = 520 + ((i * 61) % 520), sp = 2400 + (i % 5) * 400;
          const x = ((i * 233 + t * sp) % 1700) - 400;
          return <line key={i} x1={x} y1={y} x2={x + 150 + (i % 3) * 60} y2={y + 4} stroke="#FFFFFF" strokeWidth={3 + (i % 3)} strokeLinecap="round" opacity={y > 800 && x > 300 ? 0 : 0.7} />;
        })}
      </g>
    </g>
  );
};
