/* <SceneWrapper> — the BASE wrapper for every Christian-channel scene (owner 2026-12-08, "Cinematic Animation & Polish
   Standards"; skill .claude/skills/apostolic-shorts/SKILL.md). Wrap each shot's picture in it and these happen BY DEFAULT:

   • HANDHELD MICRO-DRIFT — the whole frame floats like a real camera on a shoulder rig (±12 px, ±0.23°; layered noise,
     seeded, smooth). `drift={0}` for a deliberately locked-off shot (e.g. an icon-like tableau). For a 3D set you can instead
     put handheld3() on the Three.js camera and pass drift={0} here.
   • FILM FINISH — 3.5 % animated grain, a soft 18 % radial vignette, and the narrative colour grade (`grade`):
     revelation / covenant = warm gold-ochre; exile / trial / grief = desaturated indigo-umber; neutral = none. Grades are
     tuned to stay inside skin-hue protection (skin hue moves < 3°, saturation < 10 %; checked in the build notes).
   • SCENE LIGHT for rim lighting — `light="warm"` (#FFB347, torches / sun, default) or `"cool"` (#7FA6C9, night / stone
     interiors) or {color, angle}. Every <CharacterRig> inside reads it, so rims always match the scene's light.
   • RACK FOCUS — `focus={[[0, 1], [T.listener, 2]]}` (plane 0 foreground · 1 characters · 2 background). `foreground` pieces
     (a pillar edge, olive branch, hanging lamp) are drawn over the picture, move 1.6× the drift (parallax) and blur 3–6 px
     while the characters are in focus. Inside an SVG scene, wrap parts in <FocusG plane={2}> to blur them with the focus.
   • PARTICLES — `particles="dust" | "embers" | "incense"` (two layers at different parallax speeds).

   Captions and safe-zone guides go OUTSIDE the wrapper (they must not drift, grain or grade).

   USE:
     <SceneWrapper t={t} light="warm" grade="revelation" particles="dust" focus={[[0, 1]]}
                   foreground={<svg …><OliveBranch/></svg>}>
       <svg viewBox="0 0 1080 1920">…set… <CharacterRig …/> …</svg>
     </SceneWrapper>
   Between two shots: <WhipCut at={f} frames={8} a={<ShotA/>} b={<ShotB/>} /> (a motion-blurred whip instead of a hard cut). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {handheld, driftCover, focusAt, blurForPlane} from './CinematicLife';
import {rnd} from '../fx/noise';
import {useProLook, resolveFinish, ProGradeDefs, ProFinishOverlay} from './ProLook';   // opt-in Pro Look finish

export const RIM = {warm: '#FFB347', cool: '#7FA6C9'} as const;
/** angle = the direction the light comes FROM, in degrees: 0 = from the right, 90 = from above, 180 = from the left. */
export type SceneLight = {color: string; angle: number; strength: number};
export type GradeName = 'neutral' | 'revelation' | 'covenant' | 'exile' | 'trial' | 'grief';
/** tint (soft-light overlay) + its opacity + CSS saturate — skin-safe values (hue < 3°, saturation < 10 %) */
export const GRADES: Record<GradeName, {tint: string; opacity: number; saturate: number}> = {
  neutral: {tint: '#808080', opacity: 0, saturate: 1},
  revelation: {tint: '#F2B544', opacity: 0.13, saturate: 1},
  covenant: {tint: '#C98F3A', opacity: 0.13, saturate: 1},
  exile: {tint: '#3A4A7A', opacity: 0.14, saturate: 0.96},
  trial: {tint: '#5A4636', opacity: 0.13, saturate: 0.95},
  grief: {tint: '#3C4766', opacity: 0.13, saturate: 0.96},
};

type Ctx = {t: number; fps: number; light: SceneLight; focus: number; drift: {dx: number; dy: number; rot: number}};
const DEFAULT_LIGHT: SceneLight = {color: RIM.warm, angle: 135, strength: 0.8};
export const SceneContext = React.createContext<Ctx | null>(null);
/** the current scene's light / focus (CharacterRig uses it; outside a SceneWrapper you get a warm upper-left light) */
export const useScene = () => React.useContext(SceneContext);

const resolveLight = (l: SceneWrapperProps['light']): SceneLight => {
  if (!l || l === 'warm') return DEFAULT_LIGHT;
  if (l === 'cool') return {color: RIM.cool, angle: 120, strength: 0.75};
  return {...DEFAULT_LIGHT, ...l};
};

export type ParticleKind = 'dust' | 'embers' | 'incense';
export type SceneWrapperProps = {
  children: React.ReactNode;
  /** seconds (defaults to the composition frame / fps) */
  t?: number;
  seed?: string | number;
  /** handheld drift amount (1 = standard; 0 = locked-off) */
  drift?: number;
  light?: 'warm' | 'cool' | Partial<SceneLight>;
  grade?: GradeName;
  /** grain strength (0.03–0.04; 0 = off) */
  grain?: number;
  /** vignette edge darkening (0.15–0.2; 0 = off) */
  vignette?: number;
  particles?: ParticleKind | null;
  /** rack-focus keys [seconds, plane] (0 fore · 1 characters · 2 background) */
  focus?: [number, number][];
  /** foreground framing pieces (HTML or a full-frame <svg>), drawn over the picture on plane 0 */
  foreground?: React.ReactNode;
  background?: string;
};

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  children, t: tProp, seed = 'scene', drift = 1, light, grade = 'neutral', grain = 0.035, vignette = 0.18,
  particles = null, focus, foreground, background = '#000',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = tProp ?? frame / fps;
  const d = handheld(t, seed, drift);
  const cover = driftCover(drift);
  const L = resolveLight(light);
  const fz = focusAt(t, focus, fps);
  const G = GRADES[grade];
  const tf = (k: number) => `translate(${d.dx * k}px, ${d.dy * k}px) rotate(${d.rot * k}deg) scale(${cover + (k - 1) * 0.012})`;
  const fgBlur = blurForPlane(0, fz);
  // PRO LOOK (opt-in, src/engine/ProLook.tsx): a per-mood grade on the picture + key-light pool + colour hierarchy.
  // Outside <ProLook> `fin` is null and the wrapper renders exactly as before.
  const fin = resolveFinish(useProLook(), grade);
  const finId = `prog${React.useId().replace(/:/g, '')}`;
  const picFilter = [G.saturate !== 1 && !fin ? `saturate(${G.saturate})` : '', fin ? `url(#${finId})` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <SceneContext.Provider value={{t, fps, light: L, focus: fz, drift: d}}>
      <AbsoluteFill style={{overflow: 'hidden', background}}>
        {/* the picture, floating on the handheld drift; the grade's saturation applies to it */}
        {fin && <ProGradeDefs id={finId} grade={fin.grade} />}
        <AbsoluteFill style={{transform: tf(1), transformOrigin: '50% 50%', filter: picFilter}}>
          {children}
          {particles && <Particles kind={particles} t={t} layer="mid" seed={seed} />}
        </AbsoluteFill>
        {/* foreground framing (plane 0): more parallax, blurred while the focus is on the characters */}
        {(foreground || particles) && (
          <AbsoluteFill style={{transform: tf(1.6), transformOrigin: '50% 50%', pointerEvents: 'none'}}>
            {foreground && <AbsoluteFill style={{filter: fgBlur > 0 ? `blur(${fgBlur.toFixed(2)}px)` : undefined}}>{foreground}</AbsoluteFill>}
            {particles && <Particles kind={particles} t={t} layer="fore" seed={seed} />}
          </AbsoluteFill>
        )}
        {/* narrative grade (soft-light tint) */}
        {G.opacity > 0 && !fin && <AbsoluteFill style={{background: G.tint, mixBlendMode: 'soft-light', opacity: G.opacity, pointerEvents: 'none'}} />}
        {fin && <ProFinishOverlay fin={fin} light={L} />}
        {vignette > 0 && <Vignette strength={vignette} />}
        {grain > 0 && <FilmGrain amount={grain} frame={frame} />}
      </AbsoluteFill>
    </SceneContext.Provider>
  );
};

/** Gentle radial vignette: `strength` = how much the corners darken (0.15–0.2). Hue-neutral black. */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.18}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 78% 62% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,${(strength * 0.6).toFixed(3)}) 82%, rgba(0,0,0,${strength.toFixed(3)}) 100%)`}} />
);

/** Animated film grain (a new noise pattern every frame), drawn at half resolution so each grain is ~2 px. */
export const FilmGrain: React.FC<{amount?: number; frame: number}> = ({amount = 0.035, frame}) => {
  const id = `grain${frame % 997}`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: amount}}>
      <svg width={540} height={960} viewBox="0 0 540 960" style={{width: 1080, height: 1920, imageRendering: 'pixelated'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={(frame * 7919) % 10007} />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncR type="linear" slope="2.2" intercept="-0.6" /><feFuncG type="linear" slope="2.2" intercept="-0.6" /><feFuncB type="linear" slope="2.2" intercept="-0.6" /></feComponentTransfer>
        </filter>
        <rect width={540} height={960} filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** An SVG group on a focal plane (0 fore · 1 characters · 2 background): blurred by the SceneWrapper's rack focus. */
export const FocusG: React.FC<{plane: number; children: React.ReactNode}> = ({plane, children}) => {
  const s = useScene();
  const b = s ? blurForPlane(plane, s.focus) : 0;
  return <g style={{filter: b > 0 ? `blur(${b.toFixed(2)}px)` : undefined}}>{children}</g>;
};

/* ------------------------------------------------ particles ------------------------------------------------ */
/** Seeded drifting particles. 'mid' = small, many, slow; 'fore' = few, larger, soft, faster (nearer the lens). */
export const Particles: React.FC<{kind: ParticleKind; t: number; layer: 'mid' | 'fore'; seed?: string | number}> = ({kind, t, layer, seed = 'p'}) => {
  const fore = layer === 'fore';
  const n = kind === 'incense' ? (fore ? 3 : 6) : fore ? 9 : 34;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = (k: string) => rnd(`${seed}-${kind}-${layer}-${i}-${k}`);
    const speed = (fore ? 1.8 : 1) * (0.6 + r('s') * 0.8);
    if (kind === 'dust') {
      // motes hang in the air: slow rise + lazy sideways wander, twinkling as they turn in the light
      const x = (r('x') * 1180 - 50 + Math.sin(t * 0.3 * speed + r('p') * 6) * 40) % 1180;
      const y = ((r('y') * 2000 - t * 9 * speed) % 2000 + 2000) % 2000 - 40;
      const rad = (fore ? 3.5 : 1.6) + r('r') * (fore ? 3 : 1.6);
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + r('w')) + r('q') * 9));
      items.push(<circle key={i} cx={x} cy={y} r={rad} fill="#FFF3D6" opacity={(fore ? 0.35 : 0.5) * tw} />);
    } else if (kind === 'embers') {
      // embers rise fast, flicker, and fade out as they cool
      const life = 3 + r('l') * 3, ph = ((t * speed + r('p') * life) % life) / life;
      const x = r('x') * 1080 + Math.sin(t * 2 * speed + r('q') * 6) * 22 + ph * (r('d') - 0.5) * 120;
      const y = 1950 - ph * (1700 + r('h') * 400);
      const rad = (fore ? 4 : 2) + r('r') * 2;
      const fl = 0.6 + 0.4 * Math.sin(t * 17 + i * 3.1);
      items.push(<circle key={i} cx={x} cy={y} r={rad} fill={ph < 0.5 ? '#FFC36B' : '#FF7A2E'} opacity={(1 - ph) * fl * (fore ? 0.6 : 0.8)} />);
    } else {
      // incense: thin smoke wisps rising and swaying, widening as they go
      const life = 7 + r('l') * 4, ph = ((t * 0.5 * speed + r('p') * life) % life) / life;
      const x0 = 150 + r('x') * 780, y = 1500 - ph * 1300;
      const sway = Math.sin(t * 0.7 + r('q') * 6) * 60 * ph;
      const w = 40 + ph * 160, h = 140 + ph * 120;
      items.push(<ellipse key={i} cx={x0 + sway} cy={y} rx={w / 2} ry={h / 2} fill="#E9E4DA" opacity={0.09 * Math.sin(Math.PI * ph) * (fore ? 0.8 : 1)} />);
    }
  }
  const blur = kind === 'incense' ? 18 : fore ? 2.2 : 0.4;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', filter: `blur(${blur}px)`, mixBlendMode: kind === 'embers' ? 'screen' : 'normal'}}>
      {items}
    </svg>
  );
};

/* ------------------------------------------------ transitions ------------------------------------------------ */
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** A motion-blurred whip pan from shot `a` to shot `b`, centred on frame `at` (6–10 frames long; default 8).
 *  Pair it with a whip whoosh (SoundEngine `whips: [at]`). */
export const WhipCut: React.FC<{at: number; frames?: number; dir?: 1 | -1; a: React.ReactNode; b: React.ReactNode}> = ({at, frames = 8, dir = 1, a, b}) => {
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const start = at - Math.floor(frames / 2);
  if (frame < start) return <>{a}</>;
  if (frame >= start + frames) return <>{b}</>;
  const k = ease((frame - start + 1) / (frames + 1));
  const blur = 30 * Math.sin(Math.PI * k);
  const id = `whipcut${at}`;
  const st = (x: number): React.CSSProperties => ({transform: `translateX(${x}px)`, filter: `url(#${id})`});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={st(-dir * width * k)}>{a}</AbsoluteFill>
      <AbsoluteFill style={st(dir * width * (1 - k))}>{b}</AbsoluteFill>
    </AbsoluteFill>
  );
};
