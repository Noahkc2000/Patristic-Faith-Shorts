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
import {NazarethYard, Workbench, YARD} from './JosephSets';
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
      {w.glow ? <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x} cy={p.y - 360 * p.scale} rx={560 * p.scale} ry={760 * p.scale} fill="#FFF0C8" opacity={0.42 * w.glow} style={{filter: `blur(${60 * p.scale}px)`}} /></g> : null}
      {w.wings ? <AngelWings x={p.x} y={p.y} s={p.scale} open={w.wings} t={t} /> : null}
      <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip} shadow={false}
        acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} hold={w.hold}
        turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} eyesClosed={w.eyesClosed} viseme={w.viseme ?? 'X'}
        walking={w.walking} walkSpeed={w.walkSpeed} back={w.back} turnMode={w.threeQ ? 'threeQuarter' : undefined}
        hideBelow={w.hideBelow} feetHidden={w.hideBelow || w.layer === 'body'} layer={w.layer}
        light={cl} formLight bounce="#A88E6C" />
      {w.over && w.over(p)}
      </g>
    </g>
  )});

type YardOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; grade?: GradeName; people: Who[];
  gate?: number; doorOpen?: number; lit?: number; egypt?: boolean; bench?: boolean;
  donkey?: {pos: V3; walk?: number; flip?: boolean} | null;
  overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode; under?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  front?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  punch?: number; shake?: [number, number]; horizon?: number; particles?: 'dust' | 'embers' | null;
  lamp?: {pos: V3; flare?: number} | null;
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
      <Equine x={p.x} y={p.y} s={p.scale * 1.7} t={t} kind="mule" walk={d.walk ?? 0} flip={d.flip} pack seed={7} coat="#8A7866" shade="#665646" mane="#3A3028" />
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
          set={<PaintedWorld preset={o.preset} t={t}><NazarethYard t={t} gate={o.gate} doorOpen={o.doorOpen} lit={o.lit} egypt={o.egypt} bench={o.bench} /></PaintedWorld>} characters={chars}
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
export const SLEEP: V3 = [YARD.mat[0] + 0.2, -SIT_DROP, YARD.backZ + 0.42];
export const SLEEP_HEAD: V3 = [SLEEP[0], SLEEP[1] + 1.5, SLEEP[2]];
/** the blanket over his lap (drawn in front of him): a soft wool fold from the hips to the mat */
export const Blanket: React.FC<{cam: THREE.PerspectiveCamera; at: V3; rise?: number}> = ({cam, at, rise = 0}) => {
  if (rise >= 0.95) return null;
  const P = (dx: number, y: number, dz: number) => project(cam, [at[0] + dx, y, at[2] + dz]);
  // a striped wool blanket (undyed + madder stripes) over the lap: hips → raised knees → down to the mat at the feet
  const hl = P(-0.3, 0.3, 0.12), hr = P(0.3, 0.3, 0.12), kl = P(-0.31, 0.34, 0.42), kr = P(0.31, 0.34, 0.42), fl = P(-0.34, 0.03, 0.85), fr2 = P(0.34, 0.03, 0.85);
  const kc = P(0, 0.37, 0.42);
  const w = Math.max(2, Math.abs(hr.x - hl.x) * 0.012);
  const mx = (hl.x + hr.x) / 2, my = (hl.y + hr.y) / 2;
  const d = `M ${hl.x} ${hl.y} Q ${lerp(hl.x, mx, 0.5)} ${my - w * 5} ${mx} ${my - w * 1} Q ${lerp(mx, hr.x, 0.5)} ${my - w * 6} ${hr.x} ${hr.y} Q ${kr.x + w * 4} ${(hr.y + kr.y) / 2} ${kr.x} ${kr.y} L ${fr2.x} ${fr2.y} Q ${(fl.x + fr2.x) / 2} ${fl.y + w * 4} ${fl.x} ${fl.y} L ${kl.x} ${kl.y} Q ${kl.x - w * 4} ${(hl.y + kl.y) / 2} ${hl.x} ${hl.y} Z`;
  const stripe = (u: number, col: string, sw: number, i: number) => {
    const a = {x: lerp(hl.x, hr.x, u), y: lerp(hl.y, hr.y, u)}, b = {x: lerp(kl.x, kr.x, u), y: lerp(kl.y, kr.y, u)}, c = {x: lerp(fl.x, fr2.x, u), y: lerp(fl.y, fr2.y, u)};
    return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} stroke={col} strokeWidth={sw} fill="none" strokeLinejoin="round" />;
  };
  return (
    <g opacity={1 - rise}>
      <path d={d} fill="#C8B48E" stroke={INK} strokeWidth={w * 2} strokeLinejoin="round" />
      {[0.12, 0.88].map((u, i) => stripe(u, '#8E3A26', w * 6, i))}
      {[0.2, 0.8].map((u, i) => stripe(u, '#5A3A2A', w * 2, i + 5))}
      {/* fold shadows falling from the knees toward the mat */}
      {[0.32, 0.55, 0.74].map((u, i) => { const a = {x: lerp(kl.x, kr.x, u), y: lerp(kl.y, kr.y, u)}, c = {x: lerp(fl.x, fr2.x, u + 0.04), y: lerp(fl.y, fr2.y, u)};
        return <path key={'f' + i} d={`M ${a.x} ${a.y} Q ${a.x + w * 3} ${(a.y + c.y) / 2} ${c.x} ${c.y}`} stroke="#8E7A58" strokeWidth={w * 4} fill="none" opacity={0.45} strokeLinecap="round" />; })}
      {/* the fold over the knees: a soft shade line + highlight */}
      <path d={`M ${kl.x} ${kl.y} Q ${kc.x} ${kc.y - w * 2} ${kr.x} ${kr.y}`} stroke="#E2D2B0" strokeWidth={w * 3} fill="none" opacity={0.7} />
      <path d={`M ${kl.x} ${kl.y + w * 4} Q ${kc.x} ${kc.y + w * 2} ${kr.x} ${kr.y + w * 4}`} stroke="#9E8A66" strokeWidth={w * 3} fill="none" opacity={0.6} />
    </g>
  );
};
/** sleeping/waking Joseph. `wake` 0 = asleep (eyes shut, head dropped), 1 = awake, alert; `rise` 0 = seated → 1 = standing */
export const josephSleeper = (t: number, wake: number, rise = 0, extra: Partial<Who> = {}): Who => ({
  id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [SLEEP[0], lerp(-SIT_DROP, 0, rise), SLEEP[2]], hideBelow: rise < 0.98, clipUp: rise < 0.98 ? SIT_DROP * 400 * (1 - rise) : 0,
  acting: wake > 0.5 ? [[-1, 'shock', 0.55]] : [[-1, 'repose']], eyesClosed: 1 - wake, tilt: lerp(14, 2, wake), pitch: lerp(0.45, -0.05, wake),
  turn: 0.12, aim: [0.15, lerp(0.5, -0.05, wake)],
  hands: {l: [lerp(-62, -100, rise), lerp(-262, -220, rise)], r: [lerp(58, 102, rise), lerp(-258, -220, rise)]}, handShape: {l: 'relaxed', r: 'relaxed'},
  ...extra,
});

/* ======================= S1 HOOK (0 → 2.17): ECU — Joseph's eyes snap open in the night ======================= */
const LAMP_FLOOR: V3 = [YARD.mat[0] + 0.65, 0.595, YARD.backZ + 0.15];   // on the wall ledge beside his head
const wakeAt = (t: number, at: number) => clamp((t - at) / 0.12);
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const wake = wakeAt(t, 0.06);                                   // eyes snap open on frame 2 (motion on frame 0: the breath + push)
  const flare = 0.55 + 0.45 * Math.max(0, Math.sin(clamp((t - 1.0) / 0.5) * Math.PI));   // lamp already burning on frame 0 (hook contrast)
  return (
    <YardView t={t} preset={MOON} seed="j1" grade="trial" particles={null}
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

/* ======================= S2 (2.17 → 3.55): WIDE — the courtyard at night; he is already packing the donkey ======================= */
const JD: V3 = [YARD.donkey[0] - 0.4, 0, YARD.donkey[2] + 0.5];   // at the donkey's near side, by the pack (head + neck stay visible)   // Joseph stands at the donkey's near side, by the pack
export const S2: React.FC<ShotProps> = ({t}) => {
  const tug = Math.max(0, Math.sin((t - 2.3) * 5.2)) * 1;          // he pulls the girth strap tight, twice
  return (
    <YardView t={t} preset={MOON} seed="j2" grade="trial"
      keys={[{t: 2.17, pos: [-0.9, 2.6, 5.4], target: [1.55, 0.85, 0.3], fov: 38}, {t: 3.6, pos: [-0.6, 2.4, 4.9], target: [1.6, 0.9, 0.3], fov: 37}]}
      donkey={{pos: YARD.donkey, flip: true}}
      people={[{id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: JD, turn: 0.55, threeQ: true, aim: [0.6, 0.4], pitch: 0.25,
        acting: [[-1, 'conviction', 0.8]], hands: {l: [-102, -224], r: [185, -300 + tug * 20]}, handShape: {l: 'relaxed', r: 'fist'}}]}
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
  <YardView t={t} preset={MOON} seed="j5" grade="grief" particles={null}
    keys={[fr(9.24, [SLEEP_HEAD[0] + 0.2, SLEEP_HEAD[1], SLEEP_HEAD[2]], 2.5, 1020, -14, 8, 32), fr(11.5, [SLEEP_HEAD[0] + 0.18, SLEEP_HEAD[1], SLEEP_HEAD[2]], 2.2, 1020, -10, 7, 32)]}
    people={[josephSleeper(t, 1, 0, {acting: [[-1, 'sad', 0.85], [T.quietly, 'solemn', 0.8]], aim: [0.4, 0.6], pitch: 0.5, tilt: 4, turn: 0.25,
      eyesClosed: 0.15 + 0.85 * ramp(t, 11.0, 0.4)})]}
    lamp={{pos: LAMP_FLOOR}}
    front={(cam) => <Blanket cam={cam} at={SLEEP} />} />
);

/* ======================= S6 (11.44 → 14.60): the dream — the angel in broad light (MATTHEW 1:20) ======================= */
const ANGEL_POS: V3 = [-1.8, 0, -2.5];                          // standing at his side, by the wall (as in the icons of the dream)
export const S6: React.FC<ShotProps> = ({t}) => {
  const light = ramp(t, T.an - 0.1, 0.8);
  const offer = easeOut((t - (T.take - 0.25)) / 0.6);
  return (
    <YardView t={t} preset={{...MOON, keyI: MOON.keyI + 0.8 * light}} seed="j6" grade="revelation"
      keys={[{t: 11.44, pos: [-4.9, 1.3, 2.9], target: [-2.45, 1.25, -2.7], fov: 46}, {t: 14.7, pos: [-4.6, 1.25, 2.45], target: [-2.4, 1.3, -2.7], fov: 43}]}
      under={() => <g style={{mixBlendMode: 'screen'}}><rect width={1080} height={1920} fill="#FFE8B8" opacity={0.12 * light} /></g>}
      people={[
        josephSleeper(t, 0, 0),
        {id: 'angel', look: ANGEL_W, holy: true, seed: 93, pos: ANGEL_POS, flip: true, wings: 0.4 + 0.6 * light, glow: light,
          acting: [[-1, 'calm']], turn: -0.4, threeQ: true, aim: [-0.6, 0.35], pitch: 0.2,
          hands: {l: [-102, -222], r: [lerp(102, 176, offer), lerp(-222, -318, offer)]}, handShape: {l: 'relaxed', r: offer > 0.4 ? 'palmUp' : 'relaxed'}},
      ]}
      front={(cam) => <Blanket cam={cam} at={SLEEP} />}
      overlay={() => <Stamp text="MATTHEW 1:20" t={t} at={T.angel + 0.1} y={300} />} />
  );
};

/* ======================= S7a (14.60 → 15.60): his eyes snap open again — dawn ======================= */
export const S7a: React.FC<ShotProps> = ({t}) => {
  const wake = wakeAt(t, T.wakes);
  return (
    <YardView t={t} preset={DAWN_J} seed="j7" grade="covenant" particles="dust"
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

/* ======================= S10 (19.76 → 21.62): "He gets up that same night." — out through the gate ======================= */
/** the child in his mother's arms: a swaddled bundle (linen bands), a small face toward her */
export const Bundle: React.FC = () => (
  <g transform="translate(0 -4)">
    <ellipse cx={0} cy={0} rx={62} ry={30} fill="#EFE7D6" stroke={INK} strokeWidth={6} />
    {[-28, -6, 16].map((x, i) => <path key={i} d={`M ${x} -28 Q ${x + 8} 0 ${x} 28`} stroke="#CFC2A6" strokeWidth={5} fill="none" />)}
    <circle cx={-44} cy={-4} r={19} fill="#E6B894" stroke={INK} strokeWidth={5} />
    <path d="M -52 -6 q 4 3 8 0 M -42 -6 q 4 3 8 0" stroke={INK} strokeWidth={2.4} fill="none" />
  </g>
);
export const S10: React.FC<ShotProps> = ({t}) => {
  const go = (t - (T.he3 - 0.1));
  const jx = lerp(1.3, 2.3, go / 2.0), mx = lerp(-0.1, 0.9, go / 2.0);
  return (
    <YardView t={t} preset={MOON} seed="j10" grade="trial" gate={1}
      keys={[{t: 19.76, pos: [1.4, 1.7, 7.6], target: [1.9, 0.95, 0], fov: 44}, {t: 21.7, pos: [1.3, 3.0, 8.4], target: [2.1, 0.75, 0], fov: 46}]}
      donkey={{pos: [jx + 1.25, 0, -0.2], walk: 80, flip: true}}
      people={[
        {id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: [jx, 0, 0.1], flip: true, walking: true, walkSpeed: 90, turn: 0.4, threeQ: true, aim: [0.6, 0.1],
          acting: [[-1, 'conviction', 0.8]], hands: {l: [-98, -226], r: [150, -300]}, handShape: {l: 'relaxed', r: 'fist'}},
        {id: 'mary', look: MARY, holy: true, seed: 92, height: 1.62, pos: [mx, 0, 0.35], flip: true, walking: true, walkSpeed: 85, turn: 0.35, threeQ: true, aim: [0.3, 0.6], pitch: 0.4,
          acting: [[-1, 'concern', 0.6]], hands: {l: [-36, -318], r: [52, -326]}, handShape: {l: 'cup', r: 'cup'}, hold: {r: <Bundle />}},
      ]}
      lamp={{pos: [YARD.doorX + 0.55, 0.03, YARD.backZ + 0.3]}}
      overlay={() => <Stamp text="MATTHEW 2:14" t={t} at={T.he3 + 0.1} y={300} />} />
  );
};

/* ======================= S12 (22.40 → 24.72): Egypt — "Go home." He gets up. ======================= */
export const S12: React.FC<ShotProps> = ({t}) => {
  const light = Math.max(0, Math.sin(clamp((t - (T.go - 0.1)) / 0.9) * Math.PI));
  const wake = wakeAt(t, T.gets2 - 0.05);
  const rise = smooth(clamp((t - (T.gets2 - 0.02)) / 0.62));
  const dip = dipAt(t, T.gets2 + 0.02, 0.3);     // anticipation: a small lean/dip before he rises
  return (
    <YardView t={t} preset={{...MOON, keyI: MOON.keyI + 0.6 * light}} seed="j12" grade="trial" egypt
      keys={[fr(22.4, SLEEP_HEAD, 2.1, 1080, 34, 0, 32), fr(24.8, [SLEEP_HEAD[0], 1.3, SLEEP_HEAD[2]], 2.8, 980, 30, -6, 32)]}
      under={() => <g style={{mixBlendMode: 'screen'}}><rect width={1080} height={1920} fill="#FFE8B8" opacity={0.18 * light} /></g>}
      people={[josephSleeper(t, wake, rise, {pos: [SLEEP[0], lerp(-SIT_DROP, 0, rise) - dip, SLEEP[2]],
        acting: [[-1, 'repose'], [T.gets2 - 0.05, 'conviction', 0.85]], aim: [0.4, lerp(0.5, 0.0, wake)]})]}
      front={(cam) => <Blanket cam={cam} at={SLEEP} rise={rise} />}
      overlay={() => <><Stamp text="EGYPT" t={t} at={T.go} y={300} /><Stamp text="MATTHEW 2:19–21" t={t} at={T.go + 0.2} y={352} /></>} />
  );
};

/* ======================= S15a (32.88 → 34.70): morning at the bench — he planes the beam; he says nothing ======================= */
/** a Roman wooden plane (1st c.: a wooden stock with an iron sole and a wedged blade — finds from Pompeii), shavings curling up */
const PlaneHeld: React.FC<{curl: number}> = ({curl}) => (
  <g transform="translate(10 6)">
    <rect x={-58} y={-18} width={116} height={30} rx={6} fill="#8A6440" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={8} width={120} height={8} rx={2} fill="#6A6662" stroke={INK} strokeWidth={4} />
    <path d="M -6 -18 L 4 -40 L 14 -40 L 8 -18 Z" fill="#5A4A3A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {curl > 0.05 && <path d={`M 18 -16 q ${20 * curl} -${30 * curl} ${40 * curl} -${10 * curl} q ${10 * curl} ${14 * curl} -${8 * curl} ${10 * curl}`} stroke="#E8C898" strokeWidth={7} fill="none" strokeLinecap="round" />}
  </g>
);
const JPL: V3 = [YARD.bench[0] - 0.2, 0, YARD.bench[2] - 0.45];       // BEHIND his bench, facing the yard: the bench is between us and him
const S15A_KEYS: Cam3Key[] = [{t: 32.88, pos: [JPL[0] - 1.3, 1.45, JPL[2] + 3.1], target: [JPL[0] + 0.05, 0.98, JPL[2]], fov: 36},
  {t: 34.8, pos: [JPL[0] - 1.1, 1.4, JPL[2] + 2.7], target: [JPL[0] + 0.05, 1.0, JPL[2]], fov: 35}];
export const S15a: React.FC<ShotProps> = ({t}) => {
  const u = (t - 32.88) * 1.25, ph = u - Math.floor(u);
  const push = ph < 0.62 ? smooth(ph / 0.62) : 1 - smooth((ph - 0.62) / 0.38);        // forward stroke (slow, working) → quick return
  const hands = {l: [-34 + push * 6, -292 - push * 12] as [number, number], r: [44 + push * 6, -294 - push * 12] as [number, number]};
  const jo: Who = {id: 'joseph', look: JOSEPH, holy: true, seed: 91, pos: JPL, turn: 0.2, threeQ: true, aim: [0.15, 0.85], pitch: 0.6,
    acting: [[-1, 'conviction', 0.6]], hands, handShape: {l: 'grip', r: 'grip'}};
  return (
    <YardView t={t} preset={DAY} seed="j15" grade="covenant" horizon={760} bench={false} keys={S15A_KEYS}
      people={[{...jo, layer: 'body'}]}
      fg3d={<Workbench pos={[JPL[0], 0, JPL[2] + 0.42]} adze={false} />}
      front={(cam) => {
        const feet = project(cam, JPL), head = project(cam, [JPL[0], 1.75, JPL[2]]);
        const sc = Math.max(0, feet.y - head.y) / 700;
        return <CharacterRig look={JOSEPH} holy x={feet.x} y={feet.y} scale={sc} t={t} seed={91} layer="arms" feetHidden shadow={false}
          acting={jo.acting} turn={jo.turn} turnMode="threeQuarter" aim={jo.aim} pitch={jo.pitch} hands={hands} handShape={jo.handShape}
          hold={{r: <g transform="translate(-40 30) scale(1.25)"><PlaneHeld curl={push} /></g>}} light={paintedCharLight(DAY, camAt(t, S15A_KEYS))} formLight bounce="#A88E6C" />;
      }} />
  );
};
/* ======================= S15b (34.70 → 36.22): "He just gets up." — low angle, dawn: he rises ======================= */
export const S15b: React.FC<ShotProps> = ({t}) => {
  const rise = smooth(clamp((t - (T.gets3 - 0.1)) / 0.65));
  const dip = dipAt(t, T.gets3 - 0.12, 0.3);
  return (
    <YardView t={t} preset={DAWN_J} seed="j15b" grade="covenant"
      keys={[{t: 34.7, pos: [SLEEP[0] + 1.6, 0.35, SLEEP[2] + 3.6], target: [SLEEP[0] - 0.05, 1.0, SLEEP[2]], fov: 40},
        {t: 36.3, pos: [SLEEP[0] + 1.5, 0.4, SLEEP[2] + 3.4], target: [SLEEP[0] - 0.05, 1.3, SLEEP[2]], fov: 40}]}
      people={[josephSleeper(t, 1, rise, {pos: [SLEEP[0], lerp(-SIT_DROP, 0, rise) - dip, SLEEP[2]], acting: [[-1, 'conviction', 0.8]], aim: [0.5, -0.1], pitch: -0.1, turn: 0.3, threeQ: true})]}
      front={(cam) => <Blanket cam={cam} at={SLEEP} rise={rise} />} />
  );
};

/* joseph's name lip (the last word) — re-exported for the cave close-up */
export {josephLip};
