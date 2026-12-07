/* Cockpit beats of BA5390 — the FRONT view: we hover just ahead of the nose and look IN through the windscreen.
   The captain's (LEFT) seat is on the VIEWER'S RIGHT, the first officer on the viewer's left (Aircraft.tsx WIN).
   Layers: sky behind the nose → [clipped to the nose outline] cabin interior → people → air/papers → the skin with
   window holes → glass. Facts (AAIB 1/92): the captain's front windscreen (left, our right) blows out at ~17,300 ft; he
   is pulled out head first, his knees catch on the controls; Nigel Ogden grabs his belt; Ogden gets frostbite and is
   relieved by John Heward and Simon Rogers; First Officer Alastair Atchison flies the aircraft on his own.
   Physics: the cabin air rushes OUT through the hole in under a second (fog flash = the air cooling as the pressure
   drops), then a ~300 kt gale roars past the hole; loose paper goes OUT and toward us; everything shakes. */
import React from 'react';
import {Stick, snapK, INK, type Look, type Expr} from '../../Stick';
import {CAPTAIN, ATCHISON, OGDEN, HEWARD, ROGERS} from '../cast';
import {CameraRig} from '../../engine/CameraRig';
import {CockpitInterior, CockpitSkin, Paper, WIN} from '../Aircraft';
import {AltitudeSky} from './Exterior';
import type {BeatProps} from '../../timeline';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const NOSE = 'M -200 2100 L -200 620 Q 540 400 1280 620 L 1280 2100 Z';

/** where people stand/sit in the front view (feet y is below the glare shield, so legs never show) */
export const SEAT_CAP = {x: 748, y: 1290, s: 0.95}, SEAT_FO = {x: 334, y: 1290, s: 0.95};
/** a world point → the Stick's body space (for explicit hand targets) */
const body = (w: Pt, at: {x: number; y: number; s: number}): Pt => [(w[0] - at.x) / at.s, (w[1] - at.y) / at.s];

/** the front of the nose with the cockpit inside. blown: 0 = intact, 1 = the captain's pane gone */
export const Front: React.FC<{t: number; blown?: number; fog?: number; sun?: number; door?: number; rush?: number; gale?: number; bg?: React.ReactNode; children?: React.ReactNode}> = ({t, blown = 0, fog = 0, sun = 0.6, door = 0.25, rush = 260, gale = 0, bg, children}) => (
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
  </g>
);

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

/** the captain's legs, seen through his empty pane: waist at the top edge (the rest of him is out on the roof),
    thighs down to the knees, shins back down toward the panel where the knees are caught. */
export const CapLegs: React.FC<{t: number; shake?: number; held?: number; sleeve?: string}> = ({t, shake = 1, held = 0, sleeve = '#F4F6F8'}) => {
  const j = (k: number) => Math.sin(t * 31 + k) * 4 * shake;
  const fl = (k: number) => Math.sin(t * 41 + k) * 10 * shake;
  const leg = (x0: number, kx: number, fx: number, k: number) => {
    const d = `M ${x0} 866 L ${kx + j(k)} 1060 L ${fx} 1250`;
    return (
      <g key={k}>
        <path d={d} fill="none" stroke={INK} strokeWidth={60} strokeLinejoin="round" strokeLinecap="round" />
        <path d={d} fill="none" stroke="#1E2640" strokeWidth={48} strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M ${x0 + 9} 880 L ${kx + j(k) + 9} 1050`} fill="none" stroke="#3A4570" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      </g>
    );
  };
  return (
    <g>
      {/* his shirt runs UP and OUT of the top of the hole — the rest of him is out on the roof; it flutters upward */}
      <path d={`M 770 560 L 772 852 L 906 852 L 904 560 Z`} fill="#F4F6F8" stroke={INK} strokeWidth={6} />
      <path d={`M 800 840 Q ${806 + fl(1)} 720 796 590 M 870 840 Q ${876 + fl(2)} 720 866 590`} stroke="#C9CED6" strokeWidth={5} fill="none" />
      <path d={`M 830 600 L 846 600 L ${840 + fl(3)} 700 Z`} fill="#1C2340" stroke={INK} strokeWidth={3} />
      {leg(806, 772, 800, 1)}
      {leg(870, 902, 858, 2)}
      {/* belt + buckle */}
      <rect x={764} y={840} width={150} height={30} rx={6} fill="#2B1E18" stroke={INK} strokeWidth={5} />
      <rect x={826} y={838} width={26} height={34} rx={4} fill="#C9A227" stroke={INK} strokeWidth={3} />
      {/* the holder's two fists ON the belt, sleeves coming from the left (drawn over the legs so the grip reads) */}
      {held > 0 && [[790, 856], [872, 860]].map(([x, y], i) => (
        <g key={i} opacity={held}>
          <Grip x={x} y={y} t={t} />
        </g>
      ))}
    </g>
  );
};

/** two hands clamped on the belt (Ogden's or the relief crew's), arms coming from the person below-left */
const Grip: React.FC<{x: number; y: number; r?: number; white?: number; t: number}> = ({x, y, r = 0, white = 0, t}) => (
  <g transform={`translate(${x + Math.sin(t * 27 + x) * 1.5} ${y}) rotate(${r})`}>
    <ellipse cx={0} cy={0} rx={26} ry={22} fill={white > 0 ? '#F6E7DC' : '#F0C7A6'} stroke={INK} strokeWidth={5} />
    <path d="M -14 -14 q 6 10 0 24 M 0 -18 q 6 12 0 30 M 14 -14 q 6 10 0 24" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

/** Ogden (or anyone) standing behind the captain's seat, both hands on the belt */
const Holder: React.FC<{t: number; look: Look; x: number; y?: number; s?: number; expr: Expr; grip: number; light?: number; seed: number; id: string; lookY?: number; shiver?: number}> = ({t, look, x, y = 1170, s = 1, expr, grip, light = 0, seed, id, lookY = -0.7, shiver = 0}) => {
  const at = {x: x + Math.sin(t * 40) * 3 * shiver, y, s};
  const belt: [Pt, Pt] = [[790, 856], [872, 860]];
  const rest: [Pt, Pt] = [[x - 60, y - 200], [x + 60, y - 200]];
  const H = (i: 0 | 1): Pt => {
    const a = rest[i], b = belt[i];
    return [a[0] + (b[0] - a[0]) * grip, a[1] + (b[1] - a[1]) * grip];
  };
  return (
    <g>
      <Stick look={look} x={at.x} y={at.y} scale={s} t={t} seed={seed} id={id} noLegs snap expression={expr} lookY={lookY} lookX={0.4}
        hands={{l: body(H(0), at), r: body(H(1), at)}} handShape={{l: 'hold', r: 'hold'}}
        light={light > 0 ? {color: '#8CC4FF', amount: light} : undefined} />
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

/** b02 — "is halfway out of his window." Inside: his legs in the empty frame, Ogden gripping the belt. */
export const B02Halfway: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 600, y: 880, z: 1.1}} drift={1.6}
    moves={[{kind: 'punch', t: w('halfway', beat.start), to: [780, 820], z: 1.3}, {kind: 'shake', t: beat.start, amp: 8, dur: 1.6}]}>
    <Front t={t} blown={1} gale={1} rush={900}>
      <FOFlying t={t} />
      <Holder t={t} look={OGDEN} x={650} expr="scared" grip={1} seed={9} id="og2" />
      <CapLegs t={t} held={1} />
    </Front>
  </CameraRig>
);

/** b12 — "climbing through seventeen thousand feet": calm, sunshine on the glass, both pilots at work. */
export const B12Calm: React.FC<BeatProps> = ({t, beat}) => (
  <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.3, z0: 1.0, z1: 1.14, to: [620, 880]}]}>
    <Front t={t} sun={0.9}>
      <Pilot t={t} who="fo" expr="content" lookX={-0.2} />
      <Pilot t={t} who="cap" expr="content" lookX={0.15} pose="relaxed" />
    </Front>
  </CameraRig>
);

/** b13 — "The windscreen blows out." BANG on "blows": the pane vanishes, fog flash, papers out, he lurches up and is
    gone through the top of the frame by the end of "out." — then the SILENCE DROP: near-monochrome, camera still. */
export const B13Blowout: React.FC<BeatProps> = ({t, beat, w, we}) => {
  const k = w('blows', beat.start) - 0.08; // the bang lands a hair before the word's vowel
  const blown = t >= k ? 1 : 0;
  const fog = t >= k ? clamp(0.85 - (t - k) * 1.5, 0, 1) : 0;
  const lift = t >= k + 0.1 ? snapK(t - k - 0.1, {mass: 0.6, stiffness: 90, damping: 10}) : 0;
  const drop = we('out', beat.start);
  const grey = t >= drop ? clamp((t - drop) / 0.12, 0, 0.88) : 0;
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.1}} drift={t >= drop ? 0.2 : 1}
      moves={[{kind: 'shake', t: k, amp: 26, dur: 0.6}, {kind: 'punch', t: k + 0.05, to: [760, 860], z: 1.22}]}>
      <g style={{filter: grey ? `saturate(${1 - grey}) contrast(1.08)` : undefined}}>
        <Front t={t} blown={blown} fog={fog} gale={blown}>
          <Pilot t={t} who="fo" expressions={[[beat.start, 'content'], [k + 0.2, 'shocked']]} lookX={0.6} />
          {/* pulled UP and OUT: he rises through the empty pane; the skin above the hole hides what has gone out */}
          <g transform={`translate(${lift * 40} ${-lift * 640})`}>
            {lift < 0.55 && <Pilot t={t} who="cap" expressions={[[beat.start, 'content'], [k + 0.1, 'shocked']]} pose={lift > 0.1 ? 'idle' : 'relaxed'} lookY={-0.6} />}
          </g>
          {/* …but his knees catch: the legs stay, the rest of him is out */}
          {lift >= 0.55 && <CapLegs t={t} />}
          {[0, 1, 2, 3].map((i) => <Paper key={i} t={t} t0={k + 0.04 * i} x={700 + i * 40} y={1000 - i * 30} vx={140 + i * 120} vy={-420 - i * 90} s={0.9} />)}
        </Front>
        {/* the bang: a white flash on the impact frames */}
        {t >= k && t < k + 0.1 && <rect x={-200} y={-200} width={1500} height={2400} fill="#FFFFFF" opacity={0.7} />}
      </g>
    </CameraRig>
  );
};

/** b15 — insert: his knees hooked under the control column (side view, nose LEFT like the exteriors). */
export const B15Knees: React.FC<BeatProps> = ({t, beat, w}) => {
  const kn = w('knees', beat.start);
  const pull = Math.sin(t * 30) * 6;
  return (
    <CameraRig t={t} base={{x: 540, y: 960, z: 1.0}} drift={1.5}
      moves={[{kind: 'punch', t: kn, to: [540, 1000], z: 1.14}, {kind: 'shake', t: kn, amp: 10, dur: 0.5}]}>
      {/* panel wall + dials */}
      <rect x={-100} y={-100} width={1300} height={2200} fill="#2E343E" />
      <rect x={-100} y={300} width={1300} height={360} fill="#1E232B" />
      {Array.from({length: 10}, (_, i) => (
        <g key={i} transform={`translate(${80 + (i % 5) * 220} ${380 + Math.floor(i / 5) * 160})`}>
          <circle r={54} fill="#0C0D11" stroke="#6A727E" strokeWidth={5} />
          <path d={`M 0 0 L ${Math.cos(i + t * 0.6) * 38} ${Math.sin(i + t * 0.6) * 38}`} stroke="#F2F2F2" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {/* the gale from the hole (up-left), streaks rushing toward it */}
      <Gale t={t} o={0.6} />
      {/* his legs: thighs go UP-LEFT toward the window (he is out there); the knees bend sharply UNDER the yoke; shins
          hang down behind the column, shoes at the bottom */}
      {[0, 1].map((i) => {
        const dx = i * 54, dy = i * 22;
        const knee: Pt = [640 + dx + pull * 0.4, 1010 + dy + pull];
        const foot: Pt = [470 + dx, 1520 + dy];
        const d = `M ${-160 + dx} ${420 + dy} L ${knee[0]} ${knee[1]} L ${foot[0]} ${foot[1]}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={INK} strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={i ? '#26305A' : '#1E2640'} strokeWidth={80} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${-120 + dx} ${430 + dy} L ${knee[0] - 30} ${knee[1] - 30}`} stroke="#3A4570" strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${foot[0] - 70} ${foot[1] + 10} q 40 -50 120 -20 l 30 50 l -150 0 Z`} fill="#15151A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <rect x={foot[0] - 72} y={foot[1] + 52} width={156} height={14} rx={6} fill="#3A2E28" />
          </g>
        );
      })}
      {/* control column: a thick post up from the floor with the ram's-horn yoke */}
      <g transform={`translate(560 ${980 + Math.sin(t * 25) * 3})`}>
        <rect x={-26} y={-60} width={52} height={1100} rx={16} fill="#2A2E36" stroke={INK} strokeWidth={7} />
        <path d="M -230 -170 Q -260 -60 -170 -46 L 170 -46 Q 260 -60 230 -170" fill="none" stroke={INK} strokeWidth={60} strokeLinecap="round" />
        <path d="M -230 -170 Q -260 -60 -170 -46 L 170 -46 Q 260 -60 230 -170" fill="none" stroke="#3A404A" strokeWidth={42} strokeLinecap="round" />
        <rect x={-60} y={-80} width={120} height={64} rx={10} fill="#3A404A" stroke={INK} strokeWidth={6} />
      </g>
      {/* a red strain arrow: the wind pulling him out, the yoke holding the knees */}
      {t > kn + 0.1 && <path d="M 300 820 L 120 640 M 120 640 l 10 60 M 120 640 l 60 10" stroke="#E8432F" strokeWidth={12} strokeLinecap="round" fill="none" opacity={clamp((t - kn - 0.1) / 0.2, 0, 1)} />}
    </CameraRig>
  );
};

/** b16 — "Flight attendant Nigel Ogden…" bursts in through the flight-deck door (warm cabin light behind him). */
export const B16Ogden: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = clamp((t - beat.start) / 0.6, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.12}} drift={1.4}
      moves={[{kind: 'whip', t: beat.start, from: [200, 900], to: [560, 900], dur: 0.24}, {kind: 'punch', t: w('nigel', beat.start), to: [600, 820], z: 1.26}]}>
      <Front t={t} blown={1} gale={1} door={1} rush={900}>
        <FOFlying t={t} />
        <Stick look={OGDEN} x={540 + e * 90} y={1150 + (1 - e) * 60} scale={0.8 + e * 0.2} t={t} seed={9} id="og16" noLegs snap
          expressions={[[beat.start, 'shocked'], [beat.start + 0.6, 'determined']]} pose={k < 1 ? 'recoil' : 'reach'} lookX={0.6} lookY={-0.5} />
        <CapLegs t={t} />
      </Front>
    </CameraRig>
  );
};

/** b17 — "grabs the captain's belt." Both hands clamp on the frame "grabs" starts. */
export const B17Grab: React.FC<BeatProps> = ({t, beat, w}) => {
  const g = w('grabs', beat.start);
  const grip = t < g ? 0.6 : Math.min(1, 0.6 + 0.4 * snapK(t - g));
  return (
    <CameraRig t={t} base={{x: 700, y: 820, z: 1.25}} drift={1.6}
      moves={[{kind: 'punch', t: g, to: [770, 760], z: 1.5}, {kind: 'shake', t: g, amp: 9, dur: 0.3}]}>
      <Front t={t} blown={1} gale={1} rush={900}>
        <FOFlying t={t} />
        <Holder t={t} look={OGDEN} x={650} expr="determined" grip={grip} seed={9} id="og17" />
        <CapLegs t={t} held={grip > 0.97 ? 1 : 0} />
      </Front>
    </CameraRig>
  );
};

/** b18 — "…when his arms start to freeze." Frost creeps over Ogden; breath steam; blue cold light; shivering. */
export const B18Freeze: React.FC<BeatProps> = ({t, beat, w}) => {
  const f = w('freeze', beat.start);
  const cold = clamp((t - beat.start) / (f + 0.3 - beat.start), 0, 1);
  return (
    <CameraRig t={t} base={{x: 660, y: 820, z: 1.3}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.3, z1: 1.45, to: [640, 760]}]}>
      <Front t={t} blown={1} gale={1} rush={900}>
        <Holder t={t} look={OGDEN} x={650} expr="worried" grip={1} seed={9} id="og18" light={0.45 * cold} shiver={cold} />
        <CapLegs t={t} held={1} />
        <Frost x={560} y={600} w={340} h={260} o={cold} seed={3} />
        <Frost x={520} y={880} w={300} h={160} o={cold * 0.8} seed={8} />
        <Breath t={t} x={655} y={760} o={0.4 + 0.6 * cold} />
      </Front>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#6FA8E8" opacity={0.18 * cold} style={{mixBlendMode: 'multiply'}} />
    </CameraRig>
  );
};

/** b19 — "Two crewmates take over." Heward wedges in to hold the belt, Rogers steadies Ogden aside. */
export const B19TakeOver: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = clamp((t - w('two', beat.start)) / 0.5, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <CameraRig t={t} base={{x: 560, y: 880, z: 1.12}} drift={1.4}
      moves={[{kind: 'whip', t: beat.start, from: [900, 880], to: [560, 880], dur: 0.24}, {kind: 'push', t0: beat.start + 0.3, t1: beat.end, z0: 1.12, z1: 1.2}]}>
      <Front t={t} blown={1} gale={1} door={1} rush={900}>
        {/* Ogden, frosted and exhausted, steps BACK toward the door (smaller = further away) */}
        <Stick look={OGDEN} x={650 - e * 170} y={1170 - e * 40} scale={1 - e * 0.16} t={t} seed={9} id="og19" noLegs snap
          expression="tired" pose="relaxed" light={{color: '#8CC4FF', amount: 0.45}} lookX={0.5} />
        {/* Heward takes the belt */}
        <Holder t={t} look={HEWARD} x={650 + (1 - e) * 60} expr="determined" grip={e} seed={11} id="he19" />
        <CapLegs t={t} held={e > 0.97 ? 1 : 0} />
        {/* Rogers wedges in on the right and holds the legs */}
        <Stick look={ROGERS} x={990 - e * 20} y={1230} scale={0.94} t={t} seed={13} id="ro19" noLegs snap expression="determined"
          hands={{l: body([892, 1000], {x: 970, y: 1230, s: 0.94}), r: body([900, 1080], {x: 970, y: 1230, s: 0.94})}} handShape={{l: 'hold', r: 'hold'}} lookX={-0.6} lookY={-0.4} />
      </Front>
    </CameraRig>
  );
};

/** b21 — "They hold on anyway." Insert: white knuckles locked on the belt, frost, shaking — two pairs of hands. */
export const B21Hold: React.FC<BeatProps> = ({t, beat, w}) => {
  const h = w('hold', beat.start);
  const tight = t < h ? 0.4 : Math.min(1, 0.4 + 0.6 * snapK(t - h));
  const sh = Math.sin(t * 36) * 3;
  return (
    <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} drift={1.4} moves={[{kind: 'punch', t: h, to: [540, 860], z: 1.22}, {kind: 'shake', t: h, amp: 8, dur: 0.3}]}>
      <rect x={-100} y={-100} width={1300} height={2200} fill="#3B4250" />
      <Gale t={t} o={0.8} />
      {/* his trouser waist + belt, huge, crossing the frame, tugged up-right by the wind */}
      <g transform={`translate(${sh} ${-8 * Math.sin(t * 9)}) rotate(-8 540 860)`}>
        <rect x={-100} y={640} width={1300} height={500} fill="#1E2640" stroke={INK} strokeWidth={8} />
        <rect x={-100} y={560} width={1300} height={90} fill="#F4F6F8" stroke={INK} strokeWidth={8} />
        <rect x={-100} y={700} width={1300} height={92} fill="#2B1E18" stroke={INK} strokeWidth={8} />
        <rect x={470} y={690} width={140} height={112} rx={12} fill="#C9A227" stroke={INK} strokeWidth={7} />
        <rect x={500} y={718} width={80} height={56} rx={6} fill="#2B1E18" />
      </g>
      {/* four hands: sleeves from the bottom, fists over the belt; knuckles whiten as they tighten */}
      {[[220, 760, -10, '#1E2A4E'], [400, 780, 4, '#1E2A4E'], [700, 770, -6, '#F4F6F8'], [880, 750, 8, '#F4F6F8']].map(([x, y, r, sl], i) => (
        <g key={i} transform={`translate(${(x as number) + Math.sin(t * 33 + i) * 2} ${y}) rotate(${r as number})`}>
          <path d="M -50 40 L -70 1300 L 70 1300 L 50 40 Z" fill={sl as string} stroke={INK} strokeWidth={7} />
          <rect x={-74} y={-60} width={148} height={120} rx={46} fill="#F0C7A6" stroke={INK} strokeWidth={7} />
          {[-45, -15, 15, 45].map((kx, j) => <ellipse key={j} cx={kx} cy={-40} rx={15} ry={13} fill="#FFFFFF" opacity={0.85 * tight} />)}
          <path d="M -60 -20 q 120 -10 120 0" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
        </g>
      ))}
      <Frost x={100} y={600} w={880} h={340} o={0.55} seed={11} />
    </CameraRig>
  );
};

/** b22 — "Co-pilot Alastair Atchison flies on alone." He alone at the controls, the gale roaring through the hole beside
    him, papers whipping past; push in to his face. */
export const B22Alone: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 460, y: 900, z: 1.15}} drift={1.6}
    moves={[{kind: 'push', t0: beat.start, t1: w('alone', beat.start) + 0.1, z0: 1.15, z1: 1.42, to: [360, 840]}, {kind: 'shake', t: w('alone', beat.start), amp: 6, dur: 0.3}]}>
    <Front t={t} blown={1} gale={1} rush={900}>
      <FOFlying t={t} />
      <Holder t={t} look={HEWARD} x={650} expr="determined" grip={1} seed={11} id="he22" />
      <CapLegs t={t} held={1} />
      {[0, 1].map((i) => <Paper key={i} t={t} t0={beat.start + 0.5 + i * 0.7} x={760} y={900 - i * 60} vx={-300 - i * 80} vy={-200} s={0.7} />)}
    </Front>
  </CameraRig>
);

/** b29 — "Within five months, he's back in the captain's seat." New windscreen, calm sky, the captain at work. */
export const B29Back: React.FC<BeatProps> = ({t, beat}) => (
  <CameraRig t={t} base={{x: 620, y: 880, z: 1.1}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.1, z1: 1.2, to: [700, 860]}]}>
    <Front t={t} sun={0.9}>
      <Pilot t={t} who="fo" expr="content" lookX={-0.1} seed={21} />
      <Pilot t={t} who="cap" expr="content" lookX={-0.1} />
    </Front>
  </CameraRig>
);

/** b30 — "…right next to his window." He glances at the pane beside him; push toward it; cut while still moving. */
export const B30Window: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = w('window', beat.start);
  return (
    <CameraRig t={t} base={{x: 700, y: 860, z: 1.2}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.5, z0: 1.2, z1: 1.55, to: [820, 780]}]}>
      <Front t={t} sun={0.9}>
        <Pilot t={t} who="fo" expr="content" seed={21} />
        <Pilot t={t} who="cap" expressions={[[beat.start, 'content'], [k - 0.15, 'skeptical']]} lookX={0.95} lookY={-0.15} />
      </Front>
    </CameraRig>
  );
};

export {WIN};
