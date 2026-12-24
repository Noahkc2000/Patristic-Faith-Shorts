/* PRO LOOK — the "top-channel" art-style finishing layer (2026-12-16; skill .claude/skills/pro-look/, owner summary
   docs/research/PRO_LOOK.md). Everything here is OPT-IN: nothing changes unless a scene (or a whole video) is wrapped in
   <ProLook>. Old videos render pixel-identical.

   What it adds (research: pro-look/references/RESEARCH.md):
   1. PRO INK (characters) — line weight that varies like a professional inker's: the OUTER silhouette is heavier than the
      interior lines (Hertzmann: silhouette strokes much thicker than interior strokes), and heavier still on the side AWAY
      from the light (strokes thicker on the underside / shadow side). Optional "colour holds": interior lines tinted toward
      the colour they sit on (anime / Hilda-style softer lines) — off by default.
   2. PRO SHADE (characters) — Klaus-style designed light passes, BRIGHTNESS ONLY (skin hue never moves):
      • cel shadow per part: the rig's ink lines cut the figure into parts (head, arm, sleeve, robe panel); each part gets
        its own two-tone shadow side away from the key light — the designed 2-tone "shadow shape" of pro 2D;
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
   QA: composition `ProLookCompare` (BEFORE | AFTER of real scenes).

   2026-12-24 (top-tier people upgrade), two corrections after the look was seen inside finished shots:
   - SEE-THROUGH PIXELS ARE LEFT ALONE. The rig draws a faint ground ellipse (18 % solid) inside the figure. The filter read
     it as ink and as a body part: its two "multiply" steps used a blend that LIGHTENS a see-through pixel, so the ellipse
     came out as a pale plate, and the outline step drew a dark rim round it. Now a pixel counts as body only when it is
     at least a fifth solid, and the two multiply steps are exact (colour times map, the pixel's own transparency kept).
     A fully solid pixel gets the same value as before.
   - `ink.crisp` + `PRO_LOOK_CRISP`: the heavier outline without the soft band (see ProInkOpts.crisp), and without the shading,
     which doubles the light plan's own shading (numbers at PRO_LOOK_CRISP). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {GradeName, SceneLight} from './SceneWrapper';

/* ------------------------------------------------ settings ------------------------------------------------ */
export type ProInkOpts = {
  /** extra silhouette weight on the shadow side in rig units (× the character's scale); 0 = off. Default 6 → the outer line
   *  on the shadow side ≈ 1.6× the interior lines, tapering to the normal weight on the sides */
  silhouette?: number;
  /** how much of that extra weight is pushed to the side away from the light (0 = even all round, 1 = all on the shadow side, default) */
  bias?: number;
  /** colour holds: interior lines tinted toward the colour under them (0 = pure ink … 1 = fully tinted). Default 0 */
  tint?: number;
  color?: string;
  /** CRISP (2026-12-24, opt-in): the extra weight is a hard-edged part of the line, not a soft band: its edge keeps the
   *  drawing's own sharpness at every size instead of a blur that grows with the figure. Use it with a small `silhouette`
   *  (about 4; see PRO_LOOK_CRISP). Why: on a close head the first version (6 units, blurred) read as a dark glow OUTSIDE the line, and the
   *  crisp line of the channel's look seemed out of focus. Default false = the band as first built. */
  crisp?: boolean;
};
export type ProShadeOpts = {
  /** occlusion shadow strength (0–0.4). Default 0.22 */
  occlusion?: number;
  /** top-light falloff: how much darker the feet are than the head (0–0.25). Default 0.12 */
  falloff?: number;
  /** CEL SHADOW per part: how dark the shadow side of each part (head, arm, sleeve, robe panel…) gets, as a brightness
   *  multiplier step (0 = off, 0.18 default = shadow side at 82 %). The parts are found from the rig's own ink lines. */
  cel?: number;
  /** softness of the cel step (0.02 = crisp, 0.12 = soft). Default 0.05 */
  celSoft?: number;
  /** FACE ZONE: how much of the cel shadow + occlusion is kept on the head (0 = none … 1 = all). Default 0.2 — small
   *  face lines (brows, eyes) would otherwise throw blotchy shadows that read as bruises or dirt on a face */
  face?: number;
  /** head centre above the feet in rig units (the storybook head ≈ 560) */
  headY?: number;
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
/** PRO LOOK, THE OUTER LINE ALONE (2026-12-24; waits for the owner's yes like Pro Look itself): a heavier line round the outside
 *  of each figure, hard-edged, and NOTHING else: no shading passes, no whole-frame finish. `<ProLook {...PRO_LOOK_CRISP}>…</ProLook>`
 *  WHY NO SHADING: every new video lights its figures with the light plan (`<Lit>`, approved 2026-12-20). Pro Look's own cel shadow,
 *  occlusion and falloff then shade the figure a SECOND time. Measured inside two finished shots of the furnace: the full shading
 *  darkens 31 % and 44 % of the frame by a median of 8 % and leaves soft patches on a close face; a light setting (cel 0, falloff
 *  0.06, occlusion 0.22) still dulls close robes and beards by about 5 %. The line alone changes about 1 % of the frame.
 *  Weight 4: 2.5 cannot be seen at phone size, 6 reads heavy round a close head. */
export const PRO_LOOK_CRISP: {ink: ProInkOpts; shade: false; finish: false} = {ink: {silhouette: 4, crisp: true}, shade: false, finish: false};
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
  const sil = (ink?.silhouette ?? 6) * s;
  const bias = Math.min(1, Math.max(0, ink?.bias ?? 1));
  const tint = Math.min(1, Math.max(0, ink?.tint ?? 0));
  const inkCol = ink?.color ?? '#1B1611';
  // shade
  const occ = Math.min(0.45, Math.max(0, sh?.occlusion ?? 0.22));
  const fall = Math.min(0.3, Math.max(0, sh?.falloff ?? 0.12));
  const cel = Math.min(0.4, Math.max(0, sh?.cel ?? 0.18));
  const celSoft = Math.min(0.2, Math.max(0.01, sh?.celSoft ?? 0.05));
  const faceKeep = Math.min(1, Math.max(0, sh?.face ?? 0.2));
  const hy = y - (sh?.headY ?? 560) * s, hz = 200 * s;       // head-zone "lamp": N·L = hz / dist → 1 at the head centre
  const fz = (v: number) => Math.min(1, Math.max(0, (v - 0.62) / (0.8 - 0.62)));   // N·L → zone weight (d ≲ 150·s full)
  const zoneTab = Array.from({length: 21}, (_, i) => (fz(i / 20) * (1 - faceKeep)).toFixed(3)).join(' ');
  // cel ramp: diffuse value v (flat = sin 40° ≈ 0.64) → 1 in the light, (1 − cel) past the terminator at v ≈ 0.5
  const celTab = Array.from({length: 41}, (_, i) => {
    const v = i / 40, u = Math.min(1, Math.max(0, (v - (0.5 - celSoft)) / (2 * celSoft)));
    return (1 - cel * (1 - u * u * (3 - 2 * u))).toFixed(3);
  }).join(' ');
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
          {/* --- what counts as BODY: a pixel at least a fifth solid (the faint ground ellipse and other see-through marks do not) --- */}
          <feComponentTransfer in="SourceAlpha" result="bodyA"><feFuncA type="table" tableValues="0 0 0.25 0.5 0.75 1" /></feComponentTransfer>
          {/* --- ink mask: the rig's own outlines (alpha-weighted) --- */}
          <feColorMatrix in="SourceGraphic" type="matrix" values={inkMatrix} result="ink0" />
          <feComposite in="ink0" in2="bodyA" operator="in" result="inkM" />
          <feMorphology in="inkM" operator="erode" radius={band} result="inkCore" />
          <feComposite in="inkM" in2="inkCore" operator="out" result="inkBand" />
          {/* thick lines only (the outlines between parts, ≥ ~5 px at scale 1): an "opening" drops thin face/fold lines */}
          <feMorphology in="inkM" operator="erode" radius={Math.max(0.8, 2.6 * s)} result="inkE" />
          <feMorphology in="inkE" operator="dilate" radius={Math.max(0.8, 2.6 * s)} result="inkThick" />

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

          {/* --- face zone (grey, 1 = protect): a point light just above the head centre gives a radial falloff --- */}
          {sh && faceKeep < 1 ? (
            <>
              <feDiffuseLighting in="SourceAlpha" surfaceScale={0} diffuseConstant={1} lightingColor="#ffffff" result="hz0">
                <fePointLight x={x} y={hy} z={hz} />
              </feDiffuseLighting>
              <feComponentTransfer in="hz0" result="zone">
                <feFuncR type="table" tableValues={zoneTab} /><feFuncG type="table" tableValues={zoneTab} /><feFuncB type="table" tableValues={zoneTab} />
              </feComponentTransfer>
              <feColorMatrix in="zone" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 0 1" result="keepA" />
            </>
          ) : (<><feFlood floodColor="#000000" result="zone" /><feFlood floodColor="#000000" floodOpacity={1} result="keepA" /></>)}

          {/* --- cel shadow per PART: the ink lines cut the figure into parts; each part becomes its own soft bump, lit
                from the key direction, and stepped into light / shadow (brightness only — skin hue never moves) --- */}
          {sh && cel > 0 ? (
            <>
              <feComposite in="bodyA" in2="inkThick" operator="out" result="parts" />
              <feGaussianBlur in="parts" stdDeviation={Math.max(1.5, 7 * s)} result="partsB" />
              <feDiffuseLighting in="partsB" surfaceScale={Math.max(2, 14 * s)} diffuseConstant={1} lightingColor="#ffffff" result="pl">
                <feDistantLight azimuth={-light.angle} elevation={40} />
              </feDiffuseLighting>
              <feComponentTransfer in="pl" result="celMap">
                <feFuncR type="table" tableValues={celTab} /><feFuncG type="table" tableValues={celTab} /><feFuncB type="table" tableValues={celTab} />
              </feComponentTransfer>
              <feComposite in="celMap" in2="zone" operator="arithmetic" k1={-1} k2={1} k3={1} k4={0} result="celMapZ" />
              <feComposite in="body0" in2="celMapZ" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="bodyC" />
            </>
          ) : <feMerge result="bodyC"><feMergeNode in="body0" /></feMerge>}

          {/* --- occlusion: each part's edge throws a soft shadow onto what lies behind it, away from the light --- */}
          {sh && occ > 0 ? (
            <>
              <feOffset in="inkThick" dx={away[0] * 5 * s} dy={away[1] * 5 * s + 3 * s} result="occOff" />
              <feGaussianBlur in="occOff" stdDeviation={Math.max(0.8, 4.2 * s)} result="occB" />
              <feComposite in="occB" in2="inkM" operator="out" result="occC" />
              <feFlood floodColor="#000000" floodOpacity={occ} />
              <feComposite in2="occC" operator="in" result="occD" />
              <feComposite in="occD" in2="keepA" operator="in" result="occK" />
              <feComposite in="occK" in2="bodyA" operator="in" result="occIn" />
              <feMerge result="body1"><feMergeNode in="bodyC" /><feMergeNode in="occIn" /></feMerge>
            </>
          ) : <feMerge result="body1"><feMergeNode in="bodyC" /></feMerge>}

          {/* --- top-light falloff (brightness only) --- */}
          {sh && fall > 0 ? (
            <>
              <feDiffuseLighting in="SourceAlpha" surfaceScale={0} diffuseConstant={1} lightingColor="#ffffff" result="tl">
                <fePointLight x={x} y={ly} z={lz} />
              </feDiffuseLighting>
              <feComponentTransfer in="tl" result="tlMap">
                <feFuncR type="linear" slope={slope} intercept={icpt} /><feFuncG type="linear" slope={slope} intercept={icpt} /><feFuncB type="linear" slope={slope} intercept={icpt} />
              </feComponentTransfer>
              <feComposite in="body1" in2="tlMap" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="body2" />
            </>
          ) : <feMerge result="body2"><feMergeNode in="body1" /></feMerge>}

          {/* --- silhouette weight: heavier outer contour, heaviest on the shadow side --- */}
          {ink && sil > 0 ? (
            <>
              <feComponentTransfer in="bodyA" result="solid"><feFuncA type="table" tableValues={ink.crisp ? '0 1' : '0 0.6 1 1 1 1 1 1'} /></feComponentTransfer>
              {/* a crescent: the solid silhouette pushed AWAY from the light by `sil` and laid under the body → the extra
                  weight is full on the shadow side and tapers to nothing at the sides; the lit side keeps its rim */}
              <feOffset in="solid" dx={away[0] * sil} dy={away[1] * sil} result="dilO" />
              {bias < 1 ? <feMorphology in="solid" operator="dilate" radius={sil * (1 - bias) * 0.5} result="dil" /> : <feMerge result="dil"><feMergeNode in="solid" /></feMerge>}
              <feMerge result="dilAll"><feMergeNode in="dil" /><feMergeNode in="dilO" /></feMerge>
              <feGaussianBlur in="dilAll" stdDeviation={ink.crisp ? 0.3 : Math.max(0.35, 0.5 * s)} result="dilS" />
              <feFlood floodColor={inkCol} />
              <feComposite in2="dilS" operator="in" result="contour" />
              {/* drawn ON TOP of the body, minus a copy of the body shifted TOWARD the light: the result is the outside
                  crescent PLUS the outer edge of the body on the shadow side, so the new weight and the rig's own outline
                  read as ONE line (no light gap from anti-aliasing, rim or light-wrap rings); the lit side is untouched */}
              <feComponentTransfer in="bodyA" result="solidHard"><feFuncA type="table" tableValues="0 1 1 1 1 1 1 1" /></feComponentTransfer>
              <feOffset in="solidHard" dx={-away[0] * Math.max(0.8, 2.6 * s)} dy={-away[1] * Math.max(0.8, 2.6 * s)} result="towardL" />
              <feComposite in="contour" in2="towardL" operator="out" result="contourTop" />
              <feMerge><feMergeNode in="body2" /><feMergeNode in="contourTop" /></feMerge>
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
  clean:    {lift: [0, 0.002, 0.008],     gamma: [1, 1, 1],          gain: [1.0, 1.0, 0.995],  contrast: 0.14, sat: 1.0,  edgeSat: 0.73, edgeDim: 0.985, pool: '#FFF1DC', poolAmt: 0.10, label: 'neutral, a touch of contrast and depth'},
  dawn:     {lift: [0.004, 0.003, 0.010], gamma: [1, 1, 1],          gain: [1.01, 1.0, 0.99],  contrast: 0.12, sat: 0.98, edgeSat: 0.73, edgeDim: 0.985, pool: '#FFE2CC', poolAmt: 0.10, label: 'hope: peach light, lavender darks'},
  noon:     {lift: [0, 0.002, 0.008],     gamma: [1, 1, 1],          gain: [1.0, 1.0, 1.0],    contrast: 0.16, sat: 0.99, edgeSat: 0.75, edgeDim: 0.99, pool: '#FFFBEE', poolAmt: 0.08, label: 'exposure / judgment: white light, crisp'},
  golden:   {lift: [0.002, 0.002, 0.010], gamma: [1, 1, 1],          gain: [1.012, 1.0, 0.985], contrast: 0.13, sat: 0.98, edgeSat: 0.71, edgeDim: 0.985, pool: '#FFE3B8', poolAmt: 0.11, label: 'warmth / revelation: amber light, cooler darks'},
  dusk:     {lift: [0.002, 0.002, 0.012], gamma: [1, 1, 1],          gain: [1.008, 0.998, 0.99], contrast: 0.13, sat: 0.98, edgeSat: 0.69, edgeDim: 0.98, pool: '#FFD9BC', poolAmt: 0.10, label: 'ending / trial: rose light, blue-violet darks'},
  night:    {lift: [0, 0.003, 0.014],     gamma: [1, 1, 1],          gain: [0.995, 1.0, 1.0],  contrast: 0.12, sat: 0.98, edgeSat: 0.67, edgeDim: 0.98, pool: '#FFE0B4', poolAmt: 0.10, label: 'mystery: deep blue darks, warm practicals'},
  lamp:     {lift: [0.002, 0.002, 0.010], gamma: [1, 1, 1],          gain: [1.012, 1.0, 0.985], contrast: 0.14, sat: 0.98, edgeSat: 0.67, edgeDim: 0.98, pool: '#FFD9A6', poolAmt: 0.12, label: 'lamplight study: warm pool, cool room'},
  storm:    {lift: [0, 0.003, 0.008],     gamma: [1, 1, 1],          gain: [0.995, 1.0, 1.0],  contrast: 0.16, sat: 0.94, edgeSat: 0.69, edgeDim: 0.98, pool: '#EEF2F0', poolAmt: 0.06, label: 'chaos: green-grey, hard contrast'},
  holy:     {lift: [0.004, 0.004, 0.008], gamma: [1, 1, 1],          gain: [1.008, 1.004, 0.995], contrast: 0.10, sat: 0.99, edgeSat: 0.75, edgeDim: 0.99, pool: '#FFF4DA', poolAmt: 0.14, label: 'divine light: luminous warm, soft darks'},
  grief:    {lift: [0, 0.002, 0.012],     gamma: [1, 1, 1],          gain: [0.995, 1.0, 1.0],  contrast: 0.12, sat: 0.95, edgeSat: 0.67, edgeDim: 0.98, pool: '#ECE8F2', poolAmt: 0.06, label: 'sorrow: muted, cool'},
  hellfire: {lift: [0, 0.002, 0.010],     gamma: [1, 1, 1],          gain: [1.01, 0.998, 0.99], contrast: 0.13, sat: 0.96, edgeSat: 0.71, edgeDim: 0.98, pool: '#FFC898', poolAmt: 0.09, label: 'fire in darkness: hot lights, near-black blue darks'},
};
/** saturation boost at the focal centre (skin-checked together with the grades by tools/qa_skin_grade.py) */
export const PRO_CENTRE_SAT = 1.04;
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
  const mask = `radial-gradient(ellipse 62% 44% at ${at}, rgba(0,0,0,0) 24%, rgba(0,0,0,0.6) 62%, rgba(0,0,0,1) 92%)`;
  // the focal area gains a little colour (vibrance) while the edges lose some: the subject is the most colourful thing
  const centreSat = 1 + (PRO_CENTRE_SAT - 1) * fin.hierarchy;
  const centreMask = `radial-gradient(ellipse 46% 32% at ${at}, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 55%, rgba(0,0,0,0) 100%)`;
  // the pool takes the scene light's hue, lifted toward the grade's pool colour
  const poolA = g.poolAmt * fin.pool;
  return (
    <>
      {poolA > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'soft-light', opacity: poolA,
          background: `radial-gradient(ellipse 48% 34% at ${at}, ${g.pool} 0%, ${light.color}88 45%, rgba(0,0,0,0) 100%)`}} />
      )}
      {fin.hierarchy > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `saturate(${centreSat.toFixed(3)})`, WebkitBackdropFilter: `saturate(${centreSat.toFixed(3)})`,
          WebkitMaskImage: centreMask, maskImage: centreMask}} />
      )}
      {fin.hierarchy > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `saturate(${edgeSat.toFixed(3)}) brightness(${edgeDim.toFixed(3)})`,
          WebkitBackdropFilter: `saturate(${edgeSat.toFixed(3)}) brightness(${edgeDim.toFixed(3)})`, WebkitMaskImage: mask, maskImage: mask}} />
      )}
    </>
  );
};
