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

/** GROWN FACE (look stage 1, 2026-12-25; opt-in through the style context: `faceLook: 'grown'`, which the rig applies to every
 *  adult by itself, so a new video's cast needs no extra call). It is `adultFace` at a gentler strength plus two cues the
 *  research names and the rig did not use: brows NEARER the eyes (a wide gap between eye and brow reads young) and eyes set a
 *  little closer. Kept level and relaxed: maturity from the face's build, never from an angry brow.
 *  WHO GETS WHAT: a bearded man = drawn nose, jaw shade behind the beard; a man with no beard = drawn nose and a clear jaw (a
 *  beardless young man must not read as a child); a woman (long hair, a braid, a bun or a veil and no beard) = the soft
 *  version: her small nose stays, a light jaw, some blush left. `face.mature` on a look says how much (default 1; 0 = none).
 *  The eye STYLE never changes. Numbers were chosen on the sheet `LookStage1Sheet` (pages 2 and 5). */
export const GROWN_FACE = {eyes: 0.09, eyesSoft: 0.06, browDrop: 7, browDropSoft: 4, eyeGap: 2.5, eyeGapSoft: 1.2, long: 0.045, longSoft: 0.025, blushSoft: 0.62} as const;
const isWomanLook = (l: Look): boolean => (!l.beard || l.beard === 'none') && (l.hairStyle === 'womanLong' || l.hairStyle === 'braid' || l.hairStyle === 'bun' || l.head === 'mantle');
export function grownFace<L extends Look>(look: L): L {
  const f = look.face ?? {}, k = Math.max(0, Math.min(1, f.mature ?? 1));
  if (k <= 0) return look;
  const soft = isWomanLook(look), bearded = look.beard !== undefined && look.beard !== 'none', G = GROWN_FACE;
  return {...look, face: {...f,
    eyeScale: (f.eyeScale ?? 1) * (1 - (soft ? G.eyesSoft : G.eyes) * k),
    eyeGap: (f.eyeGap ?? 50) - (soft ? G.eyeGapSoft : G.eyeGap) * k,
    // deep-set eyes already carry a heavy lid: less drop, or the man looks stern
    browY: (f.browY ?? 0) + (soft ? G.browDropSoft : f.eyeShape === 'deep' ? G.browDrop * 0.55 : G.browDrop) * k,
    // a beard hides the chin, so a longer head would only show as a sliver of outline past the beard's edge
    long: bearded ? f.long : (f.long ?? 1) * (1 + (soft ? G.longSoft : G.long) * k),
    blush: (f.blush ?? 1) * (soft ? 1 - (1 - G.blushSoft) * k : 1 - k),
    // a woman keeps her whole smile (a blind check: with less of it she lost her warmth)
    smile: (f.smile ?? 1) * (soft ? 1 : 1 - 0.25 * k),
    nose: soft || k < 0.5 ? f.nose : f.nose === undefined || f.nose === 'dot' || f.nose === 'button' ? 'long' : f.nose,
    // (a man with no beard had 0.75: at that strength the shade under the cheek read as a smudge with a straight edge)
    jaw: Math.max(f.jaw ?? 0, (soft ? 0.3 : 0.5) * k),
  }} as L;
}

/* ===================== CHILDREN AND PER-PERSON SIZE (Ultra T08, 2026-12-19, opt-in) =====================
   A child is not a small adult: the head is bigger against the body, the face rounder, the neck shorter, the shoulders
   narrower. Real head-counts and heights by age (growth charts and figure-drawing canons, rounded):
       age  1: 4 heads, 44 % of adult height     age  8: 6 heads, 75 %
       age  4: 5 heads, 60 %                     age 12: 7 heads, 88 %
       age  6: 5.5 heads, 68 %                   age 16+: 7.5 heads, 100 %
   Our adults are stylised (2.44 heads), so a child's head-count is the adult bundle's, shrunk by (real / 7.5)^0.55: the same
   ORDER of difference without turning a four-year-old into a bobble-head. Height uses the real ratio. */
const AGE_TABLE: [number, number, number][] = [[1, 4.0, 0.44], [2, 4.4, 0.51], [4, 5.0, 0.6], [6, 5.5, 0.68], [8, 6.0, 0.75], [10, 6.5, 0.81], [12, 7.0, 0.88], [14, 7.3, 0.95], [17, 7.5, 1]];
function ageRow(age: number): {heads: number; height: number} {
  const a = Math.max(1, Math.min(17, age));
  for (let i = 1; i < AGE_TABLE.length; i++) {
    const [a0, h0, s0] = AGE_TABLE[i - 1], [a1, h1, s1] = AGE_TABLE[i];
    if (a <= a1) { const u = (a - a0) / (a1 - a0); return {heads: h0 + (h1 - h0) * u, height: s0 + (s1 - s0) * u}; }
  }
  return {heads: 7.5, height: 1};
}
/** the youngest age the cast helper treats as an adult body */
export const ADULT_AGE = 16;

/** The bundle for a child of `age` years (1–15), built on the adult bundle in use (`base`, default storybook). */
export function childProportion(age: number, base: Proportion = PROPORTIONS.storybook): Proportion {
  const r = ageRow(age), y = Math.max(0, Math.min(1, (ADULT_AGE - age) / 13));            // 1 = toddler … 0 = grown
  const baseHeads = measure(base).heads, heads = baseHeads * Math.pow(r.heads / 7.5, 0.55);
  const bs = base.headStretch ?? STORY.headStretch, neck = (base.neck ?? STORY.neck) * (1 - 0.45 * y);
  const headStretch: [number, number] = [bs[0] + (0.96 - bs[0]) * 0.7 * y, bs[1] + (1.04 - bs[1]) * 0.7 * y];
  const headScale = (CHIN + neck) / (HEAD_D * headStretch[1] * (heads - 1));
  const p: Proportion = {name: `child${Math.round(age)}`, headScale, headStretch, neck,
    build: (base.build ?? 1) * (1 - 0.12 * y), limb: (base.limb ?? 1) * (1 - 0.1 * y), hand: (base.hand ?? 1) * (1 - 0.06 * y), foot: (base.foot ?? 1) * (1 - 0.04 * y)};
  return {...p, fit: (r.height * STORY_H) / heightOf(p)};
}

/** One person's own body inside the bundle in use: age (a child under 16), height against the average adult (0.9–1.12),
 *  face width (0.92 narrow … 1.08 broad). Returns `base` itself when nothing is asked, so nothing changes. */
export function personProportion(base: Proportion | undefined, o: {age?: number; heightK?: number; headW?: number} = {}): Proportion | undefined {
  const child = o.age !== undefined && o.age < ADULT_AGE;
  if (!child && (o.heightK ?? 1) === 1 && (o.headW ?? 1) === 1) return base;
  const b: Proportion = child ? childProportion(o.age as number, base ?? PROPORTIONS.storybook) : {...(base ?? {})};
  const hs = b.headStretch ?? STORY.headStretch;
  return {...b, fit: (b.fit ?? 1) * (o.heightK ?? 1), headStretch: [hs[0] * (o.headW ?? 1), hs[1]]};
}

/** How big this person is drawn against the standard figure (1 = the average adult; a child of four is about 0.6).
 *  Walk planning needs it: a short person has short legs, so plan their route with `legU: 236 * figureFit({age})`. */
export function figureFit(o: {age?: number; heightK?: number} = {}, base?: Proportion): number {
  return personProportion(base, o)?.fit ?? 1;
}

/** A CHILD'S FACE on any look: bigger eyes, round cheeks with blush, a button nose, light brows, no lines, no facial hair. */
export function childFace<L extends Look>(look: L, age: number, o: {girl?: boolean} = {}): L {
  const y = Math.max(0, Math.min(1, (ADULT_AGE - age) / 13)), f = look.face ?? {};
  return {...look, beard: 'none', face: {...f, eyeScale: (f.eyeScale ?? 1) * (1 + 0.1 * y), blush: Math.max(f.blush ?? 0, 0.5 + 0.4 * y), nose: 'button',
    brow: (f.brow ?? 1) * (1 - 0.18 * y), long: (f.long ?? 1) * (1 - 0.04 * y), stache: undefined, lines: false, hollow: false, hollowSoft: false, jaw: 0, age: undefined,
    clean: undefined, ...(o.girl ? {lashes: 0.7} : {})}} as L;
}
