/* PROPORTIONS + ADULT FACE (Ultra T07, 2026-12-19) — opt-in, waiting for the owner's pick. Nothing here is on by default.

   WHY. The storybook figure is 2.4 heads tall. In cartoon design a figure of 3 heads or fewer reads as a child or a toy and
   a figure reads as grown-up from about 5 heads; real adults are about 7.5. A round face with big eyes, a small nose and
   rosy cheeks is the "baby schema" (Lorenz; Glocker et al. 2009): viewers read it as young. Serious stories (the cross, a
   martyr, a king's judgment) need people who read as adults WITHOUT losing the storybook look.

   WHAT. (1) `PROPORTIONS`: bundles that change the head against the body, the neck, shoulder width, arm thickness, hand and
   foot size TOGETHER, with `fit` so the figure stands exactly as tall as before (scenes keep their layout).
   (2) `adultFace(look)`: smaller eyes, no blush, a longer face, a defined nose, a jaw shade. The storybook eye style stays.

   Use:  <LampstandStyle proportion="grown"> … <LampRig look={adultFace(lampLook(PETER))} …/>
   Sheet: composition `ProportionTest`. Measurements: `measure(preset)` (400 rig units = 1 m). */
import type {Look, Proportion} from './Person';

/** storybook head: radius 125, drawn ×headScale, stretched [w, h]; chin at y −420 − neck; feet at y 0 */
const HEAD_D = 250, CHIN = 420, STORY = {headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], neck: 24};
const heightOf = (p: Proportion) => CHIN + (p.neck ?? STORY.neck) + HEAD_D * (p.headScale ?? STORY.headScale) * (p.headStretch ?? STORY.headStretch)[1];
const STORY_H = heightOf({});

/** Build a bundle for a figure `heads` tall (the storybook figure is 2.44). Everything else follows from that one number. */
export function proportionFor(heads: number, name?: string): Proportion {
  const k = Math.max(0, Math.min(1, (heads - 2.44) / (3.7 - 2.44)));         // 0 = storybook … 1 = the tallest preset
  const neck = 24 + 12 * k, headStretch: [number, number] = [0.9 - 0.02 * k, 1.1 + 0.02 * k];
  const headScale = (CHIN + neck) / (HEAD_D * headStretch[1] * (heads - 1));
  const p: Proportion = {name, headScale, headStretch, neck, build: 1 - 0.2 * k, limb: 1 - 0.22 * k, hand: 1 - 0.12 * k, foot: 1 - 0.12 * k};
  return {...p, fit: STORY_H / heightOf(p)};
}

export const PROPORTIONS = {
  /** today's look: 2.4 heads */
  storybook: {name: 'storybook', fit: 1} as Proportion,
  /** a small step: 2.8 heads. Still clearly the storybook cast, a little less toy-like. */
  grown: proportionFor(2.8, 'grown'),
  /** 3.2 heads: reads as an adult next to a child; faces are about 15 % smaller on screen at the same figure height */
  adult: proportionFor(3.2, 'adult'),
  /** 3.7 heads: the most grown-up the rig holds; head lines get visibly thinner than body lines */
  tall: proportionFor(3.7, 'tall'),
} as const;
export type ProportionName = keyof typeof PROPORTIONS;
export const proportionOf = (p?: ProportionName | Proportion | null): Proportion | undefined => (p ? (typeof p === 'string' ? PROPORTIONS[p] : p) : undefined);

/** What a bundle measures, after `fit` (so every figure stands 752 units = 1.88 m at 400 units per metre). */
export function measure(p: Proportion = {}) {
  const fit = p.fit ?? 1, hs = p.headScale ?? STORY.headScale, st = p.headStretch ?? STORY.headStretch;
  const headH = HEAD_D * hs * st[1] * fit, headW = HEAD_D * hs * st[0] * fit, height = heightOf(p) * fit;
  const shoulders = (2 * 94 * (p.build ?? 1) + 2 * 22 * (p.limb ?? 1)) * fit;          // across the outside of both upper arms
  const hand = 72 * 1.15 * (p.hand ?? 1) * fit;
  return {heads: height / headH, height, headH, headW, shoulders, shouldersPerHead: shoulders / headW, hand, handPerHead: hand / headH,
    /** how big the FACE is on screen against today's (1 = same) */
    faceSize: (hs * fit) / STORY.headScale, metres: height / 400};
}

/** ADULT FACE (opt-in): the same person, read as a grown man or woman. `k` 0..1 = how far (default 1). `soft` (women, youths):
 *  keeps the small nose and uses a lighter jaw. The eye STYLE is untouched (storybook eyes), only their size. */
export function adultFace<L extends Look>(look: L, o: {k?: number; soft?: boolean} = {}): L {
  const k = o.k ?? 1, f = look.face ?? {};
  const bearded = look.beard !== undefined && look.beard !== 'none';
  return {...look, face: {...f,
    eyeScale: (f.eyeScale ?? 1) * (1 - 0.14 * k),
    blush: (f.blush ?? 1) * (1 - k),
    long: (f.long ?? 1) * (1 + (o.soft ? 0.03 : 0.05) * k),
    brow: (f.brow ?? 1) * (1 + 0.08 * k),
    smile: (f.smile ?? 1) * (1 - 0.3 * k),
    nose: o.soft || k < 0.5 ? f.nose : f.nose === undefined || f.nose === 'dot' || f.nose === 'button' ? 'long' : f.nose,
    jaw: Math.max(f.jaw ?? 0, (o.soft ? 0.4 : bearded ? 0.5 : 0.7) * k),
  }} as L;
}
