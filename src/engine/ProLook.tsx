/* PRO LOOK — the "top-channel" art-style finishing layer (2026-12-16; skill .claude/skills/pro-look/, owner summary
   docs/research/PRO_LOOK.md). Everything here is OPT-IN: nothing changes unless a scene (or a whole video) is wrapped in
   <ProLook>. Old videos render pixel-identical.

   What it adds (research: pro-look/references/RESEARCH.md):
   1. PRO INK (characters) — line weight that varies like a professional inker's: the OUTER silhouette is heavier than the
      interior lines (Hertzmann: silhouette strokes much thicker than interior strokes), and heavier still on the side AWAY
      from the light (strokes thicker on the underside / shadow side). Optional "colour holds": interior lines tinted toward
      the colour they sit on (anime / Hilda-style softer lines) — off by default.
   2. PRO SHADE (characters) — Klaus-style designed light passes, BRIGHTNESS ONLY (skin hue never moves):
      • occlusion: every part throws a soft shadow onto what lies behind it, away from the key light (under the head on the
        neck, under the beard, under sleeves) — the "occlusion" pass that stops flat parts looking pasted together;
      • top-light falloff: the figure is brightest at the head and ~12 % darker at the feet, so the FACE is the focal point.
   3. PRO FINISH (whole frame, via SceneWrapper) — the compositor's last pass:
      • a per-mood colour GRADE (lift / gamma / gain per channel + a gentle S-curve + saturation): warm lights and
        coloured (cooler) darks instead of brown-on-brown, tuned so skin hue moves ≤ 4° (checked: tools/qa_skin_grade.py);
      • COLOUR HIERARCHY: the frame edges lose ~25 % saturation and a little brightness, so the subject in the middle is
        the most colourful thing on screen (qa_values "colour hierarchy" failed on 26 of 30 audit frames before);
      • a soft KEY-LIGHT POOL on the focal area in the light's colour (light leads the eye).

   USE — one line around a scene, a shot or a whole video:
     <ProLook>…scene with SceneWrapper + CharacterRig…</ProLook>                   // everything, grade picked from the
                                                                                   // SceneWrapper's own `grade` name
     <ProLook grade="night" focus={[0.5, 0.38]}>…</ProLook>                        // force a grade, move the focal point
     <ProLook ink shade finish={false}>…</ProLook>                                 // characters only
     <ProLook gradeMap={{trial: 'hellfire'}}>…</ProLook>                           // per-video mapping of old grade names
   QA: composition `ProLookCompare` (BEFORE | AFTER of real scenes). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {GradeName, SceneLight} from './SceneWrapper';

/* ------------------------------------------------ settings ------------------------------------------------ */
export type ProInkOpts = {
  /** extra silhouette weight in rig units (× the character's scale); 0 = off. Default 3.4 → outer line ≈ 1.8× interior */
  silhouette?: number;
  /** how much of that extra weight is pushed to the side away from the light (0 = even, 1 = all on the shadow side) */
  bias?: number;
  /** colour holds: interior lines tinted toward the colour under them (0 = pure ink … 1 = fully tinted). Default 0 */
  tint?: number;
  color?: string;
};
export type ProShadeOpts = {
  /** occlusion shadow strength (0–0.4). Default 0.22 */
  occlusion?: number;
  /** top-light falloff: how much darker the feet are than the head (0–0.25). Default 0.12 */
  falloff?: number;
};
export type ProGradeName = 'clean' | 'dawn' | 'noon' | 'golden' | 'dusk' | 'night' | 'lamp' | 'storm' | 'holy' | 'grief' | 'hellfire';
export type ProFinishOpts = {
  /** colour grade; 'auto' = from the SceneWrapper's own grade name (gradeMap / GRADE_AUTO) */
  grade?: ProGradeName | 'auto';
  /** focal point as fractions of the frame [x, y]; default [0.5, 0.42] (same as FocusVignette) */
  focus?: [number, number];
  /** scale the colour-hierarchy edge falloff (0 = off, 1 = the grade's own value) */
  hierarchy?: number;
  /** scale the key-light pool (0 = off) */
  pool?: number;
};
export type ProLookSettings = {
  ink: ProInkOpts | null;
  shade: ProShadeOpts | null;
  finish: ProFinishOpts | null;
  gradeMap: Partial<Record<GradeName, ProGradeName>>;
};
export const ProLookContext = React.createContext<ProLookSettings | null>(null);
/** the active Pro Look settings (null when the scene is not inside <ProLook>) */
export const useProLook = () => React.useContext(ProLookContext);

export type ProLookProps = {
  children: React.ReactNode;
  ink?: boolean | ProInkOpts;
  shade?: boolean | ProShadeOpts;
  finish?: boolean | ProFinishOpts;
  /** shorthand for finish.grade */
  grade?: ProGradeName | 'auto';
  /** shorthand for finish.focus */
  focus?: [number, number];
  gradeMap?: Partial<Record<GradeName, ProGradeName>>;
  /** false = render children exactly as without <ProLook> (handy for BEFORE/AFTER switches) */
  enabled?: boolean;
};
const pick = <T extends object>(v: boolean | T | undefined, dflt: boolean): T | null => (v === undefined ? (dflt ? ({} as T) : null) : v === false ? null : v === true ? ({} as T) : v);

export const ProLook: React.FC<ProLookProps> = ({children, ink, shade, finish, grade, focus, gradeMap = {}, enabled = true}) => {
  if (!enabled) return <ProLookContext.Provider value={null}>{children}</ProLookContext.Provider>;
  const f = pick<ProFinishOpts>(finish, true);
  const value: ProLookSettings = {
    ink: pick<ProInkOpts>(ink, true),
    shade: pick<ProShadeOpts>(shade, true),
    finish: f ? {...f, ...(grade ? {grade} : {}), ...(focus ? {focus} : {})} : null,
    gradeMap,
  };
  return <ProLookContext.Provider value={value}>{children}</ProLookContext.Provider>;
};

/* ------------------------------------------------ 1 + 2: characters ------------------------------------------------ */
/** INK MASK: pixels as dark as the rig's ink (#1B1611, luma ≈ 0.089) → 1; the darkest pupils (#2A1A12, 0.113) and
 *  hair/beard browns stay out. Matrix works on sRGB values (colorInterpolationFilters="sRGB"). */
const INK_A = 83, INK_B = 8.67;
const inkMatrix = `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${(-INK_A * 0.2126).toFixed(3)} ${(-INK_A * 0.7152).toFixed(3)} ${(-INK_A * 0.0722).toFixed(3)} 0 ${INK_B}`;

type ProBodyProps = {
  pro: ProLookSettings | null;
  /** unique id prefix (CharacterRig's uid) */
  uid: string;
  /** the character's scale (rig units → px) */
  scale: number;
  /** feet position in the parent's user space (for the top-light falloff) */
  x: number;
  y: number;
  light: SceneLight;
  children: React.ReactNode;
};
/** Wraps a character's BODY (not its floor shadow) in the Pro Ink + Pro Shade filter. Returns children untouched when
 *  Pro Look is off, so CharacterRig renders exactly as before. */
export const ProBody: React.FC<ProBodyProps> = ({pro, uid, scale, x, y, light, children}) => {
  if (!pro || (!pro.ink && !pro.shade)) return <>{children}</>;
  const s = Math.max(0.05, scale);
  const ink = pro.ink, sh = pro.shade;
  const id = `${uid}pro`;
  const th = (light.angle * Math.PI) / 180;
  const away: [number, number] = [-Math.cos(th), Math.sin(th)];      // unit vector pointing AWAY from the light (screen y down)
  // ink
  const sil = (ink?.silhouette ?? 3.4) * s;
  const bias = Math.min(1, Math.max(0, ink?.bias ?? 0.55));
  const tint = Math.min(1, Math.max(0, ink?.tint ?? 0));
  const inkCol = ink?.color ?? '#1B1611';
  // shade
  const occ = Math.min(0.45, Math.max(0, sh?.occlusion ?? 0.22));
  const fall = Math.min(0.3, Math.max(0, sh?.falloff ?? 0.12));
  const H = 700 * s;                                                 // figure height in px (RIG_HEIGHT)
  // top-light falloff: a point light above the head on a flat surface → N·L falls off toward the feet.
  // N·L at the head (≈ y − 0.93H) ≈ 0.89, at the feet ≈ 0.49 → mapped to 1 … (1 − fall).
  const lz = 0.72 * H, ly = y - 1.3 * H;
  const nlHead = lz / Math.hypot(0.37 * H, lz), nlFeet = lz / Math.hypot(1.3 * H, lz);
  const slope = fall / (nlHead - nlFeet), icpt = 1 - slope * nlHead;
  const band = Math.max(1.2, 3.6 * s);                               // ink edge band: thin lines whole, masses only their rim
  return (
    <g>
      <defs>
        <filter id={id} x="-12%" y="-10%" width="124%" height="120%" colorInterpolationFilters="sRGB">
          {/* --- ink mask: the rig's own outlines (alpha-weighted) --- */}
          <feColorMatrix in="SourceGraphic" type="matrix" values={inkMatrix} result="ink0" />
          <feComposite in="ink0" in2="SourceAlpha" operator="in" result="inkM" />
          <feMorphology in="inkM" operator="erode" radius={band} result="inkCore" />
          <feComposite in="inkM" in2="inkCore" operator="out" result="inkBand" />

          {/* --- colour holds (optional): lines take a darker, richer version of the colour next to them --- */}
          {ink && tint > 0 ? (
            <>
              <feComposite in="SourceGraphic" in2="inkBand" operator="out" result="holes" />
              <feGaussianBlur in="holes" stdDeviation={Math.max(1, 2.6 * s)} result="spread" />
              <feComponentTransfer in="spread" result="filled">
                <feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1" />
              </feComponentTransfer>
              <feColorMatrix in="filled" type="saturate" values="1.45" result="filledS" />
              <feComponentTransfer in="filledS" result="lineCol">
                <feFuncR type="linear" slope={0.42} /><feFuncG type="linear" slope={0.4} /><feFuncB type="linear" slope={0.4} />
              </feComponentTransfer>
              <feComposite in="lineCol" in2="inkBand" operator="in" result="tl0" />
              <feComponentTransfer in="tl0" result="tintLines"><feFuncA type="linear" slope={tint} /></feComponentTransfer>
              <feMerge result="body0"><feMergeNode in="SourceGraphic" /><feMergeNode in="tintLines" /></feMerge>
            </>
          ) : <feMerge result="body0"><feMergeNode in="SourceGraphic" /></feMerge>}

          {/* --- occlusion: each part's edge throws a soft shadow onto what lies behind it, away from the light --- */}
          {sh && occ > 0 ? (
            <>
              <feOffset in="inkBand" dx={away[0] * 5 * s} dy={away[1] * 5 * s + 3 * s} result="occOff" />
              <feGaussianBlur in="occOff" stdDeviation={Math.max(0.8, 4.2 * s)} result="occB" />
              <feComposite in="occB" in2="inkM" operator="out" result="occC" />
              <feFlood floodColor="#000000" floodOpacity={occ} />
              <feComposite in2="occC" operator="in" result="occD" />
              <feComposite in="occD" in2="SourceAlpha" operator="in" result="occIn" />
              <feMerge result="body1"><feMergeNode in="body0" /><feMergeNode in="occIn" /></feMerge>
            </>
          ) : <feMerge result="body1"><feMergeNode in="body0" /></feMerge>}

          {/* --- top-light falloff (brightness only) --- */}
          {sh && fall > 0 ? (
            <>
              <feDiffuseLighting in="SourceAlpha" surfaceScale={0} diffuseConstant={1} lightingColor="#ffffff" result="tl">
                <fePointLight x={x} y={ly} z={lz} />
              </feDiffuseLighting>
              <feComponentTransfer in="tl" result="tlMap">
                <feFuncR type="linear" slope={slope} intercept={icpt} /><feFuncG type="linear" slope={slope} intercept={icpt} /><feFuncB type="linear" slope={slope} intercept={icpt} />
              </feComponentTransfer>
              <feBlend in="body1" in2="tlMap" mode="multiply" result="body2a" />
              <feComposite in="body2a" in2="SourceAlpha" operator="in" result="body2" />
            </>
          ) : <feMerge result="body2"><feMergeNode in="body1" /></feMerge>}

          {/* --- silhouette weight: heavier outer contour, heaviest on the shadow side --- */}
          {ink && sil > 0 ? (
            <>
              <feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="table" tableValues="0 0 0 1 1" /></feComponentTransfer>
              <feMorphology in="solid" operator="dilate" radius={sil * (1 - bias * 0.5)} result="dil" />
              <feOffset in="dil" dx={away[0] * sil * bias} dy={away[1] * sil * bias} result="dilO" />
              <feMerge result="dilAll"><feMergeNode in="dil" /><feMergeNode in="dilO" /></feMerge>
              <feGaussianBlur in="dilAll" stdDeviation={Math.max(0.35, 0.5 * s)} result="dilS" />
              <feFlood floodColor={inkCol} />
              <feComposite in2="dilS" operator="in" result="contour" />
              <feMerge><feMergeNode in="contour" /><feMergeNode in="body2" /></feMerge>
            </>
          ) : <feMerge><feMergeNode in="body2" /></feMerge>}
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

/* ------------------------------------------------ 3: the finishing pass ------------------------------------------------ */
/** One grade = lift (offset) / gamma (exponent) / gain (amplitude) per channel R,G,B, then an S-curve, then saturation.
 *  edgeSat/edgeDim = the colour hierarchy at the frame edges; pool = the key-light pool colour + strength.
 *  Every preset is checked by tools/qa_skin_grade.py: skin hue moves ≤ 4°, saturation ≤ 10 %. */
export type ProGrade = {
  lift: [number, number, number];
  gamma: [number, number, number];
  gain: [number, number, number];
  contrast: number;
  sat: number;
  edgeSat: number;
  edgeDim: number;
  pool: string;
  poolAmt: number;
  label: string;
};
export const PRO_GRADES: Record<ProGradeName, ProGrade> = {
  clean:    {lift: [0, 0.004, 0.012],     gamma: [1, 1, 1],          gain: [1.0, 1.0, 0.99],   contrast: 0.22, sat: 1.04, edgeSat: 0.78, edgeDim: 0.95, pool: '#FFF1DC', poolAmt: 0.10, label: 'neutral, a touch of contrast and depth'},
  dawn:     {lift: [0.010, 0.008, 0.028], gamma: [0.98, 1, 1.01],    gain: [1.02, 1.0, 0.98],  contrast: 0.18, sat: 1.02, edgeSat: 0.76, edgeDim: 0.95, pool: '#FFD8C0', poolAmt: 0.13, label: 'hope: peach light, lavender darks'},
  noon:     {lift: [0, 0.006, 0.016],     gamma: [1, 1, 1],          gain: [1.01, 1.01, 1.0],  contrast: 0.26, sat: 1.0,  edgeSat: 0.80, edgeDim: 0.96, pool: '#FFFBEE', poolAmt: 0.08, label: 'exposure / judgment: white light, crisp'},
  golden:   {lift: [0.004, 0.004, 0.024], gamma: [0.98, 1, 1.02],    gain: [1.03, 1.0, 0.96],  contrast: 0.22, sat: 1.05, edgeSat: 0.74, edgeDim: 0.94, pool: '#FFD9A0', poolAmt: 0.14, label: 'warmth / revelation: amber light, teal-violet darks'},
  dusk:     {lift: [0.006, 0.004, 0.03],  gamma: [0.99, 1.01, 1.0],  gain: [1.02, 0.99, 0.97],  contrast: 0.24, sat: 1.03, edgeSat: 0.72, edgeDim: 0.93, pool: '#FFC59A', poolAmt: 0.12, label: 'ending / trial: rose light, blue-violet darks'},
  night:    {lift: [0, 0.008, 0.036],     gamma: [1.02, 1.0, 0.98],  gain: [0.99, 1.0, 1.0],   contrast: 0.20, sat: 0.98, edgeSat: 0.70, edgeDim: 0.92, pool: '#FFD49A', poolAmt: 0.12, label: 'mystery: deep blue darks, warm practicals'},
  lamp:     {lift: [0.002, 0.006, 0.028], gamma: [0.98, 1.0, 1.02],  gain: [1.03, 1.0, 0.96],  contrast: 0.24, sat: 1.04, edgeSat: 0.70, edgeDim: 0.92, pool: '#FFCB86', poolAmt: 0.15, label: 'lamplight study: warm pool, cool room'},
  storm:    {lift: [0, 0.008, 0.02],      gamma: [1.01, 1.0, 1.0],   gain: [0.99, 1.0, 1.0],   contrast: 0.26, sat: 0.94, edgeSat: 0.72, edgeDim: 0.92, pool: '#EEF2F0', poolAmt: 0.06, label: 'chaos: green-grey, hard contrast'},
  holy:     {lift: [0.008, 0.008, 0.02],  gamma: [0.98, 0.99, 1.0], gain: [1.02, 1.01, 0.98], contrast: 0.16, sat: 1.04, edgeSat: 0.78, edgeDim: 0.96, pool: '#FFF0C8', poolAmt: 0.16, label: 'divine light: luminous warm, soft darks'},
  grief:    {lift: [0, 0.006, 0.026],     gamma: [1.0, 1.0, 1.0],    gain: [0.99, 1.0, 1.0],   contrast: 0.18, sat: 0.92, edgeSat: 0.70, edgeDim: 0.92, pool: '#E8E4F0', poolAmt: 0.06, label: 'sorrow: muted, cool'},
  hellfire: {lift: [0, 0.004, 0.022],     gamma: [0.99, 1.0, 1.0],   gain: [1.02, 0.99, 0.97], contrast: 0.26, sat: 1.0,  edgeSat: 0.74, edgeDim: 0.92, pool: '#FFB070', poolAmt: 0.10, label: 'fire in darkness: hot lights, near-black blue darks'},
};
/** old SceneWrapper grade names → the matching pro grade (used when ProLook's grade is 'auto') */
export const GRADE_AUTO: Record<GradeName, ProGradeName> = {
  neutral: 'clean', revelation: 'golden', covenant: 'lamp', exile: 'night', trial: 'dusk', grief: 'grief',
};

const sCurve = (c: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 16; i++) { const x = i / 16; const s = x * x * (3 - 2 * x); pts.push(((1 - c) * x + c * s).toFixed(4)); }
  return pts.join(' ');
};

export type ResolvedFinish = {grade: ProGrade; name: ProGradeName; focus: [number, number]; hierarchy: number; pool: number};
/** what SceneWrapper should do for this scene (null = Pro Look finish off) */
export const resolveFinish = (pro: ProLookSettings | null, sceneGrade: GradeName): ResolvedFinish | null => {
  if (!pro?.finish) return null;
  const f = pro.finish;
  const name: ProGradeName = !f.grade || f.grade === 'auto' ? pro.gradeMap[sceneGrade] ?? GRADE_AUTO[sceneGrade] : f.grade;
  return {grade: PRO_GRADES[name], name, focus: f.focus ?? [0.5, 0.42], hierarchy: f.hierarchy ?? 1, pool: f.pool ?? 1};
};

/** The colour-grade filter definition (an invisible <svg>); reference it with CSS `filter: url(#id)` on the picture. */
export const ProGradeDefs: React.FC<{id: string; grade: ProGrade}> = ({id, grade: g}) => {
  const tab = sCurve(g.contrast);
  return (
    <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer result="lgg">
          <feFuncR type="gamma" amplitude={g.gain[0]} exponent={g.gamma[0]} offset={g.lift[0]} />
          <feFuncG type="gamma" amplitude={g.gain[1]} exponent={g.gamma[1]} offset={g.lift[1]} />
          <feFuncB type="gamma" amplitude={g.gain[2]} exponent={g.gamma[2]} offset={g.lift[2]} />
        </feComponentTransfer>
        <feComponentTransfer result="sc">
          <feFuncR type="table" tableValues={tab} /><feFuncG type="table" tableValues={tab} /><feFuncB type="table" tableValues={tab} />
        </feComponentTransfer>
        <feColorMatrix type="saturate" values={g.sat.toFixed(3)} />
      </filter>
    </svg>
  );
};

/** Overlays drawn over the graded picture (inside SceneWrapper, under vignette + grain): the key-light pool and the
 *  colour hierarchy (edges lose saturation + a little brightness, the focal area keeps everything). */
export const ProFinishOverlay: React.FC<{fin: ResolvedFinish; light: SceneLight}> = ({fin, light}) => {
  const g = fin.grade;
  const [fx, fy] = fin.focus;
  const at = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
  const edgeSat = 1 - (1 - g.edgeSat) * fin.hierarchy, edgeDim = 1 - (1 - g.edgeDim) * fin.hierarchy;
  const mask = `radial-gradient(ellipse 62% 44% at ${at}, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,1) 100%)`;
  // the pool takes the scene light's hue, lifted toward the grade's pool colour
  const poolA = g.poolAmt * fin.pool;
  return (
    <>
      {poolA > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'soft-light', opacity: poolA,
          background: `radial-gradient(ellipse 48% 34% at ${at}, ${g.pool} 0%, ${light.color}88 45%, rgba(0,0,0,0) 100%)`}} />
      )}
      {fin.hierarchy > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `saturate(${edgeSat.toFixed(3)}) brightness(${edgeDim.toFixed(3)})`,
          WebkitBackdropFilter: `saturate(${edgeSat.toFixed(3)}) brightness(${edgeDim.toFixed(3)})`, WebkitMaskImage: mask, maskImage: mask}} />
      )}
    </>
  );
};
