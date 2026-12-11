/* "Joseph never says a single word in the Bible" — the 3D shots. Stylized toon 3D Nazareth courtyard (JosephSets.tsx) with
   the 2D CharacterRig people standing in it, inside SceneWrapper (handheld drift, grain, vignette, grade, rim light).
   St. Joseph, the Theotokos, the angel and the boy Jesus are `holy` (reverence guard). No halos; divine light = broad light.
   JOSEPH'S MOUTH NEVER MOVES (the point of the video) until the very last word, the name he gave: "Jesus." (josephLip).
   Word times: josephTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {SceneWrapper, GradeName} from '../engine/SceneWrapper';
import {Cam3Key, Char3, Stylized3DEnvironment, V3, camAt, makeCamera, overShoulder, project} from '../engine/Stylized3DEnvironment';
import {OtsShoulder} from '../engine/OtsShoulder';
import {PaintedPreset, PaintedSky, PaintedWorld, paintedCharLight, paintedRig, PAINTED_PRESETS} from '../engine/PaintedLight';
import {FocusVignette} from '../engine/ViewerFocus';
import {Look} from '../characters/Person';
import {THEOTOKOS} from '../god/GodProps';
import {Equine} from '../sack/SackSets';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {plantedStride} from '../engine/PhysicsEngine';
import {HouseRoom, NazarethYard, ROOM, RoomFront, Workbench, YARD, YardFront} from './JosephSets';
import {ShotProps, T, josephLip} from './josephTimes';

/* ---------------- helpers ---------------- */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const ramp = (t: number, a: number, d = 0.35) => smooth((t - a) / d);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
export const pop = (t: number, at: number) => {
  const u = (t - at) * 30;
  if (u < 0) return 0;
  if (u < 3) return 0.85 + (u / 3) * 0.2;
  if (u < 6) return 1.05 - ((u - 3) / 3) * 0.05;
  return 1;
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
export const SERIF = "'EB Garamond', 'Times New Roman', serif";
export const INK = '#16110C', GOLD_L = '#FFE08A';

export const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; t: number; at: number; anchor?: 'start' | 'middle' | 'end'; until?: number}> = ({x, y, text, size = 46, color = '#FFFFFF', t, at, anchor = 'middle', until}) => {
  const s = pop(t, at) * (until !== undefined ? 1 - ramp(t, until, 0.12) : 1);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.2}
        strokeLinejoin="round" paintOrder="stroke" style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))'}}>{text}</text>
    </g>
  );
};
/** Scripture / name stamp (small, top-left, inside the safe area) */
export const Stamp: React.FC<{text: string; t: number; at: number; y?: number; until?: number}> = ({text, t, at, y = 300, until}) => (
  <Label x={70} y={y} text={text} size={40} color={GOLD_L} t={t} at={at} anchor="start" until={until} />
);
const svgFull: React.CSSProperties = {position: 'absolute', inset: 0};
export const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={svgFull}>{children}</svg>
);
export const Wrap: React.FC<{t: number; children: React.ReactNode; grade?: GradeName; seed: string; particles?: 'dust' | 'embers' | null; light?: {color: string; angle: number; strength: number}}> = ({t, children, grade = 'neutral', seed, particles = 'dust', light = {color: '#FFD9A0', angle: 125, strength: 0.7}}) => (
  <SceneWrapper t={t} seed={seed} light={light} grade={grade} particles={particles} vignette={0.2} grain={0.035}>
    {children}
    <FocusVignette strength={0.35} cy={0.42} />
  </SceneWrapper>
);
/** a spring punch-in (1 + a → 1) starting at `at` */
/** punch-in that LANDS on the word: eases in over the 6 frames before it (no one-frame jump), then settles */
export const punchAt = (t: number, at: number, a = 0.1) => {
  if (at <= 0.01) return 1 + a * Math.exp(-Math.max(0, t - at) * 2.2);   // frame-0 hook: already in, eases out slowly (no wobble)
  if (t < at - 0.2) return 1;
  if (t < at) { const u = (t - (at - 0.2)) / 0.2; return 1 + a * (1 - Math.pow(1 - u, 3)); }
  return 1 + a * Math.exp(-(t - at) * 7) * Math.cos((t - at) * 9);
};
/** a smooth anticipation dip (metres) centred on `at`, `w` seconds wide — never a one-frame step */
const dipAt = (t: number, at: number, w: number, depth = 0.03) => { const u = (t - (at - w / 2)) / w; return u <= 0 || u >= 1 ? 0 : depth * Math.sin(u * Math.PI) ** 2; };
/** an impact shake (3–6 px over 5 frames) */
export const shakeAt = (t: number, at: number, px = 5): [number, number] => {
  const u = (t - at) * 30;
  if (u < 0 || u > 5) return [0, 0];
  const k = 1 - u / 5;
  return [Math.sin(u * 7.3) * px * k, Math.cos(u * 6.1) * px * k];
};
/** frame a face: `H` = metres of picture height, the face lands at screen y `faceY`, camera `yaw`° around, `elev`° up */
export const fr = (t: number, h: V3, H: number, faceY: number, yaw: number, elev: number, fov = 34): Cam3Key => {
  const d = H / (2 * Math.tan((fov * Math.PI) / 360));
  const y = (yaw * Math.PI) / 180, e = (elev * Math.PI) / 180;
  const tg: V3 = [h[0], h[1] + ((faceY - 960) / 1920) * H, h[2]];
  return {t, pos: [tg[0] + d * Math.sin(y) * Math.cos(e), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(y) * Math.cos(e)], target: tg, fov};
};

/* ---------------- looks ---------------- */
/** St. Joseph (Matthew 13:55 "the carpenter's son" — a tekton): a working man of about 35, short dark hair, a short full
    beard, an undyed-brown wool tunic with a leather belt and a grey-brown mantle. Distinct from Christ (no long centre-parted
    hair, a shorter beard, a broader face). Icons show him older; Scripture gives no age — a man in his prime who can walk
    to Egypt and back (both are honest). */
export const JOSEPH: Look = {skin: '#D2A07A', skinShade: '#B4825C', robe: '#8A6A48', robeShade: '#6C5034', sleeves: 'normal', sleeveColor: '#8A6A48',
  belt: '#4A3424', himation: '#6E6A5C', hair: '#3A2A1E', hairStyle: 'short', beard: 'full', beardColor: '#3A2A1E', feet: '#5A3E26',
  face: {eyeGap: 46, eyeScale: 0.92, eyeShape: 'deep', nose: 'hook', stache: 'full', lines: true, brow: 1.12, blush: 0, smile: 0.15, long: 1.0}} as Look;
/** the angel of the Lord (Matthew 1:20; 2:13, 19): white garment (Matthew 28:3), no halo, wings */
export const ANGEL_W: Look = {skin: '#ECC8A2', skinShade: '#D4A882', robe: '#F4F0E6', robeShade: '#D8D0BE', sleeves: 'normal', sleeveColor: '#F4F0E6',
  hair: '#8A6A44', hairStyle: 'bob', beard: 'none', himation: '#E8D8A8'} as Look;
/** Mary, expecting (Matthew 1:18): same Theotokos look; her hand rests on her belly — that is how the picture says it */
export const MARY: Look = THEOTOKOS;

/* ---------------- light presets ---------------- */
export const MOON: PaintedPreset = {...PAINTED_PRESETS.night, keyI: 1.8, litTint: [0.34, 0.44, 0.88]};
export const DAY: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.55, 0.75, 0.45]};
export const DAWN_J: PaintedPreset = {...PAINTED_PRESETS.dawn, keyDir: [-0.75, 0.32, 0.5]};
export const LAMP_J: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.4, 0.35, 0.7], fog: ['#3A2A1E', '#2E2018', '#22180F']};

/* ---------------- people in the yard ---------------- */
export type Who = {
  id: string; look: Look; pos: V3; seed: number; holy?: boolean; flip?: boolean; height?: number;
  acting?: React.ComponentProps<typeof CharacterRig>['acting']; pose?: React.ComponentProps<typeof CharacterRig>['pose'];
  hands?: {l: [number, number]; r: [number, number]}; handShape?: React.ComponentProps<typeof CharacterRig>['handShape'];
  hold?: React.ComponentProps<typeof CharacterRig>['hold'];
  turn?: number; aim?: [number, number]; pitch?: number; tilt?: number; eyesClosed?: number; viseme?: string;
  walking?: boolean; walkSpeed?: number; back?: boolean; threeQ?: boolean; hideBelow?: boolean; noShadow?: boolean;
  /** clip everything this many rig units above the feet (a seated figure lowered into the floor: hide the robe below the mat) */
  clipUp?: number;
  layer?: 'all' | 'body' | 'arms';
  wings?: number; glow?: number; under?: (p: {x: number; y: number; scale: number}) => React.ReactNode; over?: (p: {x: number; y: number; scale: number}) => React.ReactNode;
};
/** angel wings: one-piece wings with notched primary feathers (never a flat leaf shape), drawn BEHIND the figure */
export const AngelWings: React.FC<{x: number; y: number; s: number; open?: number; t: number}> = ({x, y, s, open = 1, t}) => {
  const fl = Math.sin(t * 1.6) * 3 * open;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((sd) => {
        const a = sd * (8 + 10 * open + fl);
        return (
          <g key={sd} transform={`translate(${sd * 40} -440) rotate(${a})`}>
            <path d={`M 0 0 C ${sd * 120} -150 ${sd * 260} -170 ${sd * 300} -90 C ${sd * 300} 20 ${sd * 250} 150 ${sd * 200} 260
              L ${sd * 186} 236 L ${sd * 166} 290 L ${sd * 148} 252 L ${sd * 124} 300 L ${sd * 110} 250 L ${sd * 84} 290 L ${sd * 74} 230 C ${sd * 40} 150 ${sd * 10} 60 0 0 Z`}
              fill="#EFE6CF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {/* scalloped covert rows (soft shade) */}
            {[0, 1, 2].map((r) => (
              <path key={r} d={`M ${sd * (30 + r * 30)} ${-30 + r * 70} Q ${sd * (150 + r * 10)} ${-80 + r * 70} ${sd * (270 - r * 25)} ${-60 + r * 80}`}
                stroke="#C8B88E" strokeWidth={5} fill="none" opacity={0.75} />
            ))}
          </g>
        );
      })}
    </g>
  );
};
const toChar = (w: Who, t: number, cl: {color: string; angle: number; strength: number}): Char3 => ({
  id: w.id, pos: w.pos, height: w.height, noShadow: w.noShadow || w.hideBelow, render: (p) => (
    <g>
      {w.clipUp ? <defs><clipPath id={`clip-${w.id}`}><rect x={-4000} y={-6000} width={9000} height={6000 + p.y - w.clipUp * p.scale} /></clipPath></defs> : null}
      <g clipPath={w.clipUp ? `url(#clip-${w.id})` : undefined}>
      {w.under && w.under(p)}
      {w.glow ? <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x} cy={p.y - 380 * p.scale} rx={330 * p.scale} ry={560 * p.scale} fill="#FFF0C8" opacity={0.3 * w.glow} style={{filter: `blur(${60 * p.scale}px)`}} /></g> : null}
      {w.wings ? <AngelWings x={p.x} y={p.y} s={p.scale} open={w.wings} t={t} /> : null}
      <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip} shadow={false}
        acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} hold={w.hold}
        turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} eyesClosed={w.eyesClosed} viseme={w.viseme ?? 'X'}
        walking={w.walking} walkSpeed={w.walkSpeed} back={w.back} turnMode={w.threeQ ? 'threeQuarter' : undefined}
        hideBelow={w.hideBelow} feetHidden={w.hideBelow || (w.layer === 'body' && !w.walking)} layer={w.layer}
        light={cl} formLight bounce="#A88E6C" />
      {w.over && w.over(p)}
      </g>
    </g>
  )});

type YardOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; grade?: GradeName; people: Who[];
  gate?: number; doorOpen?: number; lit?: number; egypt?: boolean; bench?: boolean; /** opt-in: no ink seam above the door jambs */ seamless?: boolean;
  donkey?: {pos: V3; walk?: number; flip?: boolean; speed?: number /* m/s: planted hooves at a real walking speed */} | null;
  overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode; under?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  front?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  punch?: number; shake?: [number, number]; horizon?: number; particles?: 'dust' | 'embers' | null;
  lamp?: {pos: V3; flare?: number} | null;
  /** inside the house (where people actually slept): 'naz' = Nazareth, 'egypt' = the house in Egypt; dawn 0–1 lights the window */
  room?: 'naz' | 'egypt'; dawn?: number; backDoor?: number;
  /** 3D pieces drawn OVER the characters (a bench in front of someone: body → bench → arms, the desk method) */
  fg3d?: React.ReactNode;
};
/** the shared courtyard view: sky → 3D set with people (+ donkey) → lamp → front pieces → overlay */
export const YardView: React.FC<YardOpts> = (o) => {
  // (arms of a 'body'-layer person are drawn by the scene in `front`/`overlay`, after the fg3d pieces)
  const {t} = o;
  const cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(o.preset);
  const cl = paintedCharLight(o.preset, cam3);
  const chars: Char3[] = o.people.map((w) => toChar(w, t, cl));
  if (o.donkey) {
    const d = o.donkey;
    chars.push({id: 'donkey', pos: d.pos, height: 1.75, render: (p) => (
      // a donkey: withers ≈ 1.1 m (Equine body top ≈ 260 units → s = 1.7 × rig scale), a pack saddle with two bundles
      <Equine x={p.x} y={p.y} s={p.scale * 1.7} t={t} kind="mule" walk={d.speed ? d.speed * 400 * p.scale : d.walk ?? 0} flip={d.flip} pack packLoot={false} seed={7} coat="#8A7866" shade="#665646" mane="#3A3028" />
    )});
  }
  let lampEl: React.ReactNode = null;
  if (o.lamp) {
    const lp = project(cam, o.lamp.pos);
    const pxm = Math.abs(project(cam, [o.lamp.pos[0], o.lamp.pos[1] + 1, o.lamp.pos[2]]).y - lp.y);   // px per metre here
    const fl = 1 + (o.lamp.flare ?? 0) * 0.6;
    lampEl = (
      <g>
        <LampGlow x={lp.x + 0.07 * pxm} y={lp.y - 0.05 * pxm} r={2.4 * pxm * fl} t={t} o={0.34 * fl} />
        <HerodianLamp x={lp.x} y={lp.y} s={pxm / 100} t={t} />
      </g>
    );
  }
  const [sx, sy] = o.shake ?? [0, 0];
  return (
    <Wrap t={t} seed={o.seed} grade={o.grade ?? 'neutral'} light={cl} particles={o.particles === undefined ? 'dust' : o.particles}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${o.punch ?? 1})`, transformOrigin: '50% 45%'}}>
        <Over>
          <PaintedSky preset={o.preset} t={t} horizon={o.horizon ?? 900} />
          {o.under && o.under(cam)}
        </Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={o.preset} t={t}>{o.room ? <HouseRoom t={t} egypt={o.room === 'egypt'} dawn={o.dawn} backDoor={o.backDoor} /> : <NazarethYard t={t} gate={o.gate} doorOpen={o.doorOpen} lit={o.lit} egypt={o.egypt} bench={o.bench} seamless={o.seamless} />}</PaintedWorld>} characters={chars}
          foreground={o.fg3d ? <PaintedWorld preset={o.preset} t={t}>{o.fg3d}</PaintedWorld> : undefined} />
        <Over>
          {lampEl}
          {o.front && o.front(cam)}
          {o.overlay && o.overlay(cam)}
        </Over>
      </AbsoluteFill>
    </Wrap>
  );
};

/* ---------------- Joseph asleep against the wall ---------------- */
/** He sleeps SITTING on his mat with his back to the wall (the rig has no lying pose; travellers and poor households slept
    like this too). Feet sink below the floor so his hips sit on the mat; legs hidden; a wool blanket over the lap (front). */
export const SIT_DROP = 0.62;                                   // metres the standing figure is lowered to sit on the floor
export const SLEEP: V3 = [-0.6, -SIT_DROP, ROOM.backZ + 0.42];     // INSIDE the house, on the mat along the back wall
export const SLEEP_HEAD: V3 = [SLEEP[0], SLEEP[1] + 1.5, SLEEP[2]];
/** the blanket over his lap (drawn in front of him): a soft wool fold from the hips to the mat */
export const Blanket: React.FC<{cam: THREE.PerspectiveCamera; at: V3; rise?: number}> = ({cam, at, rise = 0}) => {
  if (rise >= 0.95) return null;
  const P = (dx: number, y: number, dz: number) => project(cam, [at[0] + dx, y, at[2] + dz]);
  // soft wool over the lap: the top edge humps over TWO raised knees, the cloth falls to the mat in a wavy hem,
  // the woven stripes run ALONG the hem (parallel bands), never down the front (that read as a box / a sign)
  const wl = P(-0.33, 0.27, 0.1), kL = P(-0.15, 0.39, 0.42), mid = P(0, 0.3, 0.46), kR = P(0.15, 0.39, 0.42), wr = P(0.33, 0.27, 0.1);
  const sR = P(0.37, 0.03, 0.62), sL = P(-0.37, 0.03, 0.62), hc = P(0, 0.03, 0.74);
  const u = Math.max(2, Math.abs(wr.x - wl.x) * 0.012);
  const C = (a: {x: number; y: number}, b: {x: number; y: number}, k: number) => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
  const d = `M ${wl.x} ${wl.y} C ${wl.x + u * 6} ${kL.y - u * 2} ${kL.x - u * 8} ${kL.y - u * 3} ${kL.x} ${kL.y}
    C ${kL.x + u * 6} ${kL.y - u * 1} ${mid.x - u * 4} ${mid.y - u * 1} ${mid.x} ${mid.y}
    C ${mid.x + u * 4} ${mid.y - u * 1} ${kR.x - u * 6} ${kR.y - u * 1} ${kR.x} ${kR.y}
    C ${kR.x + u * 8} ${kR.y - u * 3} ${wr.x - u * 6} ${kR.y - u * 2} ${wr.x} ${wr.y}
    C ${wr.x + u * 4} ${(wr.y + sR.y) / 2} ${sR.x + u * 3} ${sR.y - u * 10} ${sR.x} ${sR.y}
    Q ${C(sR, hc, 0.5).x} ${C(sR, hc, 0.5).y + u * 3} ${hc.x} ${hc.y} Q ${C(hc, sL, 0.5).x} ${C(hc, sL, 0.5).y - u * 2} ${sL.x} ${sL.y}
    C ${sL.x - u * 3} ${sL.y - u * 10} ${wl.x - u * 4} ${(wl.y + sL.y) / 2} ${wl.x} ${wl.y} Z`;
  const band = (k: number, col: string, w: number) => {           // a band parallel to the hem, k = 0 at the hem → 1 at the knees
    const a = C(sL, kL, k), m = C(hc, mid, k), b = C(sR, kR, k);
    return <path d={`M ${a.x} ${a.y} Q ${m.x} ${m.y + u * 2} ${b.x} ${b.y}`} stroke={col} strokeWidth={w} fill="none" />;
  };
  return (
    <g opacity={1 - rise}>
      <path d={d} fill="#C8B48E" stroke={INK} strokeWidth={u * 2} strokeLinejoin="round" />
      {band(0.12, '#8E3A26', u * 5)}{band(0.2, '#5A3A2A', u * 1.6)}
      {/* the light on each knee, the soft hollow between them, folds falling from the knees to the hem */}
      {[kL, kR].map((k, i) => <ellipse key={i} cx={k.x} cy={k.y + u * 5} rx={u * 14} ry={u * 5} fill="#E0CFAC" opacity={0.75} />)}
      {[[kL, sL, 0.3], [mid, hc, 0], [kR, sR, 0.3]].map(([a, b, k], i) => {
        const p0 = a as {x: number; y: number}, p1 = C(b as {x: number; y: number}, hc, k as number);
        return <path key={i} d={`M ${p0.x} ${p0.y + u * 6} Q ${(p0.x + p1.x) / 2 + u * 3} ${(p0.y + p1.y) / 2} ${p1.x} ${p1.y - u * 2}`} stroke="#9A855E" strokeWidth={u * 3.5} fill="none" opacity={0.5} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** sleeping/waking Joseph. `wake` 0 = asleep (eyes shut, head dropped), 1 = awake, alert; `rise` 0 = seated → 1 = standing */
export const josephSleeper = (t: number, wake: number, rise = 0, extra: Partial<Who> = {}): Who => ({
  id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [SLEEP[0], lerp(-SIT_DROP, 0, rise), SLEEP[2]], hideBelow: rise < 0.85, clipUp: rise < 0.98 ? SIT_DROP * 400 * (1 - rise) : 0,
  acting: wake > 0.5 ? [[-1, 'shock', 0.55]] : [[-1, 'repose']], eyesClosed: 1 - wake, tilt: lerp(14, 2, wake), pitch: lerp(0.45, -0.05, wake),
  turn: 0.12, aim: [0.15, lerp(0.5, -0.05, wake)],
  hands: {l: [lerp(-62, -100, rise), lerp(-262, -220, rise)], r: [lerp(58, 102, rise), lerp(-258, -220, rise)]}, handShape: {l: 'relaxed', r: 'relaxed'},
  ...extra,
});

/* ======================= S1 HOOK (0 → 2.17): ECU — Joseph's eyes snap open in the night ======================= */
const LAMP_FLOOR: V3 = [ROOM.niche[0], ROOM.niche[1] + 0.015, ROOM.backZ - 0.1];   // in the wall niche beside his head
const wakeAt = (t: number, at: number) => clamp((t - at) / 0.12);
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const wake = wakeAt(t, 0.06);                                   // eyes snap open on frame 2 (motion on frame 0: the breath + push)
  const flare = 0.55 + 0.45 * Math.max(0, Math.sin(clamp((t - 1.0) / 0.5) * Math.PI));   // lamp already burning on frame 0 (hook contrast)
  return (
    <YardView t={t} preset={MOON} seed="j1" grade="trial" room="naz" particles={null}
      keys={[fr(0, [SLEEP_HEAD[0] + 0.12, SLEEP_HEAD[1], SLEEP_HEAD[2]], 2.05, 1120, 24, -4, 30), fr(2.3, [SLEEP_HEAD[0] + 0.1, SLEEP_HEAD[1], SLEEP_HEAD[2]], 1.85, 1110, 20, -4, 30)]}
      punch={punchAt(t, 0, 0.08) * (1 + 0.04 * ramp(t, 1.0, 0.3))}
      people={[josephSleeper(t, wake, 0, {acting: [[-1, 'repose'], [0.06, 'shock', 0.7], [1.0, 'conviction', 0.7]], aim: [lerp(0.15, 0.55, ramp(t, 1.0, 0.25)), lerp(0.5, 0.05, wake)],
        // the lamp's warm pool on the wall BEHIND his head (skin-hue safe: drawn behind the figure) — a dark head on a lit ground
        under: (p) => <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x + 330 * p.scale} cy={p.y - 560 * p.scale} rx={360 * p.scale} ry={360 * p.scale} fill="#F0A048" opacity={0.5} style={{filter: `blur(${70 * p.scale}px)`}} /></g>})]}
      lamp={{pos: LAMP_FLOOR, flare}}
      front={(cam) => <Blanket cam={cam} at={SLEEP} />}
      overlay={() => <><defs><radialGradient id="j1_vig" cx="0.55" cy="0.5" r="0.62"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.72} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#j1_vig)" /></>} />
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* S1 v3 (2026-12-10, swipe-stopper FIRST_2_SECONDS): frame 0 must work as the thumbnail — eyes ALREADY open, turning INTO the
   lens by frame 4 (sudden eye contact), a brighter warm key on the face, a softer edge vignette, the camera pushing IN
   (looming) the whole time. Same set, same man, same timing as v2; only the first second's execution changes. */
const MOON_HOOK: PaintedPreset = {...MOON, keyI: 2.5};
export const S1HookV3Picture: React.FC<{t: number}> = ({t}) => {
  const look = ramp(t, 0.0, 0.14);                                // eyes + head swing into the lens over frames 0–4
  const flare = 0.85 + 0.35 * Math.max(0, Math.sin(clamp((t - 1.0) / 0.5) * Math.PI));
  return (
    <YardView t={t} preset={MOON_HOOK} seed="j1" grade="trial" room="naz" particles={null}
      keys={[fr(0, [SLEEP_HEAD[0] + 0.1, SLEEP_HEAD[1], SLEEP_HEAD[2]], 1.95, 1120, 18, -6, 30), fr(2.3, [SLEEP_HEAD[0] + 0.08, SLEEP_HEAD[1], SLEEP_HEAD[2]], 1.62, 1110, 14, -6, 30)]}
      punch={punchAt(t, 0, 0.06) * (1 + 0.05 * ramp(t, 1.0, 0.3))}
      people={[josephSleeper(t, 1, 0, {acting: [[-1, 'shock', 0.6], [1.0, 'conviction', 0.75]], aim: [lerp(0.45, 0.02, look), lerp(0.2, 0.02, look)],
        tilt: lerp(9, 2, look), pitch: lerp(0.12, -0.04, look),
        under: (p) => <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x + 300 * p.scale} cy={p.y - 560 * p.scale} rx={400 * p.scale} ry={400 * p.scale} fill="#F2A84E" opacity={0.72} style={{filter: `blur(${70 * p.scale}px)`}} /></g>})]}
      lamp={{pos: LAMP_FLOOR, flare}}
      front={(cam) => <Blanket cam={cam} at={SLEEP} />}
      overlay={() => <><defs><radialGradient id="j1v3_vig" cx="0.5" cy="0.45" r="0.7"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#j1v3_vig)" /></>} />
  );
};

/* ======================= S2 (2.17 → 3.55): WIDE — the courtyard at night; he is already packing the donkey ======================= */
const JD: V3 = [YARD.donkey[0] - 0.4, 0, YARD.donkey[2] + 0.5];   // at the donkey's near side, by the pack (head + neck stay visible)   // Joseph stands at the donkey's near side, by the pack
export const S2: React.FC<ShotProps> = ({t}) => {
  const tug = Math.max(0, Math.sin((t - 2.3) * 5.2)) * 1;          // he pulls the girth strap tight, twice
  return (
    <YardView t={t} preset={MOON} seed="j2" grade="trial"
      keys={[{t: 2.17, pos: [-0.9, 2.6, 5.4], target: [1.55, 0.85, 0.3], fov: 38}, {t: 3.6, pos: [-0.6, 2.4, 4.9], target: [1.6, 0.9, 0.3], fov: 37}]}
      donkey={{pos: YARD.donkey, flip: true}}
      people={[{id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: JD, turn: 0.55, threeQ: true, aim: [0.6, 0.4], pitch: 0.25,
        acting: [[-1, 'conviction', 0.8]], hands: {l: [-102, -224], r: [185, -300 + tug * 20]}, handShape: {l: 'relaxed', r: 'fist'},
        // the girth strap he is pulling: from the saddle's side, through his fist, its tail hanging below (drawn behind him so the fist closes over it)
        under: (p) => <g transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}>
          <path d={`M 140 -410 Q 168 ${-360 + tug * 10} 186 ${-302 + tug * 20} Q 192 ${-262 + tug * 14} 182 ${-232 + tug * 6}`} stroke="#5A3C22" strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d={`M 140 -410 Q 168 ${-360 + tug * 10} 186 ${-302 + tug * 20}`} stroke="#8A6040" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          <rect x={128} y={-420} width={22} height={16} rx={3} fill="none" stroke="#3A2A1A" strokeWidth={4} />
        </g>}]}
      lamp={{pos: [YARD.doorX + 0.55, 0.03, YARD.backZ + 0.3]}} />
  );
};

/* ======================= S4 (5.86 → 8.15): day — over Joseph's shoulder at the bench, Mary across the yard ======================= */
const JB: V3 = [YARD.bench[0] - 0.2, 0, YARD.bench[2] + 0.62];       // Joseph in front of his bench
const JB_HEAD: V3 = [JB[0], 1.5, JB[2]];
const MARY_DOOR: V3 = [YARD.doorX - 0.2, 0, YARD.backZ + 0.75];
const MARY_HEAD: V3 = [MARY_DOOR[0], 1.42, MARY_DOOR[2]];
const maryExpecting = (t: number, extra: Partial<Who> = {}): Who => ({
  id: 'mary', look: MARY, holy: true, seed: 92, pos: MARY_DOOR, height: 1.62, turn: 0.35, threeQ: true, aim: [0.4, 0.5], pitch: 0.35,
  acting: [[-1, 'humility', 0.8]], hands: {l: [-36, -292], r: [44, -300]}, handShape: {l: 'open', r: 'open'}, ...extra,
});
export const S4: React.FC<ShotProps> = ({t}) => (
  <YardView t={t} preset={DAY} seed="j4" grade="neutral" horizon={760}
    keys={[{...overShoulder(5.86, JB_HEAD, MARY_HEAD, 1, 0.9, 0.1, 34), target: [MARY_HEAD[0], 1.02, MARY_HEAD[2]]},
      {...overShoulder(8.2, JB_HEAD, MARY_HEAD, 1, 0.7, 0.08, 28), target: [MARY_HEAD[0], 1.08, MARY_HEAD[2]]}]}
    punch={punchAt(t, T.pregnant, 0.05)}
    people={[maryExpecting(t)]}
    front={() => <OtsShoulder look={JOSEPH} t={t} side="right" scale={2.5} y={2950} drift={lerp(0, 30, (t - 5.86) / 2.3)} />}
    overlay={() => <Stamp text="MATTHEW 1:18" t={t} at={T.joseph + 0.1} y={300} />} />
);

/* ======================= S4b (8.15 → 9.24): CU Joseph — "Not by him." ======================= */
export const S4b: React.FC<ShotProps> = ({t}) => (
  <YardView t={t} preset={DAY} seed="j4b" grade="neutral" horizon={700}
    keys={[fr(8.15, JB_HEAD, 1.75, 980, -32, -6, 30), fr(9.3, JB_HEAD, 1.55, 975, -28, -6, 30)]}
    people={[{id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: JB, turn: -0.35, threeQ: true, aim: [-0.5, 0.25], pitch: 0.15,
      acting: [[-1, 'shock', 0.5], [T.not2 + 0.15, 'sad', 0.8]], hands: {l: [-104, -222], r: [100, -222]}, handShape: {l: 'relaxed', r: 'relaxed'}}]} />
);

/* ======================= S5 (9.24 → 11.44): night — "He plans to quietly call it off." ======================= */
export const S5: React.FC<ShotProps> = ({t}) => (
  <YardView t={t} preset={MOON} seed="j5" grade="grief" room="naz" particles={null}
    keys={[fr(9.24, [SLEEP_HEAD[0] + 0.2, SLEEP_HEAD[1], SLEEP_HEAD[2]], 2.5, 1020, -14, 8, 32), fr(11.5, [SLEEP_HEAD[0] + 0.18, SLEEP_HEAD[1], SLEEP_HEAD[2]], 2.2, 1020, -10, 7, 32)]}
    people={[josephSleeper(t, 1, 0, {acting: [[-1, 'sad', 0.85], [T.quietly, 'solemn', 0.8]], aim: [0.4, 0.6], pitch: 0.5, tilt: 4, turn: 0.25,
      eyesClosed: 0.15 + 0.85 * ramp(t, 11.0, 0.4)})]}
    lamp={{pos: LAMP_FLOOR}}
    front={(cam) => <Blanket cam={cam} at={SLEEP} />} />
);

/* ======================= S6 (11.44 → 14.60): the dream — the angel stands by him in the room (MATTHEW 1:20) ======================= */
const ANGEL_POS: V3 = [SLEEP[0] + 1.2, 0, SLEEP[2] + 0.5];         // beside him on the mat, inside the house
export const S6: React.FC<ShotProps> = ({t}) => {
  const light = ramp(t, T.an - 0.1, 0.8);
  const offer = smooth(clamp((t - (T.take - 0.3)) / 0.5));
  return (
    <YardView t={t} preset={{...MOON, keyI: MOON.keyI + 0.8 * light}} seed="j6" grade="revelation" room="naz" particles={null}
      keys={[{t: 11.44, pos: [0.15, 1.35, 4.7], target: [0.0, 0.92, -1.1], fov: 44}, {t: 14.7, pos: [0.1, 1.3, 4.2], target: [0.0, 0.95, -1.1], fov: 42}]}
      people={[
        josephSleeper(t, 0, 0),
        {id: 'angel', look: ANGEL_W, holy: true, seed: 93, pos: ANGEL_POS, flip: true, wings: 0.4 + 0.6 * light, glow: light,
          acting: [[-1, 'calm']], turn: -0.4, threeQ: true, aim: [-0.6, 0.45], pitch: 0.3,
          hands: {l: [-102, -222], r: [lerp(102, 168, offer), lerp(-222, -300, offer)]}, handShape: {l: 'relaxed', r: offer > 0.4 ? 'palmUp' : 'relaxed'}},
      ]}
      lamp={{pos: LAMP_FLOOR}}
      front={(cam) => <Blanket cam={cam} at={SLEEP} />}
      overlay={() => <Stamp text="AN ANGEL · MATTHEW 1:20" t={t} at={T.angel + 0.05} y={300} />} />
  );
};

/* ======================= S7a (14.60 → 15.60): his eyes snap open again — dawn ======================= */
export const S7a: React.FC<ShotProps> = ({t}) => {
  const wake = wakeAt(t, T.wakes);
  return (
    <YardView t={t} preset={DAWN_J} seed="j7" grade="covenant" room="naz" dawn={1} particles="dust"
      keys={[fr(14.6, SLEEP_HEAD, 1.7, 1060, -30, 2, 30), fr(15.7, SLEEP_HEAD, 1.55, 1055, -27, 2, 30)]}
      punch={punchAt(t, T.wakes, 0.06)}
      people={[josephSleeper(t, wake, 0, {acting: [[-1, 'repose'], [T.wakes, 'conviction', 0.8]], aim: [lerp(0.15, -0.3, wake), lerp(0.5, 0, wake)], turn: -0.1})]}
      front={(cam) => <Blanket cam={cam} at={SLEEP} />} />
  );
};
/* ======================= S7b (15.60 → 16.48): "…and does it." — he brings Mary home (Matthew 1:24) ======================= */
export const S7b: React.FC<ShotProps> = ({t}) => {
  const u = (t - 15.4) / 1.4;
  const z = lerp(0.9, -0.1, u);
  return (
    <YardView t={t} preset={DAWN_J} seed="j7b" grade="covenant"
      keys={[{t: 15.6, pos: [-0.75, 2.1, 6.4], target: [-0.85, 1.0, -3.0], fov: 38}, {t: 16.5, pos: [-0.8, 2.05, 6.0], target: [-0.85, 1.0, -3.0], fov: 37}]}
      people={[
        {id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [YARD.doorX + 0.35, 0, z], back: true, walking: true, walkSpeed: 95, acting: [[-1, 'calm']],
          hands: {l: [-98, -228], r: [100, -226]}, handShape: {l: 'relaxed', r: 'relaxed'}},
        {id: 'mary', look: MARY, holy: true, seed: 92, height: 1.62, pos: [YARD.doorX - 0.4, 0, z + 0.35], back: true, walking: true, walkSpeed: 90, acting: [[-1, 'calm']],
          hands: {l: [-98, -228], r: [96, -228]}, handShape: {l: 'relaxed', r: 'relaxed'}},
      ]}
      lamp={{pos: [YARD.doorX + 0.55, 0.03, YARD.backZ + 0.3]}} />
  );
};

/* ======================= S10 (19.76 → 21.62): "He gets up that same night." — out through the gate =======================
   Everyone FACES the way they walk (flip off, turn > 0 = screen-right) and walks at a real 1.0 m/s with planted feet
   (walkSpeed = 400 rig units/s = the speed they travel). Joseph leads the donkey by a rope from his trailing hand to its halter;
   Mary walks on the near side holding the Child in both arms (forearms under the swaddled baby, His face toward us). */
const S10_V = 0.9;                                             // m/s — a steady night walk with a laden donkey
/** MARY CRADLES THE CHILD (owner 2026-12-10: "realistically holding Jesus in her arms as she walks"). Mary is drawn as
 *  layer 'body' (no rig arms); her two arms are drawn HERE, after the Child, so they wrap in front of Him exactly as arms do:
 *   • her screen-left arm is the CRADLE: upper arm hanging from the shoulder, the elbow bent ~90°, the forearm lying across
 *     her waist; His head rests in the crook of that elbow and His body lies along the forearm; the hand cups His feet;
 *   • her screen-right arm SUPPORTS: the forearm comes up across Him and the open hand rests on His chest, fingers over Him.
 *  Upper arms under the red maphorion, blue sleeves with a cuff, as in her icons. Rig units, origin = her feet; it rides the
 *  same hip bob and walking lean as her body. Arms never cross into an X (one lies under Him, one over). */
const MaryCarry: React.FC<{p: {x: number; y: number; scale: number}; t: number; speed: number; seed: number}> = ({p, t, speed, seed}) => {
  const st = plantedStride(t, {speed, seed});
  const MANT = '#7A1F1F', SLV = '#1F3A5F', SKIN = '#E2B184', SKIN_D = '#C79466';
  const limb = (a: [number, number], b: [number, number], w0: number, w1: number, fill: string, k: string) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const d = `M ${a[0] + nx * w0} ${a[1] + ny * w0} L ${b[0] + nx * w1} ${b[1] + ny * w1} L ${b[0] - nx * w1} ${b[1] - ny * w1} L ${a[0] - nx * w0} ${a[1] - ny * w0} Z`;
    return <g key={k}><path d={d} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={a[0]} cy={a[1]} r={w0 - 1} fill={fill} /></g>;
  };
  // cradle arm (screen-left)
  const SL: [number, number] = [-80, -405], EL: [number, number] = [-114, -324], HL: [number, number] = [64, -314];
  // supporting arm (screen-right)
  const SR: [number, number] = [80, -405], ER: [number, number] = [112, -318], HR: [number, number] = [14, -364];
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.scale}) translate(0 ${st.hipBob}) rotate(${st.lean})`}>
      {/* upper arms first: they hang at her sides, BEHIND the Child (He is in front of her body) */}
      {limb(SL, EL, 24, 21, MANT, 'ul')}
      {limb(SR, ER, 24, 21, MANT, 'ur')}
      {/* the Child: swaddled, head in the crook of her elbow, face up toward her and us (held high at her chest) */}
      <g transform="translate(-25 -357) scale(1.3) translate(25 325)">
      <path d="M -96 -326 C -94 -356 -40 -362 6 -356 C 40 -352 52 -336 50 -318 C 48 -298 20 -290 -20 -290 C -64 -290 -98 -300 -96 -326 Z" fill="#EFE7D6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-46, -16, 14].map((x, i) => <path key={i} d={`M ${x} -356 Q ${x + 10} -324 ${x + 2} -292`} stroke="#CFC2A6" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      <ellipse cx={-86} cy={-334} rx={33} ry={31} fill="#E4D9C2" stroke={INK} strokeWidth={6} />
      <circle cx={-84} cy={-334} r={22} fill={SKIN} stroke={INK} strokeWidth={4.5} />
      <path d="M -102 -348 Q -84 -360 -66 -348" stroke="#4A3022" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -96 -334 q 5 4 10 0 M -80 -334 q 5 4 10 0" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M -85 -324 q 3 2 6 0" stroke="#9A5A44" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={-96} cy={-326} r={4} fill="#E48A7A" opacity={0.45} /><circle cx={-70} cy={-326} r={4} fill="#E48A7A" opacity={0.45} />
      </g>
      {/* cradle arm: under Him */}
      {limb(EL, [HL[0] - 18, HL[1] + 1], 21, 17, SLV, 'fl')}
      <path d={`M ${HL[0] - 30} ${HL[1] - 18} L ${HL[0] - 14} ${HL[1] - 20} L ${HL[0] - 14} ${HL[1] + 20} L ${HL[0] - 30} ${HL[1] + 19} Z`} fill="#C9A24E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* her hand cupping His feet: palm under, fingers curling up around the end of the bundle */}
      <path d={`M ${HL[0] - 14} ${HL[1] - 14} C ${HL[0] + 8} ${HL[1] - 16} ${HL[0] + 26} ${HL[1] - 22} ${HL[0] + 32} ${HL[1] - 36} C ${HL[0] + 38} ${HL[1] - 30} ${HL[0] + 34} ${HL[1] - 8} ${HL[0] + 22} ${HL[1] + 6} C ${HL[0] + 10} ${HL[1] + 16} ${HL[0] - 6} ${HL[1] + 16} ${HL[0] - 14} ${HL[1] + 14} Z`} fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M ${HL[0] + 18} ${HL[1] - 18} q 6 -8 6 -16`} stroke={SKIN_D} strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* supporting arm: over Him, the open hand on His chest */}
      {limb(ER, [HR[0] + 18, HR[1] + 3], 21, 17, SLV, 'fr')}
      <path d={`M ${HR[0] + 14} ${HR[1] - 17} L ${HR[0] + 30} ${HR[1] - 15} L ${HR[0] + 30} ${HR[1] + 21} L ${HR[0] + 14} ${HR[1] + 19} Z`} fill="#C9A24E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${HR[0] + 14} ${HR[1] - 14} C ${HR[0] - 4} ${HR[1] - 20} ${HR[0] - 26} ${HR[1] - 18} ${HR[0] - 34} ${HR[1] - 8} C ${HR[0] - 38} ${HR[1] + 2} ${HR[0] - 28} ${HR[1] + 8} ${HR[0] - 14} ${HR[1] + 10} C ${HR[0]} ${HR[1] + 14} ${HR[0] + 10} ${HR[1] + 16} ${HR[0] + 14} ${HR[1] + 14} Z`} fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      {[-24, -14, -4].map((dx, i) => <path key={i} d={`M ${HR[0] + dx} ${HR[1] - 12 + i} q -4 8 -2 16`} stroke={SKIN_D} strokeWidth={2.6} fill="none" strokeLinecap="round" />)}
      <path d={`M ${HR[0] + 6} ${HR[1] - 14} q -8 -6 -16 -2`} stroke={SKIN_D} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </g>
  );
};
const S10_KEYS: Cam3Key[] = [{t: 19.76, pos: [0.95, 1.95, 6.3], target: [0.95, 0.88, 0], fov: 44}, {t: 21.7, pos: [2.7, 2.0, 6.3], target: [2.7, 0.86, 0], fov: 44}];
export const S10: React.FC<ShotProps> = ({t}) => {
  const dx = 0.45 + (t - 19.76) * S10_V;                        // the donkey's feet (0.45 → 2.1; Joseph stops short of the gate wall)
  const jx = dx + 1.15, mx = dx - 0.12;
  const JZ = 0.1, DZ = -0.15, MZ = 0.72;
  const rope: [number, number] = [-118, -224];                    // Joseph's trailing (screen-left) hand holds the lead rope, arm hanging
  const sw = plantedStride(t, {speed: S10_V * 400, seed: 91}).armR;  // his free arm swings opposite his legs
  return (
    <YardView t={t} preset={MOON} seed="j10" grade="trial" gate={1} keys={S10_KEYS}
      donkey={{pos: [dx, 0, DZ], speed: S10_V, flip: true}}
      fg3d={<YardFront pos={[0.3, 0, 2.6]} />}
      people={[
        {id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [jx, 0, JZ], walking: true, walkSpeed: S10_V * 400, turn: 0.45, threeQ: true, aim: [0.7, 0.1],
          acting: [[-1, 'conviction', 0.8]], hands: {l: rope, r: [96 + sw, -214 - Math.abs(sw) * 0.25]}, handShape: {l: 'fist', r: 'relaxed'}},
        {id: 'mary', look: MARY, holy: true, seed: 92, height: 1.62, pos: [mx, 0, MZ], walking: true, walkSpeed: S10_V * 400, turn: 0.4, threeQ: true, aim: [0.05, 0.85], pitch: 0.55,
          acting: [[-1, 'concern', 0.55]], layer: 'body', over: (p) => <MaryCarry p={p} t={t} speed={S10_V * 400} seed={92} />},
      ]}
      lamp={{pos: [YARD.doorX + 0.55, 0.03, YARD.backZ + 0.3]}}
      overlay={(cam) => {
        // the lead rope: from his fist to the donkey's halter, sagging a little (planted to both as they walk)
        const jf = project(cam, [jx, 0, JZ]), jh = project(cam, [jx, 1.75, JZ]);
        const js = Math.max(0, jf.y - jh.y) / 700;
        const df = project(cam, [dx, 0, DZ]), dh = project(cam, [dx, 1.75, DZ]);
        const ds = Math.max(0, df.y - dh.y) / 700 * 1.7;
        const ph = t / 1.05 + 7 * 0.13, by = -10 + Math.sin(ph * Math.PI * 4) * 3;
        const hx0 = -146 * 0.9, hy0 = -346 * 0.9 + by;
        const D = (bx: number, b: number) => [df.x - bx * ds, df.y + b * ds] as const;   // donkey body → screen (flipped: faces right)
        const [ax, ay] = [jf.x + rope[0] * js, jf.y + (rope[1] + plantedStride(t, {speed: S10_V * 400, seed: 91}).hipBob + 8) * js];
        const [hx, hy] = D(hx0 - 50, hy0 + 58);
        const sag = 0.14 * 400 * js;
        const ropeD = `M ${ax} ${ay} Q ${(ax + hx) / 2} ${(ay + hy) / 2 + sag} ${hx} ${hy}`;
        const [c1x, c1y] = D(hx0 - 18, hy0 + 6), [c2x, c2y] = D(hx0 - 52, hy0 + 66), [n2x, n2y] = D(hx0 - 84, hy0 + 78);
        return <>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${c1x} ${c1y} L ${c2x} ${c2y} L ${n2x} ${n2y}`} stroke={INK} strokeWidth={9 * ds} />
            <path d={`M ${c1x} ${c1y} L ${c2x} ${c2y} L ${n2x} ${n2y}`} stroke="#6A4A30" strokeWidth={5 * ds} />
            <path d={ropeD} stroke={INK} strokeWidth={8 * js} />
            <path d={ropeD} stroke="#8A6A48" strokeWidth={4.5 * js} />
            <circle cx={hx} cy={hy} r={6 * ds} fill="#5A5048" stroke={INK} strokeWidth={2.5 * ds} />
          </g>
          <Stamp text="MATTHEW 2:14" t={t} at={T.he3 + 0.1} y={300} />
        </>;
      }} />
  );
};

/* ======================= S12 (22.40 → 24.72): Egypt — the angel again: "Go home." He gets up. (MATTHEW 2:19–21) =======================
   One continuous shot in the house in Egypt: the angel stands in light at the foot of the mat and POINTS to the door (home);
   it leaves inside a swelling bloom of light (never a ghost fade); his eyes open on the bloom, he rises, and the camera
   pushes in as he stands and turns to the door. */
const EG_DOOR = 1.05;                                            // the doorway out (back wall), to the right of the mat
const SLEEP_EG: V3 = [SLEEP[0] - 0.3, SLEEP[1], SLEEP[2]];           // a little further along the mat, clear of the angel
const ANGEL_EG: V3 = [EG_DOOR - 0.6, 0, SLEEP[2] + 0.4];      // beside the doorway: it looks at Joseph and opens a hand toward the door
export const S12: React.FC<ShotProps> = ({t}) => {
  const tIn = T.go - 0.3, tOut = T.gets2 - 0.45;                  // angel shown 22.1 → ~23.4, bloom peaks at tOut
  const appear = smooth(clamp((t - tIn) / 0.3));
  const bloom = Math.max(0, 1 - Math.abs(t - tOut) / 0.22);        // the light swells to a peak and falls
  const gone = t > tOut;
  const show = smooth(clamp((t - (T.go - 0.28)) / 0.4));           // the hand opens toward the door on "go"
  const wake = wakeAt(t, tOut + 0.05);
  const rise = smooth(clamp((t - (T.gets2 - 0.02)) / 0.62));
  const dip = dipAt(t, T.gets2 + 0.02, 0.3);
  const light = gone ? Math.max(0, 1 - (t - tOut) / 0.4) : appear;
  return (
    <YardView t={t} preset={{...MOON, keyI: MOON.keyI + 0.7 * light}} seed="j12" grade="revelation" room="egypt" backDoor={EG_DOOR} particles={null}
      keys={[{t: 22.4, pos: [0.1, 1.7, 4.9], target: [0.1, 0.72, -1.0], fov: 48}, {t: 23.4, pos: [0.05, 1.66, 4.6], target: [0.05, 0.74, -1.05], fov: 47},
        {t: 24.75, pos: [-0.5, 1.45, 3.1], target: [-0.35, 0.95, -1.3], fov: 44}]}   // ends on him standing, the open doorway (home) to his right
      people={[
        josephSleeper(t, wake, rise, {pos: [SLEEP_EG[0], lerp(-SIT_DROP, 0, rise) - dip, SLEEP_EG[2]],
          acting: [[-1, 'repose'], [tOut + 0.05, 'awe', 0.6], [T.gets2, 'conviction', 0.85]], aim: [lerp(-0.2, 0.75, rise), lerp(0.5, 0.05, wake)], turn: lerp(0.12, 0.5, rise), threeQ: rise > 0.3}),
        ...(!gone ? [{id: 'angel', look: ANGEL_W, holy: true, seed: 94, pos: ANGEL_EG, flip: true, wings: 0.5 + 0.5 * appear, glow: appear,
          acting: [[-1, 'calm']], turn: 0.4, threeQ: true, aim: [0.55, 0.4], pitch: 0.2,
          hands: {l: [lerp(-102, -196, show), lerp(-222, -292, show)], r: [104, -220]}, handShape: {l: show > 0.4 ? 'palmUp' : 'relaxed', r: 'relaxed'}} as Who] : []),
      ]}
      lamp={{pos: LAMP_FLOOR}} fg3d={<RoomFront pos={[-0.5, 0, 1.6]} jarX={0.8} />}
      front={(cam) => <Blanket cam={cam} at={SLEEP_EG} rise={rise} />}
      overlay={(cam) => {
        const a = project(cam, [ANGEL_EG[0], 1.1, ANGEL_EG[2]]);
        return <>
          {bloom > 0 && <g style={{mixBlendMode: 'screen'}}><ellipse cx={a.x} cy={a.y} rx={300 + 260 * bloom} ry={520 + 300 * bloom} fill="#FFF2D0" opacity={0.85 * bloom} style={{filter: 'blur(60px)'}} /></g>}
          <Stamp text="EGYPT" t={t} at={22.45} y={300} /><Stamp text="AN ANGEL · MATTHEW 2:19–21" t={t} at={22.6} y={352} />
        </>;
      }} />
  );
};

/* ======================= S15a (32.88 → 34.70): morning at the bench — he planes the beam; he says nothing =======================
   v2 (owner 2026-12-10: "make joseph doing that action way more accurately … the hands look jumbled and not holding the tool").
   TOOL CARD (skill tool-handling, references/TOOL_CARDS.md → PLANE): a Roman plane (runcina: wooden stock on an iron sole, an
   iron blade held at ~45° by a wedge, a rear grip and a front horn; Pompeii / Silchester finds), ~0.36 m long. The beam lies
   along the bench at WORKING height (k 0.74 → top 0.69 m). Joseph stands at the left end of the beam, body turned to the
   right, and PUSHES the plane forward along the grain: rear hand wrapped round the rear grip, front hand pressing on the
   horn — one plane-length apart, never stacked. Each stroke: a 0.5 s push driven by the hips (the body moves forward
   ~5 cm), a shaving curling out of the mouth, then the plane lifts a finger's height and slides back in 0.3 s; the curl
   drops onto the bench. HANDS FOLLOW THE TOOL: the plane is placed in the world on the beam, projected to the screen, and the
   hand targets are computed FROM its grip points (rig = (screen − feet) / scale), so the hands can never drift off it. */
const JPL: V3 = [YARD.bench[0] - 0.55, 0, YARD.bench[2] - 0.2];
const BENCH_K = 0.66;                                          // Roman carpenters worked at LOW benches; low enough that the rig's arms reach DOWN to the plane
const BENCH_POS: V3 = [JPL[0] + 0.5, 0, JPL[2] + 0.34];
const BEAM_TOP = (0.85 + 0.08) * BENCH_K, BEAM_Z = BENCH_POS[2] - 0.08;
const S15A_KEYS: Cam3Key[] = [{t: 32.88, pos: [JPL[0] - 1.3, 1.45, JPL[2] + 4.1], target: [JPL[0] + 0.3, 0.8, JPL[2] + 0.2], fov: 38},
  {t: 34.8, pos: [JPL[0] - 1.15, 1.4, JPL[2] + 3.7], target: [JPL[0] + 0.3, 0.82, JPL[2] + 0.2], fov: 37}];
const PLANE_L = 0.36, PLANE_R = 230;                                          // a Roman plane (finds run 0.2–0.45 m): the two fists sit a hand-span+ apart
const strokeAt = (t: number) => {
  const per = 0.8, u = ((t - 32.6) % per + per) % per / per, n = Math.floor((t - 32.6) / per);
  const push = u < 0.62 ? smooth(u / 0.62) : 1 - smooth((u - 0.62) / 0.38);
  const lift = u < 0.62 ? 0 : Math.sin(((u - 0.62) / 0.38) * Math.PI) * 0.018;   // a finger's height on the way back
  return {u, n, push, lift, pushing: u < 0.62};
};
/** the Roman plane, side view, sole on y = 0, heel at x = 0, toe at x = L (px), facing +x */
export const RomanPlane: React.FC<{L: number; curl: number; ky?: number}> = ({L, curl, ky = 1}) => {
  const k = L / 100;
  return (
    <g transform={`scale(${k} ${k * ky})`}>
      <path d="M 2 -4 L 98 -4 L 96 0 L 4 0 Z" fill="#6E6A66" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 0 -4 C 0 -16 4 -20 10 -20 L 88 -20 C 96 -20 100 -14 100 -4 Z" fill="#8A6440" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M 8 -12 L 92 -12" stroke="#6E4E30" strokeWidth={1.6} opacity={0.7} />
      {/* rear grip: a rounded handle with a hand hole (the fist closes round its middle; its top shows above the fingers) */}
      <path d="M 4 -20 C 2 -48 8 -62 19 -62 C 30 -62 32 -48 30 -20 Z" fill="#7A5634" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <ellipse cx={17} cy={-38} rx={5.5} ry={10} fill="#3A2A1C" />
      {/* front horn: the front hand closes round it and presses down */}
      <path d="M 82 -20 C 81 -40 85 -52 91 -52 C 97 -52 98 -40 96 -20 Z" fill="#7A5634" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      {/* wedge + iron blade at ~45°, the mouth in front of it */}
      <path d="M 46 -20 L 58 -40 L 64 -38 L 54 -20 Z" fill="#5A4A3A" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 52 -20 L 62 -36 L 65 -35 L 56 -20 Z" fill="#8E8A86" stroke={INK} strokeWidth={1.6} />
      <path d="M 58 -20 L 67 -20" stroke="#2A2018" strokeWidth={3} />
      {curl > 0.05 && <path d={`M 62 -21 c ${4 + 10 * curl} -${10 * curl} ${10 + 12 * curl} -${22 * curl} ${2 + 4 * curl} -${26 * curl} c -${8 * curl} -${3 * curl} -${12 * curl} ${6 * curl} -${4 * curl} ${10 * curl}`}
        stroke="#E8C898" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );
};
export const S15a: React.FC<ShotProps> = ({t}) => {
  const st = strokeAt(t);
  // the hips drive the stroke: the body sways forward with the plane (~18 cm) and the arms extend the last ~8 cm, so the
  // rear fist stays in front of his belly (left of the front shoulder) and the two arms never cross
  const bodyX = JPL[0] + 0.15 * st.push;
  const heelX = bodyX - 0.05 + 0.06 * st.push;                    // the plane sits OUT IN FRONT of him; it travels ~21 cm per stroke
  const jo: Who = {id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [bodyX, 0, JPL[2]], turn: 0.5, threeQ: true, aim: [0.8, 0.95], pitch: 0.75,
    acting: [[-1, 'conviction', 0.6]]};
  return (
    <YardView t={t} preset={DAY} seed="j15" grade="covenant" horizon={760} bench={false} keys={S15A_KEYS}
      people={[{...jo, layer: 'body'}]}
      fg3d={<Workbench pos={BENCH_POS} adze={false} k={BENCH_K} />}
      front={(cam) => {
        const feet = project(cam, jo.pos), head = project(cam, [bodyX, 1.75, JPL[2]]);
        const sc = Math.max(0, feet.y - head.y) / 700;
        const y0 = BEAM_TOP + st.lift;
        const heel = project(cam, [heelX, y0, BEAM_Z]), toe = project(cam, [heelX + PLANE_L, y0, BEAM_Z]);
        // SIZE TO THE HANDS (frame-critic): the rig's fists are cartoon-big (~55 rig units), so the plane is drawn ~4 fists
        // long (230 rig units) and a little squat (ky 0.7), along the beam's real direction — otherwise the fists bury it
        const L = PLANE_R * sc, KY = 0.7, ang = Math.atan2(toe.y - heel.y, toe.x - heel.x) * 180 / Math.PI;
        // grip points on the plane (plane px units → screen), then into Joseph's rig units
        const at = (px: number, py: number): [number, number] => {
          const k = L / 100, c = Math.cos(ang * Math.PI / 180), s2 = Math.sin(ang * Math.PI / 180);
          const sx = heel.x + (px * c - py * KY * s2) * k, sy = heel.y + (px * s2 + py * KY * c) * k;
          return [(sx - feet.x) / sc, (sy - feet.y) / sc];
        };
        const hands = {l: at(17, -30), r: at(90, -27)};            // fists close round the grip's middle and the horn (their tops show above)
        const curl = st.pushing ? smooth(st.u / 0.62) : 0;
        // fallen shavings collect on the bench top in front of the beam's end, one more per stroke
        const shav = Array.from({length: Math.min(9, 3 + st.n)}).map((_, i) => {
          const p = project(cam, [JPL[0] + 0.55 + (i % 3) * 0.06 + Math.sin(i * 7.1) * 0.02, 0.77 * BENCH_K + 0.01, BEAM_Z + 0.14 + Math.floor(i / 3) * 0.04]);
          return <path key={i} d={`M ${p.x} ${p.y} c 6 -8 14 -6 12 2 c -2 6 -10 4 -8 -2`} stroke="#E2C08E" strokeWidth={3.5} fill="none" strokeLinecap="round" />;
        });
        return <>
          {shav}
          <g transform={`translate(${heel.x} ${heel.y}) rotate(${ang})`}><RomanPlane L={L} curl={curl} ky={KY} /></g>
          <CharacterRig look={JOSEPH} holy x={feet.x} y={feet.y} scale={sc} t={t} seed={91} layer="arms" feetHidden shadow={false}
            acting={jo.acting} turn={jo.turn} turnMode="threeQuarter" aim={jo.aim} pitch={jo.pitch} hands={hands} handShape={{l: 'grip', r: 'grip'}}
            light={paintedCharLight(DAY, camAt(t, S15A_KEYS))} formLight bounce="#A88E6C" />
        </>;
      }} />
  );
};
/* ======================= S15b (34.70 → 36.22): "He just gets up." — low angle, dawn: he rises ======================= */
export const S15b: React.FC<ShotProps> = ({t}) => {
  const rise = smooth(clamp((t - (T.gets3 - 0.1)) / 0.65));
  const dip = dipAt(t, T.gets3 - 0.12, 0.3);
  return (
    <YardView t={t} preset={DAWN_J} seed="j15b" grade="covenant" room="naz" dawn={1}
      keys={[{t: 34.7, pos: [SLEEP[0] + 1.6, 0.35, SLEEP[2] + 3.6], target: [SLEEP[0] - 0.05, 1.0, SLEEP[2]], fov: 40},
        {t: 36.3, pos: [SLEEP[0] + 1.5, 0.4, SLEEP[2] + 3.4], target: [SLEEP[0] - 0.05, 1.3, SLEEP[2]], fov: 40}]}
      people={[josephSleeper(t, 1, rise, {pos: [SLEEP[0], lerp(-SIT_DROP, 0, rise) - dip, SLEEP[2]], acting: [[-1, 'conviction', 0.8]], aim: [0.5, -0.1], pitch: -0.1, turn: 0.3, threeQ: true})]}
      front={(cam) => <Blanket cam={cam} at={SLEEP} rise={rise} />} />
  );
};

/* joseph's name lip (the last word) — re-exported for the cave close-up */
export {josephLip};
