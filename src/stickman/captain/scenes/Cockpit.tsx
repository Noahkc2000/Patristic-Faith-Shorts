/* Cockpit beats of BA5390 — the FRONT view: we hover just ahead of the nose and look IN through the windscreen.
   The captain's (LEFT) seat is on the VIEWER'S RIGHT, the first officer on the viewer's left (Aircraft.tsx WIN).
   Layers: sky behind the nose → [clipped to the nose outline] cabin interior → people → air/papers → the skin with
   window holes → glass. Facts (AAIB 1/92): the captain's front windscreen (left, our right) blows out at ~17,300 ft; he
   is pulled out head first, his knees catch on the controls; Nigel Ogden grabs his belt; Ogden gets frostbite and is
   relieved by John Heward and Simon Rogers; First Officer Alastair Atchison flies the aircraft on his own.
   Physics: the cabin air rushes OUT through the hole in under a second (fog flash = the air cooling as the pressure
   drops), then a ~300 kt gale roars past the hole; loose paper goes OUT and toward us; everything shakes. */
import React from 'react';
import {Stick, Mitten, ik, snapK, INK, LIMB, type Look, type Expr} from '../../Stick';
import {CAPTAIN, CAPTAIN_BARE, ATCHISON, OGDEN, HEWARD, ROGERS} from '../cast';
import {CameraRig} from '../../engine/CameraRig';
import {CockpitInterior, CockpitSkin, Paper, WIN} from '../Aircraft';
import {AltitudeSky} from './Exterior';
import {CloudBank} from '../../../fx/Sky';
import {CaptainPanel} from '../Gauges';
import {altitude} from '../CaptainHUD';
import type {BeatProps} from '../../timeline';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const NOSE = 'M -200 2100 L -200 620 Q 540 400 1280 620 L 1280 2100 Z';

/** where people stand/sit in the front view (feet y is below the glare shield, so legs never show) */
export const SEAT_CAP = {x: 748, y: 1290, s: 0.95}, SEAT_FO = {x: 334, y: 1290, s: 0.95};
/** a world point → the Stick's body space (for explicit hand targets) */
const body = (w: Pt, at: {x: number; y: number; s: number}): Pt => [(w[0] - at.x) / at.s, (w[1] - at.y) / at.s];

/** the front of the nose with the cockpit inside. blown: 0 = intact, 1 = the captain's pane gone */
export const Front: React.FC<{t: number; blown?: number; fog?: number; sun?: number; door?: number; rush?: number; gale?: number; bg?: React.ReactNode; children?: React.ReactNode; outside?: React.ReactNode; bolts?: number}> = ({t, blown = 0, fog = 0, sun = 0.6, door = 0.25, rush = 260, gale = 0, bg, children, outside, bolts = 0}) => (
  <g>
    {bg ?? <AltitudeSky t={t} rush={rush} />}
    <defs><clipPath id="noseClip"><path d={NOSE} /></clipPath></defs>
    <g clipPath="url(#noseClip)">
      <CockpitInterior t={t} door={door} fog={fog} />
      {children}
      {gale > 0 && <Gale t={t} o={gale} />}
      <CockpitSkin t={t} blownR={blown} sun={sun} />
    </g>
    <path d="M -200 620 Q 540 400 1280 620" fill="none" stroke={INK} strokeWidth={6} />
    {bolts > 0 && <BoltRing t={t} glint={bolts} />}
    {outside}
  </g>
);

/** the ring of bolt heads that holds the captain's pane in (90 in reality; we draw the ones the frame shows) + a glint
    that runs around them (the ending callback) */
export const BoltRing: React.FC<{t: number; glint: number}> = ({t, glint}) => {
  const P = WIN.R;
  const pts: Pt[] = [];
  for (let e = 0; e < 4; e++) {
    const a = P[e], b = P[(e + 1) % 4];
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34);
    for (let i = 0; i < n; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  const head = (glint * pts.length * 1.0) % pts.length;
  return (
    <g>
      {pts.map(([x, y], i) => {
        const d = Math.min(Math.abs(i - head), pts.length - Math.abs(i - head));
        const g = glint > 0 && glint < 1 ? Math.max(0, 1 - d / 3) : 0;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={5.5} fill="#AEB5BF" stroke={INK} strokeWidth={2} />
            <path d={`M ${x - 3} ${y} H ${x + 3} M ${x} ${y - 3} V ${y + 3}`} stroke="#5C636D" strokeWidth={1.6} />
            {g > 0 && <circle cx={x} cy={y} r={14 * g} fill="#FFF6D8" opacity={0.85 * g} />}
          </g>
        );
      })}
    </g>
  );
};

/** the gale through the hole: fast streaks + flicker, mostly across the captain's side */
export const Gale: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: 16}, (_, i) => {
      const r = (k: number) => {
        const v = Math.sin((i + 3) * 91.3 * k) * 43758.5;
        return v - Math.floor(v);
      };
      const y = 640 + r(1) * 560, len = 90 + r(2) * 180, sp = 2200 + r(3) * 1400;
      const x = 1000 - (((r(4) * 1300 + t * sp) % 1300));
      return <line key={i} x1={x} y1={y} x2={x + len} y2={y - len * 0.12} stroke="#FFFFFF" strokeWidth={2 + r(5) * 3} strokeLinecap="round" opacity={0.35 + 0.4 * r(6)} />;
    })}
  </g>
);

/* ── The captain half out of his window (FRONT view) ──────────────────────────────────────────────────────────────────
   Facts (AAIB 1/92): pulled out head first; his knees caught on the controls (right leg between the glareshield coaming and
   the control column, left leg against the seat cushion), so his WAIST stays at the bottom edge of the empty frame and his
   legs stay INSIDE, below the glareshield — we never see them from out here. Everything above the waist is OUTSIDE: the
   ~300 kt airflow (dynamic pressure ≈ 10 kPa, many times his weight) pins him back against the frame, shirt, tie and hair
   streaming UP-and-back over the roof (from the front, "back over the roof" reads as UP), arms flung out and back.
   He is drawn at ×1.25 the seated pilots because he is ~1.5 m nearer the camera (perspective), with the rig's own
   proportions — no stretched torso, no legs. */
export const OUT = {x: 800, y: 1377, s: 1.4}; // belt at y ≈ 1150 (hips in the frame), head reaching the top frame
const SEATED = {x: SEAT_CAP.x, y: SEAT_CAP.y, s: SEAT_CAP.s};
/** world y of the captain's belt when he is out (rig botY ≈ −162 units) */
export const BELT_Y = OUT.y - 162 * OUT.s; // ≈ 1150
/** everything below the bottom edge of his empty frame is inside, behind the glareshield */
const SILL_CLIP = 'M -400 -600 L 1500 -600 L 1500 1262 L 884 1264 L 556 1243 L -400 1243 Z';

export const CapOut: React.FC<{t: number; rise?: number; expr?: Expr; limp?: boolean; id: string; flail?: number}> = ({t, rise = 1, expr = 'scared', limp = false, id, flail = 1}) => {
  const k = clamp(rise, 0, 1.12);
  const at = {x: SEATED.x + (OUT.x - SEATED.x) * k, y: SEATED.y + (OUT.y - SEATED.y) * k, s: SEATED.s + (OUT.s - SEATED.s) * k};
  const j = (a: number, f = 43) => Math.sin(t * f + a) * flail * (limp ? 0.5 : 1); // fast, small buffeting (not slow waving)
  const jx = j(0, 37) * 3;
  // arms flung OUT and BACK (up, from the front): elbows bent, hands just past head height, flapping fast. Each target is
  // inside the rig's reach (|hand − shoulder| ≤ 175 of 180 units) — checked by tools/qa_reach.ts.
  const hL: Pt = limp ? [-96 + j(1) * 5, -430 + j(2) * 5] : [-78 + j(1) * 8, -488 + j(2) * 8];
  const hR: Pt = limp ? [98 + j(3) * 5, -426 + j(4) * 5] : [80 + j(3) * 8, -484 + j(4) * 8];
  const wx = at.x + jx, by = at.y - 162 * at.s, hw = 71 * at.s;
  const collarY = at.y - 358 * at.s;
  return (
    <g>
      <defs><clipPath id={`${id}sill`}><path d={SILL_CLIP} /></clipPath></defs>
      <g clipPath={`url(#${id}sill)`}>
        {/* hair streaming up off the crown */}
        {k > 0.4 && [-0.55, -0.2, 0.15, 0.5].map((o, i) => (
          <path key={i} d={`M ${wx + o * 100 * at.s} ${at.y - 520 * at.s} q ${j(5 + i) * 14} ${-46 * at.s} ${o * 30 + j(9 + i) * 18} ${-92 * at.s}`}
            stroke="#5A3E2B" strokeWidth={13 * at.s} fill="none" strokeLinecap="round" opacity={clamp((k - 0.4) * 3, 0, 1)} />
        ))}
        {/* tie torn out of the collar, streaming AWAY from us (toward the tail) — seen from the front it shows above/beside his head, drawn BEHIND it (v3: it used to cross his face like a strap) */}
        {k > 0.3 && (
          <g opacity={clamp((k - 0.3) * 3, 0, 1)}>
            <path d={`M ${wx} ${collarY + 30 * at.s} Q ${wx + 40 * at.s + j(7) * 16} ${collarY - 70 * at.s} ${wx + 70 * at.s + j(8) * 22} ${collarY - 150 * at.s}`} stroke={INK} strokeWidth={22 * at.s} fill="none" strokeLinecap="round" />
            <path d={`M ${wx} ${collarY + 30 * at.s} Q ${wx + 40 * at.s + j(7) * 16} ${collarY - 70 * at.s} ${wx + 70 * at.s + j(8) * 22} ${collarY - 150 * at.s}`} stroke="#1C2340" strokeWidth={14 * at.s} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* arms flung BACK over the roof: from the front they go up BEHIND his head (arms layer drawn first) */}
        <Stick look={CAPTAIN_BARE} x={wx} y={at.y} scale={at.s} t={t} seed={4} id={`${id}sa`} noLegs shadow={false} snap layer="arms"
          hands={{l: hL, r: hR}} handShape={{l: 'open', r: 'open'}} />
        <Stick look={CAPTAIN_BARE} x={wx} y={at.y} scale={at.s} t={t} seed={4} id={`${id}st`} noLegs shadow={false} snap layer="body"
          expression={limp ? 'tired' : expr} eyesClosed={limp} lookY={-0.85} hands={{l: hL, r: hR}} />
        {/* shirt flapping hard on both sides of the torso (small, fast ripples running UP = downwind) */}
        {[-1, 1].map((sg) => [0, 1, 2].map((i) => {
          const y = by - (40 + i * 52) * at.s, h = (10 + 7 * Math.abs(Math.sin(t * 51 + i * 1.9 + sg))) * at.s * (limp ? 0.6 : 1);
          const x = wx + sg * (hw - 4 * at.s - i * 4 * at.s);
          return <path key={`${sg}${i}`} d={`M ${x} ${y + 18 * at.s} L ${x + sg * h} ${y - 6 * at.s} L ${x} ${y - 20 * at.s} Z`} fill="#F4F6F8" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
        }))}
        {/* waistband + belt (the crew hold THIS from inside) */}
        <rect x={wx - hw - 4} y={by - 16 * at.s} width={(hw + 4) * 2} height={24 * at.s} rx={5} fill="#2B1E18" stroke={INK} strokeWidth={5} />
        <rect x={wx - 13 * at.s} y={by - 19 * at.s} width={26 * at.s} height={30 * at.s} rx={4} fill="#C9A227" stroke={INK} strokeWidth={3.5} />
        {/* hips + the tops of the thighs going AWAY from us into the cockpit (foreshortened, in shadow) */}
        <path d={`M ${wx - hw - 4} ${by + 8 * at.s} L ${wx + hw + 4} ${by + 8 * at.s} L ${wx + hw - 10} ${by + 120} L ${wx - hw + 10} ${by + 120} Z`} fill="#1E2640" stroke={INK} strokeWidth={5} />
        <path d={`M ${wx - hw + 10} ${by + 70} L ${wx + hw - 10} ${by + 70} L ${wx + hw - 10} ${by + 120} L ${wx - hw + 10} ${by + 120} Z`} fill="#0D1122" opacity={0.6} />
        <path d={`M ${wx} ${by + 12 * at.s} L ${wx} ${by + 110}`} stroke="#0D1122" strokeWidth={5} />
      </g>
    </g>
  );
};

/** where a crew member's two fists close on the belt (world px). Reach is checked: |fist − shoulder| ≤ 0.95 × 180 × scale. */
type Holder = {x: number; y: number; s: number};
export const OGDEN_AT: Holder = {x: 668, y: 1400, s: 0.95};
const shoulderW = (h: Holder, side: -1 | 1): Pt => [h.x + side * 50.4 * h.s, h.y - 332 * h.s];
const toBody = (w: Pt, h: Holder): Pt => [(w[0] - h.x) / h.s, (w[1] - h.y) / h.s];
export const fistsFor = (h: Holder, dx = 0): [Pt, Pt] => [[OUT.x - 76 + dx, BELT_Y - 8], [OUT.x - 24 + dx, BELT_Y - 4]];

/** a crew member INSIDE, behind the captain, both hands on his belt. part 'body' goes in the cabin layer (behind the
    skin); part 'fists' goes on top of the captain so the grip reads (the knuckles over the waistband). */
export const BeltHolder: React.FC<{t: number; look: Look; at: Holder; fists?: [Pt, Pt]; grip: number; expr?: Expr; expressions?: [number, Expr][];
  part: 'body' | 'fists'; seed: number; id: string; light?: number; shiver?: number; lookX?: number; lookY?: number; white?: number}> =
  ({t, look, at, fists, grip, expr = 'determined', expressions, part, seed, id, light = 0, shiver = 0, lookX = 0.35, lookY = -0.55, white = 0}) => {
    const sh = Math.sin(t * 40) * 3 * shiver + Math.sin(t * 23 + seed) * 1.5; // strain tremor
    const A: Holder = {x: at.x + sh, y: at.y, s: at.s};
    const F = fists ?? fistsFor(at);
    // before the grab the hands reach forward from the chest toward the belt
    const rest: [Pt, Pt] = [[A.x - 30 * A.s, A.y - 250 * A.s], [A.x + 30 * A.s, A.y - 250 * A.s]];
    const g = clamp(grip, 0, 1.1);
    const H = (i: 0 | 1): Pt => [rest[i][0] + (F[i][0] + sh - rest[i][0]) * g, rest[i][1] + (F[i][1] - rest[i][1]) * g];
    if (part === 'body') {
      return (
        <Stick look={look} x={A.x} y={A.y} scale={A.s} t={t} seed={seed} id={id} noLegs snap shadow={false}
          expression={expr} expressions={expressions} lookY={lookY} lookX={lookX}
          hands={{l: toBody(H(0), A), r: toBody(H(1), A)}} handShape={{l: 'fist', r: 'fist'}}
          light={light > 0 ? {color: '#8CC4FF', amount: light} : undefined} />
      );
    }
    if (g < 0.9) return null;
    // redraw the two fists (and the last bit of forearm) over the captain's waistband
    return (
      <g>
        {[0, 1].map((i) => {
          const side = i === 0 ? -1 : 1;
          const S = shoulderW(A, side as -1 | 1);
          const r = ik(S, H(i as 0 | 1), 92 * A.s, 88 * A.s, side);
          const ang = Math.atan2(r.T[1] - r.E[1], r.T[0] - r.E[0]);
          const f0: Pt = [r.T[0] - Math.cos(ang) * 40 * A.s, r.T[1] - Math.sin(ang) * 40 * A.s];
          return (
            <g key={i}>
              <path d={`M ${f0[0]} ${f0[1]} L ${r.T[0]} ${r.T[1]}`} stroke={LIMB} strokeWidth={13.5 * A.s} strokeLinecap="round" />
              <Mitten W={r.T} ang={ang} shape="fist" s={1.22 * A.s} up={-1} color={white > 0 ? '#5B5060' : LIMB} />
              {/* knuckles whiten as they squeeze */}
              {white > 0 && [0, 1, 2].map((k) => (
                <circle key={k} cx={r.T[0] + Math.cos(ang) * (8 + k * 8) * A.s} cy={r.T[1] + Math.sin(ang) * (8 + k * 8) * A.s - 8 * A.s} r={3.2 * A.s} fill="#FFFFFF" opacity={0.75 * white} />
              ))}
            </g>
          );
        })}
      </g>
    );
  };


/** breath steam puffs from a mouth (cold) */
const Breath: React.FC<{t: number; x: number; y: number; o?: number}> = ({t, x, y, o = 1}) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => {
      const a = ((t * 0.9 + i / 3) % 1);
      return <ellipse key={i} cx={x + a * 120} cy={y - a * 30} rx={14 + a * 40} ry={9 + a * 22} fill="#FFFFFF" opacity={(1 - a) * 0.55} />;
    })}
  </g>
);
/** frost crystals sprinkled over an area (hair, brows, shoulders) */
const Frost: React.FC<{x: number; y: number; w: number; h: number; o: number; seed?: number}> = ({x, y, w, h, o, seed = 1}) => (
  <g opacity={o}>
    {Array.from({length: 30}, (_, i) => {
      const r = (k: number) => {
        const v = Math.sin((i + seed) * 57.1 * k) * 43758.5;
        return v - Math.floor(v);
      };
      const cx = x + r(1) * w, cy = y + r(2) * h, s = 5 + r(3) * 9;
      return <path key={i} d={`M ${cx - s} ${cy} L ${cx + s} ${cy} M ${cx} ${cy - s} L ${cx} ${cy + s} M ${cx - s * 0.7} ${cy - s * 0.7} L ${cx + s * 0.7} ${cy + s * 0.7} M ${cx - s * 0.7} ${cy + s * 0.7} L ${cx + s * 0.7} ${cy - s * 0.7}`} stroke="#F2FAFF" strokeWidth={2.5} strokeLinecap="round" />;
    })}
  </g>
);

const Pilot: React.FC<{t: number; who: 'cap' | 'fo'; expr?: Expr; expressions?: [number, Expr][]; lookX?: number; lookY?: number; dy?: number; pose?: 'holdFront' | 'relaxed' | 'idle'; seed?: number}> = ({t, who, expr = 'neutral', expressions, lookX = 0, lookY = 0, dy = 0, pose = 'holdFront', seed}) => {
  const P = who === 'cap' ? SEAT_CAP : SEAT_FO;
  return (
    <Stick look={who === 'cap' ? CAPTAIN : ATCHISON} x={P.x} y={P.y + dy} scale={P.s} t={t} seed={seed ?? (who === 'cap' ? 4 : 7)}
      id={`p${who}`} noLegs snap expression={expr} expressions={expressions} lookX={lookX} lookY={lookY} pose={pose} />
  );
};

/** the first officer flying alone in the gale: hands on the (hidden) yoke, glasses, shirt fluttering */
const FOFlying: React.FC<{t: number; expr?: Expr}> = ({t, expr = 'determined'}) => (
  <g transform={`translate(${Math.sin(t * 29) * 2} 0)`}>
    <Pilot t={t} who="fo" expr={expr} lookX={0} lookY={0.1} />
  </g>
);

// ───────────────────────── beats ─────────────────────────
// Crew positions (front view, world px). Every fist target is inside the rig's reach (|fist − shoulder| ≤ 0.95 × 180 × s).
const HEWARD_AT: Holder = {x: 668, y: 1400, s: 0.95};
const ROGERS_AT: Holder = {x: 935, y: 1400, s: 0.9};
const ROGERS_FISTS: [Pt, Pt] = [[OUT.x + 40, BELT_Y - 6], [OUT.x + 70, BELT_Y - 2]];

/** b02 — "is halfway out of his window." Waist at the bottom of the empty frame, everything above it outside and blown
    back; Ogden behind him with both fists on the belt; the first officer flying. */
export const B02Halfway: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 600, y: 900, z: 1.08}} drift={1.6}
    moves={[{kind: 'punch', t: w('halfway', beat.start), to: [740, 1000], z: 1.28}, {kind: 'shake', t: beat.start, amp: 8, dur: 1.6}]}>
    <Front t={t} blown={1} gale={1} rush={900}
      outside={<>
        <CapOut t={t} id="c02" />
        <BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={1} part="fists" seed={9} id="og2f" />
      </>}>
      <FOFlying t={t} />
      <BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={1} expr="scared" part="body" seed={9} id="og2" />
    </Front>
  </CameraRig>
);

/** the inside view (POV from behind the two seats): windscreen, glareshield, the captain's instruments on the LEFT, the
    first officer's on the right, the backs of their heads with headsets in the foreground. */
const HeadBack: React.FC<{x: number; y: number; r: number; hair: string; stripes: number; t: number; seed: number}> = ({x, y, r, hair, stripes, t, seed}) => {
  const bob = Math.sin(t * 1.3 + seed) * 2;
  return (
    <g transform={`translate(${x} ${y + bob})`}>
      {/* shoulders + white shirt + epaulettes */}
      <path d={`M ${-r * 1.9} ${r * 2.2} Q ${-r * 1.8} ${r * 0.95} ${-r * 0.5} ${r * 0.78} L ${r * 0.5} ${r * 0.78} Q ${r * 1.8} ${r * 0.95} ${r * 1.9} ${r * 2.2} Z`} fill="#F4F6F8" stroke={INK} strokeWidth={6} />
      {[-1, 1].map((sg) => (
        <g key={sg} transform={`translate(${sg * r * 1.15} ${r * 1.02}) rotate(${sg * 12})`}>
          <rect x={-r * 0.42} y={-r * 0.14} width={r * 0.84} height={r * 0.28} rx={r * 0.06} fill="#1E2A4E" stroke={INK} strokeWidth={3} />
          {Array.from({length: stripes}, (_, i) => <rect key={i} x={-r * 0.34 + i * r * 0.17} y={-r * 0.1} width={r * 0.07} height={r * 0.2} fill="#C9A227" />)}
        </g>
      ))}
      <rect x={-r * 0.36} y={r * 0.55} width={r * 0.72} height={r * 0.4} fill="#E3B08E" stroke={INK} strokeWidth={5} />
      <path d={`M ${-r * 0.5} ${r * 0.86} Q 0 ${r * 1.02} ${r * 0.5} ${r * 0.86}`} stroke="#DDE2E8" strokeWidth={r * 0.14} fill="none" />
      {/* ears + the back of the head (hair) */}
      {[-1, 1].map((sg) => <ellipse key={sg} cx={sg * r * 0.97} cy={r * 0.05} rx={r * 0.17} ry={r * 0.21} fill="#EDC2A0" stroke={INK} strokeWidth={5} />)}
      <circle r={r} fill={hair} stroke={INK} strokeWidth={6} />
      <path d={`M ${-r * 0.6} ${-r * 0.2} Q 0 ${-r * 0.45} ${r * 0.6} ${-r * 0.2} M ${-r * 0.5} ${r * 0.25} Q 0 ${r * 0.05} ${r * 0.5} ${r * 0.25}`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.18} />
      {/* headset: band over the crown, ear cups over the ears */}
      <path d={`M ${-r * 1.02} ${r * 0.02} Q ${-r * 1.06} ${-r * 1.12} 0 ${-r * 1.16} Q ${r * 1.06} ${-r * 1.12} ${r * 1.02} ${r * 0.02}`} stroke={INK} strokeWidth={r * 0.16} fill="none" />
      <path d={`M ${-r * 1.02} ${r * 0.02} Q ${-r * 1.06} ${-r * 1.12} 0 ${-r * 1.16} Q ${r * 1.06} ${-r * 1.12} ${r * 1.02} ${r * 0.02}`} stroke="#3A3F4A" strokeWidth={r * 0.09} fill="none" />
      {[-1, 1].map((sg) => <rect key={sg} x={sg * r * 1.0 - r * 0.15} y={-r * 0.22} width={r * 0.3} height={r * 0.5} rx={r * 0.12} fill="#3A3F4A" stroke={INK} strokeWidth={5} />)}
    </g>
  );
};

const PANE_C: Pt[] = [[30, 300], [516, 254], [516, 900], [84, 924]];
const PANE_F: Pt[] = [[564, 254], [1050, 300], [996, 924], [564, 900]];
const polyD = (p: Pt[]) => `M ${p.map((q) => q.join(' ')).join(' L ')} Z`;
/** b12 — "Climbing past seventeen thousand feet": over the pilots' shoulders; calm sunshine; the altimeter winds up to
    17,000 while the camera pushes in on the captain's basic T. */
export const B12Calm: React.FC<BeatProps> = ({t, beat, w}) => {
  const v = {kt: 300 + Math.sin(t * 0.7) * 2, ft: altitude(t), pitch: 6.5, roll: Math.sin(t * 0.5) * 1.5, fpm: 2600, hdg: 192, n1: 93.5, jpt: 565, ff: 27};
  const f = w('feet', beat.start);
  return (
    <CameraRig t={t} base={{x: 540, y: 1000, z: 1.0}}
      moves={[{kind: 'push', t0: beat.start, t1: f + 0.2, z0: 1.0, z1: 1.55, to: [262, 1130]}]}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#2C323D" />
      <defs>
        <clipPath id="b12w"><path d={`${polyD(PANE_C)} ${polyD(PANE_F)}`} /></clipPath>
        <linearGradient id="b12s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1D4E9A" /><stop offset="0.7" stopColor="#6FA6DC" /><stop offset="1" stopColor="#D6E8F5" />
        </linearGradient>
        <radialGradient id="b12sun" cx="0.82" cy="0.12" r="0.5"><stop offset="0" stopColor="#FFF8E0" stopOpacity={0.95} /><stop offset="1" stopColor="#FFF8E0" stopOpacity={0} /></radialGradient>
      </defs>
      <g clipPath="url(#b12w)">
        <rect x={0} y={200} width={1080} height={760} fill="url(#b12s)" />
        <CloudBank tod="day" t={t} y={870} n={8} s={0.6} wind={-30} depth={0.6} seed="b12c" />
        <rect x={0} y={200} width={1080} height={760} fill="url(#b12sun)" />
      </g>
      {/* frames + centre post */}
      <path d={`${polyD(PANE_C)} ${polyD(PANE_F)}`} fill="none" stroke="#7E8692" strokeWidth={16} strokeLinejoin="round" />
      <rect x={516} y={240} width={48} height={680} fill="#3A404A" stroke={INK} strokeWidth={5} />
      <path d="M -200 230 Q 540 170 1280 230 L 1280 -200 L -200 -200 Z" fill="#30363F" />
      {/* glareshield with the autopilot / flight-director panel */}
      <path d="M -200 900 Q 540 880 1280 900 L 1280 1030 L -200 1030 Z" fill="#1A1D22" stroke={INK} strokeWidth={6} />
      <rect x={300} y={930} width={480} height={64} rx={8} fill="#2A2E35" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${334 + i * 78} 962)`}>
          {i % 2 === 0
            ? <><rect x={-24} y={-14} width={48} height={28} rx={4} fill="#0D0F12" /><text x={0} y={7} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={16} fill="#F3B23A">{['290', '192', '170'][i / 2]}</text></>
            : <><circle r={14} fill="#4A5059" stroke={INK} strokeWidth={3} /><path d="M 0 -12 V -2" stroke="#E8E8E2" strokeWidth={3} /></>}
        </g>
      ))}
      {[[110, 960], [970, 960]].map(([x, y], i) => <rect key={i} x={x - 40} y={y - 16} width={80} height={32} rx={6} fill="#3B0E0E" stroke={INK} strokeWidth={3} />)}
      {/* main panel: the captain's instruments + centre engine column on the left, the first officer's T on the right */}
      <rect x={-200} y={1030} width={1500} height={900} fill="#22252B" />
      <g transform="translate(-14 1046) scale(0.6)"><CaptainPanel v={v} t={t} id="b12p" /></g>
      <g transform="translate(724 1046) scale(0.6)">
        <defs><clipPath id="b12fo"><rect x={0} y={0} width={545} height={560} /></clipPath></defs>
        <g clipPath="url(#b12fo)"><CaptainPanel v={{...v, kt: v.kt + 1}} t={t} id="b12q" /></g>
      </g>
      {/* yokes (ram's horns) in front of each pilot */}
      {[262, 860].map((x, i) => (
        <g key={i} transform={`translate(${x} ${1500 + Math.sin(t * 1.1 + i) * 2})`}>
          <path d="M -150 -40 Q -170 40 -100 50 L 100 50 Q 170 40 150 -40" fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" />
          <path d="M -150 -40 Q -170 40 -100 50 L 100 50 Q 170 40 150 -40" fill="none" stroke="#3A404A" strokeWidth={28} strokeLinecap="round" />
          <rect x={-46} y={20} width={92} height={70} rx={10} fill="#3A404A" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* the two pilots from behind, headsets on */}
      <HeadBack x={210} y={1700} r={150} hair="#5A3E2B" stripes={4} t={t} seed={4} />
      <HeadBack x={900} y={1710} r={146} hair="#7A6A5A" stripes={3} t={t} seed={7} />
    </CameraRig>
  );
};

/** b13 — "The windscreen blows out." BANG on "blows": the pane vanishes, fog flash, papers out; he is sucked UP and OUT
    of his seat (spring, violent) until his waist hits the bottom of the frame and his knees catch — then the SILENCE
    DROP: near-monochrome, camera still. */
export const B13Blowout: React.FC<BeatProps> = ({t, beat, w, we}) => {
  const k = w('blows', beat.start) - 0.08; // the bang lands a hair before the word's vowel
  const blown = t >= k ? 1 : 0;
  const fog = t >= k ? clamp(0.85 - (t - k) * 1.5, 0, 1) : 0;
  const rise = t >= k + 0.06 ? snapK(t - k - 0.06, {mass: 0.6, stiffness: 160, damping: 12}) : 0;
  const drop = we('out', beat.start);
  const grey = t >= drop ? clamp((t - drop) / 0.12, 0, 0.88) : 0;
  const hs = clamp((t - k) / 0.5, 0, 1); // the headset torn off and gone over the roof
  return (
    <CameraRig t={t} base={{x: 580, y: 920, z: 1.1}} drift={t >= drop ? 0.2 : 1}
      moves={[{kind: 'shake', t: k, amp: 26, dur: 0.6}, {kind: 'punch', t: k + 0.05, to: [740, 960], z: 1.22}, {kind: 'shake', t: k + 0.22, amp: 6, dur: 0.17}]}>
      <g style={{filter: grey ? `saturate(${1 - grey}) contrast(1.08)` : undefined}}>
        <Front t={t} blown={blown} fog={fog} gale={blown}
          outside={<>
            {t >= k && <CapOut t={t} rise={rise} expr="shocked" id="c13" />}
            {t >= k && hs < 1 && (
              <g transform={`translate(${812 + hs * 120} ${760 - hs * 700}) rotate(${hs * 400})`} opacity={1 - hs}>
                <path d="M -60 10 Q -66 -60 0 -64 Q 66 -60 60 10" stroke="#3A3F4A" strokeWidth={10} fill="none" />
                <rect x={-74} y={-6} width={26} height={40} rx={9} fill="#3A3F4A" stroke={INK} strokeWidth={3} />
                <rect x={48} y={-6} width={26} height={40} rx={9} fill="#3A3F4A" stroke={INK} strokeWidth={3} />
              </g>
            )}
          </>}>
          <Pilot t={t} who="fo" expressions={[[beat.start, 'content'], [k + 0.2, 'shocked']]} lookX={0.6} />
          {t < k && <Pilot t={t} who="cap" expressions={[[beat.start, 'content']]} pose="relaxed" />}
          {[0, 1, 2, 3].map((i) => <Paper key={i} t={t} t0={k + 0.04 * i} x={700 + i * 40} y={1000 - i * 30} vx={140 + i * 120} vy={-420 - i * 90} s={0.9} />)}
        </Front>
        {t >= k && t < k + 0.1 && <rect x={-200} y={-200} width={1500} height={2400} fill="#FFFFFF" opacity={0.7} />}
      </g>
    </CameraRig>
  );
};

/** b15 — insert, side view (nose LEFT like every exterior). One scale for the whole shot (2.6 px per rig unit), so the
    legs are the rig's own lengths: thigh = shin = 88 units. Facts: RIGHT knee jammed between the glareshield coaming and
    the control column; LEFT leg against the seat cushion; waist at the sill; the rest of him outside. A red ring points
    at the knee; the camera punches onto it on "knees". */
const KS = 2.6;
export const KneeInsert: React.FC<{t: number; strain?: number; labels?: number}> = ({t, strain = 1, labels = 1}) => {
  const tug = Math.sin(t * 31) * 5 * strain; // the airflow yanks him outward in fast tugs
  const hipR: Pt = [395 - tug * 0.6, 662 - tug * 0.4], kneeR: Pt = [620, 705], footR: Pt = [560, 925];
  const hipL: Pt = [408 - tug * 0.6, 674 - tug * 0.4], kneeL: Pt = [628, 742], footL: Pt = [802, 880];
  // v3.1 (owner: "keep those proportions … but give him his pilot's outfit from this angle"): the joints stay exactly
  // where the rig puts them (hip/knee/foot = rig leg lengths × KS); the legs are now NAVY UNIFORM TROUSERS with real
  // width (thigh ≈ 0.45 × torso width, tapering to the ankle), a pressed crease, folds behind the knee, a black sock
  // and a polished black lace-up shoe. Toes point along the foot, the sole on the side away from the knee.
  const nrm = (v: Pt): Pt => {
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  const quad = (a: Pt, b: Pt, wa: number, wb: number) => {
    const u = nrm([b[0] - a[0], b[1] - a[1]]), n: Pt = [-u[1], u[0]];
    return `M ${a[0] + n[0] * wa / 2} ${a[1] + n[1] * wa / 2} L ${b[0] + n[0] * wb / 2} ${b[1] + n[1] * wb / 2} L ${b[0] - n[0] * wb / 2} ${b[1] - n[1] * wb / 2} L ${a[0] - n[0] * wa / 2} ${a[1] - n[1] * wa / 2} Z`;
  };
  const leg = (h: Pt, k: Pt, f: Pt, near: boolean, toeSide: 1 | -1, key: string) => {
    const col = near ? '#1F2842' : '#141A2E', hi = near ? '#2E3A5C' : '#1E2640';
    const u = nrm([f[0] - k[0], f[1] - k[1]]); // shin direction (knee → ankle)
    const ank: Pt = [f[0] - u[0] * 26, f[1] - u[1] * 26];
    const perp: Pt = [-u[1] * toeSide, u[0] * toeSide];
    const toe = nrm([perp[0] * 0.82 + u[0] * 0.57, perp[1] * 0.82 + u[1] * 0.57]); // relaxed foot: toes a little down
    let sole: Pt = [-toe[1], toe[0]];
    if (sole[0] * u[0] + sole[1] * u[1] < 0) sole = [-sole[0], -sole[1]]; // sole faces away from the knee
    const crease = (a: Pt, b: Pt) => `M ${a[0] * 0.8 + b[0] * 0.2} ${a[1] * 0.8 + b[1] * 0.2} L ${a[0] * 0.15 + b[0] * 0.85} ${a[1] * 0.15 + b[1] * 0.85}`;
    return (
      <g key={key}>
        <path d={quad(h, k, 96, 78)} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={quad(k, ank, 76, 60)} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={k[0]} cy={k[1]} r={39} fill={col} />
        <path d={`M ${k[0] - 36} ${k[1]} A 38 38 0 0 0 ${k[0] + 36} ${k[1]}`} fill="none" stroke={INK} strokeWidth={0} />
        {/* pressed crease + a highlight on the lit side, folds bunched behind the knee */}
        <path d={crease(h, k)} stroke={hi} strokeWidth={6} strokeLinecap="round" />
        <path d={crease(k, ank)} stroke={hi} strokeWidth={5} strokeLinecap="round" />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${k[0] - 26 + i * 9} ${k[1] + 18 - i * 14} q 14 6 24 -4`} stroke="#0B0F1C" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />)}
        {/* trouser hem, black sock */}
        <path d={quad([ank[0] - u[0] * 8, ank[1] - u[1] * 8], [ank[0] + u[0] * 4, ank[1] + u[1] * 4], 64, 64)} fill="#0F1426" stroke={INK} strokeWidth={4} />
        <path d={quad(ank, [ank[0] + u[0] * 22, ank[1] + u[1] * 22], 44, 44)} fill="#111114" stroke={INK} strokeWidth={4} />
        {/* polished black dress shoe: heel under the ankle, toe forward, a sole and a lace line */}
        <g transform={`matrix(${toe[0]} ${toe[1]} ${sole[0]} ${sole[1]} ${f[0]} ${f[1]})`}>
          <path d="M -30 -20 Q -36 6 -26 24 L 92 24 Q 112 22 110 6 Q 106 -14 78 -18 Q 40 -24 22 -34 Q -8 -38 -30 -20 Z" fill="#141418" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -28 24 L 94 24 Q 112 24 112 14" stroke="#3A3A42" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M 8 -28 Q 30 -18 52 -16" stroke="#4A4A55" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 70 -10 Q 92 -8 100 4" stroke="#8A8A98" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      </g>
    );
  };
  return (
    <g>
      {/* outside: sky + the airflow (left of the windscreen line and above the roof) */}
      <rect x={-300} y={-300} width={1700} height={2600} fill="#2B313B" />
      <path d="M -300 -300 L 1400 -300 L 1400 150 L 600 230 L 400 700 L -300 700 Z" fill="#7FB0E0" />
      <g opacity={0.8}>
        {Array.from({length: 14}, (_, i) => {
          const y = -100 + ((i * 97) % 800), sp = 2400 + (i % 4) * 500;
          const x = ((i * 211 + t * sp) % 1500) - 400;
          return <line key={i} x1={x} y1={y} x2={x + 160} y2={y - 6} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />;
        })}
      </g>
      {/* cockpit side wall, roof lining, the raked windscreen frame (pane gone) */}
      <path d="M 600 230 L 1400 150 L 1400 2300 L 400 2300 L 400 700 Z" fill="#3B4250" />
      <path d="M 600 230 L 1400 150" stroke="#C9CED6" strokeWidth={26} />
      <path d="M 400 700 L 600 230" stroke="#7E8692" strokeWidth={30} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={400 + i * 28.6} cy={700 - i * 67} r={6} fill="#AEB5BF" stroke={INK} strokeWidth={2} />)}
      {/* seat (right): cushion + back */}
      <path d="M 790 900 L 1180 900 L 1180 1080 L 800 1080 Z" fill="#2A2F38" stroke="#14171C" strokeWidth={6} />
      <path d="M 1060 900 L 1120 300 L 1260 300 L 1200 920 Z" fill="#30363F" stroke="#14171C" strokeWidth={6} />
      {/* LEFT leg (far side, in shadow): thigh over the coaming edge, shin down to the seat cushion */}
      {leg(hipL, kneeL, footL, false, 1, 'L')}
      {/* glareshield coaming (lip at x 600) over the panel face (x 490): edge-on instrument bezels stick out of the face */}
      <path d="M -300 700 L 588 700 Q 604 700 604 716 L 604 754 Q 604 770 588 770 L -300 770 Z" fill="#1A1D22" stroke={INK} strokeWidth={6} />
      <rect x={-300} y={770} width={790} height={900} fill="#22252B" stroke={INK} strokeWidth={6} />
      {[820, 900, 980, 1060, 1140].map((y, i) => <rect key={i} x={486} y={y} width={22} height={58} rx={4} fill="#2B2F36" stroke={INK} strokeWidth={3} />)}
      {/* rudder pedal under the panel */}
      <path d="M 470 1060 L 520 1000 L 540 1012 L 492 1072 Z" fill="#3A404A" stroke={INK} strokeWidth={4} />
      {/* his torso: from the waist at the sill OUT through the empty windscreen and back over the roof (out of shot) */}
      <path d={`M ${hipR[0]} ${hipR[1]} Q ${250 + tug} 360 ${520 + tug * 2} -160`} stroke={INK} strokeWidth={212} fill="none" strokeLinecap="round" />
      <path d={`M ${hipR[0]} ${hipR[1]} Q ${250 + tug} 360 ${520 + tug * 2} -160`} stroke="#F4F6F8" strokeWidth={200} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${300 - i * 10} ${560 - i * 120} q ${50 + Math.sin(t * 50 + i) * 14} -20 ${100} -6`} stroke="#C9CED6" strokeWidth={8} fill="none" strokeLinecap="round" />)}
      {/* uniform shirt: button placket down the middle of the torso, a tucked-in fold at the waist */}
      {[0.12, 0.24, 0.36, 0.48].map((u, i) => {
        const q = (a: number, b: number, c: number) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
        return <circle key={i} cx={q(hipR[0], 250 + tug, 520 + tug * 2) + 18} cy={q(hipR[1], 360, -160)} r={8} fill="#E6E9EE" stroke="#8A93A0" strokeWidth={3} />;
      })}
      <path d={`M ${hipR[0] - 80} ${hipR[1] - 40} q 60 -14 150 -40`} stroke="#C9CED6" strokeWidth={6} fill="none" strokeLinecap="round" />
      {leg(hipR, kneeR, footR, true, -1, 'R')}
      {/* the seat of his trousers: below the belt line the torso is navy cloth (shirt tucked in), covering the thigh top */}
      <defs><clipPath id="kneeSeatClip"><path d={`M ${hipR[0] - 90 - 400 * 0.98} ${hipR[1] + 30 + 400 * 0.19} L ${hipR[0] + 96 + 400 * 0.98} ${hipR[1] - 6 - 400 * 0.19} L ${hipR[0] + 600} ${hipR[1] + 600} L ${hipR[0] - 600} ${hipR[1] + 600} Z`} /></clipPath></defs>
      <g clipPath="url(#kneeSeatClip)">
        <circle cx={hipR[0]} cy={hipR[1]} r={106} fill="#1F2842" stroke={INK} strokeWidth={6} />
        <path d={`M ${hipR[0] - 40} ${hipR[1] + 60} q 40 10 90 -6`} stroke="#2E3A5C" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* belt at the waist (across the torso) */}
      <path d={`M ${hipR[0] - 98} ${hipR[1] - 8} L ${hipR[0] + 88} ${hipR[1] - 44} L ${hipR[0] + 96} ${hipR[1] - 6} L ${hipR[0] - 90} ${hipR[1] + 30} Z`} fill="#2B1E18" stroke={INK} strokeWidth={6} />
      <rect x={hipR[0] - 18} y={hipR[1] - 34} width={36} height={40} rx={5} fill="#C9A227" stroke={INK} strokeWidth={4} transform={`rotate(-11 ${hipR[0]} ${hipR[1] - 14})`} />
      {/* RIGHT leg (near side): thigh along the coaming top, knee hooked round its aft lip, shin under it */}
      {/* control column + yoke horn, just aft of the knee: the knee is wedged between the lip and the yoke */}
      <g transform={`translate(0 ${Math.sin(t * 25) * 2})`}>
        <path d="M 735 1720 L 672 860" stroke={INK} strokeWidth={60} strokeLinecap="round" />
        <path d="M 735 1720 L 672 860" stroke="#2A2E36" strokeWidth={48} strokeLinecap="round" />
        <path d="M 662 640 Q 640 760 668 900" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M 662 640 Q 640 760 668 900" stroke="#3A404A" strokeWidth={32} fill="none" strokeLinecap="round" />
        <rect x={650} y={830} width={56} height={64} rx={10} fill="#3A404A" stroke={INK} strokeWidth={5} />
      </g>
      {/* pointers */}
      {labels > 0 && (
        <g opacity={labels}>
          <circle cx={kneeR[0]} cy={kneeR[1]} r={62} fill="none" stroke="#E8432F" strokeWidth={10} />
          <path d={`M ${kneeR[0] + 48} ${kneeR[1] - 44} L 786 572`} stroke="#E8432F" strokeWidth={8} strokeLinecap="round" />
          <text x={900} y={556} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={50} fill="#FFFFFF" stroke="#1A1220" strokeWidth={12} paintOrder="stroke">KNEE</text>
          <text x={900} y={604} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={32} fill="#FFFFFF" stroke="#1A1220" strokeWidth={9} paintOrder="stroke">CAUGHT HERE</text>
          <text x={215} y={820} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#C9CED6" stroke="#1A1220" strokeWidth={7} paintOrder="stroke">GLARESHIELD</text>
          <text x={760} y={1120} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#C9CED6" stroke="#1A1220" strokeWidth={7} paintOrder="stroke">CONTROLS</text>
        </g>
      )}
    </g>
  );
};
export const B15Knees: React.FC<BeatProps> = ({t, beat, w}) => {
  const kn = w('knees', beat.start);
  const lab = clamp((t - kn) / 0.15, 0, 1);
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.0}} drift={1.5}
      moves={[{kind: 'punch', t: kn, to: [610, 760], z: 1.22}, {kind: 'shake', t: kn, amp: 10, dur: 0.5}]}>
      <KneeInsert t={t} labels={lab} />
    </CameraRig>
  );
};

/** b16 — "Flight attendant Nigel Ogden…" bursts in through the flight-deck door (warm cabin light behind him) and lunges
    for the belt. */
export const B16Ogden: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = clamp((t - beat.start) / 0.6, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  const at: Holder = {x: 540 + e * (OGDEN_AT.x - 540), y: 1330 + e * (OGDEN_AT.y - 1330), s: 0.78 + e * (OGDEN_AT.s - 0.78)};
  return (
    <CameraRig t={t} base={{x: 600, y: 920, z: 1.1}} drift={1.4}
      moves={[{kind: 'whip', t: beat.start, from: [240, 920], to: [600, 920], dur: 0.24}, {kind: 'punch', t: w('nigel', beat.start), to: [650, 940], z: 1.24}]}>
      <Front t={t} blown={1} gale={1} door={1} rush={900} outside={<CapOut t={t} id="c16" />}>
        <FOFlying t={t} />
        <BeltHolder t={t} look={OGDEN} at={at} grip={0.55 * e} part="body" seed={9} id="og16"
          expressions={[[beat.start, 'shocked'], [beat.start + 0.6, 'determined']]} lookX={0.5} lookY={-0.5} />
      </Front>
    </CameraRig>
  );
};

/** b17 — "grabs the captain's belt." Both fists clamp on the waistband the frame "grabs" starts (SNAP spring). */
export const B17Grab: React.FC<BeatProps> = ({t, beat, w}) => {
  const g = w('grabs', beat.start);
  const grip = t < g ? 0.55 : Math.min(1.04, 0.55 + 0.45 * snapK(t - g));
  return (
    <CameraRig t={t} base={{x: 700, y: 1000, z: 1.22}} drift={1.6}
      moves={[{kind: 'punch', t: g, to: [740, 1030], z: 1.42}, {kind: 'shake', t: g, amp: 9, dur: 0.3}]}>
      <Front t={t} blown={1} gale={1} rush={900}
        outside={<><CapOut t={t} id="c17" /><BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={grip} part="fists" seed={9} id="og17f" /></>}>
        <FOFlying t={t} />
        <BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={grip} expr="determined" part="body" seed={9} id="og17" />
      </Front>
    </CameraRig>
  );
};

/** b18 — "When Ogden starts to freeze…" frost creeps over his hair, brows and arms; breath steam; blue cold light. */
export const B18Freeze: React.FC<BeatProps> = ({t, beat, w}) => {
  const f = w('freeze', beat.start);
  const cold = clamp((t - beat.start) / (f + 0.3 - beat.start), 0, 1);
  return (
    <CameraRig t={t} base={{x: 680, y: 1000, z: 1.3}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.3, z1: 1.45, to: [680, 1010]}]}>
      <Front t={t} blown={1} gale={1} rush={900}
        outside={<>
          <CapOut t={t} id="c18" />
          <BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={1} part="fists" seed={9} id="og18f" shiver={cold} white={cold} />
          <Frost x={600} y={1110} w={210} h={110} o={cold * 0.9} seed={8} />
        </>}>
        <BeltHolder t={t} look={OGDEN} at={OGDEN_AT} grip={1} expr="worried" part="body" seed={9} id="og18" light={0.45 * cold} shiver={cold} />
        <Frost x={572} y={860} w={200} h={130} o={cold} seed={3} />
        <Breath t={t} x={672} y={1040} o={0.4 + 0.6 * cold} />
      </Front>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#6FA8E8" opacity={0.18 * cold} style={{mixBlendMode: 'multiply'}} />
    </CameraRig>
  );
};

/** b19 — "two crewmates take over." Ogden, frozen, is eased back; Heward takes his place on the belt; Rogers wedges in
    on the right and grips the other end (AAIB: they took turns holding him). */
export const B19TakeOver: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = clamp((t - w('two', beat.start)) / 0.5, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  const he: Holder = {x: HEWARD_AT.x + (1 - e) * 70, y: HEWARD_AT.y, s: HEWARD_AT.s};
  const ro: Holder = {x: ROGERS_AT.x + (1 - e) * 90, y: ROGERS_AT.y, s: ROGERS_AT.s};
  return (
    <CameraRig t={t} base={{x: 600, y: 940, z: 1.12}} drift={1.4}
      moves={[{kind: 'whip', t: beat.start, from: [920, 940], to: [600, 940], dur: 0.24}, {kind: 'push', t0: beat.start + 0.3, t1: beat.end, z0: 1.12, z1: 1.2, to: [700, 1000]}]}>
      <Front t={t} blown={1} gale={1} door={1} rush={900}
        outside={<>
          <CapOut t={t} id="c19" />
          <BeltHolder t={t} look={HEWARD} at={he} grip={e} part="fists" seed={11} id="he19f" />
          <BeltHolder t={t} look={ROGERS} at={ro} fists={ROGERS_FISTS} grip={e} part="fists" seed={13} id="ro19f" />
        </>}>
        {/* Ogden, frosted and exhausted, eased BACK toward the door (smaller = further away) */}
        <Stick look={OGDEN} x={668 - e * 190} y={1400 - e * 60} scale={0.95 - e * 0.15} t={t} seed={9} id="og19" noLegs snap shadow={false}
          expression="tired" pose="relaxed" light={{color: '#8CC4FF', amount: 0.45}} lookX={0.5} />
        <BeltHolder t={t} look={HEWARD} at={he} grip={e} expr="determined" part="body" seed={11} id="he19" />
        <BeltHolder t={t} look={ROGERS} at={ro} fists={ROGERS_FISTS} grip={e} expr="determined" part="body" seed={13} id="ro19" lookX={-0.5} lookY={-0.5} />
      </Front>
    </CameraRig>
  );
};

/** b21 — "They hold on anyway." Insert from inside, over Heward's shoulder: his two fists hooked into the captain's
    waistband at the bottom of the empty frame (knuckles toward us, fingers down BEHIND the belt, thumbs over the front),
    the shirt above whipping up and out, frost on the knuckles, the whole grip shaking. Rig hands: dark mittens, at 4×. */
export const B21HoldInsert: React.FC<BeatProps> = ({t, beat, w}) => {
  const h = w('hold', beat.start);
  const tight = t < h ? 0.3 : Math.min(1, 0.3 + 0.7 * snapK(t - h));
  const sh = Math.sin(t * 36) * 3;
  const S = 4;
  const fist = (x: number, y: number, rot: number, side: -1 | 1, key: string) => {
    const sx = x + Math.sin(t * 33 + side) * 2;
    return (
      <g key={key} transform={`translate(${sx} ${y}) rotate(${rot})`}>
        {/* forearm from the shoulder below frame */}
        <path d={`M ${side * -60} 620 Q ${side * -30} 300 0 70`} stroke={LIMB} strokeWidth={13.5 * S} fill="none" strokeLinecap="round" />
        {/* back of the fist: knuckles up, fingers hooked down behind the belt (the belt is redrawn over them) */}
        <rect x={-62} y={-62} width={124} height={120} rx={44} fill={LIMB} stroke="#1A141E" strokeWidth={4} />
        {[-39, -13, 13, 39].map((kx, j) => (
          <g key={j}>
            <ellipse cx={kx} cy={-54} rx={15} ry={12} fill="#4A3F52" />
            <ellipse cx={kx} cy={-56} rx={8} ry={5} fill="#FFFFFF" opacity={0.7 * tight} />
          </g>
        ))}
        <path d="M -40 -18 Q 0 -30 40 -18" stroke="#4A3F52" strokeWidth={5} fill="none" />
      </g>
    );
  };
  const thumb = (x: number, y: number, side: -1 | 1, key: string) => (
    <ellipse key={key} cx={x + side * 52 + Math.sin(t * 33 + side) * 2} cy={y + 62} rx={22} ry={34} fill={LIMB} stroke="#1A141E" strokeWidth={4} transform={`rotate(${side * -20} ${x + side * 52} ${y + 62})`} />
  );
  const BY = 900;
  return (
    <CameraRig t={t} base={{x: 540, y: 960, z: 1.0}} drift={1.4} moves={[{kind: 'punch', t: h, to: [540, 920], z: 1.2}, {kind: 'shake', t: h, amp: 8, dur: 0.3}]}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#7FB0E0" />
      <Gale t={t} o={0.9} />
      <g transform={`translate(${sh} ${-6 * Math.sin(t * 9)})`}>
        {/* his shirt going UP and OUT of the frame, flapping hard */}
        <path d={`M 120 ${BY} L 160 -200 L 940 -200 L 960 ${BY} Z`} fill="#F4F6F8" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${230 + i * 170} ${BY - 40} Q ${250 + i * 170 + Math.sin(t * 47 + i) * 26} ${BY - 360} ${220 + i * 170} -180`} stroke="#C9CED6" strokeWidth={9} fill="none" />)}
        {[-1, 1].map((sg) => [0, 1, 2, 3].map((i) => {
          const x = sg < 0 ? 128 : 952, y = BY - 120 - i * 230, d = (18 + 14 * Math.abs(Math.sin(t * 53 + i + sg))) * sg;
          return <path key={`${sg}${i}`} d={`M ${x} ${y + 60} L ${x + d} ${y} L ${x} ${y - 60} Z`} fill="#F4F6F8" stroke={INK} strokeWidth={5} />;
        }))}
        {/* trousers below the belt, going down behind the glareshield */}
        <rect x={100} y={BY + 60} width={880} height={300} fill="#1E2640" stroke={INK} strokeWidth={8} />
        {/* the hands go in BETWEEN the trouser waist and the belt */}
        {fist(360, BY - 10, -6, -1, 'f1')}
        {fist(700, BY - 6, 5, 1, 'f2')}
        <rect x={100} y={BY} width={880} height={84} fill="#2B1E18" stroke={INK} strokeWidth={8} />
        <rect x={500} y={BY - 8} width={110} height={100} rx={12} fill="#C9A227" stroke={INK} strokeWidth={7} />
        <rect x={526} y={BY + 18} width={58} height={48} rx={6} fill="#2B1E18" />
        {thumb(360, BY - 10, 1, 't1')}
        {thumb(700, BY - 6, -1, 't2')}
      </g>
      {/* the glareshield + frame edge (bottom) the waist rests on */}
      <path d="M -200 1250 Q 540 1220 1280 1250 L 1280 2200 L -200 2200 Z" fill="#1A1D22" stroke={INK} strokeWidth={8} />
      <path d="M -200 1250 Q 540 1220 1280 1250" stroke="#7E8692" strokeWidth={26} fill="none" />
      <Frost x={240} y={780} w={600} h={160} o={0.6} seed={11} />
    </CameraRig>
  );
};

/** b22 — "Co-pilot Alastair Atchison flies on alone…" — the first officer alone at the controls, the gale roaring
    through the hole beside him; the two stewards still on the belt; push to his face. */
export const B22Alone: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 460, y: 920, z: 1.15}} drift={1.6}
    moves={[{kind: 'push', t0: beat.start, t1: w('alone', beat.start) + 0.1, z0: 1.15, z1: 1.42, to: [360, 860]}, {kind: 'shake', t: w('alone', beat.start), amp: 6, dur: 0.3}]}>
    <Front t={t} blown={1} gale={1} rush={900}
      outside={<>
        <CapOut t={t} id="c22" limp />
        <BeltHolder t={t} look={HEWARD} at={HEWARD_AT} grip={1} part="fists" seed={11} id="he22f" />
        <BeltHolder t={t} look={ROGERS} at={ROGERS_AT} fists={ROGERS_FISTS} grip={1} part="fists" seed={13} id="ro22f" />
      </>}>
      <FOFlying t={t} />
      <BeltHolder t={t} look={HEWARD} at={HEWARD_AT} grip={1} expr="determined" part="body" seed={11} id="he22" />
      <BeltHolder t={t} look={ROGERS} at={ROGERS_AT} fists={ROGERS_FISTS} grip={1} expr="determined" part="body" seed={13} id="ro22" lookX={-0.5} />
      {[0, 1].map((i) => <Paper key={i} t={t} t0={beat.start + 0.5 + i * 0.7} x={760} y={900 - i * 60} vx={-300 - i * 80} vy={-200} s={0.7} />)}
    </Front>
  </CameraRig>
);

/** b29 — "…he's back in the captain's seat": a new pane, its full ring of bolts, calm morning sky, headsets on. */
export const B29Back: React.FC<BeatProps> = ({t, beat}) => (
  <CameraRig t={t} base={{x: 620, y: 900, z: 1.1}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.1, z1: 1.2, to: [700, 880]}]}>
    <Front t={t} sun={0.9} bolts={0.001}>
      <Pilot t={t} who="fo" expr="content" lookX={-0.1} seed={21} />
      <Pilot t={t} who="cap" expr="content" lookX={-0.1} />
    </Front>
  </CameraRig>
);

/** b30 — "…right next to the window." He turns his eyes to the pane beside him; a glint runs round its bolt ring on
    "window"; push toward it; cut while still moving. */
export const B30Window: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = w('window', beat.start);
  const gl = t < k - 0.1 ? 0.001 : clamp((t - k + 0.1) / 0.55, 0.001, 0.999);
  return (
    <CameraRig t={t} base={{x: 700, y: 880, z: 1.2}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.5, z0: 1.2, z1: 1.55, to: [800, 820]}]}>
      <Front t={t} sun={0.9} bolts={gl}>
        <Pilot t={t} who="fo" expr="content" seed={21} />
        <Pilot t={t} who="cap" expressions={[[beat.start, 'content'], [k - 0.15, 'skeptical']]} lookX={0.95} lookY={-0.15} />
      </Front>
    </CameraRig>
  );
};

export {WIN};

/** b21 (v3) — "They hold on anyway." Front view, pushed in so the frame holds BOTH his head (limp, out in the gale)
    and the four white-knuckled fists on his belt; frost on the knuckles. (A side cutaway was tried and rejected: at the
    rig's head size the cockpit became a cramped slot — see LESSONS.md.) */
export const B21Hold: React.FC<BeatProps> = ({t, beat, w}) => {
  const h = w('hold', beat.start);
  const tight = t < h ? 0.3 : Math.min(1, 0.3 + 0.7 * snapK(t - h));
  return (
    <CameraRig t={t} base={{x: 800, y: 1010, z: 1.3}} drift={1.4} moves={[{kind: 'punch', t: h, to: [800, 1020], z: 1.42}, {kind: 'shake', t: h, amp: 8, dur: 0.3}]}>
      <Front t={t} blown={1} gale={1} rush={900}
        outside={<>
          <CapOut t={t} id="c21" limp />
          <BeltHolder t={t} look={HEWARD} at={HEWARD_AT} grip={1} part="fists" seed={11} id="he21f" white={tight} shiver={0.5} />
          <BeltHolder t={t} look={ROGERS} at={ROGERS_AT} fists={ROGERS_FISTS} grip={1} part="fists" seed={13} id="ro21f" white={tight} shiver={0.5} />
          <Frost x={700} y={1150} w={220} h={80} o={0.6} seed={5} />
        </>}>
        <BeltHolder t={t} look={HEWARD} at={HEWARD_AT} grip={1} expr="determined" part="body" seed={11} id="he21" shiver={0.5} />
        <BeltHolder t={t} look={ROGERS} at={ROGERS_AT} fists={ROGERS_FISTS} grip={1} expr="determined" part="body" seed={13} id="ro21" lookX={-0.5} shiver={0.5} />
        <Breath t={t} x={672} y={1040} o={0.7} />
      </Front>
    </CameraRig>
  );
};
