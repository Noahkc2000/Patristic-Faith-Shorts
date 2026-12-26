import React, {useId} from 'react';
import {RealShortFront, RealBobFront, RealBobBehind, RealNazareneFront, RealNazEvenLock} from './RealHair';
import {grownFace} from './Proportions';
import {C} from '../theme';
import {plantedStride} from '../engine/PhysicsEngine';
import {drawTrueHand, poseAt, trueKind, viewAxis, fingersAcross, palmFacing, HandOpts, AnyHandKind} from './HandModel';
import {probeOn, probeTag, RigProbeMarks} from '../engine/qa/RigProbe';
import {spineFrame, SpineWarp, type SpinePose} from './SpineWarp';
import {yawFrame, yawEye, profilePath, hairCut, frontHair, yawEars, yawArm} from './Turnaround';
import {solidView, solidArm, solidFoot, headWide, headForward, solidHairCut, solidFrontHair, profileBeard, solidHairFall, eyeShown, solidBody, bodySecs} from './SolidTurn';
import {SolidBodyArt, SolidLegs, solidCan, solidShoe} from './SolidBody';
import {skirtSim, strandSim, type ClothDrive, type StrandOpts} from '../engine/secondary/Garments';
import {SkirtWarp} from './ClothWarp';
import {WomanHairFront, WomanHairBack, WomanBraid, WomanHairRear} from './WomenHair';
export type {SpinePose} from './SpineWarp';

/*
  ONE base body for every character, so everyone belongs in the same world.
  Local coordinates: feet at (0,0), the figure is ~740 units tall (head centre at y=-545).
  Big round head, thick ink outlines, flat colours + one soft shadow tone.
  Eyebrows + eyelids do most of the acting; mouth only moves while `talking` is true.
*/

export type Expression = 'neutral' | 'smile' | 'surprised' | 'serious' | 'thinking' | 'sad' | 'angry' | 'fear' | 'awe' | 'determined' | 'relief' | 'peaceful' | 'concern' | 'solemn' | 'gentle' | 'repose' | 'wonder' | 'anguish'
  // reference names (.claude/skills/apostolic-shorts/references/01_expressions.png)
  | 'serene' | 'warm' | 'joy' | 'grief' | 'worried' | 'afraid' | 'shocked' | 'stern' | 'disgust' | 'smug' | 'curious' | 'confused' | 'ashamed' | 'prayerful' | 'realization';
/** Face drawing styles. 'classic' = the original big-eyed look; the others are simpler, friendlier options. */
/** Lets a whole video choose its character style once (face style, head size/shape) without touching every Person. */
/** `hands: 'defined'` (opt-in, owner 2026-12-18 "dont let hands on characters look like mits"): every finger reads as its own
 *  digit — a thin ink line between neighbouring fingers, the thumb drawn as a separate digit over the palm with its own
 *  outline, faint knuckle creases. Off = the original hands (pixel-identical). */
/** `handModel: 'true'` (opt-in, mastery 2026-12-17, src/characters/HandModel.tsx): TRUE hands — real size (sized to the forearm,
 *  not the head), anatomical fingers with joint chains, the forearm roll (back / edge / palm), solved grips, staggered finger
 *  timing. `handSize` scales the LENGTH (1 = 72 units ≈ 0.95 × the forearm, ~3/4 of the old open hand), `handStock` the build (breadth +
 *  girth, default 1.3 = storybook-chunky; 1 = anatomical). Off = the original hands (pixel-identical). */
/** `arms: 'real'` (opt-in, mastery workstream 2, 2026-12-17; docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md):
 *  arms that move like real arms SEEN FROM THE FRONT — (1) the shoulder girdle: the shoulder joint and the robe's shoulder
 *  line RISE as the upper arm lifts (scapulohumeral rhythm; measured on CMU mocap markers: ≈ 0.07 upper-arm lengths at 90°,
 *  ≈ 0.12 on a forward reach) and come in a little when the hand crosses the body (protraction); (2) the elbow never locks
 *  straight (≥ ~18° bend, as in every measured point/reach); (3) the resting hands hang at the SIDES of the thighs
 *  (≈ shoulder x + 24, measured) instead of in front of them, and the two hands are never mirror twins (seeded per person:
 *  one a little higher / more forward, each drifting on its own rhythm). Off = pixel-identical. */
/** PROPORTIONS (opt-in, Ultra T07): one bundle that changes how GROWN-UP every figure reads: the head against the body
 *  (`headScale`, `headStretch`), a longer `neck`, shoulder width (`build`, multiplies each person's own build), arm
 *  thickness (`limb`), `hand` and `foot` size. `fit` (used by LampRig) rescales the whole figure so it stands as tall as the
 *  storybook figure did, so scenes need no new layout. Presets + measurements: src/characters/Proportions.ts. */
export type Proportion = {name?: string; headScale?: number; headStretch?: [number, number]; neck?: number; build?: number; limb?: number; hand?: number; foot?: number; fit?: number};
/** CONTACT SHADE tone (look stage 1): black on a PALE cloth reads as dirt (an independent eye, 2026-12-25), so a pale cloth is
 *  shaded with a warm umber, a little stronger; every other cloth keeps black. */
const contactTone = (hex: string): {col: string; k: number} => {
  const h = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#808080';
  const lum = (parseInt(h.slice(1, 3), 16) * 0.299 + parseInt(h.slice(3, 5), 16) * 0.587 + parseInt(h.slice(5, 7), 16) * 0.114) / 255;
  return lum > 0.62 ? {col: '#6B5027', k: 1.05} : {col: '#000', k: 1};
};
export const CharacterStyleContext = React.createContext<{proportion?: Proportion; faceStyle?: FaceStyle; headScale?: number; headStretch?: [number, number]; eyeTurn?: 'physical'; hands?: 'defined'; handModel?: 'true'; handLook?: 'flesh'; handSize?: number; handStock?: number; arms?: 'real';
  /** Ultra T10 (opt-in): how much of a true hand to draw. 'auto' picks by the hand's size on screen (rig scale x viewZoom):
   *  under 30 px 'far' (index + a three-finger mass + thumb, no inner detail), under 62 px 'mid' (no nails or creases), else 'full';
   *  thin lines never drop under about 1.5 px. `viewZoom` = the camera zoom of the shot when the scene scales the whole stage. */
  handDetail?: 'auto' | 'full' | 'mid' | 'far'; viewZoom?: number;
  /** TOP-TIER PEOPLE (2026-12-24, all three opt-in and waiting for the owner's yes; nothing changes without them).
   *  `gazeLook: 'read'` = the storybook eye SHOWS where it looks: the dark eye slides inside its own outline and a sliver of
   *  eye-white opens on the side it looks away from (looking down, the upper lid comes down instead). Looking straight ahead
   *  it is the eye of today. `shoeLook: 'formed'` = a plain shoe with a flat sole and a rounded toe in place of the dark oval
   *  (robed people and the flesh-look bare leg; same place, same size, same colour). `limbLook: 'formed'` = the arm is ONE
   *  limb with an elbow: a soft point on the outside of the bend, a crease on the inside, a forearm that swells and tapers,
   *  a sleeve whose underside hangs. Guide: docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md. */
  gazeLook?: 'read'; shoeLook?: 'formed' | 'legs'; limbLook?: 'formed';
  /** opt-in (2026-12-24): draw NO lashes, even where a look asks for them. `face.lashes` comes from three places of the cast
   *  pack (women, one people's rule, a girl's face in Proportions.ts), so this is the ONE place to leave them off:
   *  `<LampstandStyle lashes={false}>`. Built for the owner's possible "yes to the full cast, no lashes": an independent
   *  eye found that lashes can make a calm face look cross (docs/decisions/PENDING_SWITCHES.md, look 6). */
  noLashes?: boolean;
  /** THE LOOK OF THE PEOPLE (stage 1, 2026-12-25; both opt-in, nothing changes without them; switched on for new videos by
   *  `<LampstandStyle people="2027">`). `shadeLook: 'contact'` = the body gets the shadows that things throw on it: the head
   *  and beard on the chest and shoulders, the belt on the cloth under it, and the skirt a little darker toward the ground.
   *  They are flat and do not follow the light's side (they are there in any light), so the head stops being a ball stuck on
   *  a box. `faceLook: 'grown'` = every ADULT's face is read as a grown man's or woman's (`grownFace` in Proportions.ts:
   *  smaller eyes, brows nearer the eyes, a longer face, a drawn nose and a jaw on men, less blush); a child's proportion
   *  bundle is left alone, and a look can say how much with `face.mature` (0 = none). Sheet: comp `LookStage1Sheet`. */
  shadeLook?: 'contact'; faceLook?: 'grown';
  /** `shoulderLook: 'joined'` (look stage 1, opt-in): the shoulder is part of the body, not a ball stuck on it. The round
   *  shoulder cap was an outlined circle at the joint; with this the part of that outline that lies against the chest is not
   *  drawn while the arm hangs (it returns as the arm rises), and only where sleeve and chest are the same cloth. */
  shoulderLook?: 'joined';
  /** `legLook: 'jointed'` (stage 2, 2026-12-25, opt-in): a BARE leg that walks has a real knee. Today each leg is one straight
   *  piece that swings from a fixed point under the hem, so a man in a short tunic walks on a pair of scissors. With this the
   *  leg is a thigh and a shin of the same length: the hip rides with the body (under the tunic), the foot stays exactly on
   *  its planned spot, the knee follows from the two and bends the way the person walks; the shoe rolls from heel to toe.
   *  Toward or away from the camera the bend fades out. Only `short` looks with the flesh hands, and only while the feet
   *  walk (`walking` or `life.feet`): a person who just stands is drawn as before. `<LampstandStyle legs="jointed">`. */
  legLook?: 'jointed';
  /** read by LampRig only (stage 2, 2026-12-25, opt-in): 'own' = a person whose scene gave no `alive` still gets a quiet life of
   *  their own (breath, blinks, resting eyes, a slow head, the weight). `<LampstandStyle life="own">`, src/engine/life/OwnLife.ts */
  lifeLook?: 'own';
  /** read by LampRig only (src/engine/Lampstand.tsx): 'natural' = free arms take a rest attitude, never mirror twins */
  restLook?: 'natural' | 'calm';
  /** read by LampRig only (stage 3, 2026-12-25, opt-in per shot): 'aged' = a kneel takes a time that goes by the person's age, not
   *  12 frames for everyone. `<LampstandStyle bodyTime="aged">`, src/engine/physics/TrueMotion.ts */
  bodyTime?: 'aged'}>({});
export type FaceStyle = 'classic' | 'dots' | 'storybook' | 'almond' | 'iris' | 'lidded' | 'soft';
export const DEFAULT_FACE_STYLE: FaceStyle = 'classic';
export type Pose =
  | 'idle' | 'talking' | 'pointing' | 'scroll' | 'writing' | 'praying' | 'carry' | 'staff'
  | 'reins' | 'armsUp' | 'baptize' | 'book' | 'hold' | 'spear' | 'tambourine' | 'blessing' | 'orans' | 'outstretch' | 'reach' | 'grief' | 'cross' | 'chop' | 'shrug' | 'teach'
  // reference gestures (.claude/skills/apostolic-shorts/references/02_gestures.png)
  | 'iconBlessing' | 'explain' | 'thinkChin' | 'welcome' | 'handOnHeart' | 'reachUp' | 'reachDown' | 'headInHands' | 'handsToCheeks' | 'recoil' | 'stop' | 'comfort';

/** Opt-in CLEAN facial hair (owner 2026-12-11): moustache above the lip, lips + chin window visible, mouth on top. */
export const withCleanBeard = <L extends {face?: FaceShape}>(l: L): L => ({...l, face: {...(l.face ?? {}), clean: true}});
/** Per-character face features (eyes, brows, nose, mustache, age), so every man looks distinct. */
export type FaceShape = {browY?: number /* look stage 1 opt-in: rig units the brows sit LOWER (nearer the eyes: a grown face; a wide gap between eye and brow reads young). Set by grownFace */; mature?: number /* look stage 1 opt-in, 0..1: how much of the grown face this person takes when the style asks for it (`faceLook: 'grown'`); default 1, 0 = keep the face as drawn */; lashes?: number /* Ultra T08 opt-in, 0..1: two short lashes at the outer corner of each eye (women and girls of the cast pack) */; jaw?: number /* Ultra T07 opt-in, 0..1: a soft shade under the cheekbones that narrows the round face to a jaw and chin (adult) */; age?: number /* Ultra T11 opt-in: years - ageing lines come in gradually (forehead ~45, nose fold ~42, under-eye ~50, between the brows ~58) */; teeth?: {shade?: string; gaps?: number[]} /* Ultra T11 opt-in: this person's teeth - shade (default #F4EEE4; an old labourer #E3D5B4) and missing teeth as gaps at -1..1 across the mouth */; eyeGap?: number; eyeScale?: number; eyeShape?: 'round' | 'almond' | 'deep'; brow?: number; nose?: 'dot' | 'long' | 'hook' | 'button'; stache?: 'full' | 'droop' | 'thin'; lines?: boolean; hollow?: boolean; hollowSoft?: boolean /* opt-in (assessment 2026-12-09): hollow cheeks as a soft blurred shade, not a hard line that reads as a scar */; shine?: number /* eye highlight strength 0..1 (Christ: softer, owner 2026-12-02) */; blind?: boolean /* milky, unseeing eyes (Enrico Dandolo) */; smile?: number /* 0..1 scales any upturn of the mouth (Christ 0.25: barely smiling, owner 2026-12-03) */; lids?: number /* extra upper-lid weight 0..0.3 */; long?: number /* face lengthening, e.g. 1.06 */; blush?: number /* cheek blush strength (1 = default; Christ 0 = adult, owner 2026-12-06) */; clean?: boolean /* opt-in (owner 2026-12-11, forgive v1): CLEAN facial hair — the moustache sits ABOVE the upper lip (soft beard-tone edge, no ink), the lips and a chin window show through the beard, the mouth is drawn on top, and the beard's chin follows a turned face */};
export type HandKind = 'relaxed' | 'open' | 'point' | 'fist' | 'grip' | 'pinch' | 'bless' | 'pray' | 'cup' | 'palmUp';

export type Look = {
  skin: string;
  skinShade: string;
  robe: string;
  robeShade: string;
  sleeves?: 'wide' | 'normal' | 'bare';
  sleeveColor?: string;
  hair?: string;
  hairStyle?: 'none' | 'baldSides' | 'short' | 'bob' | 'long' | 'nazarene' | 'womanLong' | 'braid' | 'bun'; // womanLong / braid / bun (Ultra T08, opt-in): women's and girls' hair, src/characters/WomenHair.tsx
  hairLen?: number; // womanLong / braid: length, 1 = to the chest (a small girl ~0.6)
  robeCollar?: string; // Ultra T08 opt-in: a broad beaded collar on a ROBE or dress (Egyptian women and officials), this colour
  hemBand?: string; // Ultra T08 opt-in: a woven border at the hem and neckline of a long robe (better cloth: coloured borders)
  robePattern?: {kind: 'zigzag' | 'bands'; colors: string[]}; // Ultra T08 opt-in: patterned wool (Middle Bronze 'Asiatic' dress in the Beni Hasan painting: zigzag and banded cloth in red, blue and white)
  mantleLen?: number; // head 'mantle': how far the two front ends hang, 1 = today (chest); 2.2 = a long shawl to the hips (Iron Age Judean women, Lachish reliefs)
  hairReal?: boolean; // opt-in (owner 2026-12-14): clumped, tapered-lock hair with strands instead of helmet/box shapes (src/characters/RealHair.tsx)
  /** look stage 1 (2026-12-25, opt-in, only with hairStyle 'short' + hairReal): WHERE THE HAIR STARTS. Without it every short-haired
   *  man has the same fringe down to his brows (it reads as a boy's cut). 'high' = a higher, even hairline that shows the forehead
   *  (a grown man); 'receding' = gone back at both temples, a tuft left in the middle (a man past forty, an elder);
   *  'part' = swept across from a side parting. */
  hairLine?: 'high' | 'receding' | 'part';
  /** look stage 1 (2026-12-25, opt-in): THE BEARD'S OUTLINE at the same length (`beard` still says how long). Without it every beard
   *  narrows to a point the same way. 'square' = broad and cut straight across (a strong, solid man); 'round' = full and
   *  rounded (a warm, heavy-set man); 'wisp' = thin and narrow (a young man's first beard, or a frail old man's). Not for
   *  'trimmed' or 'forked'. */
  beardCut?: 'square' | 'round' | 'wisp';
  hairVariant?: NazVariant; // nazarene only: 'icon' (one lock over His left shoulder) | 'behind' | 'both' // nazarene = long centre-parted hair falling behind the shoulders (Christ, owner 2026-12-06)
  beard?: 'none' | 'trimmed' | 'short' | 'medium' | 'long' | 'pointed' | 'forked' | 'full'; // full = moderate beard with a soft cleft (Christ in icons)
  beardColor?: string;
  /** opt-in 2026-12-23: 'full' = seen from BEHIND a bearded man shows a filled mass of beard at each side of the jaw (the default is two thin slivers, which read as two strands of hair) */
  beardRear?: 'full';
  head?: 'none' | 'klobuk' | 'headcloth' | 'mantle' | 'diadem' | 'band' | 'zucchetto' | 'papalCap' | 'dogeCap' | 'turban' | 'crown' | 'phrygian' | 'pilleus' | 'santaCap' | 'babylonCap' | 'persianCrown' | 'featherBand'; // babylonCap / persianCrown / featherBand (2026-12-26, stage 6, opt-in): the Neo-Babylonian king's pointed cap with its long ribbon, the Persian king's band of stepped battlements, the Philistine band of stiff upright strips: each WRAPS the skull; object cards in object-truth // santaCap (2026-12-22, opt-in): fur band wrapping the brow, soft crown flopped to one side, a hanging bobble that swings by `headSwing` degrees // crown/phrygian (2026-12-16): WRAP the skull (band on an ellipse round the head, far side behind it) // turban = priestly linen turban (Exodus 28:39–40)
  helm?: 'nasal' | 'roman' | 'romanCrest' | 'bronze'; // bronze (2026-12-17, opt-in) = Iron Age domed bronze cap sitting HIGH on the skull: the forehead stays bare (1 Sam 17:5, 49) // roman = 1st-c. iron helmet (brow ridge, cheek pieces, neck guard); romanCrest = + a centurion's TRANSVERSE crest
  // ---- 1st-century Judea (src/lore/01_biblical_figures_and_attire.md §Sects; added 2026-12-07, all optional) ----
  short?: boolean; // knee-length tunic with bare shins + sandals (soldiers, fishermen at work)
  armor?: 'mail' | 'scale'; // scale (2026-12-17, opt-in) = a bronze scale coat (1 Sam 17:5), same cut as mail // Roman mail shirt (lorica hamata) to the hips, short mail sleeves, belt with a studded strap apron
  apron?: 'tassels' | 'none'; // with armor mail/scale: 'tassels' = a Philistine kilt front (a hem band and three tassels, as on the Medinet Habu reliefs) in place of the Roman studded strap apron; 'none' = the belt alone (anyone before Rome who is not a Philistine) (opt-in 2026-12-21)
  backJavelin?: boolean; // a bronze-headed javelin slung on the back by a strap, its head up behind the right shoulder (1 Sam 17:6; opt-in 2026-12-21)
  hipSword?: boolean; // a straight sword in its sheath at the left hip, hung from the belt (1 Sam 17:45, 51; opt-in 2026-12-21)
  greaves?: string; // bronze leg guards on the bare shins of a `short` tunic, this colour (1 Sam 17:6; opt-in 2026-12-17)
  phalerae?: boolean; // centurion's medal discs on a chest harness
  tassels?: string; // tzitzit at the mantle corners (Numbers 15:38), this colour, with one blue thread
  tasselLen?: number; // default 70 rig units; Pharisees "make their tassels long" (Matthew 23:5) → ~125
  tefillin?: boolean; // a small black leather box on the forehead with its strap (Qumran capsules are about 1.5–2 cm)
  gammadia?: string; // notched (gamma-shaped) bands woven at the mantle corners (Masada / Cave of Letters textiles)
  priest?: 'high' | 'ordinary'; // Exodus 28: high = ephod, breastpiece of 12 stones, onyx shoulder stones, pomegranates + bells on the hem; ordinary = woven sash
  tzitz?: boolean; // with head 'turban': the High Priest's gold plate "Holy to the LORD" tied with a blue cord (Exodus 28:36–38) // a conical steel helmet with a nose guard, worn over a mail coif (head: 'headcloth' in mail grey)
  chestCross?: string; // a cross on the surcoat (crusaders), this colour
  chest?: 'panagia' | 'pectoral'; // bishop's round icon medallion (Orthodox) / pectoral cross on a chain (pope, bishops)
  headColor?: string;
  headLift?: number; // 0 = headwear on the head; 1 = lifted off (rises ~130 units and fades) — e.g. a crown taken away
  headShade?: string;
  headBand?: string;
  /** 'crown' (opt-in, 2026-12-18): the headcloth cord sits ON the cloth around the crown, above the face opening — the old
   *  default arcs low enough to cross the forehead/brows on some faces */
  headBandFit?: 'crown';
  /** head 'mantle' | 'headcloth' (2026-12-24, opt-in): a WIMPLE, linen in this colour round the face and under the chin, inside the
   *  veil (a Western nun; a medieval woman's wimple). Front view only: from behind a veil hides it anyway. */
  wimple?: string;
  belt?: string;
  stripes?: string; // vertical robe stripes colour
  bishop?: boolean; // phelonion + omophorion (4th-c. Byzantine bishop)
  phelonion?: string;
  bishopPattern?: 'polystavrion' | 'plain'; // 4th–5th c. bishops: plain phelonion; icons show the crossed (polystavrion) pattern
  melote?: string; // sheepskin cape (Desert Fathers)
  kilt?: boolean; // Egyptian soldier: bare chest + white linen kilt
  loincloth?: boolean; // with kilt: plain linen loincloth, no collar (Christ on the cross, icon style)
  perizoma?: boolean; // opt-in (2026-12-10) with loincloth: a real wrapped hip cloth — lower on the knotted side, a knot and a hanging end at the hip, diagonal folds (object card A3) instead of the symmetric band
  collar?: string; // Egyptian broad collar
  chlamys?: string; // emperor's cloak
  imperial?: boolean; // 4th-c. imperial regalia detail: pearl diadem with pendilia, jewelled fibula, gold-bordered chlamys + tablion, gold collar
  himation?: string;
  modern?: {pants: string; shoes?: string; hood?: boolean};
  face?: FaceShape; // per-character face: no two men share the same template // present-day clothes: shirt/hoodie (robe colours) + trousers and shoes // outer robe draped over the left shoulder and round the body (Christ, apostles in icons)
  prayerRope?: boolean;
  halo?: boolean;
  feet?: string;
  // MOURNING (top-tier people, 2026-12-24; all three opt-in; the evidence is src/lore/01 section 3.7). Put them on a look with
  // `mourning()` from src/characters/Casting.ts, which also draws the mantle over the head.
  tornNeck?: boolean | 'right'; // the tunic or robe torn down from the neckline about a hand and a half (keriah: Gen 37:34; 2 Sam 1:11): a ragged opening with the chest's skin in it and one edge fallen open, on the wearer's LEFT, over the heart ('right' = the other side). The chin, the beard, the mantle and the arms cover it as they cover cloth
  tornUnder?: string; // with tornNeck, for a WOMAN: the colour of her under-tunic. The tear then shows that cloth and never skin (a woman tears so that her chest is not bared: Babylonian Talmud, Moed Katan 22b)
  ashes?: boolean; // dust or ashes on the head (2 Sam 1:2; Job 2:12): grey specks and faint smudges on the crown of the hair or of the head covering, thickest on top
  barefoot?: boolean; // bare feet (2 Sam 15:30; Ezek 24:17): the foot in the skin's own colour, with no sandal strap and no sole line
};

export type PersonProps = {
  look: Look;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  expression?: Expression;
  pose?: Pose;
  talking?: boolean;
  t: number; // seconds (drives blink, breath, gestures)
  seed?: number;
  walking?: boolean;
  /** walking speed in rig units per second (screen px/s = walkSpeed × scale); move the figure at the same speed so feet stay planted */
  walkSpeed?: number;
  lookX?: number; // -1..1 pupils
  lookY?: number;
  hideBelow?: boolean; // skip legs/feet (when standing in a chariot/water)
  beardOverArms?: boolean; // beard vs arms layering. Default (undefined) = AUTO: a resting arm goes BEHIND the beard (the beard is
  // redrawn below the chin over its sleeve), an arm raised in front of the chest (blessing, book, praying) stays ON TOP.
  // true = every arm behind the beard; false = old behaviour (arms always on top).
  back?: boolean; // seen from behind (walking away from the camera): no face, back of the head and hair, veil hangs over the back
  extra?: (hands: {l: Pt; r: Pt}) => React.ReactNode; // draw items in hands
  opacity?: number;
  hold?: {l?: React.ReactNode; r?: React.ReactNode}; // props parented to a hand (drawn between the palm and the fingers = real grip)
  /** opt-in: draw that hand's held prop OVER the whole hand (a shield seen from the front hides the hand on its back strap) */
  holdOver?: {l?: boolean; r?: boolean};
  handShape?: {l?: HandKind; r?: HandKind}; // override the pose's hand shapes
  /** opt-in (2026-12-14): show the PALM toward the camera instead of the back of the hand. The rig's default hand is drawn
   *  back-of-hand-out, so a hand raised above the head (cheering, "stop", hands to the face) shows its thumb on the OUTSIDE —
   *  it reads as flipped. With palmOut the hand is mirrored (thumb on the body side when raised, outer side when hanging)
   *  and gets a palm crease instead of the knuckle line. Use it whenever the palm faces the viewer. */
  palmOut?: {l?: boolean; r?: boolean};
  /** opt-in TRUE-hand options per hand (only with CharacterStyleContext `handModel: 'true'`): kind (incl. 'hook', 'tripod', 'rest',
   *  'fan'), roll/pitch/flex/dev, gripD (held object diameter in rig units), curl, a timed `plan` of hand shapes (staggered
   *  fingers), size, slender. See .claude/skills/animation-physics/references/09_HANDS_MASTERY.md */
  /** `mirror` (opt-in 2026-12-23): draw this hand as the OTHER hand of the body. A figure seen from BEHIND (`back`) has its real right hand on
   *  the right of the picture; without it the thumb of a hand whose back we see is on the wrong side. */
  trueHand?: {l?: HandOpts & {kind?: AnyHandKind; size?: number; mirror?: boolean}; r?: HandOpts & {kind?: AnyHandKind; size?: number; mirror?: boolean}};
  /** opt-in (2026-12-14): rounder, sloped shoulders (deltoid curve) instead of the boxy robe corner. Subtle. */
  roundShoulders?: boolean;
  /** opt-in (mastery 2026-12-17): turn on `arms: 'real'` for this person only (see CharacterStyleContext). */
  armsReal?: boolean;
  /** opt-in (mastery 2026-12-17): draw this arm BEHIND the body (hands clasped behind the back, a hand on the far hip in a
   *  3/4 view, an arm round someone's back). Give the hand a target behind the hips, e.g. l [−46, −262] / r [46, −258]. */
  /** `'fore'` (stage 2, 2026-12-25; the rest from behind, motion/RestAttitudes.ts): the arm goes behind the body only from the elbow
   *  down: its upper half is drawn in front as always, the forearm and hand come out from behind the robe's edge. */
  armsBehind?: {l?: boolean | 'fore'; r?: boolean | 'fore'};
  /** QA only (2026-12-25): extra facts for the rig probe's `rig` mark (e.g. `holy`, set by ActingPerson). Read only while the probe is on. */
  probeInfo?: Record<string, unknown>;
  viseme?: string; // Rhubarb mouth shape (A–H, X) — only for the character who is speaking
  faceParams?: FaceParams; // continuous face from src/engine/FacialActingController (overrides expression/expressions)
  faceExtras?: React.ReactNode; // drawn on the face in head coordinates (tears, sweat, flush, brow furrows) — from the controller
  headOffset?: [number, number]; // head (with hair, beard, headwear) offset in rig units: recoil back, nod down
  pitch?: number; // -1 looks up … 1 looks down (face features slide, eyes lead)
  layer?: 'all' | 'body' | 'arms'; // desk scenes: draw 'body' behind the desk and 'arms' on top of it (forearms resting on the desk)
  hands?: {l: [number, number]; r: [number, number]}; // exact hand targets in rig units (overrides the pose), e.g. gripping a wrist
  eyesClosed?: number; // 0..1: eyes gently closed (sleep, prayer, death)
  tilt?: number; // extra head tilt in degrees (e.g. the inclined head of the Crucifixion icon)
  faceStyle?: FaceStyle;
  headScale?: number; // default 1.3 (big round heads); ~1.05 = more realistic proportions
  headStretch?: [number, number]; // [width, height] multipliers: oval/egg/wide heads
  turn?: number; // -1..1: turns the face toward left/right (3/4-view feel)
  /** opt-in (2026-12-10, moment v3.1 analysis): 'threeQuarter' draws a TRUE 3/4 head for `turn` — features compress toward the
   *  turned side, the far eye narrows, a side-view nose (breaking the silhouette near profile), the cheek bulges on the turned
   *  side, the far ear moves onto the back of the head, the beard follows the jaw (hair stays put; the back ear shows on short/balding hair). Default 'slide' = the old look. */
  turnMode?: 'slide' | 'threeQuarter';
  /** opt-in (owner 2026-12-11, forgive v1: "arms bent the wrong way"): with explicit `hands`, the elbows stay at the SIDES of the
   *  body — never folded inward onto the stomach, never flared out like wings when the hands come together in front. Where the
   *  2-bone solve would do that, the elbow is pinned at the torso edge and the forearm is foreshortened (pointing toward the
   *  camera), the way a real arm reads from the front. Blends smoothly, so a moving hand never makes the elbow flip. */
  elbowsAtSides?: boolean;
  /** opt-in (owner 2026-12-17, santa: hands on the face): explicit ELBOW positions in rig units for explicit `hands`. Used when the
   *  arm points toward the camera (both bones foreshortened, e.g. head in hands, elbows forward under the chin), which a flat
   *  2-bone solve can only draw as crossed or winged arms. The hand stays on its target. */
  elbows?: {l?: [number, number]; r?: [number, number]};
  /** opt-in (Ultra T09, 2026-12-18): 'natural' = the elbow rule of `elbowsAtSides` for EVERY pose that is not a big gesture
   *  (named poses too: `staff` and `spear` used to fold the elbow 50-65 units into the chest), plus two repairs: (1) the hand
   *  REACHES its target when the pinned elbow would leave it short (the elbow comes forward a little, at most 34 units inside
   *  the body line, the upper arm never shorter than 0.55 of its length); (2) FACE GUARD: a forearm never crosses the face —
   *  the hand stops at the edge of the face on the elbow's side. Explicit `elbows` win over all of it. Default: off. */
  armSolve?: 'natural';
  /** opt-in (life engine, stage 2, 2026-12-25; with `armSolve="natural"` and explicit `hands`): where each hand will be a few frames
   *  from NOW. The elbow is solved for that place and the hand for its own, so the elbow leads and the hand follows, as in a real
   *  arm. The forearm keeps its length. Absent = as before. */
  armLead?: {l?: [number, number]; r?: [number, number]};
  /** Opt-in (Ultra T06): a body that bends — weight on one leg (hips slide and tilt, shoulders tilt the other way, head stays
   *  level), side bends, a turned chest. See SpineWarp.tsx and `contrapposto()` in src/engine/motion/Spine.ts. Absent = the
   *  old stiff body, pixel-identical. */
  spine?: SpinePose | null;
  /** Opt-in (Ultra T12): cloth, hair and beard that arrive late and settle. The robe's skirt, the beard, long locks, mantle
   *  ends, veil tails and wide sleeves are simulated in the body's own frame from `cloth.track` (a PURE function of time) and
   *  the shot's wind. Build it with `<LampRig cloth>`; see src/engine/secondary/Garments.ts. Absent = as before. */
  cloth?: ClothDrive | null;
  /** opt-in (Ultra T05, 2026-12-18): TRUE TURNAROUND. How far the whole figure has turned, in degrees: 0 = facing us,
   *  90 = profile with the face pointing screen-right, 180 = seen from behind, negative = the other way. One continuous
   *  model (Turnaround.ts), so a turn has no frame where the drawing is swapped. It replaces `turn`, `turnMode` and `back`. */
  yaw?: number;
  /** with `yaw`: the angle of the BODY (chest, hips, feet) when it differs from the head, e.g. a look over the shoulder.
   *  Kept within 75° of the head (a neck does not turn further). Default = the same as `yaw`. motion/Turn.ts gives both. */
  bodyYaw?: number;
  /** opt-in with `yaw` (2026-12-24): the second pass at a body that STANDS turned 12 to 45 degrees. 'clean' =
   *  (1) a far arm that hangs or reaches outward goes behind the body from 12 degrees on and comes out behind the body's
   *  own outline; a far arm whose hand is over the body stays in front, whole, until 55 degrees (the first pass froze a
   *  straight wipe line across the far sleeve, hand and beard at 20 to 48 degrees); (2) where a turned beard is cut on the
   *  far side of the jaw, the cut is a curve with an ink line (first pass: a straight edge with none); (3) the face opening
   *  of a mantle or headcloth turns WITH the head, so the far eye is not covered by the far edge of the cloth (not with a
   *  wimple; long hair is not done); (4) every inked copy that gives a cut edge its line is drawn only in the narrow band
   *  where the ink is meant to show (the first pass leaves one-pixel ink lines under a hand, across a belt and in the
   *  background: the last pixel row of an ink filter's layer). Use it up to about 30 degrees; long loose hair up to about
   *  20. Absent = the first pass, as before. See `yawArm` in Turnaround.ts and the proof page TurnedStandTest. */
  yawStyle?: 'clean' | 'solid';
  /* 'solid' (opt-in, stage 7, 2026-12-26; asked for with `turned=` on LampRig): THE SOLID TURN. The body is no longer the
     front drawing made narrower: it is built from cross-sections (SolidTurn.ts, SolidBody.tsx), so it has a chest, a back
     and a side at every angle from 0 to 180; a hanging arm keeps hanging; each shoe points the way its foot points; the
     head is deeper from the side; the mantle's edge runs the other way on the back. It includes everything 'clean' does.
     A look whose garment has no solid body yet (`solidCan` in SolidBody.tsx) keeps the 'clean' body. */
  /** opt-in (Ultra T11): per-eye look offset [screen-left eye, screen-right eye] added to lookX. FaceLife gives it. */
  lookSplit?: [number, number];
  /** opt-in (2026-12-10): HANGING crucifixion body, 0..1. The hands stay fixed on the beam (y −440, the `cross` pose height)
   *  while the body sags under them: arms in a Y, shoulders up, head sunk forward, knees bent; when alive (`hangHeave`) the
   *  body pushes up for a breath every 2.6–3.8 s and sags again. Needs a bare-legged look (kilt + loincloth). */
  hang?: number;
  /** 'thief' (default): deep Y sag, knees bent outward · 'icon': Christ as in the Crucifixion icon — near-level arms, knees
   *  to one side (gentle S-curve), head bowed to His right */
  hangStyle?: 'thief' | 'icon';
  /** the breathing heave of a living crucified man (default true; pass false once he has died) */
  hangHeave?: boolean;
  build?: number; // body width: 0.85 = thin (St. Basil), 1 = normal, 1.12 = broad/round (St. Nicholas)
  neck?: number; // visible neck length in rig units (default: shown automatically when heads are smaller)
  expressions?: [number, Expression][]; // timed changes, each eases in over ~0.9 s
  poses?: [number, Pose][]; // timed pose changes, arms ease over ~0.6 s
  /** CINEMATIC LIFE overrides (owner 2026-12-08) — set by <CharacterRig> (src/engine/CharacterRig.tsx). Every field is
   *  optional and leaving `life` out keeps the rig EXACTLY as before, so older videos render unchanged. */
  life?: RigLife;
};
export type RigLife = {
  blink?: number;                 // 0..1 eyelid closure that REPLACES the built-in blink (emotion-shaped blinks)
  dart?: [number, number];        // eye micro-dart that REPLACES the built-in saccade (lookX, lookY offsets)
  breathDepth?: number;           // torso breathing multiplier (1 = built-in ±0.8 %; 1.875 = ±1.5 %)
  breathValue?: number;           // Ultra T11 (opt-in): −1..1 chest position from a breath track (face/Breath.ts) that REPLACES the built-in sine
  breathPeriod?: number;          // seconds per breath (built-in 3.6)
  still?: boolean;                // life stage 2 (opt-in): the built-in idle sway of body, head, hem and beard stands still (the dead, a statue, someone who lies)
  hemLag?: number;                // extra robe-hem skew in degrees (spring follow-through)
  beardLag?: number;              // extra beard swing in degrees (spring follow-through)
  groundShadow?: boolean;         // false = skip the rig's own faint ground ellipse (CharacterRig draws a real contact shadow)
  gestureSnap?: number;           // 0..1: pose changes get a 3–4 frame anticipation + 2–3 frame overshoot (0 = built-in ease)
  stepsPerSec?: number;           // walk cadence (built-in 1.7; 2.5 = the 24-frame biomechanical walk cycle at 30 fps)
  /** opt-in walk STYLE (MotionLibrary, body-motion 2026-12-16; leaving it out keeps the walk pixel-identical):
   *  k = stride amplitude 0..1 (ramp to 0 to START/STOP a walk without the feet snapping) · liftH = foot lift (rig units, 12) ·
   *  duty = planted fraction (0.62 walk, ≈ 0.35 run) · limp 0..1 (left leg) · arm = arm-swing multiplier · lean = forward lean
   *  in degrees (replaces the built-in 1–4°; elder / burdened walks lean more) */
  stride?: {k?: number; liftH?: number; duty?: number; limp?: number; arm?: number; lean?: number};
  /** opt-in (2026-12-18, body-motion upgrade P1): 'inertial' = a pose/expression change that starts before the previous one
   *  finished blends from where the arms/face ARE, not from the previous key (removes the hand/face POP when keys are closer
   *  than 0.6 s / 0.9 s). Keys further apart render pixel-identical to the built-in blend. See src/engine/motion/Inertialize.ts. */
  poseBlend?: 'inertial';
  /** Ultra T15 (opt-in): the `hands` targets are given in the GROUND frame (the feet, as the scene sees the figure) instead of
   *  the body's own frame, so a hand pinned to a door, a table or another person does not ride up and down with the breath
   *  or rock with the idle sway. The rig removes its own bob and sway from the targets before it solves the arms. */
  handsGround?: boolean;
  /** opt-in (2026-12-18, walk upgrade P2): the feet come from a DISTANCE-matched stride (`walkAt()` / `strideAtDistance()` in
   *  src/engine/motion/Gait.ts) instead of the built-in clock stride, so a walk can start, slow down and stop with the planted
   *  foot locked to the ground. fwd/lift in rig units (+ = ahead / up), pitch in degrees. armL/armR = hand travel along the walk
   *  (walkAt's armL/armR), hipBob = hips down (+) — both optional. Works with or without `walking`. */
  feet?: {l: {fwd: number; lift: number; pitch: number; planted?: boolean; dy?: number; tilt?: number; give?: number}; r: {fwd: number; lift: number; pitch: number; planted?: boolean; dy?: number; tilt?: number; give?: number};
    /** stage 2 (2026-12-25), read only by `legLook: 'jointed'` (locoRig fills them in): how much of the walk is seen from the
     *  side, -1..1 (+ = toward screen right; 0 = at the lens or away). `tilt` / `give` on a foot: motion/FootRoll.ts */
    side?: number; armL?: number; armR?: number; hipBob?: number;
    /** top-tier people (2026-12-24, opt-in; `locoRig`'s `place` fills them in): a walk seen in DEPTH. `dy` on a foot = how far
     *  that foot stands below the body's own ground point in the picture (rig units, + = lower = nearer the camera), so a
     *  foot planted on a floor that runs toward the lens stays on its floor point while the body comes on. `swing` = each
     *  free hand's swing as a picture offset [x, y], in place of `armL` / `armR` along the picture's x. Left out = as before. */
    swing?: {l: [number, number]; r: [number, number]};
    /** Ultra T13: forward lean in degrees (toward the way the figure faces). Leave out = no lean from the feet. */ lean?: number;
    /** Ultra T13: lean to the figure's own side in degrees (+ = its left); shows in front views, vanishes in profile */ roll?: number;
    /** Ultra T13: which way the figure TRAVELS on screen, -1..1 (+ = screen right). A walker crossing the screen in a
     *  three-quarter view still travels straight across, so its planted feet must move back at the full travel speed or they
     *  slide. Leave out = the feet step along the way the body faces (the old behaviour). */ travel?: number};
  /** opt-in (2026-12-18, walk upgrade P4): the long robe makes room for a REAL step — the hem's lower corners follow the feet
   *  (±138 → up to ≈ ±190 at a full stride), the hem lifts a little over the leading foot, a soft fold runs from the hip down the
   *  striding leg, and the feet stay on the ground while the hips bob. Leave it out = the old rigid hem. */
  robeStride?: boolean;
};

type Pt = [number, number];
const INK = C.ink;
const OUT = 8; // outline width
const HY = -545;
const HR = 125;
/** `beardRear: 'full'`: one side of a full beard seen from BEHIND (owner 2026-12-23: "make sure it's the correct shape"). It is the same beard as
    from the front, which starts at the ear and is as wide as the head: so from behind each side is a crescent that leaves the ear and follows the
    jaw down to the collar. The first shape was a round tuft that hung below the head with bare skin between it and the ear. */
const REAR_BEARD = (X: (v: number) => number) => `M ${X(119)} ${HY + 30} C ${X(137)} ${HY + 50}, ${X(139)} ${HY + 98}, ${X(121)} ${HY + 128} C ${X(111)} ${HY + 142}, ${X(90)} ${HY + 146}, ${X(72)} ${HY + 134} C ${X(84)} ${HY + 112}, ${X(97)} ${HY + 84}, ${X(103)} ${HY + 58} C ${X(107)} ${HY + 46}, ${X(112)} ${HY + 36}, ${X(119)} ${HY + 30} Z`;
/** head centre / radius in rig units — FacialActingController draws its micro-details (tears, sweat, flush) in this frame */
export const HEAD_Y = HY;
export const HEAD_R = HR;
const MAIL = '#8C9298', MAIL_D = '#4E545A';
const BRONZE = '#B8833A', BRONZE_D = '#7A5222', BRONZE_L = '#E8C07A';
const L1 = 98;
const L2 = 92;
// Owner request (2026-11-29): no halos on anyone. Flip to true only if the owner asks for halos again.
const SHOW_HALOS = false;
const HEAD_SCALE = 1.3; // big round heads

// expression -> brows [innerDy, outerDy, arch] (negative = up), lids [top, angle, bottom],
// mouth [halfWidth, curve(+smile/-frown), open, sideShift]. Kept gentle so changes read as natural.
/** A face as numbers: bl/br = brow [inner y, outer y, arch] (negative = raised) · lid = [upper close 0..1, angle (+ = inner corner
 *  lower = frown), lower-lid lift 0..1 (smiling eyes)] · pupil = radius (smaller = shock/fear) · m = mouth [width, curve (+ smile),
 *  open, sideways offset]. src/engine/FacialActingController.tsx blends these with springs and passes them as `faceParams`. */
export type FaceParams = {bl: number[]; br: number[]; lid: number[]; pupil: number; m: number[]; x?: FaceX};
/** OPT-IN FACS extras (2026-12-16, face-acting upgrade; driven by src/engine/FacePerformance.tsx). Leave `x` out and the face
 *  draws EXACTLY as before. L = the screen-left side of an unflipped rig (same as `bl`), R = screen-right. All 0 = neutral.
 *  cornerL/R  lip-corner lift in rig units (+ up = AU12 one side → a half smile / smirk; − down = AU15)
 *  press      0..1 lips pressed thin (AU24) · chin 0..1 chin raiser (AU17: lower lip pushed up, ∩ mouth, pebbled chin)
 *  jawX       sideways jaw/mouth shift in rig units (thinking, chewing on a thought) · funnel 0..1 lips pushed forward (AU18/22)
 *  stretch    0..1 lips pulled wide and flat (AU20, fear/dread) · nasolabial 0..1 nose-to-mouth fold (smile, effort, disgust)
 *  cheekL/R   0..1 cheek raiser (AU6, the "smiling eyes" of a felt smile) · squintL/R 0..1 lid tightener (AU7)
 *  lidL/R     extra upper-lid closure per eye · knit 0..1 corrugator: inner brow ends pulled together (AU4)
 *  wet        0..1 wet, shining eyes (bigger catchlight + a bright lower water line) — tears welling, deep feeling */
export type FaceX = {
  cornerL?: number; cornerR?: number; press?: number; chin?: number; jawX?: number; funnel?: number; stretch?: number;
  nasolabial?: number; cheekL?: number; cheekR?: number; squintL?: number; squintR?: number; lidL?: number; lidR?: number;
  knit?: number; wet?: number;
  /* MASTERY 3/7 (2026-12-17, faces; driven by src/engine/face/AUFace.ts). Each field is read ONLY when present, so a face
   *  without them draws exactly as before.
   *  smooth      1 = ONE continuous mouth shape (closed line → parted lips → open → O → smile) — no jumps between drawn shapes
   *  teeth       0..1 upper teeth showing inside an open smooth mouth (talking, a real smile, fear)
   *  gazeLid     0..1 the upper lid FOLLOWS the eye: it lowers when the eye looks down, lifts a little when it looks up
   *  lidWipe     0..1 blinks drawn as the upper lid sweeping down over the eye (lash line just below the middle), not a squash
   *  oblique     0..1 the grief brow (AU1+4): the inner head bunches up and in, the tail stays — the "sad slant" with a kink
   *  foreheadH   0..1 horizontal forehead lines across the brow (AU1+2, surprise / wonder)
   *  foreheadC   0..1 short centre forehead lines bowed up in the middle (AU1 alone or AU1+4 — worry, grief)
   *  glabella    0..1 the small vertical lines between the brows (AU4 — effort, anger, concentration, pain)
   *  noseWrinkle 0..1 creases across the nose bridge (AU9 — disgust, pain) · upperLip 0..1 upper lip raised (AU10) */
  smooth?: number; teeth?: number; gazeLid?: number; lidWipe?: number; oblique?: number; foreheadH?: number; foreheadC?: number;
  glabella?: number; noseWrinkle?: number; upperLip?: number;
  /** upperLipSide −1..1: which side the upper lip lifts more (one-sided AU10 sneer) · lidRaise 0..1 (AU5): the upper lid
   *  pulls up past the iris, a sliver of eye-white shows above it — wide-eyed surprise / fear */
  upperLipSide?: number; lidRaise?: number;
  /* the life engine (stage 2, 2026-12-25), read only when present:
   *  lidMax   the upper lid never covers more than this share of the eye, a blink apart (a holy person's eyes stay open)
   *  raiseIn  1 = the raised lid of `lidRaise` is drawn as part of the eye (a taller opening), not as a white arc floating over it
   *           (with the readable gaze that arc came loose from the eye: "big" events, the startle) */
  /*  lowMax   the drawn lower lid never rises past this (0 = it stays down: no held squint) */
  lidMax?: number; raiseIn?: number; lowMax?: number;
  /* the mouth on the sound (stage 3, 2026-12-25), read only when present:
   *  teethDrop  0..1, opt-in (the mouth on the sound): up to 0.5 the lip line thins so the upper teeth show under the lip (F V: the teeth on
   *             the lower lip); above 0.5 the teeth also come further down the opening (S Z: the teeth nearly together). Absent = as before.
   *             Without it the teeth are the thin strip under the upper lip, as before */
  teethDrop?: number;
};
type Face = FaceParams;
const FACES: Record<Expression, Face> = {
  neutral: {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]},
  smile: {bl: [-5, -2, -9], br: [-5, -2, -9], lid: [0.1, 0, 0.03], pupil: 15, m: [24, 10, 0, 0]},
  // relief: brows lift gently in the middle, lids soften, a tiny exhale of a mouth — not a grin
  relief: {bl: [-9, 3, -5], br: [-9, 3, -5], lid: [0.24, -3, 0.01], pupil: 14, m: [19, 5, 0, 0]},
  // peaceful: the calm default for holy/good characters — level, slightly lifted brows, soft closed smile
  peaceful: {bl: [-4, -1, -9], br: [-4, -1, -9], lid: [0.14, 0, 0.02], pupil: 15, m: [18, 7, 0, 0]},
  // gentle: a moderate, adult smile — calm brows, mouth only slightly turned up
  gentle: {bl: [-3, -1, -8], br: [-3, -1, -8], lid: [0.16, 0, 0.02], pupil: 15, m: [16, 2, 0, 0]},
  // concern: worried but trusting — inner brow ends RISE (never drop), mouth gently down; never sinister
  concern: {bl: [-11, 3, -4], br: [-11, 3, -4], lid: [0.12, -5, 0], pupil: 14, m: [17, -3, 0, 0]},
  // solemn: reverent seriousness without anger — level brows, still mouth (replaces 'serious' for good characters)
  solemn: {bl: [-2, 0, -6], br: [-2, 0, -6], lid: [0.18, 0, 0], pupil: 15, m: [18, 0, 0, 0]},
  // repose: the still face of Christ on the cross in the icon — level brows, a short level mouth (no smile, no grief)
  repose: {bl: [-2, 0, -5], br: [-2, 0, -5], lid: [0.2, 0, 0], pupil: 15, m: [13, -6, 0, 0]},
  // quiet, sober wonder (a realization, not joy): brows lifted, eyes open, mouth closed and level (cancels the storybook smile)
  wonder: {bl: [-13, -6, -11], br: [-13, -6, -11], lid: [0.06, 0, 0.04], pupil: 13, m: [13, -6, 0, 0]},
  surprised: {bl: [-18, -12, -13], br: [-18, -12, -13], lid: [0.02, 0, 0], pupil: 12, m: [13, 0, 16, 0]},
  awe: {bl: [-14, -8, -12], br: [-14, -8, -12], lid: [0.04, 0, 0.08], pupil: 13, m: [12, 3, 9, 0]},
  serious: {bl: [5, -5, -4], br: [5, -5, -4], lid: [0.2, 5, 0], pupil: 14, m: [20, 0, 0, 0]},
  thinking: {bl: [-14, -10, -12], br: [6, 1, -2], lid: [0.18, 0, 0], pupil: 13, m: [16, -2, 0, 14]},
  anguish: {bl: [-5, 2, -1], br: [-5, 2, -1], lid: [0.22, -3, 0], pupil: 14, m: [18, -9, 0, 0]},      // earnest, intense prayer (Gethsemane): low near-level brows knit together, heavy lids, firm mouth — strong, never pleading puppy brows
  sad: {bl: [-13, 7, -3], br: [-13, 7, -3], lid: [0.26, -10, 0], pupil: 14, m: [20, -10, 0, 0]},
  angry: {bl: [16, -8, -1], br: [16, -8, -1], lid: [0.32, 16, 0], pupil: 13, m: [22, -8, 0, 0]},
  determined: {bl: [12, -6, -2], br: [12, -6, -2], lid: [0.28, 12, 0], pupil: 14, m: [20, -3, 0, 0]},
  fear: {bl: [-16, -2, -6], br: [-16, -2, -6], lid: [0.02, 0, 0], pupil: 11, m: [22, -5, 3, 0]},
  // ---- reference names (01_expressions.png). Brows carry the emotion first, eyes second, mouth third. ----
  serene: {bl: [-4, -1, -9], br: [-4, -1, -9], lid: [0.3, 0, 0.02], pupil: 15, m: [17, 5, 0, 0]},          // Christ, saints at rest
  warm: {bl: [-6, 0, -8], br: [-6, 0, -8], lid: [0.1, 0, 0.22], pupil: 15, m: [21, 10, 0, 0]},             // welcome, compassion (eyes smile too)
  joy: {bl: [-12, -6, -11], br: [-12, -6, -11], lid: [0.1, 0, 0.4], pupil: 15, m: [24, 13, 11, 0]},         // Pascha, good news (never on Christ)
  grief: {bl: [-19, 10, -2], br: [-19, 10, -2], lid: [0.95, -12, 0], pupil: 14, m: [17, -12, 6, 0]},       // death, Holy Friday
  worried: {bl: [-12, 4, -4], br: [-12, 4, -4], lid: [0.08, -5, 0], pupil: 13, m: [16, -5, 0, 0]},          // danger approaching
  afraid: {bl: [-18, -4, -6], br: [-18, -4, -6], lid: [0, 0, 0], pupil: 10, m: [12, -2, 9, 0]},             // threat present
  shocked: {bl: [-20, -14, -14], br: [-20, -14, -14], lid: [0, 0, 0], pupil: 12, m: [10, 0, 15, 0]},        // sudden reveal
  stern: {bl: [0, 0, -3], br: [0, 0, -3], lid: [0.26, 2, 0], pupil: 14, m: [18, -7, 0, 0]},                 // firm truth; level brows, so OK for good characters
  disgust: {bl: [10, -4, -2], br: [8, -2, -2], lid: [0.32, 8, 0.14], pupil: 13, m: [17, -8, 0, 9]},          // villains / sin shown only
  smug: {bl: [-10, -12, -11], br: [4, 1, -4], lid: [0.42, 0, 0], pupil: 14, m: [17, 4, 0, 11]},             // skeptic, mocker (never holy figures)
  curious: {bl: [-14, -10, -12], br: [4, 1, -3], lid: [0.12, 0, 0], pupil: 14, m: [14, -4, 0, 6]},          // a question is posed
  confused: {bl: [-13, -8, -10], br: [8, 3, -2], lid: [0.12, 0, 0], pupil: 13, m: [15, -6, 0, -10]},        // paradox, "how can that be?"
  ashamed: {bl: [-11, 6, -3], br: [-11, 6, -3], lid: [0.52, -8, 0], pupil: 13, m: [14, -7, 0, 0]},          // repentance (pair with lookY down)
  prayerful: {bl: [-5, 2, -6], br: [-5, 2, -6], lid: [0.92, 0, 0], pupil: 15, m: [13, -4, 0, 0]},           // prayer, contrition (eyes closed)
  realization: {bl: [-14, -7, -11], br: [-14, -7, -11], lid: [0.03, 0, 0.02], pupil: 13, m: [8, -2, 6, 0]}, // "Oh... I see it now"
};
/** the rig's own expression presets, read-only (the controller starts from these so faces stay on-model) */
export const FACE_PRESETS: Readonly<Record<Expression, FaceParams>> = FACES;
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lerpArr = (a: number[], b: number[], p: number) => a.map((v, i) => v + (b[i] - v) * p);
function blendFace(a: Face, b: Face, p: number): Face {
  return {bl: lerpArr(a.bl, b.bl, p), br: lerpArr(a.br, b.br, p), lid: lerpArr(a.lid, b.lid, p), pupil: a.pupil + (b.pupil - a.pupil) * p, m: lerpArr(a.m, b.m, p)};
}
/** keyframe track: value changes ease in over `dur` seconds starting at each key time */
function trackAt<T>(keys: [number, T][], t: number, dur: number): {prev: T; cur: T; p: number} {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const prev = keys[Math.max(0, i - 1)][1];
  return {prev, cur: keys[i][1], p: i === 0 ? 1 : smooth((t - keys[i][0]) / dur)};
}

/** INERTIAL key weights (opt-in `life.poseBlend`): weight of every key at time t when each new blend starts from the blended
 *  state at its own start time (recursive, ≤ 8 keys deep). With keys ≥ dur apart this equals trackAt exactly. */
function trackWeights<T>(keys: [number, T][], t: number, dur: number, depth = 0): Map<number, number> {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const m = new Map<number, number>();
  if (i === 0 || depth > 8) { m.set(i, 1); return m; }
  const p = smooth((t - keys[i][0]) / dur);
  if (p < 1) {
    const prev = trackWeights(keys.slice(0, i), keys[i][0], dur, depth + 1);
    prev.forEach((w, k) => m.set(k, (m.get(k) ?? 0) + w * (1 - p)));
  }
  m.set(i, (m.get(i) ?? 0) + p);
  return m;
}

const deg = Math.PI / 180;

/** linear 0..1 progress of the newest pose change (for gestureSnap) */
function rawTrackU<T>(keys: [number, T][], t: number, dur: number): number {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  return i === 0 ? 1 : Math.max(0, Math.min(1, (t - keys[i][0]) / dur));
}
/** anticipation → move → overshoot → settle over a pose change of 0.6 s (18 frames at 30 fps):
 *  0–20 % (≈3.6 f) dips the OPPOSITE way, 20–85 % travels past the target, 85–100 % (≈2.7 f) settles back. s = strength 0..1. */
export function snapCurve(u: number, s = 1): number {
  const a = 0.1 * s, o = 0.06 * s;
  const sm = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  const cub = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  if (u >= 1) return 1;
  if (u < 0.2) return -a * sm(u / 0.2);
  if (u < 0.85) return -a + (1 + o + a) * cub((u - 0.2) / 0.65);
  return 1 + o - o * sm((u - 0.85) / 0.15);
}

// two-bone IK: shoulder S to hand target T, elbow bends outward
function ik(S: Pt, T: Pt, side: number): {E: Pt; H: Pt} {
  const dx = T[0] - S[0];
  const dy = T[1] - S[1];
  const d = Math.hypot(dx, dy);
  const maxD = L1 + L2 - 0.5;
  const minD = Math.max(Math.abs(L1 - L2) + 1, 0.5 * (L1 + L2)); // elbow bends at most ~145°, never backward
  const dc = Math.min(Math.max(d, minD), maxD);
  const ux = dx / (d || 1);
  const uy = dy / (d || 1);
  const H: Pt = [S[0] + ux * dc, S[1] + uy * dc];
  const a = Math.acos((L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc));
  const cand = (sgn: number): Pt => {
    const c = Math.cos(sgn * a);
    const s = Math.sin(sgn * a);
    return [S[0] + L1 * (ux * c - uy * s), S[1] + L1 * (ux * s + uy * c)];
  };
  const e1 = cand(1);
  const e2 = cand(-1);
  // pole vector: the elbow points DOWN (and a little outward), never up — no "chicken-wing" arms
  const score = (e: Pt) => e[1] + e[0] * side * 0.25;
  return {E: score(e1) > score(e2) ? e1 : e2, H};
}

/** The same two-bone solve, but where the two elbow candidates score nearly the same (the moment `ik` would flip from one to
 *  the other in a single frame) it glides between them: the elbow swings through the front of the shoulder, foreshortened,
 *  the way a real elbow does. Used by `armSolve="natural"` for explicit hands. Outside that narrow band it equals `ik`. */
function ikSmooth(S: Pt, T: Pt, side: number): {E: Pt; H: Pt} {
  const dx = T[0] - S[0], dy = T[1] - S[1];
  const d = Math.hypot(dx, dy);
  const maxD = L1 + L2 - 0.5;
  const minD = Math.max(Math.abs(L1 - L2) + 1, 0.5 * (L1 + L2));
  const dc = Math.min(Math.max(d, minD), maxD);
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const H: Pt = [S[0] + ux * dc, S[1] + uy * dc];
  const a = Math.acos((L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc));
  const cand = (sgn: number): Pt => { const c = Math.cos(sgn * a), sn = Math.sin(sgn * a); return [S[0] + L1 * (ux * c - uy * sn), S[1] + L1 * (ux * sn + uy * c)]; };
  const e1 = cand(1), e2 = cand(-1);
  const score = (e: Pt) => e[1] + e[0] * side * 0.25;
  const u = Math.max(0, Math.min(1, (score(e1) - score(e2)) / 84 + 0.5)), k = u * u * (3 - 2 * u);
  return {E: [e2[0] + (e1[0] - e2[0]) * k, e2[1] + (e1[1] - e2[1]) * k], H};
}

/** Big gestures that may lift the upper arm above 60° (arms open wide, orans, the cross, reaching up). */
export const BIG_POSES: Pose[] = ['orans', 'outstretch', 'armsUp', 'cross', 'reach', 'tambourine', 'baptize', 'chop', 'welcome', 'reachUp', 'comfort', 'recoil', 'handsToCheeks'];
const REST: Pt = [92, -217];
/** Shoulder abduction in degrees (0 = arm hanging straight down, 90 = straight out to the side). */
export const abduction = (S: Pt, E: Pt, side: number) => (Math.atan2(side * (E[0] - S[0]), E[1] - S[1]) * 180) / Math.PI;
/** IK with joint limits: outside big gestures the upper arm stays within 60° of the body and the elbow below the shoulder. */
export function ikLimited(S: Pt, T: Pt, side: number, big: boolean): {E: Pt; H: Pt} {
  let tgt: Pt = [T[0], T[1]];
  let A = ik(S, tgt, side);
  if (big) return A;
  const rest: Pt = [side * REST[0] * (Math.abs(S[0]) / 80), REST[1]];
  for (let i = 0; i < 14 && (abduction(S, A.E, side) > 60 || A.E[1] < S[1] - 4); i++) {
    tgt = [tgt[0] + (rest[0] - tgt[0]) * 0.15, tgt[1] + (rest[1] - tgt[1]) * 0.1];
    A = ik(S, tgt, side);
  }
  return A;
}

type Cap = [number, number, number, number, number]; // x1 y1 x2 y2 width (hand-local: fingers toward +x, thumb toward +y)
export const HANDS: Record<HandKind, {caps: Cap[]; front?: Cap[]; palm?: boolean; up?: boolean}> = {
  relaxed: {caps: [[32, -13, 45, -9, 13], [34, -4, 49, 0, 13], [34, 5, 48, 8, 13], [32, 13, 43, 15, 12], [8, 17, 24, 26, 13]]},
  open: {caps: [[30, -15, 62, -22, 12], [32, -5, 70, -6, 12], [32, 5, 68, 8, 12], [30, 14, 58, 22, 11], [8, 18, 28, 40, 13]]},
  point: {caps: [[30, -14, 74, -16, 12], [32, -3, 40, 0, 13], [32, 7, 40, 9, 13], [30, 15, 37, 17, 12], [10, 16, 30, 8, 13]]},
  fist: {caps: [[30, -14, 38, -13, 13], [32, -4, 40, -3, 13], [32, 6, 40, 7, 13], [30, 15, 37, 16, 12], [12, 15, 30, 6, 13]]},
  grip: {caps: [[8, 18, 34, 30, 13]], front: [[18, -22, 22, 18, 11], [28, -22, 32, 18, 11], [38, -21, 41, 16, 11], [47, -18, 49, 12, 10]]},
  pinch: {caps: [[30, -14, 52, -4, 11], [32, -2, 40, 2, 13], [32, 8, 40, 10, 13], [30, 16, 37, 18, 12], [10, 18, 50, 2, 12]]},
  bless: {caps: [[30, -15, 68, -18, 12], [32, -5, 60, 5, 12], [32, 5, 44, 16, 12], [30, 15, 58, 27, 11], [10, 18, 42, 18, 12]]},
  pray: {caps: [[30, -12, 70, -12, 12], [32, -4, 74, -4, 12], [32, 4, 72, 4, 12], [30, 12, 66, 12, 11], [8, 18, 36, 22, 12]]},
  cup: {caps: [[30, -15, 54, -28, 12], [32, -5, 60, -16, 12], [32, 5, 58, -4, 12], [30, 14, 52, 6, 11], [8, 18, 34, 34, 13]]},
  // palmUp (2026-12-09, opt-in): an open hand turned PALM UP — drawn mirrored so the thumb is on the TOP edge, fingers together
  // and their tips curling up, a palm crease instead of the knuckle line. For offering / inviting / teaching gestures.
  palmUp: {up: true, caps: [[30, 12, 58, 22, 12], [32, 4, 64, 12, 12], [32, -4, 61, 2, 12], [30, -12, 53, -6, 11], [10, 16, 22, 40, 13]]},
};
/** finger separation lines (between neighbouring capsules, knuckle → the shorter fingertip) — for `hands: 'defined'` */
const fingerGaps = (cs: Cap[], key: string, w = 2.6) => (
  <g key={key}>
    {cs.slice(0, -1).map((a, i) => {
      const b = cs[i + 1];
      const la = Math.hypot(a[2] - a[0], a[3] - a[1]), lb = Math.hypot(b[2] - b[0], b[3] - b[1]);
      const sh = la < lb ? a : b, k = 0.92;
      const x1 = (a[0] + b[0]) / 2, y1 = (a[1] + b[1]) / 2;
      const x2 = (a[2] + b[2]) / 2 * 0.5 + (sh[0] + (sh[2] - sh[0]) * k) * 0.5, y2 = (a[3] + b[3]) / 2 * 0.5 + (sh[1] + (sh[3] - sh[1]) * k) * 0.5;
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w} strokeLinecap="round" opacity={0.8} />;
    })}
  </g>
);
/** the thumb as its own digit, outlined over the palm */
const thumbOver = (c: Cap, fill: string, key: string) => (
  <g key={key}>
    <line x1={c[0]} y1={c[1]} x2={c[2]} y2={c[3]} stroke={INK} strokeWidth={c[4] + 6} strokeLinecap="round" />
    <line x1={c[0]} y1={c[1]} x2={c[2]} y2={c[3]} stroke={fill} strokeWidth={c[4]} strokeLinecap="round" />
  </g>
);
/** the defined-hand overlay for a hand kind (back = drawn over the palm, front = over the wrapped fingers of a grip) */
/** a grip seen from the back of the hand: the four fingers CROSS OVER the held shaft (which runs across the hand, along local y),
 *  stacked index → little finger down the shaft, each curling round its far side — never four bands running along the shaft */
const GRIP_WRAP: Cap[] = [[14, -16, 44, -14, 11], [15, -5, 47, -4, 11.5], [15, 6, 46, 7, 11.5], [14, 16, 41, 17, 10]];
export const handDefinition = (def: {caps: Cap[]; front?: Cap[]}, fill: string, shade: string) => {
  const fingers = def.front ? [] : def.caps.slice(0, 4);
  const thumb = def.front ? undefined : def.caps[4];
  const wrap = def.front ? GRIP_WRAP : undefined;
  return {
    frontCaps: wrap,
    back: <g>
      {fingers.length > 1 && fingerGaps(fingers, 'g')}
      {fingers.map((c, i) => <path key={`k${i}`} d={`M ${c[0] + 3} ${c[1] - c[4] * 0.32} Q ${c[0] + 6} ${c[1]} ${c[0] + 3} ${c[1] + c[4] * 0.32}`} fill="none" stroke={shade} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />)}
      {thumb && thumbOver(thumb, fill, 't')}
    </g>,
    front: wrap ? <g>{fingerGaps(wrap, 'gf', 2.4)}
      {/* the fingertips turn round the far side of the shaft: a short shade crease at each tip, the knuckle row at the start */}
      {wrap.map((c, i) => <path key={`n${i}`} d={`M ${c[2] - 3} ${c[3] - c[4] * 0.3} Q ${c[2] - 6} ${c[3]} ${c[2] - 3} ${c[3] + c[4] * 0.3}`} fill="none" stroke={shade} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />)}
      {wrap.map((c, i) => <path key={`k${i}`} d={`M ${c[0] + 4} ${c[1] - c[4] * 0.3} Q ${c[0] + 7} ${c[1]} ${c[0] + 4} ${c[1] + c[4] * 0.3}`} fill="none" stroke={shade} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />)}
    </g> : null,
  };
};
const capsDraw = (cs: Cap[], fill: string, key: string) => (
  <g key={key}>
    {cs.map((c, i) => <line key={`o${i}`} x1={c[0]} y1={c[1]} x2={c[2]} y2={c[3]} stroke={INK} strokeWidth={c[4] + 10} strokeLinecap="round" />)}
    {cs.map((c, i) => <line key={`f${i}`} x1={c[0]} y1={c[1]} x2={c[2]} y2={c[3]} stroke={fill} strokeWidth={c[4]} strokeLinecap="round" />)}
  </g>
);

/** A cartoon hand from the hand library, on its own (for close-ups): fingers point along `ang` (degrees). */
export const Hand: React.FC<{x: number; y: number; ang: number; side?: 1 | -1; kind: HandKind; skin: string; shade?: string; s?: number; children?: React.ReactNode}> = ({x, y, ang, side = 1, kind, skin, shade, s = 1, children}) => {
  const def = HANDS[kind];
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s} ${s * side * (def.up ? -1 : 1)})`}>
      <rect x={-6} y={-21} width={44} height={42} rx={16} fill={INK} stroke={INK} strokeWidth={10} />
      {capsDraw(def.caps, skin, 'c')}
      <rect x={-6} y={-21} width={44} height={42} rx={16} fill={skin} />
      {shade && (def.up
        ? <path d="M 2 10 Q 16 0 30 6" fill="none" stroke={shade} strokeWidth={4} strokeLinecap="round" />
        : <path d="M 6 -14 Q 20 -8 34 -14" fill="none" stroke={shade} strokeWidth={4} strokeLinecap="round" />)}
      {children}
      {def.front && capsDraw(def.front, skin, 'f')}
    </g>
  );
};

/** QA helper: solve both arms for a pose (with the same limits the renderer uses) and report shoulder angles / elbow height. */
export function poseArmsReport(pose: Pose, build = 1, t = 0, seed = 0) {
  const h = handTargets(pose, t, seed, true);
  const big = BIG_POSES.includes(pose);
  const out: {side: string; abduction: number; elbowUp: boolean; big: boolean}[] = [];
  for (const [side, tgt] of [[-1, h.l], [1, h.r]] as [number, Pt][]) {
    const S: Pt = [side * 80 * build, -405];
    const A = ikLimited(S, tgt, side, big);
    out.push({side: side < 0 ? 'left' : 'right', abduction: Math.round(abduction(S, A.E, side)), elbowUp: A.E[1] < S[1] - 4, big});
  }
  return out;
}

const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function handTargets(pose: Pose, t: number, seed: number, talking: boolean): {l: Pt; r: Pt} {
  const s1 = Math.sin(t * 2.1 + seed);
  const s2 = Math.sin(t * 1.3 + seed * 2);
  switch (pose) {
    case 'talking': {
      const g = talking ? 1 : 0.35;
      return {l: [-104, -250], r: [150 + 14 * s2 * g, -335 - 30 * s1 * g]};
    }
    case 'pointing':
      return {l: [-92, -240], r: [215, -360 + 6 * s2]};
    case 'scroll':
      return {l: [-78, -305 + 3 * s2], r: [78, -305 + 3 * s2]};
    case 'book':
      return {l: [-44, -300], r: [52, -312]};
    case 'writing':
      return {l: [-70, -300], r: [52 + 10 * Math.sin(t * 9), -292 + 4 * Math.sin(t * 13)]};
    case 'praying':
      return {l: [-14, -345], r: [14, -345]};
    case 'carry':
      return {l: [-110, -235], r: [98, -480]};
    case 'staff':
      return {l: [-108, -235], r: [132, -330]};
    case 'reins':
      return {l: [120, -325 + 6 * s1], r: [170, -330 + 6 * s1]};
    case 'armsUp':
      return {l: [-160, -640 + 10 * s1], r: [160, -640 - 10 * s1]};
    case 'baptize':
      return {l: [-100, -260], r: [175, -470]};
    case 'blessing':
      return {l: [-60, -300], r: [140, -470 + 6 * s2]};
    case 'iconBlessing': // as in the icons: the figure's RIGHT hand (screen-left) raised in blessing, the LEFT (screen-right) holds the Gospel
      return {l: [-140, -470 + 6 * s2], r: [60, -300]};
    case 'hold':
      return {l: [-60, -300], r: [60, -300]};
    case 'spear':
      return {l: [-110, -240], r: [125, -360]};
    case 'tambourine':
      return {l: [-120, -250], r: [165, -650 + 18 * Math.sin(t * 9)]};
    case 'orans': // prayer with hands raised, palms open (icon gesture)
      return {l: [-215, -525 + 4 * s2], r: [215, -525 + 4 * s1]};
    case 'outstretch': // arms out to both sides (Christ raising Adam and Eve)
      return {l: [-245, -400], r: [245, -400]};
    case 'reach': // right hand reaching up toward someone
      return {l: [-110, -235], r: [232, -500 + 4 * s2]};
    case 'grief': // icon gesture of sorrow: right hand raised to the cheek
      return {l: [-70, -300], r: [60, -545]};
    case 'cross': // arms straight out along the crossbeam (Crucifixion icon)
      return {l: [-272, -440], r: [272, -440]};
    case 'chop': // both hands together on an axe handle, raised over the right shoulder
      return {l: [120, -560 + 6 * s1], r: [160, -600 + 6 * s1]};
    case 'shrug': // "I don't know": elbows out to the sides in a V, forearms angled up and out, hands wide at chest height, palms up
      return {l: [-228, -382], r: [228, -382]};
    case 'teach': // open palm out to the left while the right hand holds a book at the chest
      return {l: [-190, -330 + 4 * s2], r: [44, -318]};
    // ---- reference gestures (02_gestures.png); 'r' = the screen-right hand ----
    case 'explain': // one open palm out at chest height, on the stressed word
      return {l: [-92, -222 + 2 * s2], r: [178, -350 + 4 * s1]};
    case 'thinkChin': // hand to chin, the other arm across the body under the elbow
      return {l: [42, -318], r: [26, -488]};
    case 'welcome': // arms open wide at chest height: invitation, "come and see"
      return {l: [-250, -345 + 3 * s2], r: [250, -345 + 3 * s1]};
    case 'handOnHeart': // sincerity, conscience, "I believe"
      return {l: [-92, -222 + 2 * s2], r: [-18, -380]};
    case 'reachUp': // longing toward the light / heaven
      return {l: [-100, -230], r: [150, -690 + 6 * s2]};
    case 'reachDown': // lifting someone (Anastasis: by the wrist)
      return {l: [-110, -250], r: [232, -205]};
    case 'headInHands': // grief, despair, shame
      return {l: [-46, -500], r: [46, -500]};
    case 'handsToCheeks': // shock, horror
      return {l: [-98, -468], r: [98, -468]};
    case 'recoil': // fear: palms out between self and the threat
      return {l: [-130, -440], r: [170, -500]};
    case 'stop': // warning, rebuke, "do not": one palm raised out
      return {l: [-92, -222 + 2 * s2], r: [178, -515]};
    case 'comfort': // hand on a neighbour's shoulder (the neighbour stands to screen-right)
      return {l: [-92, -222 + 2 * s2], r: [262, -420]};
    case 'idle':
    default:
      // rest: upper arms close to the body, elbows slightly bent, hands near the thighs
      return {l: [-92, -217 + 2 * s2], r: [92, -217 + 2 * s1]};
  }
}

/** `arms: 'real'` resting hands — the offset added to the built-in idle targets (±92, −217 + the ±2 breathing drift):
 *  hands at the SIDES of the thighs (shoulder x + 24, measured on CMU mocap), one hand (seeded) resting a little higher and
 *  further in (its elbow bent more), each hand drifting on its own slow rhythm, so the two are never mirror twins. */
export function realRestDelta(t: number, seed: number, build = 1, roundShoulders = false): {l: Pt; r: Pt} {
  const shX0 = (roundShoulders ? 94 : 80) * build;
  const fwdSide = rnd(seed * 13 + 1) < 0.5 ? -1 : 1;
  const asym = 5 + 5 * rnd(seed * 7 + 3);
  const out = {l: [0, 0] as Pt, r: [0, 0] as Pt};
  for (const side of [-1, 1]) {
    const fw = side === fwdSide ? 1 : 0;
    const fr = side < 0 ? 0.11 + 0.05 * rnd(seed * 3 + 5) : 0.16 + 0.05 * rnd(seed * 5 + 9);
    const drift = 2.6 * Math.sin(2 * Math.PI * fr * t + seed * 1.7 + side) + 1.2 * Math.sin(2 * Math.PI * fr * 2.3 * t + seed);
    const tx = side * (shX0 + 24 - fw * asym * 0.7) + 0.6 * drift, ty = -218 - fw * asym + drift * 0.5;
    (side < 0 ? out.l : out.r)[0] = tx - side * 92;
    (side < 0 ? out.l : out.r)[1] = ty + 217;
  }
  return out;
}
/** the full `arms: 'real'` rest targets (built-in idle + realRestDelta) — what a free hand returns to */
export function realRestHands(t: number, seed: number, build = 1, roundShoulders = false): {l: Pt; r: Pt} {
  const s1 = Math.sin(t * 2.1 + seed), s2 = Math.sin(t * 1.3 + seed * 2);
  const d = realRestDelta(t, seed, build, roundShoulders);
  return {l: [-92 + d.l[0], -217 + 2 * s2 + d.l[1]], r: [92 + d.r[0], -217 + 2 * s1 + d.r[1]]};
}

// mouth openness from a gentle "speech" oscillation
function speech(t: number, seed: number) {
  const a = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 4.1 + seed);
  const b = 0.55 + 0.45 * Math.sin(t * 2 * Math.PI * 1.6 + seed * 3);
  return Math.max(0, a * b);
}

/** MASTERY (AU9): lifts the nose a few units; with dy 0 it adds NO element, so default faces render exactly as before */
const NoseLift: React.FC<{dy: number; children?: React.ReactNode}> = ({dy, children}) => dy ? <g transform={`translate(0 ${dy})`}>{children}</g> : <>{children}</>;

export const Person: React.FC<PersonProps> = ({
  look: lookIn,
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  expression = 'neutral',
  pose = 'idle',
  talking = false,
  t,
  seed = 0,
  walking = false,
  walkSpeed = 110,
  lookX = 0,
  lookY = 0,
  hideBelow = false,
  beardOverArms,
  layer = 'all',
  back: backProp = false,
  extra,
  opacity = 1,
  expressions,
  poses,
  faceStyle: faceStyleProp,
  headScale: headScaleProp,
  headStretch: headStretchProp,
  turn: turnProp = 0,
  turnMode: turnModeProp = 'slide',
  elbowsAtSides = false,
  elbows: elbowsProp,
  armSolve,
  armLead,
  spine,
  cloth: clothProp,
  yaw: yawProp,
  bodyYaw: bodyYawProp,
  yawStyle,
  lookSplit,
  hang = 0,
  hangStyle = 'thief',
  hangHeave = true,
  build: buildProp = 1,
  neck,
  eyesClosed = 0,
  tilt = 0,
  hands: handsProp,
  hold,
  holdOver,
  handShape,
  palmOut,
  trueHand,
  roundShoulders,
  armsReal: armsRealProp,
  armsBehind,
  viseme,
  pitch = 0,
  faceParams,
  faceExtras,
  headOffset,
  life,
  probeInfo,
}) => {
  // TRUE TURNAROUND (opt-in `yaw`, Turnaround.ts): one angle turns head and body from the front view round to the back view
  const yf = yawProp !== undefined && !(hang > 0) && layer === 'all' ? yawFrame(yawProp) : null;
  const yb = yf ? (bodyYawProp !== undefined ? yawFrame(Math.max(yf.deg - 75, Math.min(yf.deg + 75, bodyYawProp))) : yf) : null;   // the BODY's own angle
  const svH = yawStyle === 'solid' && yf ? solidView(yf.deg) : null;     // THE SOLID TURN (opt-in): the head's view
  const hb = backProp && !yf;                 // the HEAD is the plain back view
  const back = backProp || !!yb?.back;       // the BODY is seen from behind
  const turn = yf ? Math.max(-1, Math.min(1, yf.deg / 40)) : turnProp;
  const turnMode: 'slide' | 'threeQuarter' = yf ? 'threeQuarter' : turnModeProp;
  const styleCtx = React.useContext(CharacterStyleContext);
  const PP = styleCtx.proportion;
  // GROWN FACE (opt-in `faceLook: 'grown'`, look stage 1, 2026-12-25): an adult's face is read as a grown man's or woman's.
  // A child's bundle is left alone. Without the style flag `look` is the very object the scene passed.
  const look = React.useMemo(() => (styleCtx.faceLook === 'grown' && !PP?.name?.startsWith('child') ? grownFace(lookIn) : lookIn), [lookIn, styleCtx.faceLook, PP?.name]);
  const build = buildProp * (PP?.build ?? 1);
  const sv = yawStyle === 'solid' && yb && solidCan(look) ? solidView(yb.deg) : null;   // THE SOLID TURN: the body's view (null = this garment keeps the first turned body)
  const faceStyle: FaceStyle = faceStyleProp ?? styleCtx.faceStyle ?? DEFAULT_FACE_STYLE;
  const headScale = headScaleProp ?? PP?.headScale ?? styleCtx.headScale ?? HEAD_SCALE;
  const hs0 = headStretchProp ?? PP?.headStretch ?? styleCtx.headStretch ?? [1, 1];
  const headStretch: [number, number] = look.face?.long ? [hs0[0] / Math.sqrt(look.face.long), hs0[1] * look.face.long] : [hs0[0], hs0[1]];
  const neckLen = neck ?? PP?.neck ?? (headScale < 1.2 ? 24 : 0);
  let lift = `translate(${headOffset?.[0] ?? 0} ${-neckLen + (headOffset?.[1] ?? 0)})`;
  const headT = `translate(0 -420) scale(${headScale}) translate(0 420)`;
  const headDeep = svH ? headWide(svH) : 1;                               // THE SOLID TURN: a head is deeper than it is wide
  const headShape = headDeep > 1.0005 && svH
    ? `translate(${(svH.s * 96).toFixed(2)} ${HY}) scale(${(headStretch[0] * headDeep).toFixed(4)} ${headStretch[1]}) translate(${(-svH.s * 96).toFixed(2)} ${-HY})`
    : `translate(0 ${HY}) scale(${headStretch[0]} ${headStretch[1]}) translate(0 ${-HY})`;
  const uid = useId().replace(/:/g, '');
  // RIG PROBE (QA only, src/engine/qa/RigProbe.tsx): off in every normal render -> `pt()` is undefined and nothing is added
  const probe = probeOn();
  const pt = (part: string) => probeTag(probe, uid, part);
  const ex = trackAt(expressions ?? [[-1e9, expression]], t, 0.9);
  const exKeys: [number, Expression][] = expressions ?? [[-1e9, expression]];
  const F0 = faceParams ?? (life?.poseBlend === 'inertial' && exKeys.length > 1
    ? (() => { const ws = trackWeights(exKeys, t, 0.9); let acc: Face | null = null; let wsum = 0;
        ws.forEach((w, k) => { const f = FACES[exKeys[k][1]]; acc = acc ? blendFace(acc, f, w / (wsum + w)) : f; wsum += w; });
        return acc ?? FACES[ex.cur]; })()
    : blendFace(FACES[ex.prev], FACES[ex.cur], ex.p));
  // per-character face temperament: some faces smile less (Christ), some have heavier lids — applied on top of every expression
  const F = look.face && (look.face.smile !== undefined || look.face.lids)
    ? {...F0, m: [F0.m[0], F0.m[1] > 0 ? F0.m[1] * (look.face.smile ?? 1) : F0.m[1], F0.m[2], F0.m[3]], lid: [Math.min(0.85, F0.lid[0] + (look.face.lids ?? 0)), F0.lid[1], F0.lid[2] * (look.face.smile ?? 1)]}
    : F0;
  const knit = (ex.cur === 'anguish' ? ex.p : 0) + (ex.prev === 'anguish' ? 1 - ex.p : 0); // brow crease of earnest effort
  const ps = trackAt(poses ?? [[-1e9, pose]], t, 0.6);
  if (life?.gestureSnap) ps.p = snapCurve(rawTrackU(poses ?? [[-1e9, pose]], t, 0.6), life.gestureSnap);
  pose = ps.p > 0.5 ? ps.cur : ps.prev;

  // --- life: breathing, walking bob, blinking ---
  const breath = life?.breathValue !== undefined ? life.breathValue : Math.sin((t + seed) * 2 * Math.PI / (life?.breathPeriod ?? 3.6));
  const walkPh = (t + seed * 0.37) * 2 * Math.PI * 1.6;
  // REAL WALK (owner 2026-12-07): planted stance foot, swing foot in an arc, 2 hip bobs per stride, arms opposite the legs,
  // a constant small lean into the walk — and NO side-to-side rocking. Move the figure at walkSpeed·scale px/s (walkTravel).
  const wDir = turn < 0 ? -1 : 1;
  const sOpt = life?.stride;   // opt-in walk style (MotionLibrary); undefined = the original walk, unchanged
  const stride0 = plantedStride(t, sOpt ? {speed: walkSpeed, seed, stepsPerSec: life?.stepsPerSec, liftH: sOpt.liftH, duty: sOpt.duty, limp: sOpt.limp} : {speed: walkSpeed, seed, stepsPerSec: life?.stepsPerSec});
  const sK = sOpt ? Math.max(0, Math.min(1, sOpt.k ?? 1)) : 1;
  const stride = sOpt ? {
    ...stride0, lean: (sOpt.lean ?? stride0.lean) * sK,
    footL: {...stride0.footL, fwd: stride0.footL.fwd * sK, lift: stride0.footL.lift * sK, pitch: stride0.footL.pitch * sK},
    footR: {...stride0.footR, fwd: stride0.footR.fwd * sK, lift: stride0.footR.lift * sK, pitch: stride0.footR.pitch * sK},
    armL: stride0.armL * (sOpt.arm ?? 1) * sK, armR: stride0.armR * (sOpt.arm ?? 1) * sK,
  } : stride0;
  const feetOv = life?.feet;            // opt-in distance-matched feet (walk upgrade P2)
  const feetOn = walking || !!feetOv;
  const robeStride = !!life?.robeStride && !look.short && !look.kilt && !look.modern;
  // a bare leg with a knee (opt-in `legLook`): then the feet stand on the GROUND, not on the body's bob and lean
  const jointed = styleCtx.legLook === 'jointed' && styleCtx.handLook === 'flesh' && feetOn && !!look.short && !look.kilt && !look.modern && !(hang > 0);
  const tIdle = life?.still ? 0 : t;                                  // the clock of the built-in idle sway (opt-in `life.still` stops it)
  const idleSway = hang > 0 ? 0 : Math.sin(tIdle * 0.35 + seed * 1.7) * 0.7;
  const bob = feetOv && feetOv.hipBob !== undefined ? breath * 2.5 * (walking ? 0 : 1) + feetOv.hipBob : walking ? (sOpt ? breath * 2.5 * (1 - sK) + stride.hipBob * sK : stride.hipBob) : breath * 2.5;
  const feetTravel = feetOv?.travel ?? (yb ? Math.sin(yb.rad) : wDir);
  const feetLean = feetOv?.lean !== undefined ? (yb ? Math.sin(yb.rad) : wDir) * feetOv.lean - (yb ? Math.cos(yb.rad) : 1 - 0.45 * Math.min(1, Math.abs(turn))) * (feetOv.roll ?? 0) : null;   // Ultra T13: a planned walk leans the body itself
  const sway = feetLean !== null ? feetLean : walking ? (sOpt ? idleSway * (1 - sK) + wDir * stride.lean : wDir * stride.lean) : idleSway; // walking: steady lean, never a rock
  const headTilt = Math.sin(tIdle * 0.27 + seed * 2.3) * 1.6 * (1 - eyesClosed) + turn * 3 + tilt + (hang > 0 && hangStyle === 'icon' ? -14 * Math.min(1, hang) : 0); // small natural head tilt, different for everyone
  const hemSway0 = feetOv ? (life?.hemLag ?? 0) + wDir * (feetOv.l.fwd - feetOv.r.fwd) / 150 + Math.sin(tIdle * 0.6 + seed) * 0.3 : (life?.hemLag ?? 0) + (walking ? wDir * (stride.footL.fwd - stride.footR.fwd) / Math.max(1, stride.stepLen) * 1.2 + (sOpt ? Math.sin(tIdle * 0.6 + seed) * (1 - sK) : 0) : Math.sin(tIdle * 0.6 + seed) * 1.0); // robe hem trails the body

  // HANGING (opt-in `hang`): the body sags below hands fixed on the beam; a living man heaves up to breathe
  const hangK = Math.max(0, Math.min(1, hang));
  const hangIcon = hangStyle === 'icon';
  const hangPer = 2.6 + (seed % 5) * 0.3;
  const hangPh = (((t + seed * 0.71) % hangPer) + hangPer) % hangPer / hangPer;
  const heave = hangK > 0 && hangHeave ? (hangPh < 0.32 ? smooth(hangPh / 0.32) : hangPh < 0.5 ? 1 : 1 - smooth((hangPh - 0.5) / 0.5)) : 0;
  const hangDrop = hangK * ((hangIcon ? 12 : 62) - heave * (hangIcon ? 8 : 26));   // rig units the body hangs below its standing height
  const hangLift = hangK > 0 ? hangDrop + bob : 0;                                  // the feet stay put (tied to the upright)
  if (hangK > 0) {
    // the head sinks forward between the raised shoulders and lifts a little on each heave
    const sink = hangK * (hangIcon ? 8 : 16) * (1 - heave * 0.6);
    lift = `translate(${headOffset?.[0] ?? 0} ${-neckLen + (headOffset?.[1] ?? 0) + sink})`;
    pitch = pitch + hangK * (hangIcon ? 0.25 : 0.4) * (1 - heave * 0.7);
  }
  // CLOTH (opt-in, Ultra T12). Everything the sims read is a pure function of time (cloth.track, cloth.wind), never this
  // frame's own prop values, so frames can be rendered in any order.
  const cloth = clothProp && layer !== 'arms' ? {...clothProp, flip: clothProp.flip ?? flip} : null;
  const clothNow = cloth?.track ? cloth.track(t) : undefined;
  const clothStrand = (o: StrandOpts) => (cloth ? strandSim(cloth, t, o, clothNow) : null);
  const clothSkirt = cloth && !hideBelow && !look.kilt && !look.modern && !(hang > 0) ? skirtSim(cloth, t, {short: !!look.short}) : null;
  const clothBands = !!clothSkirt && cloth?.detail !== 'far' && !spine;
  // the rig's own step-by-step hem swing (and its small idle sway) stays, on top of the simulated lag
  const stepSkew = clothSkirt ? hemSway0 - (life?.hemLag ?? 0) : 0;
  const clothRows = clothSkirt && clothBands && Math.abs(stepSkew) > 1e-4 ? {...clothSkirt, rows: clothSkirt.rows.map((q, i) => {
    const dx = (q.l[1] - clothSkirt.rows[0].l[1]) * Math.tan((stepSkew * Math.PI) / 180) * 1.4 * (i ? 1 : 0); // same hem shift as skewX about y -430
    return {l: [q.l[0] + dx, q.l[1]] as [number, number], r: [q.r[0] + dx, q.r[1]] as [number, number]};
  })} : clothSkirt;
  const hemSway = clothSkirt ? (clothBands ? 0 : clothSkirt.skew + stepSkew) : hemSway0;
  const beardLen = look.beard && look.beard !== 'none' ? -452 - ({trimmed: -452, short: -400, medium: -335, long: -262, pointed: -240, forked: -290, full: -392}[look.beard] ?? -452) : 0;
  const clothBeard = beardLen >= 48 ? clothStrand({id: 'beard', parent: 'head', root: [0, -452], len: beardLen, om: 16, damp: 5.5, drag: 0.45, cap: 9}) : null;
  const beardSway = clothBeard ? -clothBeard.swing + Math.sin(tIdle * 1.1 + seed) * 0.5
    : (life?.beardLag ?? 0) + Math.sin(tIdle * 1.1 + seed) * 1.4 + (walking ? Math.sin(walkPh - 0.8) * 1.2 * sK : 0);
  const period = 3.1 + (seed % 5) * 0.37;
  const ph = ((t + seed * 1.13) % period) / period;
  const blinkT = ph * period; // seconds into cycle
  const dbl = Math.floor((t + seed * 1.13) / period) % 3 === 1; // every third blink is a double blink
  const blink = life?.blink !== undefined ? Math.max(eyesClosed, life.blink) : Math.max(eyesClosed, blinkT < 0.13 ? Math.sin((blinkT / 0.13) * Math.PI) : dbl && blinkT > 0.22 && blinkT < 0.35 ? Math.sin(((blinkT - 0.22) / 0.13) * Math.PI) : 0);
  // small eye darts (saccades) every ~1.5 s
  const sacN = Math.floor((t + seed * 0.7) / 1.6);
  const sacX = (life?.dart ? life.dart[0] : (rnd(seed * 31 + sacN) - 0.5) * 0.35) * (1 - eyesClosed);
  const sacY = (life?.dart ? life.dart[1] : (rnd(seed * 17 + sacN * 3) - 0.5) * 0.2) * (1 - eyesClosed);
  const gazeUpDown = lookY, gazeSide = lookX;   // where the scene aimed the eyes, before the dart and the head's own pitch (used by gazeLook 'read')
  lookX = lookX + sacX;
  lookY = lookY + sacY + pitch * 0.6;
  const mouthOpen = talking && !viseme ? speech(t, seed) : 0;
  const browTalk = talking ? Math.max(0, Math.sin(t * 1.6 + seed)) * -3 : 0;

  // SPINE (opt-in `spine`, SpineWarp.tsx): the head rides on the moved neck and stays level
  const spF = hang > 0 ? null : spineFrame(spine, {hemFollow: look.short ? 0 : 0.6});
  const spHead: Pt = spF ? (() => { const n = spF.chest([0, -436]); return [n[0], n[1] + 436] as Pt; })() : [0, 0];
  if (spF) {
    const hr = (headTilt * Math.PI) / 180;
    lift = `translate(${(spHead[0] * Math.cos(hr) + spHead[1] * Math.sin(hr)).toFixed(2)} ${(-spHead[0] * Math.sin(hr) + spHead[1] * Math.cos(hr)).toFixed(2)}) ${lift}`;
  }
  if (yf) lift = `translate(${(svH ? headForward(svH) : yf.headFwd).toFixed(2)} 0) ${lift}`;
  const hA = handTargets(ps.prev, t, seed, talking);
  const hB = handTargets(ps.cur, t, seed, talking);
  const poseKeys: [number, Pose][] = poses ?? [[-1e9, pose]];
  const gndPt = (q: Pt): Pt => { const a = (-sway * Math.PI) / 180, gx = q[0], gy = q[1] - bob; return [gx * Math.cos(a) - gy * Math.sin(a), gx * Math.sin(a) + gy * Math.cos(a)]; };
  const hands0 = handsProp && life?.handsGround ? {l: gndPt(handsProp.l), r: gndPt(handsProp.r)} : handsProp ?? (life?.poseBlend === 'inertial' && poseKeys.length > 1 && !life?.gestureSnap
    ? (() => { const ws = trackWeights(poseKeys, t, 0.6); const l: Pt = [0, 0], r: Pt = [0, 0];
        ws.forEach((w, k) => { const h = handTargets(poseKeys[k][1], t, seed, talking); l[0] += h.l[0] * w; l[1] += h.l[1] * w; r[0] += h.r[0] * w; r[1] += h.r[1] * w; });
        return {l, r}; })()
    : {l: lerpArr(hA.l, hB.l, ps.p) as Pt, r: lerpArr(hA.r, hB.r, ps.p) as Pt});
  // REAL ARMS (opt-in `arms: 'real'`): resting hands hang at the SIDES of the thighs (measured: hand ≈ shoulder x + 24) and the
  // two hands are never mirror twins — one hand a little higher / more forward (seeded), each drifting on its own slow rhythm
  const armsReal = (armsRealProp ?? styleCtx.arms === 'real') && !(hang > 0);
  if (armsReal && !handsProp) {
    const wIdle = Math.max(0, Math.min(1, (ps.cur === 'idle' ? ps.p : 0) + (ps.prev === 'idle' ? 1 - ps.p : 0)));
    if (wIdle > 0) {
      const d = realRestDelta(t, seed, build, !!roundShoulders);
      hands0.l[0] += d.l[0] * wIdle; hands0.l[1] += d.l[1] * wIdle;
      hands0.r[0] += d.r[0] * wIdle; hands0.r[1] += d.r[1] * wIdle;
    }
  }
  // NATURAL ARMS (opt-in `armSolve="natural"`): the FREE hand of a named pose hangs like a resting hand. Many poses park the
  // idle hand 20-45 units above rest ([-108, -235] in `staff`, [-110, -240] in `spear`, [-104, -250] in `talking`), which
  // bends that elbow and reads as a hand on the hip (owner, Goliath v3: "the crooked free arm"). A hand within 36 units of the
  // rest place goes all the way to rest; the pull fades out by 70 units, so a hand that is doing something is never touched.
  if (armSolve === 'natural' && !handsProp && !(hang > 0)) {
    const idleT = handTargets('idle', t, seed, talking);
    const d = armsReal ? realRestDelta(t, seed, build, !!roundShoulders) : {l: [0, 0] as Pt, r: [0, 0] as Pt};
    (['l', 'r'] as const).forEach((k) => {
      const dd = Math.hypot(hands0[k][0] - idleT[k][0], hands0[k][1] - idleT[k][1]);
      const u = Math.max(0, Math.min(1, (70 - dd) / 34));
      const w = u * u * (3 - 2 * u);
      if (w > 0) hands0[k] = [hands0[k][0] + (idleT[k][0] + d[k][0] - hands0[k][0]) * w, hands0[k][1] + (idleT[k][1] + d[k][1] - hands0[k][1]) * w];
    });
  }
  // walking arm swing (only on free resting arms): forward/back along the walk, opposite the same-side leg
  const swingK = feetOn && !handsProp && pose === 'idle' ? 1 : 0;
  const aL = feetOv ? feetOv.armL ?? 0 : stride.armL, aR = feetOv ? feetOv.armR ?? 0 : stride.armR;
  // a TURNED walker (yaw, Ultra T13) swings its arms along its own forward axis: the swing is given to yawArm as depth, so it
  // shows fully in profile and is foreshortened when the figure walks toward the camera
  const yawSwing = swingK && yb ? {l: aL, r: aR} : null;
  // (THE SOLID TURN swings the arm as a true pendulum in SolidTurn.solidArm: the hand is not lifted here, so the elbow stays in)
  const handsPre = yawSwing && sv ? hands0
    : yawSwing ? {l: [hands0.l[0], hands0.l[1] - Math.abs(aL) * 0.14] as Pt, r: [hands0.r[0], hands0.r[1] - Math.abs(aR) * 0.14] as Pt}
    : swingK && feetOv?.swing ? {l: [hands0.l[0] + feetOv.swing.l[0], hands0.l[1] + feetOv.swing.l[1]] as Pt, r: [hands0.r[0] + feetOv.swing.r[0], hands0.r[1] + feetOv.swing.r[1]] as Pt}
    : swingK ? {l: [hands0.l[0] + wDir * aL, hands0.l[1] - Math.abs(aL) * 0.25] as Pt, r: [hands0.r[0] + wDir * aR, hands0.r[1] - Math.abs(aR) * 0.25] as Pt} : hands0;
  const shrug = (ps.cur === 'shrug' ? ps.p : 0) + (ps.prev === 'shrug' ? 1 - ps.p : 0);
  const shoulderY = -405 - 16 * shrug - hangK * (hangIcon ? 5 : 14) * (1 - heave * 0.4);
  // roundShoulders also moves the shoulder JOINT out to the torso edge (owner 2026-12-14: arms must leave the body at the
  // shoulder, not from inside the chest): ±94 instead of ±80, so the deltoid cap meets the robe's rounded shoulder line.
  const shX = roundShoulders ? 94 : 80;
  const SL: Pt = [-shX * build, shoulderY];
  const SR: Pt = [shX * build, shoulderY];
  // SPINE: the arms are solved in the chest's own frame. A hand at rest hangs by gravity from its (moved) shoulder, a hand
  // that holds on to the world (`spine.anchor`) stays where the scene put it, every other hand rides with the chest.
  const hands: {l: Pt; r: Pt} = spF ? (() => {
    const idleT = handTargets('idle', t, seed, talking);
    const dR = armsReal ? realRestDelta(t, seed, build, !!roundShoulders) : {l: [0, 0] as Pt, r: [0, 0] as Pt};
    const one = (k: 'l' | 'r', S0: Pt): Pt => {
      const T = handsPre[k];
      if (spine?.anchor?.[k]) return spF.handIn(S0, T, 'world') as Pt;
      const dd = Math.hypot(T[0] - idleT[k][0] - dR[k][0], T[1] - idleT[k][1] - dR[k][1]);
      const u = Math.max(0, Math.min(1, (90 - dd) / 50)), w = u * u * (3 - 2 * u);
      if (w <= 0) return T;
      const Hg = spF.handIn(S0, T, 'hang');
      return [T[0] + (Hg[0] - T[0]) * w, T[1] + (Hg[1] - T[1]) * w];
    };
    return {l: one('l', SL), r: one('r', SR)};
  })() : handsPre;
  const big = !!handsProp || BIG_POSES.includes(pose) || hangK > 0;
  if (hangK > 0 && !handsProp) {
    // the wrists are fixed on the beam at world y −440: in the sagging body's frame that is higher by hangDrop (+ the breath bob)
    const hy = -440 - hangDrop - bob;
    const dy = hy - shoulderY, reach = 186;
    const hx = 80 * build + Math.sqrt(Math.max(0, reach * reach - dy * dy));
    hands.l = [-hx, hy]; hands.r = [hx, hy];
  }
  // NATURAL ARM (opt-in `armSolve="natural"`, Ultra T09): see the prop's note. Continuous in the hand target (blends and a
  // bisection, no branches that flip), so a moving hand never makes the elbow pop.
  const naturalArm = (S: Pt, T: Pt, A: {E: Pt; H: Pt}, side: number): {E: Pt; H: Pt} => {
    const edge = (roundShoulders ? 100 : 90) * build;
    const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    let E: Pt = A.E, H: Pt = [A.H[0], A.H[1]];
    {
      const ex = side * A.E[0];
      const inW = Math.min(1, Math.max(0, (edge - ex + 8) / 30));
      const flareW = Math.min(1, Math.max(0, (side * S[0] - side * T[0]) / 24)) * Math.min(1, Math.max(0, (ex - 108 * build) / 28));
      // an elbow at or above the shoulder is a raised arm: leave it to the plain solve (fades in over 24 units, no switch)
      const below = Math.min(1, Math.max(0, (A.E[1] - S[1] + 20) / 40));
      // a hand right by its own shoulder: the plain solve spins there (its direction flips as the hand passes the joint), so
      // the elbow hangs at the side and the forearm comes straight up, like a hand laid on one's own shoulder
      const nu = Math.min(1, Math.max(0, (115 - dist(T, S)) / 24));
      const w = Math.max(Math.max(inW, flareW) * below * below * (3 - 2 * below), nu * nu * (3 - 2 * nu));
      if (w > 0) {
        // the pinned elbow: at the torso edge, hanging. If the forearm cannot reach the hand from there, the elbow first comes
        // FORWARD (it rises along the body line and the upper arm shortens, never below 0.55 of its length), and only then a
        // little INWARD (12 units inside the body line with a full-length upper arm, up to 34 when it is shortened by a
        // quarter: an elbow may sit in front of the ribs only when it points at the camera). What is still missing, the hand gives up.
        const px = edge + 4 * build;
        const dx = Math.min(L1 - 1, Math.abs(px - side * S[0]));
        const yHang = S[1] + Math.sqrt(L1 * L1 - dx * dx), yFwd = S[1] + Math.sqrt(Math.max(1, 0.3025 * L1 * L1 - dx * dx));
        const onLine = (k: number): Pt => [side * px, yHang + (yFwd - yHang) * k];
        let P: Pt = onLine(0);
        if (dist(T, P) > L2) {
          // kc = the point of that line nearest the hand. If even that cannot reach, the elbow waits there (it moves smoothly
          // with the hand); if it can, the elbow takes the LOWEST place that reaches.
          const kc = Math.min(1, Math.max(0, (yHang - T[1]) / (yHang - yFwd)));
          let lo = 0, hi = kc;
          if (dist(T, onLine(kc)) <= L2) { for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (dist(T, onLine(m)) > L2) lo = m; else hi = m; } }
          P = onLine(hi);
        }
        const need = dist(T, P);
        if (need > L2) {
          const full: Pt = [T[0] + (P[0] - T[0]) * (L2 / need), T[1] + (P[1] - T[1]) * (L2 / need)];
          const ok = (k: number) => { const Q = mix(P, full, k); const d = dist(Q, S); const sh = Math.max(0, Math.min(1, (L1 - d) / (0.25 * L1))); return edge - side * Q[0] <= (12 + 22 * sh * sh * (3 - 2 * sh)) * build && d >= 0.5 * L1 && d <= L1 + 0.5; };
          let lo = 0, hi = 1;
          if (!ok(1)) { for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } } else lo = 1;
          P = mix(P, full, lo);
        }
        const wk = w * w * (3 - 2 * w);
        E = mix(A.E, P, wk);
        const fl = dist(T, E);
        const Hn: Pt = fl > L2 ? [E[0] + ((T[0] - E[0]) / fl) * L2, E[1] + ((T[1] - E[1]) / fl) * L2] : [T[0], T[1]];
        H = mix(A.H, Hn, wk);
      }
    }
    // FACE GUARD: where the forearm would enter the inner face, the hand stops there (it touches the face, never crosses it)
    const fc: Pt = [0, -420 + (HY + 420) * headScale];
    const fa = HR * headScale * headStretch[0] * 0.56, fb = HR * headScale * headStretch[1] * 0.56;
    const ox = (E[0] - fc[0]) / fa, oy = (E[1] - fc[1]) / fb, ddx = (H[0] - E[0]) / fa, ddy = (H[1] - E[1]) / fb;
    const qa = ddx * ddx + ddy * ddy, qb = 2 * (ox * ddx + oy * ddy), qc = ox * ox + oy * oy - 1;
    const disc = qb * qb - 4 * qa * qc;
    if (qc > 0 && qa > 1e-9 && disc > 0) {
      const u = (-qb - Math.sqrt(disc)) / (2 * qa);
      if (u > 0 && u < 1) {
        // how deep the forearm cuts into the face (0 = it only grazes the edge): the repair fades in with it, so a hand
        // passing the face never jumps
        const us = Math.max(0, Math.min(1, -(ox * ddx + oy * ddy) / qa));
        const pen = Math.max(0, Math.min(1, (1 - Math.hypot(ox + us * ddx, oy + us * ddy)) / 0.55)), k = pen * pen * (3 - 2 * pen);
        H = mix(H, [E[0] + (H[0] - E[0]) * u, E[1] + (H[1] - E[1]) * u], k);
      }
    }
    return {E, H};
  };
  const sideArm = (S: Pt, T: Pt, side: number): {E: Pt; H: Pt} => {
    const Ex = handsProp && elbowsProp ? (side < 0 ? elbowsProp.l : elbowsProp.r) : undefined;
    if (Ex) return {E: [Ex[0], Ex[1]] as Pt, H: [T[0], T[1]] as Pt};
    const A = ikLimited(S, T, side, big);
    if (handsProp && (side < 0 ? armsBehind?.l : armsBehind?.r)) {
      // an arm going BEHIND the back: seen from the front the elbow stays just outside the torso at the side (the upper arm
      // angles back, foreshortened), the forearm runs in behind the hips — blend in as the hand moves inside the body line
      const edge0 = (roundShoulders ? 100 : 90) * build;
      const wB = Math.max(0, Math.min(1, (edge0 + 30 - side * T[0]) / 60));
      const EB: Pt = [side * (edge0 + 30 * build), S[1] + 94];
      return {E: [A.E[0] + (EB[0] - A.E[0]) * wB, A.E[1] + (EB[1] - A.E[1]) * wB], H: [T[0], T[1]]};
    }
    const Ld = armSolve === 'natural' && handsProp && !BIG_POSES.includes(pose) && hangK <= 0 ? (side < 0 ? armLead?.l : armLead?.r) : undefined;
    if (Ld) {
      const now = naturalArm(S, T, ikSmooth(S, T, side), side), next = naturalArm(S, [Ld[0], Ld[1]], ikSmooth(S, [Ld[0], Ld[1]], side), side);
      const dx = next.E[0] - now.H[0], dy = next.E[1] - now.H[1], d = Math.hypot(dx, dy) || 1, dNow = Math.hypot(now.E[0] - now.H[0], now.E[1] - now.H[1]);
      // the forearm is never longer than it is without the lead (4 units of give, so that nothing snaps)
      const k = Math.min(1, (Math.max(dNow, L2) + 4) / d);
      return {E: [now.H[0] + dx * k, now.H[1] + dy * k], H: now.H};
    }
    if (armSolve === 'natural' && !BIG_POSES.includes(pose) && hangK <= 0) return naturalArm(S, T, handsProp ? ikSmooth(S, T, side) : A, side);
    if (!elbowsAtSides || !handsProp) return A;
    const edge = (roundShoulders ? 100 : 90) * build;          // torso edge at elbow height
    const ex = side * A.E[0];
    const inW = Math.min(1, Math.max(0, (edge - ex) / 18));     // elbow folding into the stomach
    const flareW = side * T[0] < side * S[0] ? Math.min(1, Math.max(0, (ex - 112 * build) / 16)) : 0; // wings when hands meet in front
    const w = Math.max(inW, flareW);
    if (w <= 0 || A.E[1] < S[1]) return A;
    const px = edge + 4 * build;
    const dx = Math.min(L1 - 1, Math.abs(px - side * S[0]));
    const Ep: Pt = [side * px, S[1] + Math.sqrt(L1 * L1 - dx * dx)];
    const E: Pt = [A.E[0] + (Ep[0] - A.E[0]) * w, A.E[1] + (Ep[1] - A.E[1]) * w];
    // the hand stays on its target (forearm foreshortened); if the target is beyond reach from the pinned elbow, it stops at L2
    const fx = T[0] - E[0], fy = T[1] - E[1], fl = Math.hypot(fx, fy);
    const H: Pt = fl > L2 ? [E[0] + (fx / fl) * L2, E[1] + (fy / fl) * L2] : [T[0], T[1]];
    return {E, H};
  };
  // REAL ARMS (opt-in): the shoulder girdle follows the arm. Solve once, read how high the upper arm is lifted (0° hanging,
  // 90° level with the shoulder), raise the shoulder joint by the measured scapulohumeral rise (≈ 0.087 upper-arm lengths at
  // 90° = 8.5 units, a little more above 110°), bring it in when the hand crosses the body (protraction), keep the elbow from
  // locking straight (≥ ~18° bend), then solve again from the moved shoulder.
  const realArm = (S: Pt, T: Pt, side: number): {A: {E: Pt; H: Pt}; S: Pt; rise: number} => {
    const A0 = sideArm(S, T, side);
    const ux = A0.E[0] - S[0], uy = A0.E[1] - S[1];
    const elev = (Math.acos(Math.max(-1, Math.min(1, uy / (Math.hypot(ux, uy) || 1)))) * 180) / Math.PI;
    const e1 = Math.max(0, Math.min(1, (elev - 15) / 75));
    const rise = 8.5 * e1 * e1 * (3 - 2 * e1) + 9 * Math.max(0, Math.min(1, (elev - 90) / 70));
    const cross = Math.max(0, Math.min(1, (side * S[0] * 0.6 - side * T[0]) / 120));
    const S2: Pt = [S[0] - side * 6 * cross, S[1] - rise - 3 * cross];
    const dx = T[0] - S2[0], dy = T[1] - S2[1], d = Math.hypot(dx, dy), maxD = 186;
    const T2: Pt = d > maxD ? [S2[0] + (dx / d) * maxD, S2[1] + (dy / d) * maxD] : T;
    return {A: sideArm(S2, T2, side), S: S2, rise: rise + 3 * cross};
  };
  const realL = armsReal ? realArm(SL, hands.l, -1) : null;
  const realR = armsReal ? realArm(SR, hands.r, 1) : null;
  const armL0 = realL ? realL.A : sideArm(SL, hands.l, -1);
  const armR0 = realR ? realR.A : sideArm(SR, hands.r, 1);
  if (realL) { SL[0] = realL.S[0]; SL[1] = realL.S[1]; }
  if (realR) { SR[0] = realR.S[0]; SR[1] = realR.S[1]; }
  // SPINE: carry the solved arms with the chest (the solve itself stayed in the chest's own frame, so every arm rule holds)
  const SL0: Pt = [SL[0], SL[1]], SR0: Pt = [SR[0], SR[1]];
  const armL1 = spF ? {E: spF.armOut(SL0, armL0.E) as Pt, H: spF.armOut(SL0, armL0.H) as Pt} : armL0;
  const armR1 = spF ? {E: spF.armOut(SR0, armR0.E) as Pt, H: spF.armOut(SR0, armR0.H) as Pt} : armR0;
  if (spF) { const cL = spF.chest(SL0), cR = spF.chest(SR0); SL[0] = cL[0]; SL[1] = cL[1]; SR[0] = cR[0]; SR[1] = cR[1]; }
  // YAW: turn each solved arm with the body (the far arm goes behind the body)
  const yClean = yawStyle === 'clean' || yawStyle === 'solid';
  // THE SOLID TURN: a hanging arm keeps hanging (SolidTurn.ts decides from the hand's own place how much it hangs)
  const saL = sv ? solidArm(sv, [SL[0], SL[1]], armL1, L1, L2, {swing: yawSwing?.l ?? 0, over: smooth((-250 - armL1.H[1]) / 50), sideX: (shX + 24) * build}) : null;
  const saR = sv ? solidArm(sv, [SR[0], SR[1]], armR1, L1, L2, {swing: yawSwing?.r ?? 0, over: smooth((-250 - armR1.H[1]) / 50), sideX: (shX + 24) * build}) : null;
  const yaL = saL ?? (yb ? yawArm(yb, [SL[0], SL[1]], armL1, L1, L2, yawSwing?.l ?? 0, yClean) : null), yaR = saR ?? (yb ? yawArm(yb, [SR[0], SR[1]], armR1, L1, L2, yawSwing?.r ?? 0, yClean) : null);
  const armL = yaL ? {E: yaL.E as Pt, H: yaL.H as Pt} : armL1;
  const armR = yaR ? {E: yaR.E as Pt, H: yaR.H as Pt} : armR1;
  if (yaL && yaR) { SL[0] = yaL.S[0]; SR[0] = yaR.S[0]; }
  const yawBehindL = !!yaL && yaL.behind, yawBehindR = !!yaR && yaR.behind;
  const riseL = realL ? realL.rise + 16 * shrug : 0, riseR = realR ? realR.rise + 16 * shrug : 0;

  // THE SOLID TURN: a walker's feet as the walk has them, and where the hem of a long robe has to reach for the step
  const solidFeet = sv && feetOn ? (() => {
    const fo = (k: number) => (feetOv ? (k === 0 ? feetOv.l : feetOv.r) : (k === 0 ? stride.footL : stride.footR));
    const one = (k: number) => { const q = fo(k) as {fwd: number; lift: number; pitch?: number; dy?: number}; return {fwd: q.fwd, lift: q.lift, pitch: q.pitch ?? 0, dy: q.dy}; };
    return {l: one(0), r: one(1)};
  })() : undefined;
  const solidWalk = sv && solidFeet && !look.short ? (() => {
    const xs = [-1, 1].map((sd) => { const q = sd < 0 ? solidFeet.l : solidFeet.r; return sd * 46 * sv.c + (q.dy !== undefined ? 10 * sv.s + q.fwd : (10 + q.fwd) * sv.s); });
    const sh = Math.tan((hemSway0 * Math.PI) / 180) * 430, tS = Math.abs(sv.s);
    return {front: Math.max(xs[0], xs[1]) - sh + 20 * tS, back: Math.min(xs[0], xs[1]) - sh - 20 * tS};
  })() : undefined;
  const robeW = (yy: number) => 84 + (135 - 84) * ((yy + 430) / 430);
  // roundShoulders (opt-in 2026-12-14): the neckline slopes down along the trapezius, then the shoulder rounds over the deltoid
  // (a cubic curve) before the side drops — instead of the old near-square corner.
  const SHL = armsReal
    ? (roundShoulders
      ? `M -78 ${-436 - riseL * 0.2} C -92 ${-433 - riseL * 0.45} -108 ${-428 - riseL * 0.8} -117 ${-414 - riseL} C -125 ${-401 - riseL * 0.85} -125 ${-360 - riseL * 0.25} -122 -300`
      : `M -84 ${-432 - riseL * 0.35} Q -112 ${-425 - riseL} -122 -300`)
    : roundShoulders
      ? `M -78 -436 C -92 -433 -108 -428 -117 -414 C -125 -401 -125 -360 -122 -300`
      : `M -84 -432 Q -112 -425 -122 -300`;
  const SHR = armsReal
    ? (roundShoulders
      ? `L 122 -300 C 125 ${-360 - riseR * 0.25} 125 ${-401 - riseR * 0.85} 117 ${-414 - riseR} C 108 ${-428 - riseR * 0.8} 92 ${-433 - riseR * 0.45} 78 ${-436 - riseR * 0.2} Z`
      : `L 122 -300 Q 112 ${-425 - riseR} 84 ${-432 - riseR * 0.35} Z`)
    : roundShoulders
      ? `L 122 -300 C 125 -360 125 -401 117 -414 C 108 -428 92 -433 78 -436 Z`
      : `L 122 -300 Q 112 -425 84 -432 Z`;
  // robeStride (opt-in walk upgrade P4): the hem corners follow the feet so a real-length step fits under the robe.
  // Body space: the body is drawn scaled by `build` and skewed by hemSway about y = −430 (the hem at y ≈ 0 shifts by tan·430).
  const strideHem = (() => {
    if (!robeStride || !feetOn) return null;
    const fsH = (k: number) => (feetOv ? (k === 0 ? feetOv.l : feetOv.r) : (k === 0 ? stride.footL : stride.footR));
    // turned bodies (yaw, Ultra T13): the feet stand closer together on screen and the body art is drawn narrower by bodyW,
    // so the hem corners (body space) reach further: the robe opens to the FRONT and BACK of a figure walking in profile
    const fwH = yb ? Math.max(0.24, Math.abs(Math.cos(yb.rad))) : 1 - 0.45 * Math.min(1, Math.abs(turn));
    const bwH = yb ? yb.bodyW : 1;
    const shift = Math.tan((hemSway * Math.PI) / 180) * 430;
    const fx = [0, 1].map((k) => ((k === 0 ? -52 : 52) * fwH * (feetOv ? PP?.foot ?? 1 : 1) + feetTravel * fsH(k).fwd));
    const toBody = (x: number) => (x - shift) / (build * bwH);
    // the hem follows the ANKLES (the cloth hangs from the shins), so the toes of a striding foot come out from under it
    // a TURNED walker: the cloth lies over the instep of the leading foot and trails behind the back heel, so the hem swings
    // open to the front and back on every step and closes as the feet pass (front views keep the old 4-unit inset)
    const sT = yb ? Math.abs(Math.sin(yb.rad)) : 0, dT = yb ? (Math.sin(yb.rad) >= 0 ? 1 : -1) : 0;
    const spread = yb ? Math.min(1, Math.abs(fx[1] - fx[0]) / 70) : 0;
    const padR = yb ? (dT > 0 ? 30 : 24) * sT * spread - 4 * (1 - sT) : -4, padL = yb ? (dT < 0 ? 30 : 24) * sT * spread - 4 * (1 - sT) : -4;
    const left = Math.min(-138, toBody(Math.min(fx[0], fx[1]) - padL));
    const right = Math.max(138, toBody(Math.max(fx[0], fx[1]) + padR));
    const lead = wDir > 0 ? right - 138 : -138 - left;                      // how far the hem opened on the leading side
    const trail = wDir > 0 ? -138 - left : right - 138;
    // the shin lifts the front of the hem as it swings forward; the back hem lifts a little off the trailing heel
    const liftLead = lead * 0.32, liftTrail = trail * 0.16;
    const liftL = wDir < 0 ? liftLead : liftTrail, liftR = wDir > 0 ? liftLead : liftTrail;
    // the striding leg pushes the cloth: control points flare the side below the knee only
    const cL = -134 + (left + 138) * 0.5, cR = 134 + (right - 138) * 0.5;
    const leadFoot = wDir > 0 ? Math.max(fx[0], fx[1]) : Math.min(fx[0], fx[1]);
    // a walk seen in DEPTH (feet with `dy`, 2026-12-24): the foot that stands nearer the camera carries the front of the hem
    // down with it, or a strip of floor shows between the hem and the shoe. The body's own dip (`bob`) already lowers the hem,
    // and the toe must still show under it, so the hem only follows where the foot goes lower than that (first look: a hem
    // that followed all the way hid the foot at every step). 0 without `dy`: the hem is drawn as before.
    const dyL = feetOv?.l.dy ?? 0, dyR = feetOv?.r.dy ?? 0, kn = dyL >= dyR ? 0 : 1;
    const drop = feetOv && (feetOv.l.dy !== undefined || feetOv.r.dy !== undefined) ? Math.max(0, (kn === 0 ? dyL : dyR) - bob - 5) : 0;
    const dropX = drop > 0 ? toBody(fx[kn]) * Math.min(1, drop / 12) : 0;
    return {left, right, liftL, liftR, cL, cR, leadX: toBody(leadFoot), open: Math.max(0, lead), drop, dropX};
  })();
  const robePath = look.short
    ? `${SHL} L -132 -122 Q 0 -104 132 -122 ${SHR}`
    : strideHem
      ? `${SHL} Q ${strideHem.cL.toFixed(1)} -90 ${strideHem.left.toFixed(1)} ${(-8 - strideHem.liftL).toFixed(1)} ${strideHem.drop > 0 ? `Q ${(2 * strideHem.dropX).toFixed(1)} ${(10 + 2 * strideHem.drop).toFixed(1)}` : 'Q 0 10'} ${strideHem.right.toFixed(1)} ${(-8 - strideHem.liftR).toFixed(1)} Q ${strideHem.cR.toFixed(1)} -90 ${SHR.replace(/^L /, '')}`
      : `${SHL} L -138 -8 Q 0 10 138 -8 ${SHR}`;
  const hemY = look.short ? -114 : 0;
  const hemDrop = strideHem && strideHem.drop > 0 ? 2 * strideHem.drop + 12 : 0;   // how much lower the hem's front may hang (a walk seen in depth); 0 = as before
  const sleeveCol = look.sleeveColor ?? (look.bishop ? look.phelonion ?? C.parchment : look.robe);

  // --- pieces ---
  // QA (Ultra T13): in probe mode each foot reports where it really is on screen and whether it is planted, so
  // tools/qa_walk.ts can measure foot sliding in the finished picture. Draws nothing.
  // A walk seen in depth, on legs that show (2026-12-24, only for feet that carry `dy`): under a long robe the foot group is
  // counter-moved against the body's dip and sway (below, `robeStride`), so a planted foot stays on the ground while the
  // hips go down and up. Bare legs, trousers and kilts were never counter-moved: the whole leg, foot and all, rode the
  // hips (about 10 units up and down in a calm walk; measured on the first depth-walk page: a "planted" bare foot moved
  // 3.3 px a frame). With `dy` the foot keeps the ground and the leg takes up the difference, as a knee does. 0 otherwise.
  const feetBobFix = feetOv && !jointed && !robeStride && hangK <= 0 && (feetOv.l.dy !== undefined || feetOv.r.dy !== undefined) ? bob : 0;
  const feetProbe = () => {
    if (!probe || !feetOn || hideBelow) return null;
    const fo = (k: number) => (feetOv ? (k === 0 ? feetOv.l : feetOv.r) : (k === 0 ? stride.footL : stride.footR)) as {fwd: number; lift: number; planted?: boolean; dy?: number};
    const kf = PP?.foot ?? 1, fwP = yb ? Math.max(0.24, Math.abs(Math.cos(yb.rad))) : 1 - 0.45 * Math.min(1, Math.abs(turn));
    const at = (k: number): Pt => [(k === 0 ? -52 : 52) * fwP + (feetTravel * fo(k).fwd) / kf, -4 - (fo(k).lift - (fo(k).dy ?? 0) + feetBobFix) / kf];
    // legs (2026-12-24): what the eye can see of them. Under a long robe the feet are slivers at the hem, and a foot that
    // travels with the body does not read as skating there; on bare legs or in trousers it does (tools/qa_walk.ts grades by it)
    return <RigProbeMarks rid={uid} part="feet" info={{seed, scale, pl: fo(0).planted, pr: fo(1).planted, travel: feetTravel, planned: !!feetOv, walking, wspd: walking ? walkSpeed : undefined, kid: !!PP?.name?.startsWith('child'), legs: look.short || look.kilt ? 'bare' : look.modern ? 'trousers' : 'robe'}} pts={{fl: at(0), fr: at(1)}} />;
  };
  const feet = () => { const f = feetRaw(), k = PP?.foot ?? 1, pr = feetProbe(); return f && k !== 1 ? <g transform={`scale(${k})`}>{f}{pr}</g> : pr ? <>{f}{pr}</> : f; };
  const feetRaw = () => {
    if (hideBelow) return null;
    const fs = (k: number) => (feetOv ? (k === 0 ? feetOv.l : feetOv.r) : (k === 0 ? stride.footL : stride.footR));
    // the whole foot group is drawn scaled by the proportion's foot size: dividing here keeps each foot on its true spot
    // (no change at the default size 1; without it a child's planted foot slid by the missing share of the stride)
    const kfS = feetOv || jointed ? PP?.foot ?? 1 : 1;
    // `dy` (a walk seen in depth, 2026-12-24): a foot nearer the camera than the body is drawn lower, a farther one higher;
    // the legs end at the feet, so a bare leg is foreshortened with it. Without `dy` the number is the same as before.
    const lift = (k: number) => (feetOn ? (fs(k).lift - ((fs(k) as {dy?: number}).dy ?? 0) + feetBobFix) / kfS : 0);
    // A walk seen in depth (2026-12-24, only for feet that carry `dy`): the leg whose foot stands FARTHER from the camera is
    // drawn first. On a walk at an angle the near leg leads across the far one on every second step; drawn left-then-right
    // as always, the far FOOT lay on top of the near shin there (seen on the bier page: a foot half-way up the other leg).
    // Without `dy` the order is left, then right, as before: [sd, k] = [-1, 0], [1, 1]. The two legs do not overlap at the
    // moment the order changes (the feet are then level in depth, which on a walk at an angle is the wide-open step).
    const dyOf = (k: number) => (fs(k) as {dy?: number}).dy;
    const LEGS: [number, number][] = feetOn && dyOf(0) !== undefined && dyOf(1) !== undefined && (dyOf(0) as number) > (dyOf(1) as number) ? [[1, 1], [-1, 0]] : [[-1, 0], [1, 1]];
    const fdx = (k: number) => (feetOn ? (feetTravel * fs(k).fwd) / kfS : 0);           // planted foot slides back at −speed = still on screen
    const fdy = (k: number) => (feetOn && yb && feetOv?.travel === undefined ? Math.cos(yb.rad) * fs(k).fwd * 0.2 : 0);            // a turned walker steps partly toward the camera (lower on screen)
    const fw = yb ? Math.max(0.24, Math.abs(Math.cos(yb.rad))) : 1 - 0.45 * Math.min(1, Math.abs(turn));   // feet closer together in a 3/4 view
    const fyx = yb ? yb.s * 18 * Math.abs(Math.sin(yb.rad)) * (0.7 + 0.3 * Math.cos(yb.rad)) : 0, frx = yb ? 12 * Math.abs(Math.sin(yb.rad)) : 0;   // side view: longer shoes, toes toward the face
    const bareFoot = !!look.barefoot;      // MOURNING (opt-in): the foot in the skin's colour, no strap, no sole line
    const col = bareFoot ? look.skin : look.feet ?? '#5a3a22';
    // FORMED SHOE (opt-in `shoeLook: 'formed'`, top-tier people 2026-12-24). The foot was an ellipse: under a long robe only its
    // round bottom showed, so a person stood on two dark balls. A plain shoe instead: a FLAT sole on the ground (it drops 3
    // units toward the toe, which is nearer the camera), a rounded toe that points a little outward, a low instep that goes
    // up under the hem or into the ankle, one darker sole line. Same place, same length, same colour (`look.feet`) and the
    // same pivot when a walking foot rolls, so planted feet stay exactly where the walk planner put them. One shape for
    // everyone (owner 2026-12-21: shoes "consistent with all people", "simple").
    // `shoeLook: 'legs'` (look stage 1, 2026-12-25): the formed shoe only where the LEGS show. Under a long robe only its flat
    // sole shows, and an independent eye read two flat bars; there the soft toe of today is kept.
    const formedShoe = styleCtx.shoeLook === 'formed' || styleCtx.shoeLook === 'legs', formedRobe = styleCtx.shoeLook === 'formed';
    // FROM BEHIND the long toe is on the far side of the foot: what shows is the heel and a little of the outer side, so
    // the shoe is shorter (27, not 36). Drawn at full length, a soldier seen from behind stood with both feet turned
    // straight out to the sides (seen on the decision picture of this look, 2026-12-24).
    const shoeLen = back && !(yb && Math.abs(Math.sin(yb.rad)) > 0.5) ? 27 : 36;
    const shoe = (cx: number, cy: number, toe: number, len = 36, key?: React.Key, rot?: string) => {
      const a = len, b = len - 7, X = (v: number) => (cx + toe * v).toFixed(1), Y = (v: number) => (cy + v).toFixed(1);
      const d = `M ${X(-b)} ${Y(12)} L ${X(a - 10)} ${Y(15)} Q ${X(a + 1)} ${Y(15.5)} ${X(a)} ${Y(6)} Q ${X(a - 4)} ${Y(-4)} ${X(9)} ${Y(-8)} Q ${X(-6)} ${Y(-12)} ${X(-17)} ${Y(-10)} Q ${X(-b - 6)} ${Y(-7)} ${X(-b - 3)} ${Y(5)} Q ${X(-b - 3)} ${Y(12)} ${X(-b)} ${Y(12)} Z`;
      return (
        <g key={key} transform={rot}>
          <path d={d} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {!bareFoot && <path d={`M ${X(-b + 2)} ${Y(8)} L ${X(a - 9)} ${Y(10.6)}`} stroke="#000" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" fill="none" />}
        </g>
      );
    };
    // A LEG WITH A KNEE (opt-in `legLook: 'jointed'`, 2026-12-25). Everything here is in the GROUND's frame (the caller takes the
    // body's bob and lean out), so a planted foot stands still; the hip is carried into that frame from the body.
    const jointedLegs = () => {
      const kF = PP?.foot ?? 1, fwS = yb ? fw : 1, tx = yb ? yb.s * 12 * Math.abs(Math.sin(yb.rad)) : 0;
      const raw = (k: number) => fs(k) as {fwd: number; lift: number; pitch: number; tilt?: number; give?: number};
      // from the side (+-1) or toward / away from the camera (0). The built-in clock walk has no such number: its own travel
      const side = Math.max(-1, Math.min(1, feetOv?.side ?? feetTravel)), aS = Math.abs(side), toward = side < 0 ? -1 : 1;
      const hipDown = feetOv ? feetOv.hipBob ?? 0 : sOpt ? stride.hipBob * sK : stride.hipBob;
      const cr = Math.cos((sway * Math.PI) / 180), sr = Math.sin((sway * Math.PI) / 180);
      const hipOf = (sd: number): Pt => { const hx = tx + kF * sd * 34 * fwS, hy = -250 * kF; return [(hx * cr - hy * sr - tx) / kF, (hx * sr + hy * cr + hipDown) / kF]; };
      const BONE = 118;                                   // thigh = shin; standing, the knee is where the old leg began (y -132)
      const far = aS > 0.5 ? toward : 0;                  // walking to the right the rig's `r` leg is the far one: drawn first
      const legs = dyOf(0) !== undefined || !far ? LEGS : far > 0 ? [[1, 1], [-1, 0]] as [number, number][] : [[-1, 0], [1, 1]] as [number, number][];
      // THE TUNIC COVERS THE THIGH (2026-12-25). From the side the tunic is drawn narrow, and a knee that swings forward stood out in
      // front of it, above the hem (seen on the soldier). So the leg is drawn only from the hem down, and at the hem it stays between
      // the tunic's two corners. HEM = those corners [left, right], brought from the body's frame into the ground's frame.
      const hemOf = (sd: number): Pt => {
        const by = -122 * breathScale, bx = sd * 132 * build * (yb ? yb.bodyW : 1) + Math.tan((hemSway * Math.PI) / 180) * (by + 430);
        return [(bx * cr - by * sr - tx) / kF, (bx * sr + by * cr + bob) / kF];
      };
      const HEM = clothBands ? null : [hemOf(-1), hemOf(1)] as const;      // simulated cloth moves the hem by itself: then as before
      const hemSl = HEM ? (HEM[1][1] - HEM[0][1]) / (HEM[1][0] - HEM[0][0]) : 0, hemAt = (x: number) => (HEM ? HEM[0][1] + (x - HEM[0][0]) * hemSl : 0);
      const hemClip = `${uid}lghem`;
      return (
        <g clipPath={HEM ? `url(#${hemClip})` : undefined}>
          {HEM && <clipPath id={hemClip}><path d={`M -900 ${hemAt(-900).toFixed(1)} L 900 ${hemAt(900).toFixed(1)} L 900 900 L -900 900 Z`} /></clipPath>}
          {legs.map(([sd, k]) => {
            const q = raw(k), kk = feetOv ? 1 : sK, cx = sd * 52 * fwS + fdx(k), cy = -4 - lift(k), dir = aS > 0.3 ? toward : sd;
            const deg = q.tilt !== undefined ? q.tilt * kk * toward : q.pitch * feetTravel;
            // the shoe rolls about the part of its sole that is on the ground: the ball of the foot, or the heel
            const up = deg * dir > 0, px = cx + dir * (up ? 20 : -22), py = cy + 13;
            const ca = Math.cos((deg * Math.PI) / 180), sa = Math.sin((deg * Math.PI) / 180);
            const turnP = (p: Pt): Pt => [px + (p[0] - px) * ca - (p[1] - py) * sa, py + (p[0] - px) * sa + (p[1] - py) * ca];
            // seen from the side the ankle stands over the back half of the shoe; seen from the front as before
            const A = turnP([cx - sd * 6 * fwS * (1 - aS) - side * 10, cy - 10]);
            const H0 = hipOf(sd), ex = A[0] - H0[0], ey = A[1] - H0[1], D = Math.hypot(ex, ey) || 1, ux = ex / D, uy = ey / D;
            // how much shorter than straight the leg is. A leg that is asked to reach farther than it is long is not stretched:
            // the hip, which nobody sees under the tunic, comes along (a real pelvis drops and turns there too)
            const slack = Math.max(0, 2 * BONE - D), def = Math.min(70, (slack * slack) / (slack + 5) + Math.max(0, q.give ?? 0) * kk);
            const half = BONE - def / 2, bend = Math.sqrt(Math.max(0, BONE * BONE - half * half)) * side;
            // the knee goes the way the person walks: at a right angle to the hip-ankle line, on the leading side
            const K0: Pt = [A[0] - ux * half + uy * bend, A[1] - uy * half - ux * bend], H00: Pt = [A[0] - ux * 2 * half, A[1] - uy * 2 * half];
            // one limb: a smooth middle line round the knee, then its two edges
            const R = 0.2, Lp = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
            const flex = Math.min(1, Math.abs(bend) / 60), front = side < 0 ? -1 : 1;
            type S = {p: Pt; n: Pt; w: number; f: number};
            const unit = (a: Pt, b: Pt): Pt => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };   // n = toward the viewer's RIGHT of the leg
            const shinW = (u: number) => 19 * (1 - u) * (1 - u) + 38 * u * (1 - u) + 13 * u * u;
            const limb = (K: Pt, H: Pt): S[] => {
              const mid: S[] = [], K1 = Lp(K, H, R), K2 = Lp(K, A, R), nT = unit(H, K), nS = unit(K, A);
              for (let i = 0; i <= 4; i++) { const u = i / 4; mid.push({p: Lp(H, K1, u), n: nT, w: 24 - 4 * u, f: 0}); }
              for (let i = 1; i <= 8; i++) { const u = i / 8, a = Lp(K1, K, u), b = Lp(K, K2, u); mid.push({p: Lp(a, b, u), n: unit(a, b), w: u < 0.5 ? 20 - 2 * u : 19, f: Math.sin(Math.PI * u) * flex}); }
              for (let i = 1; i <= 8; i++) { const u = R + (1 - R) * (i / 8); mid.push({p: Lp(K, A, u), n: nS, w: shinW((u - R) / (1 - R)), f: 0}); }
              return mid;
            };
            const at = (m: S, w: number) => `${(m.p[0] + m.n[0] * w).toFixed(1)} ${(m.p[1] + m.n[1] * w).toFixed(1)}`;
            const edge = (m: S, s: 1 | -1) => s * (m.w + (s === front ? 5 * m.f : 0));      // a bent knee is a little fuller in front
            // how far the leg's edge stands past the tunic's corner at the hem (soft: it begins a little before the corner, so nothing snaps)
            const past = (mid: S[], s: 1 | -1) => {
              if (!HEM) return 0;
              const c = HEM[s > 0 ? 1 : 0], e = mid.map((m): Pt => [m.p[0] + m.n[0] * edge(m, s), m.p[1] + m.n[1] * edge(m, s)]);
              let o = -1e3;
              for (let i = 1; i < e.length; i++) { const a = e[i - 1], b = e[i]; if ((a[1] - c[1]) * (b[1] - c[1]) <= 0 && a[1] !== b[1]) o = Math.max(o, s * (a[0] + ((b[0] - a[0]) * (c[1] - a[1])) / (b[1] - a[1]) - c[0])); }
              o += 3;                                          // the leg's own outline ends inside the tunic's outline
              return o <= -6 ? 0 : o >= 6 ? o : ((o + 6) * (o + 6)) / 24;
            };
            const mid0 = limb(K0, H00), over = past(mid0, 1) - past(mid0, -1);
            // the shin turns back about the ankle (it keeps its length), and the thigh, which nobody sees, comes along
            const vx = K0[0] - A[0] - (HEM ? over * Math.max(0.5, Math.min(1.5, (A[1] - K0[1]) / Math.max(20, A[1] - HEM[0][1]))) : 0), vl = Math.hypot(K0[0] - A[0], K0[1] - A[1]);
            const K: Pt = over ? [A[0] + vx, A[1] - Math.sqrt(Math.max(0, vl * vl - vx * vx))] : K0, H: Pt = over ? [H00[0] + K[0] - K0[0], H00[1] + K[1] - K0[1]] : H00;
            const mid = over ? limb(K, H) : mid0, nS = unit(K, A);
            const leg = `M ${mid.map((m) => at(m, edge(m, 1))).join(' L ')} L ${[...mid].reverse().map((m) => at(m, edge(m, -1))).join(' L ')} Z`;
            const shade = `M ${mid.map((m, i) => at(m, 6 - (2 * i) / (mid.length - 1))).join(' L ')} L ${[...mid].reverse().map((m) => at(m, 44)).join(' L ')} Z`;
            const cid = `${uid}lg${k}`;
            const Sh = (u: number, w: number) => { const p = Lp(K, A, u); return `${(p[0] + nS[0] * w).toFixed(1)} ${(p[1] + nS[1] * w).toFixed(1)}`; };
            return (
              <g key={sd}>
                <defs><clipPath id={cid}><path d={leg} /></clipPath></defs>
                <path d={leg} fill={look.skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <g clipPath={`url(#${cid})`}><path d={shade} fill="#3A1A0A" opacity={0.2} />{sd === far && <path d={leg} fill="#3A1A0A" opacity={0.13} />}</g>
                {look.greaves && (
                  <g>
                    <path d={`M ${Sh(0.05, 19)} L ${Sh(0.05, -19)} L ${Sh(0.78, -15)} Q ${Sh(0.85, 0)} ${Sh(0.78, 15)} Z`} fill={look.greaves} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                    <path d={`M ${Sh(0.12, aS > 0.5 ? front * 6 : sd * 4)} L ${Sh(0.73, aS > 0.5 ? front * 5 : sd * 4)}`} stroke={BRONZE_L} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                    <path d={`M ${Sh(0.1, aS > 0.5 ? -front * 10 : 10)} L ${Sh(0.75, aS > 0.5 ? -front * 9 : 9)}`} stroke={BRONZE_D} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
                  </g>
                )}
                {sv && formedShoe ? (() => {
                  // THE SOLID TURN: the shoe is seen at the angle the foot points (short with a heel from behind, long from the side)
                  const SF = solidFoot(sv, sv.c < 0 ? -sd : sd), cxs = cx - dir * 8 + SF.toe * (SF.half - 16) * 0.6, w = Math.min(21, SF.half - 8);
                  return (
                    <g transform={`rotate(${deg.toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)})`}>
                      {solidShoe(cxs, cy, SF, col, INK, bareFoot, `js${sd}`, undefined)}
                      {!bareFoot && <path d={`M ${(cxs - SF.toe * w).toFixed(1)} ${cy - 4} Q ${(cxs + SF.toe * 2).toFixed(1)} ${cy - 11} ${(cxs + SF.toe * w).toFixed(1)} ${cy + 1}`} stroke={look.skinShade ?? '#A4744C'} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.95 * (1 - 0.6 * SF.heel)} />}
                    </g>
                  );
                })() : (
                <g transform={`rotate(${deg.toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)})`}>
                  {formedShoe ? shoe(cx, cy, dir, aS > 0.5 ? 36 : shoeLen) : <ellipse cx={cx} cy={cy} rx={36} ry={15} fill={col} stroke={INK} strokeWidth={6} />}
                  {!bareFoot && <path d={`M ${cx - dir * 21} ${cy - 4} Q ${cx + dir * 2} ${cy - 11} ${cx + dir * 21} ${cy + 1}`} stroke={look.skinShade ?? '#A4744C'} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.95} />}
                </g>)}
                {!bareFoot && <path d={`M ${Sh(0.84, -13.5)} Q ${Sh(0.92, 0)} ${Sh(0.84, 13.5)}`} stroke={col} strokeWidth={4} strokeLinecap="round" fill="none" />}
              </g>
            );
          })}
        </g>
      );
    };
    if (look.modern) {
      const pc = look.modern.pants, sc = look.modern.shoes ?? '#2A2A30';
      return (
        <g>
          {LEGS.map(([sd, k]) => (
            <g key={sd}>
              <path d={`M ${sd * 8} -236 L ${sd * 92} -236 L ${sd * 74} ${-20 - lift(k)} L ${sd * 22} ${-20 - lift(k)} Z`} fill={pc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
              <path d={`M ${sd * 40} -200 L ${sd * 46} ${-30 - lift(k)}`} stroke="#000" strokeOpacity={0.15} strokeWidth={5} />
              <ellipse cx={sd * 52} cy={-10 - lift(k)} rx={40} ry={16} fill={sc} stroke={INK} strokeWidth={6} />
              <path d={`M ${sd * 24} ${-8 - lift(k)} L ${sd * 84} ${-8 - lift(k)}`} stroke="#E8E8EC" strokeWidth={5} />
            </g>
          ))}
        </g>
      );
    }
    if (look.short && !look.kilt) {
      if (jointed) return jointedLegs();
      const fwS = yb && feetOv ? fw : 1;       // a turned walker with PLANNED feet: legs closer together on screen (Ultra T13)
      if (styleCtx.handLook === 'flesh') {
        // NATURAL LEGS (owner 2026-12-21: "never make body parts look mechanical or like they are dummy or puppet legs and arms";
        // then "simple legs without too much attention to detail on calves ... I just want the legs and the shoes to look
        // consistent with all people and to look natural"). The old leg was a straight stick of one width with three bars
        // across the ankle. Now: ONE simple leg that narrows gently from the knee to the ankle, a soft shadow side like the
        // arms have, no bars, no joint marks; and the SAME plain rounded shoe every robed person wears (same size, same
        // place, the look's own shoe colour), drawn over the leg's end so the ankle goes into it. Same anchor points as
        // before, so planted feet stay where the walk planner put them.
        return (
          <g>
            {LEGS.map(([sd, k]) => {
              const ax = sd * 40 * fwS, ay = -132, bx = sd * 46 * fwS + fdx(k), by = -14 - lift(k);
              const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L;   // n = toward the viewer's RIGHT of the leg
              const P = (tt: number, w: number) => `${(ax + dx * tt + nx * w).toFixed(1)} ${(ay + dy * tt + ny * w).toFixed(1)}`;
              const leg = `M ${P(0, 19)} Q ${P(0.4, 19)} ${P(1, 13)} L ${P(1, -13)} Q ${P(0.4, -19)} ${P(0, -19)} Z`;
              const cid = `${uid}lg${k}`;
              return (
                <g key={sd}>
                  <defs><clipPath id={cid}><path d={leg} /></clipPath></defs>
                  <path d={leg} fill={look.skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  <g clipPath={`url(#${cid})`}><path d={`M ${P(0, 6)} L ${P(1, 4)} L ${P(1, 40)} L ${P(0, 40)} Z`} fill="#3A1A0A" opacity={0.2} /></g>
                  {look.greaves && (() => {
                    const gx = sd * 40 * fwS, gy = -126, hx = sd * 46 * fwS + fdx(k), hy = -40 - lift(k);
                    return (
                      <g>
                        <path d={`M ${gx - 19} ${gy} L ${gx + 19} ${gy} L ${hx + 15} ${hy} Q ${hx} ${hy + 8} ${hx - 15} ${hy} Z`} fill={look.greaves} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                        <path d={`M ${gx + sd * 4} ${gy + 8} L ${hx + sd * 4} ${hy - 6}`} stroke={BRONZE_L} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                        <path d={`M ${gx + 10} ${gy + 6} L ${hx + 9} ${hy - 4}`} stroke={BRONZE_D} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
                      </g>
                    );
                  })()}
                  {formedShoe ? shoe(sd * 52 * fwS + fdx(k), -4 - lift(k), sd, shoeLen) : <ellipse cx={sd * 52 * fwS + fdx(k)} cy={-4 - lift(k)} rx={36} ry={15} fill={col} stroke={INK} strokeWidth={6} />}
                  {/* a SANDAL, in the same family as the robed people's shoe (owner: "not exact same shoes but similar"): one thong
                      over the instep and one tie round the ankle, both thin and curved with the limb */}
                  {bareFoot ? null : formedShoe
                    ? <path d={`M ${sd * 52 * fwS + fdx(k) - sd * 21} ${-8 - lift(k)} Q ${sd * 52 * fwS + fdx(k) + sd * 2} ${-15 - lift(k)} ${sd * 52 * fwS + fdx(k) + sd * 21} ${-3 - lift(k)}`} stroke={look.skinShade ?? '#A4744C'} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.95} />
                    : <path d={`M ${sd * 52 * fwS + fdx(k) - 24} ${-7 - lift(k)} Q ${sd * 52 * fwS + fdx(k)} ${-16 - lift(k)} ${sd * 52 * fwS + fdx(k) + 24} ${-7 - lift(k)}`} stroke={look.skinShade ?? '#A4744C'} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.95} />}
                  {!bareFoot && <path d={`M ${P(0.84, -13.5)} Q ${(ax + dx * 0.9).toFixed(1)} ${(ay + dy * 0.9 + 5).toFixed(1)} ${P(0.84, 13.5)}`} stroke={col} strokeWidth={4} strokeLinecap="round" fill="none" />}
                </g>
              );
            })}
          </g>
        );
      }
      // bare shins + strapped sandals (caligae for soldiers)
      return (
        <g>
          {LEGS.map(([sd, k]) => (
            <g key={sd}>
              <line x1={sd * 40 * fwS} y1={-130} x2={sd * 46 * fwS + fdx(k)} y2={-16 - lift(k)} stroke={INK} strokeWidth={44} strokeLinecap="round" />
              <line x1={sd * 40 * fwS} y1={-130} x2={sd * 46 * fwS + fdx(k)} y2={-16 - lift(k)} stroke={look.skin} strokeWidth={30} strokeLinecap="round" />
              <line x1={sd * 40 * fwS + sd * 8} y1={-128} x2={sd * 48 * fwS + sd * 6 + fdx(k)} y2={-24 - lift(k)} stroke={look.skinShade} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
              {!bareFoot && [0, 1, 2].map((j) => <line key={j} x1={sd * 46 * fwS - 15 + fdx(k)} y1={-26 - j * 13 - lift(k)} x2={sd * 46 * fwS + 15 + fdx(k)} y2={-32 - j * 13 - lift(k)} stroke={col} strokeWidth={5} strokeLinecap="round" />)}
              {look.greaves && (() => {
                // bronze greave: a shaped plate over the front of the shin, knee to ankle, a highlight down its ridge
                const ax = sd * 40 * fwS, ay = -126, bx = sd * 46 * fwS + fdx(k), by = -40 - lift(k);
                return (
                  <g>
                    <path d={`M ${ax - 19} ${ay} L ${ax + 19} ${ay} L ${bx + 17} ${by} Q ${bx} ${by + 8} ${bx - 17} ${by} Z`} fill={look.greaves} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                    <path d={`M ${ax + sd * 4} ${ay + 8} L ${bx + sd * 4} ${by - 6}`} stroke={BRONZE_L} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                    <path d={`M ${ax + 10} ${ay + 6} L ${bx + 9} ${by - 4}`} stroke={BRONZE_D} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
                  </g>
                );
              })()}
              <ellipse cx={sd * 52 * fwS + fdx(k)} cy={-6 - lift(k)} rx={32} ry={13} fill={col} stroke={INK} strokeWidth={6} />
            </g>
          ))}
        </g>
      );
    }
    if (look.kilt && hangK > 0) {
      // HANGING legs: hips dropped by hangLift, knees bent. Thief: the legs STRADDLE the upright, knees bent out, heels fixed to
      // the sides of the post (Giv'at ha-Mivtar, the only excavated crucified man: a nail through the side of the heel bone).
      // Icon: both knees to one side (the S-curve), feet together on the post.
      const hipY = (look.loincloth ? -130 : -80) + hangLift;
      const footY = -14;
      const kneeY = (hipY + footY) / 2;
      const bend = hangIcon ? 0 : hangK * (10 + 22 * Math.min(1, hangLift / 62));
      const side = hangIcon ? hangK * 34 * (0.6 + 0.4 * Math.min(1, hangLift / 12)) : 0;
      return (
        <g>
          {[-1, 1].map((sd) => {
            const hx = sd * 38, kx = sd * (44 + bend) + side, fx = hangIcon ? sd * 16 + side * 0.15 : sd * (36 + bend * 0.3);
            const d = `M ${hx} ${hipY} L ${kx} ${kneeY} L ${fx} ${footY}`;
            return (
              <g key={sd}>
                <path d={d} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} fill="none" stroke={look.skin} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
                <path d={`M ${kx - sd * 6} ${kneeY - 22} Q ${kx + sd * 4} ${kneeY} ${kx - sd * 4} ${kneeY + 22}`} fill="none" stroke={look.skinShade} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
              </g>
            );
          })}
          {[-1, 1].map((sd) => <ellipse key={`hf${sd}`} cx={hangIcon ? sd * 18 + side * 0.15 : sd * (36 + bend * 0.3)} cy={-6} rx={hangIcon ? 26 : 22} ry={12} fill={col} stroke={INK} strokeWidth={6} />)}
        </g>
      );
    }
    if (look.kilt) {
      return (
        <g>
          {LEGS.map(([sd, k]) => (
            <g key={sd}>
              <line x1={sd * 38} y1={look.loincloth ? -130 : -80} x2={sd * 44 + fdx(k)} y2={-14 - lift(k)} stroke={INK} strokeWidth={42} strokeLinecap="round" />
              <line x1={sd * 38} y1={look.loincloth ? -130 : -80} x2={sd * 44 + fdx(k)} y2={-14 - lift(k)} stroke={look.skin} strokeWidth={28} strokeLinecap="round" />
              <ellipse cx={sd * 50 + fdx(k)} cy={-6 - lift(k)} rx={30} ry={13} fill={col} stroke={INK} strokeWidth={6} />
            </g>
          ))}
        </g>
      );
    }
    // a turned walker (yaw): the far foot is drawn first and a touch higher (it stands deeper in the picture)
    const farSd = yb && feetOn ? (yb.s > 0 ? 1 : -1) : 0, depth = yb && feetOn ? 5 * Math.abs(Math.sin(yb.rad)) : 0;
    // (a walk in depth, feet that carry `dy`: the farther foot first, as for the bare legs; LEGS is left, then right, without `dy`)
    const order = farSd === -1 ? [[-1, 0], [1, 1]] : farSd === 1 ? [[1, 1], [-1, 0]] : LEGS;
    return (
      <g>
        {order.map(([sd, k]) => formedRobe
          ? shoe(sd * 52 * fw + fdx(k) + fyx, -4 - lift(k) + fdy(k) - (sd === farSd ? depth : 0), yb && Math.abs(Math.sin(yb.rad)) > 0.5 ? yb.s : sd, shoeLen + frx, sd,
            feetOn ? `rotate(${feetTravel * fs(k).pitch} ${sd * 52 * fw + fdx(k)} ${-4 - lift(k) + fdy(k)})` : undefined)
          : (
          <ellipse key={sd} cx={sd * 52 * fw + fdx(k) + fyx} cy={-4 - lift(k) + fdy(k) - (sd === farSd ? depth : 0)} rx={36 + frx} ry={15} fill={col} stroke={INK} strokeWidth={6}
            transform={feetOn ? `rotate(${feetTravel * fs(k).pitch} ${sd * 52 * fw + fdx(k)} ${-4 - lift(k) + fdy(k)})` : undefined} />
        ))}
      </g>
    );
  };

  // ---- 1st-century Judea costume pieces (Exodus 28; Numbers 15:38; Matthew 23:5; Josephus; added 2026-12-07) ----
  /** the javelin on the back (opt-in `backJavelin`): a wooden shaft from behind the left hip up past the right shoulder, a
   *  leaf-shaped bronze head above it. Front view: drawn BEHIND the body. Back view: drawn over the back. */
  const slungJavelin = () => (
    <g transform="translate(250 -590) rotate(-43)">
      <line x1={-572} y1={0} x2={-70} y2={0} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={-572} y1={0} x2={-70} y2={0} stroke="#7A5634" strokeWidth={13} strokeLinecap="round" />
      <line x1={-566} y1={-3} x2={-74} y2={-3} stroke="#9A7448" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <rect x={-92} y={-10} width={20} height={20} rx={3} fill={BRONZE_D} stroke={INK} strokeWidth={3} />
      <path d="M -84 0 Q -58 -22 4 0 Q -58 22 -84 0 Z" fill={BRONZE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -74 0 L -6 0" stroke={BRONZE_L} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
  const judeanKit = () => {
    const longBeard = look.beard === 'long' || look.beard === 'pointed' || look.beard === 'forked';
    const out: React.ReactNode[] = [];
    if (look.priest === 'high') {
      // the robe (me'il) is all tekhelet blue = look.robe; its hem carries pomegranates of blue, purple, scarlet and gold bells (Ex 28:31–35)
      const hem = (x: number) => -8 + 18 * (1 - (x / 138) ** 2) * 0.55 + 2;
      out.push(
        <g key="hem">
          {Array.from({length: 11}).map((_, i) => {
            const x = -120 + i * 24;
            const y = hem(x);
            return i % 2 === 0
              ? <g key={i}><circle cx={x} cy={y + 8} r={8} fill={['#2E4E9A', '#5B2A6E', '#9E1F2A'][(i / 2) % 3]} stroke={INK} strokeWidth={3} /><path d={`M ${x - 4} ${y} l 4 -5 l 4 5`} fill="none" stroke={INK} strokeWidth={2.5} /></g>
              : <path key={i} d={`M ${x - 7} ${y + 14} Q ${x - 7} ${y} ${x} ${y} Q ${x + 7} ${y} ${x + 7} ${y + 14} Z`} fill={C.gold} stroke={INK} strokeWidth={3} />;
          })}
        </g>,
      );
      // ephod: gold woven with blue, purple and scarlet (Ex 28:6–8), shoulder pieces with onyx stones, and its woven band
      out.push(
        <g key="ephod">
          <path d="M -104 -420 L -64 -446 L -40 -300 L 40 -300 L 64 -446 L 104 -420 L 112 -236 Q 0 -222 -112 -236 Z" fill={C.gold} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {['#2E4E9A', '#5B2A6E', '#9E1F2A'].map((c, i) => <path key={c} d={`M ${-108 + i * 3} ${-300 + i * 18} Q 0 ${-290 + i * 18} ${108 - i * 3} ${-300 + i * 18}`} fill="none" stroke={c} strokeWidth={5} opacity={0.9} />)}
          <path d="M -114 -262 Q 0 -248 114 -262 L 114 -236 Q 0 -222 -114 -236 Z" fill="#E0BE4A" stroke={INK} strokeWidth={5} />
          {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * 82} cy={-432} rx={15} ry={12} fill={C.gold} stroke={INK} strokeWidth={4} /><ellipse cx={sd * 82} cy={-432} rx={9} ry={7} fill="#22302A" /></g>)}
        </g>,
      );
      // breastpiece (hoshen): a square of 12 stones in four rows (Ex 28:15–21), tied to the shoulder stones with gold chains
      const by = longBeard ? -330 : -392;
      const stones = ['#B3262A', '#C8B23A', '#2E8A4E', '#2A9A8A', '#2E4EA8', '#E8ECEE', '#D8762A', '#8A6A5A', '#7A3E9A', '#D8C04A', '#1E1E22', '#3E7A3E'];
      out.push(
        <g key="hoshen">
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 82} -424 Q ${sd * 70} ${by - 20} ${sd * 44} ${by}`} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="5 3" />)}
          <rect x={-46} y={by} width={92} height={98} rx={5} fill={C.gold} stroke={INK} strokeWidth={5} />
          {stones.map((c, i) => <rect key={i} x={-36 + (i % 3) * 26} y={by + 8 + Math.floor(i / 3) * 22} width={20} height={17} rx={4} fill={c} stroke={INK} strokeWidth={2.5} />)}
        </g>,
      );
    }
    if (look.priest === 'ordinary') {
      // woven sash of fine linen, blue, purple and scarlet (Ex 39:29), its ends hanging down the front
      out.push(
        <g key="sash">
          <path d="M -124 -270 Q 0 -254 124 -270 L 124 -238 Q 0 -222 -124 -238 Z" fill="#3A2E6A" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <path key={i} d={`M ${-118 + i * 25} -266 l 12 26`} stroke={['#9E1F2A', '#2E4E9A', '#C9A227'][i % 3]} strokeWidth={6} />)}
          <path d="M -42 -244 L -58 -108 L -28 -106 L -20 -244 Z" fill="#3A2E6A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {[-226, -196, -166, -136].map((y, i) => <path key={y} d={`M ${-41 + (y + 244) * 0.11} ${y} l 18 2`} stroke={['#9E1F2A', '#2E4E9A', '#C9A227', '#9E1F2A'][i]} strokeWidth={6} />)}
          <path d="M -58 -108 l -2 12 M -48 -107 l 0 12 M -38 -107 l 1 12 M -30 -106 l 2 12" stroke="#3A2E6A" strokeWidth={3} strokeLinecap="round" />
        </g>,
      );
    }
    if (look.armor === 'mail' || look.armor === 'scale') {
      // military belt (cingulum) with a studded strap apron
      out.push(
        <g key="belt">
          <path d="M -122 -206 Q 0 -192 122 -206 L 122 -184 Q 0 -170 -122 -184 Z" fill="#5A3A22" stroke={INK} strokeWidth={5} />
          {[-90, -50, 50, 90].map((x) => <rect key={x} x={x - 9} y={-204 + Math.abs(x) * 0.05} width={18} height={16} rx={3} fill="#C9A24A" stroke={INK} strokeWidth={2.5} />)}
          {look.apron === 'tassels' ? (
            <g>
              <path d="M -131 -137 Q 0 -119 131 -137 L 132 -123 Q 0 -105 -132 -123 Z" fill="#E0CFA0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d="M -128 -130 Q 0 -112 128 -130" fill="none" stroke="#9E7A3A" strokeWidth={3} strokeDasharray="10 8" />
              {[-46, 0, 46].map((x) => {
                const y0 = -122 + 9 * (1 - (x / 132) ** 2);
                return (
                  <g key={`t${x}`}>
                    <path d={`M ${x - 3} ${y0 + 6} L ${x - 8} ${y0 + 30} Q ${x} ${y0 + 37} ${x + 8} ${y0 + 30} L ${x + 3} ${y0 + 6} Z`} fill="#E0CFA0" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                    <path d={`M ${x - 2} ${y0 + 16} L ${x - 3} ${y0 + 30} M ${x + 2} ${y0 + 16} L ${x + 3} ${y0 + 30}`} stroke="#9E7A3A" strokeWidth={1.6} strokeLinecap="round" />
                    <circle cx={x} cy={y0 + 4} r={5.5} fill="#9E7A3A" stroke={INK} strokeWidth={2.5} />
                  </g>
                );
              })}
            </g>
          ) : look.apron === 'none' ? null : [-30, -10, 10, 30].map((x, i) => (
            <g key={`s${x}`}>
              <path d={`M ${x - 5} -182 L ${x - 5} -104 L ${x + 5} -104 L ${x + 5} -182 Z`} fill="#4A2E1A" stroke={INK} strokeWidth={2.5} />
              {[-168, -148, -128].map((yy) => <circle key={yy} cx={x} cy={yy + (i % 2) * 4} r={3.6} fill="#D8B45A" stroke={INK} strokeWidth={1.5} />)}
              <path d={`M ${x - 6} -106 L ${x + 6} -106 L ${x} -94 Z`} fill="#D8B45A" stroke={INK} strokeWidth={1.5} />
            </g>
          ))}
        </g>,
      );
    }
    if (look.backJavelin) {
      // the strap the javelin hangs by: over the right shoulder, down across the coat to the left hip
      out.push(
        <g key="jstrap">
          <path d="M 64 -462 L -120 -210" stroke={INK} strokeWidth={20} strokeLinecap="butt" />
          <path d="M 64 -462 L -120 -210" stroke="#4A2E1A" strokeWidth={12} strokeLinecap="butt" />
          <path d="M 59 -463 L -125 -211" stroke="#7A5634" strokeWidth={2.5} opacity={0.7} />
        </g>,
      );
    }
    if (look.hipSword) {
      // a straight sword in a leather sheath with a bronze throat and tip, hung from the belt at the left hip, the grip up
      out.push(
        <g key="sword" transform="translate(-116 -198) rotate(13)">
          <path d="M -12 0 L 12 0 L 8 106 Q 0 124 -8 106 Z" fill="#5A3A22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 4 10 L 3 98" stroke="#3A2616" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <path d="M -8.5 94 L 8.5 94 L 8 106 Q 0 124 -8 106 Z" fill={BRONZE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <rect x={-13} y={-2} width={26} height={13} rx={2} fill={BRONZE} stroke={INK} strokeWidth={3} />
          <rect x={-6.5} y={-44} width={13} height={36} rx={4} fill="#3A2616" stroke={INK} strokeWidth={3} />
          <rect x={-20} y={-12} width={40} height={11} rx={4} fill={BRONZE} stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-50} r={10.5} fill={BRONZE} stroke={INK} strokeWidth={3} />
          <circle cx={-3} cy={-53} r={3.5} fill={BRONZE_L} opacity={0.85} />
        </g>,
      );
    }
    if (look.phalerae) {
      out.push(
        <g key="phal">
          <path d="M -86 -420 L -70 -250 M 86 -420 L 70 -250 M -78 -350 L 78 -350 M -74 -290 L 74 -290" stroke="#4A2E1A" strokeWidth={9} fill="none" strokeLinecap="round" />
          {[[-46, -350], [0, -350], [46, -350], [-24, -290], [24, -290]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r={15} fill={C.gold} stroke={INK} strokeWidth={4} /><circle cx={x - 3} cy={y - 3} r={6} fill="#F4DC8A" opacity={0.8} /></g>
          ))}
        </g>,
      );
    }
    if (look.tassels) {
      // tzitzit: a knotted, wound tassel at each visible mantle corner with one blue (tekhelet) thread
      const L = look.tasselLen ?? 70;
      const top = look.short ? hemY - 100 : -170;
      out.push(
        <g key="tz">
          {[-1, 1].map((sd) => {
            const x = sd * (look.short ? 124 : 132);
            return (
              <g key={sd}>
                <path d={`M ${x} ${top} L ${x + sd * 2} ${top + L * 0.45}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <path d={`M ${x} ${top} L ${x + sd * 2} ${top + L * 0.45}`} stroke={look.tassels} strokeWidth={7} strokeLinecap="round" />
                {[0.12, 0.24, 0.36].map((k) => <circle key={k} cx={x + sd * 2 * k} cy={top + L * k} r={5.5} fill={look.tassels} stroke={INK} strokeWidth={2.5} />)}
                {[-6, -2, 2, 6].map((dx, j) => (
                  <path key={dx} d={`M ${x + sd * 2} ${top + L * 0.45} Q ${x + dx * 0.6} ${top + L * 0.72} ${x + dx} ${top + L}`} fill="none" stroke={j === 1 ? '#2E4E9A' : look.tassels} strokeWidth={3} strokeLinecap="round" />
                ))}
              </g>
            );
          })}
        </g>,
      );
    }
    return out.length ? <g>{out}</g> : null;
  };

  const body = () => {
    if (look.modern) {
      // present-day shirt or hoodie down to the hips (trousers are drawn with the feet)
      return (
        <g>
          <path d="M -86 -434 Q -112 -420 -106 -320 L -98 -222 Q 0 -206 98 -222 L 106 -320 Q 112 -420 86 -434 Z" fill={look.robe} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
          <path d="M 34 -428 Q 100 -416 102 -320 L 94 -224 L 44 -220 Q 66 -320 34 -428 Z" fill={look.robeShade} opacity={0.9} />
          <path d="M -98 -236 Q 0 -220 98 -236" fill="none" stroke={look.robeShade} strokeWidth={10} />
          {look.modern.hood ? (
            <g>
              <path d="M -84 -436 Q -60 -470 0 -470 Q 60 -470 84 -436 Q 40 -404 0 -404 Q -40 -404 -84 -436 Z" fill={look.robeShade} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -18 -410 L -22 -340 M 18 -410 L 22 -340" stroke="#E8E8EC" strokeWidth={5} strokeLinecap="round" />
              <path d="M -54 -300 L 54 -300 L 46 -250 L -46 -250 Z" fill="none" stroke={look.robeShade} strokeWidth={6} strokeLinejoin="round" />
            </g>
          ) : (
            <path d="M -40 -432 Q 0 -400 40 -432" fill="none" stroke={look.robeShade} strokeWidth={8} />
          )}
        </g>
      );
    }
    if (look.kilt) {
      // Egyptian soldier: bare torso, broad collar, white linen kilt with apron
      return (
        <g>
          <path d="M -80 -432 Q -104 -420 -100 -330 L -86 -215 L 86 -215 L 100 -330 Q 104 -420 80 -432 Z" fill={look.skin} stroke={INK} strokeWidth={OUT} />
          <path d="M 30 -425 Q 95 -415 98 -330 L 86 -220 L 40 -220 Q 60 -320 30 -425 Z" fill={look.skinShade} />
          {!look.loincloth && <path d="M -80 -430 Q 0 -360 80 -430 L 70 -440 Q 0 -400 -70 -440 Z" fill={look.collar ?? C.gold} stroke={INK} strokeWidth={5} />}
          {!look.loincloth && <path d="M -76 -428 Q 0 -340 76 -428" fill="none" stroke={C.blue} strokeWidth={10} />}
          {look.loincloth && look.perizoma ? (
            <g>
              {/* PERIZOMA: one linen cloth wrapped round the hips, tied at the right hip; it hangs lower on the knot side */}
              <path d="M -100 -240 Q 0 -228 100 -242 L 112 -92 Q 52 -80 10 -104 Q -50 -124 -106 -140 Z" fill="#F2EDE2" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
              <path d="M 88 -222 Q 30 -176 -62 -152 M 92 -212 Q 52 -150 -6 -120 M 96 -204 Q 82 -140 62 -100" fill="none" stroke="#C9BFA8" strokeWidth={5} strokeLinecap="round" />
              <path d="M -96 -232 Q -40 -224 40 -232" fill="none" stroke="#D8CFBC" strokeWidth={6} strokeLinecap="round" />
              <path d="M 90 -222 Q 122 -182 112 -118 L 130 -110 Q 138 -180 108 -226 Z" fill="#E8E1D0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <ellipse cx={100} cy={-228} rx={17} ry={13} fill="#E8E1D0" stroke={INK} strokeWidth={5} />
              <path d="M 92 -232 Q 100 -224 110 -230" fill="none" stroke="#B8AE98" strokeWidth={4} strokeLinecap="round" />
            </g>
          ) : look.loincloth ? (
            <g>
              <path d="M -96 -236 Q 0 -250 96 -236 L 104 -120 Q 40 -96 0 -110 Q -40 -96 -104 -120 Z" fill="#F4EFE4" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
              <path d="M -60 -230 Q -50 -170 -70 -116 M 10 -236 Q 20 -170 6 -108 M 60 -232 Q 72 -170 66 -114" fill="none" stroke="#C9BFA8" strokeWidth={5} strokeLinecap="round" />
              <path d="M 70 -236 Q 110 -230 118 -200 L 96 -150 Z" fill="#E6DDC8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          ) : (
            <g>
              <path d="M -94 -232 L 94 -232 L 112 -70 Q 0 -50 -112 -70 Z" fill="#F4EFE4" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
              <path d="M -24 -228 L 24 -228 L 36 -66 L -36 -66 Z" fill="#E2D9C6" stroke={INK} strokeWidth={5} />
              <rect x={-96} y={-244} width={192} height={20} rx={6} fill={look.belt ?? C.red} stroke={INK} strokeWidth={5} />
            </g>
          )}
        </g>
      );
    }
    return (
      <g>
        {!back && look.backJavelin && slungJavelin()}
        <clipPath id={`${uid}robe`}>
          <path d={robePath} />
        </clipPath>
        <path d={robePath} fill={look.robe} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}robe)`}>
          {look.robePattern && (
            <g>
              {Array.from({length: 9}).map((_, i) => {
                const y = -400 + i * 50, c = look.robePattern!.colors[i % look.robePattern!.colors.length];
                return look.robePattern!.kind === 'zigzag'
                  ? <polyline key={i} points={Array.from({length: 17}).map((__, j) => `${-200 + j * 25},${y + (j % 2 ? 14 : -4)}`).join(' ')} fill="none" stroke={c} strokeWidth={9} strokeLinejoin="miter" opacity={0.9} />
                  : <rect key={i} x={-200} y={y} width={400} height={i % 3 === 0 ? 16 : 8} fill={c} opacity={0.9} />;
              })}
            </g>
          )}
          {look.stripes && (
            <g>
              <rect x={-60} y={-440} width={16} height={460 + hemDrop} fill={look.stripes} transform="rotate(-4)" />
              <rect x={44} y={-440} width={16} height={460 + hemDrop} fill={look.stripes} transform="rotate(4)" />
            </g>
          )}
          {look.hemBand && !look.short && (
            <g>
              <rect x={-220} y={-34} width={440} height={70 + hemDrop} fill={look.hemBand} />
              <rect x={-220} y={-40} width={440} height={5} fill={INK} opacity={0.35} />
              <path d="M -52 -452 Q 0 -398 52 -452" fill="none" stroke={look.hemBand} strokeWidth={13} strokeLinecap="round" />
            </g>
          )}
          {look.robeCollar && (
            <g>
              <path d="M -88 -442 Q 0 -346 88 -442 L 60 -452 Q 0 -404 -60 -452 Z" fill={look.robeCollar} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -74 -438 Q 0 -366 74 -438" fill="none" stroke="#2E6A8A" strokeWidth={6} opacity={0.85} />
              <path d="M -66 -444 Q 0 -384 66 -444" fill="none" stroke="#9E2B22" strokeWidth={4} opacity={0.8} />
            </g>
          )}
          <path d="M 42 -440 Q 70 -250 52 20 L 200 20 L 200 -440 Z" fill={look.robeShade} opacity={0.9} />
          {hemDrop > 0 && <rect x={52} y={20} width={148} height={hemDrop} fill={look.robeShade} opacity={0.9} />}
          {strideHem && strideHem.open > 2 && (
            // the striding leg under the cloth: a soft fold from the hip to the leading foot, a shorter one on the trailing leg
            <g opacity={Math.min(0.75, strideHem.open / 45)}>
              <path d={`M ${wDir * 34} -262 Q ${(wDir * 34 + strideHem.leadX) / 2 + wDir * 10} -120 ${strideHem.leadX - wDir * 14} -16`} fill="none" stroke={look.robeShade} strokeWidth={11} strokeLinecap="round" />
              <path d={`M ${-wDir * 30} -170 Q ${-wDir * 62} -90 ${-wDir * 84} -20`} fill="none" stroke={look.robeShade} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
            </g>
          )}
          {(look.armor === 'mail' || look.armor === 'scale') && (
            <g>
              <defs>
                {look.armor === 'scale' ? (
                  // overlapping bronze scales (rounded bottoms, each row offset half a scale), a highlight on each
                  <pattern id={`${uid}mail`} width={26} height={22} patternUnits="userSpaceOnUse">
                    <rect width={26} height={22} fill={BRONZE} />
                    <path d="M 0 0 L 0 14 Q 6.5 22 13 14 L 13 0 M 13 0 L 13 14 Q 19.5 22 26 14 L 26 0 M -6.5 11 L -6.5 25 Q 0 33 6.5 25 M 6.5 11 L 6.5 25 Q 13 33 19.5 25 M 19.5 11 L 19.5 25 Q 26 33 32.5 25" fill="none" stroke={BRONZE_D} strokeWidth={2.4} />
                    <path d="M 4 3 L 4 10 M 17 3 L 17 10" stroke={BRONZE_L} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
                  </pattern>
                ) : (
                <pattern id={`${uid}mail`} width={14} height={11} patternUnits="userSpaceOnUse">
                  <rect width={14} height={11} fill={MAIL} />
                  <path d="M 1 6 q 6 -7 12 0 M -6 0.5 q 6 -7 12 0 M 8 0.5 q 6 -7 12 0" fill="none" stroke={MAIL_D} strokeWidth={2.4} />
                </pattern>
                )}
              </defs>
              <path d="M -210 -460 L 210 -460 L 210 -176 Q 0 -160 -210 -176 Z" fill={`url(#${uid}mail)`} />
              <path d="M 44 -460 Q 72 -300 60 -170 L 210 -176 L 210 -460 Z" fill="#000" opacity={0.22} />
              <path d="M -210 -176 Q 0 -160 210 -176" fill="none" stroke={INK} strokeWidth={6} />
              {/* shoulder doubling (humeralia) */}
              <path d="M -120 -446 Q -60 -404 -10 -440 L -14 -470 L -120 -470 Z M 120 -446 Q 60 -404 10 -440 L 14 -470 L 120 -470 Z" fill={`url(#${uid}mail)`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          )}
          {look.himation && (
            <g>
              <path d="M -200 -450 L -30 -450 Q 10 -330 150 -230 L 220 -230 L 220 40 L -200 40 Z" fill={look.himation} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M -40 -440 Q 0 -320 140 -222" fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={10} />
              <path d="M -110 -300 Q -60 -120 -90 20 M -20 -200 Q 20 -80 0 20 M 80 -200 Q 110 -80 90 20" fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={6} />
              {look.gammadia && (
                // small notched "gamma" bands woven near the mantle's lower corners (Masada, Cave of Letters), mirrored on both sides
                <g fill={look.gammadia} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" opacity={0.92}>
                  {[-1, 1].map((sd) => (
                    <path key={sd} d={`M ${sd * 112} ${hemY - 84} L ${sd * 102} ${hemY - 84} L ${sd * 102} ${hemY - 44} L ${sd * 78} ${hemY - 44} L ${sd * 72} ${hemY - 39} L ${sd * 78} ${hemY - 34} L ${sd * 112} ${hemY - 34} Z`} />
                  ))}
                </g>
              )}
            </g>
          )}
          {/* soft folds. With the contact shade (opt-in) a fold is a wedge that starts thin at the belt, where the cloth is pulled, and
              widens to the hem, never a line of one width (those read as pinstripes); and the robe's folds are not drawn over a
              mantle or over armour (they showed as red lines on Christ's blue himation and on a soldier's mail). */}
          {styleCtx.shadeLook === 'contact' ? (!look.himation && !look.armor && (() => {
            const y1 = hemY - 8, wedge = (x0: number, y0: number, x1: number, w: number, bend: number) => {
              const ym = (y0 + y1) / 2;
              return `M ${x0} ${y0} Q ${x0 + bend} ${ym} ${x1} ${y1} L ${x1 + w} ${y1} Q ${x0 + bend + w * 0.7} ${ym} ${x0} ${y0} Z`;
            };
            return (
              <g fill={look.robeShade}>
                <path d={wedge(-50, -238, -82, 17, -5)} opacity={0.7} />
                <path d={wedge(-6, -214, -20, 12, -2)} opacity={0.5} />
                <path d={wedge(32, -234, 42, 14, 4)} opacity={0.5} />
              </g>
            );
          })()) : (
            <>
              <path d="M -52 -250 Q -62 -130 -74 -12" fill="none" stroke={look.robeShade} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
              <path d="M -12 -210 Q -16 -110 -22 -10" fill="none" stroke={look.robeShade} strokeWidth={5} strokeLinecap="round" opacity={0.55} />
              <path d="M 24 -240 Q 30 -120 36 -12" fill="none" stroke={look.robeShade} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
              <path d="M -120 -40 Q -60 -22 0 -26 Q 60 -22 120 -40" fill="none" stroke={look.robeShade} strokeWidth={5} strokeLinecap="round" opacity={0.45} />
            </>
          )}
          {styleCtx.shadeLook === 'contact' && (() => {
            // CONTACT SHADE (opt-in `shadeLook: 'contact'`, look stage 1, 2026-12-25). Flat shadows that things throw on the body,
            // the same in any light: the head and beard on the chest and shoulders (the head stops being a ball on a box), and the
            // skirt darker toward the ground (the figure stands). One dark tone at a low strength, so it works on any cloth
            // (robe, mantle, mail). Drawn inside the robe's own outline; the belt's own shadow comes after the belt.
            // (the first version was a hard half-disc down to the breast: an independent eye read it as a bib or a stain)
            const hk = Math.max(0.74, Math.min(1, headScale / 1.12)), cw = 98 * hk / Math.max(0.8, build), cd = -386 + 22 * (1 - hk);
            const cs = contactTone(look.himation ?? look.robe);
            return (
              <g>
                <defs>
                  <linearGradient id={`${uid}hemg`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={cs.col} stopOpacity={0} /><stop offset="1" stopColor={cs.col} stopOpacity={0.24 * cs.k} />
                  </linearGradient>
                </defs>
                <path d={`M ${-cw - 8} -456 L ${cw + 8} -456 L ${cw} -428 Q ${cw * 0.56} ${cd + 6} 0 ${cd} Q ${-cw * 0.56} ${cd + 6} ${-cw} -428 Z`} fill={cs.col} opacity={0.17 * cs.k} style={{filter: 'blur(2.5px)'}} />
                <rect x={-230} y={hemY - 170} width={460} height={200 + hemDrop} fill={`url(#${uid}hemg)`} />
              </g>
            );
          })()}
          {look.belt && <rect x={-200} y={-262} width={400} height={22} fill={look.belt} stroke={INK} strokeWidth={5} />}
          {styleCtx.shadeLook === 'contact' && look.belt && <path d="M -200 -238 L 200 -238 L 200 -228 Q 0 -222 -200 -228 Z" fill={contactTone(look.himation ?? look.robe).col} opacity={0.16 * contactTone(look.himation ?? look.robe).k} />}
        </g>
        {look.bishop && bishopVestments()}
        {back && look.backJavelin && slungJavelin()}
        {!back && judeanKit()}
        {look.chestCross && !back && (
          <g>
            <rect x={-18} y={-390} width={36} height={170} fill={look.chestCross} stroke={INK} strokeWidth={5} />
            <rect x={-70} y={-340} width={140} height={34} fill={look.chestCross} stroke={INK} strokeWidth={5} />
          </g>
        )}
        {look.chest === 'pectoral' && !back && (
          <g>
            <path d="M -46 -420 Q 0 -330 46 -420" fill="none" stroke={C.gold} strokeWidth={4} />
            <path d="M -9 -340 L 9 -340 L 9 -318 L 26 -318 L 26 -302 L 9 -302 L 9 -262 L -9 -262 L -9 -302 L -26 -302 L -26 -318 L -9 -318 Z" fill={C.gold} stroke={INK} strokeWidth={4} />
          </g>
        )}
        {look.chest === 'panagia' && !back && (
          <g transform={`translate(0 ${look.beard === 'long' || look.beard === 'pointed' ? 78 : 0})`}>
            <path d={`M -50 ${-420 - (look.beard === 'long' || look.beard === 'pointed' ? 78 : 0)} Q 0 -330 50 ${-420 - (look.beard === 'long' || look.beard === 'pointed' ? 78 : 0)}`} fill="none" stroke={C.gold} strokeWidth={4} />
            <ellipse cx={0} cy={-300} rx={30} ry={36} fill={C.gold} stroke={INK} strokeWidth={5} />
            <ellipse cx={0} cy={-300} rx={20} ry={25} fill="#1F3A5F" />
            <circle cx={0} cy={-307} r={8} fill="#E2B184" />
            <path d="M -12 -300 Q 0 -318 12 -300 L 14 -282 Q 0 -278 -14 -282 Z" fill="#7A1F1F" />
          </g>
        )}
        {look.melote && (
          <g>
            <path d="M -92 -432 Q -152 -380 -150 -230 Q -118 -206 -84 -236 Q -66 -330 -30 -424 Z" fill={look.melote} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            {[-300, -270, -240].map((cy, i) => <path key={cy} d={`M ${-140 + i * 8} ${cy} q 12 -14 26 0 q 12 -14 26 0`} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />)}
          </g>
        )}
        {look.chlamys && (
          <g>
            <path d="M -88 -432 Q -150 -300 -146 -60 L -100 -50 Q -110 -300 -40 -420 Z" fill={look.chlamys} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 88 -432 Q 150 -300 146 -60 L 100 -50 Q 110 -300 40 -420 Z" fill={look.chlamys} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            {look.imperial ? (
              <g>
                {/* gold borders along the cloak's front edges */}
                <path d="M -40 -420 Q -110 -300 -100 -50" fill="none" stroke={C.gold} strokeWidth={9} />
                <path d="M 40 -420 Q 110 -300 100 -50" fill="none" stroke={C.gold} strokeWidth={9} />
                {/* gold collar band on the tunic */}
                <path d="M -70 -430 Q 0 -388 70 -430 L 62 -414 Q 0 -374 -62 -414 Z" fill={C.gold} stroke={INK} strokeWidth={4} />
                {[-40, -14, 14, 40].map((dx) => <circle key={dx} cx={dx} cy={-404 + Math.abs(dx) * 0.28} r={4.5} fill="#FBF8F0" stroke={INK} strokeWidth={2} />)}
                {/* the tablion: an embroidered gold panel on the front of the cloak */}
                <rect x={-78} y={-318} width={58} height={74} fill={C.gold} stroke={INK} strokeWidth={5} />
                <path d="M -49 -310 L -26 -281 L -49 -252 L -72 -281 Z" fill="none" stroke="#8A5A10" strokeWidth={4} />
                <circle cx={-49} cy={-281} r={7} fill={C.red} stroke={INK} strokeWidth={2.5} />
                {/* the jewelled crossbow fibula pinning the cloak on the right shoulder, with three pearl pendants */}
                {[-10, 0, 10].map((dx) => <g key={dx}><line x1={76 + dx} y1={-410} x2={76 + dx} y2={-384 - Math.abs(dx)} stroke={C.gold} strokeWidth={2.5} /><circle cx={76 + dx} cy={-380 - Math.abs(dx)} r={4.5} fill="#FBF8F0" stroke={INK} strokeWidth={2} /></g>)}
                <circle cx={76} cy={-422} r={19} fill={C.gold} stroke={INK} strokeWidth={5} />
                <circle cx={76} cy={-422} r={9} fill="#2E6A4A" stroke={INK} strokeWidth={3} />
                <circle cx={72} cy={-426} r={3} fill="#E8F4EC" />
              </g>
            ) : (
              <g>
                <rect x={-52} y={-300} width={44} height={60} fill={C.gold} stroke={INK} strokeWidth={5} />
                <circle cx={76} cy={-420} r={14} fill={C.gold} stroke={INK} strokeWidth={5} />
              </g>
            )}
          </g>
        )}
      </g>
    );
  };

  const bishopVestments = () => {
    const ph = look.phelonion ?? C.parchment;
    const phPath = 'M -88 -434 Q -168 -300 -152 -120 Q 0 -84 152 -120 Q 168 -300 88 -434 Z';
    return (
      <g>
        <clipPath id={`${uid}ph`}>
          <path d={phPath} />
        </clipPath>
        <path d={phPath} fill={ph} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}ph)`}>
          {/* polystavrion: small crosses on the phelonion (icon convention; later than the 4th c.) */}
          {look.bishopPattern !== 'plain' && [-120, -60, 0, 60, 120].flatMap((cx, i) =>
            [-360, -280, -200].map((cy, j) => (
              <g key={`${i}-${j}`} transform={`translate(${cx + (j % 2) * 30} ${cy})`} opacity={0.75}>
                <rect x={-3} y={-12} width={6} height={24} fill={INK} />
                <rect x={-10} y={-5} width={20} height={6} fill={INK} />
              </g>
            )),
          )}
          <path d="M 50 -440 Q 90 -300 70 -80 L 220 -80 L 220 -440 Z" fill="#000" opacity={0.12} />
        </g>
        {/* omophorion: wide white band round the shoulders with a long strip down the front */}
        <path d="M -92 -432 Q 0 -350 92 -432 L 76 -455 Q 0 -390 -76 -455 Z" fill="#FBF8F0" stroke={INK} strokeWidth={6} />
        <path d="M -30 -392 L 30 -392 L 34 -140 L -34 -140 Z" fill="#FBF8F0" stroke={INK} strokeWidth={6} />
        {[-350, -270, -190].map((cy) => (
          <g key={cy} transform={`translate(0 ${cy})`}>
            <rect x={-5} y={-18} width={10} height={36} fill={C.red} />
            <rect x={-16} y={-6} width={32} height={10} fill={C.red} />
          </g>
        ))}
        {[-30, -18, -6, 6, 18, 30].map((fx) => (
          <line key={fx} x1={fx} y1={-140} x2={fx} y2={-126} stroke={INK} strokeWidth={4} />
        ))}
      </g>
    );
  };

  const veilBack = () => {
    if (look.head === 'klobuk') {
      const hc = look.headColor ?? '#1d1b22';
      return <path d="M -116 -700 L -158 -420 Q -160 -300 -150 -230 L 150 -230 Q 160 -300 158 -420 L 116 -700 Z" fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />;
    }
    if (look.head === 'headcloth' || look.head === 'mantle') {
      // seen from the front, the back of the cloth hangs behind the head and shoulders, following their shape
      const hc = look.headColor ?? C.parchment;
      const isM = look.head === 'mantle';
      const top = HY - HR - 8, sW = isM ? 108 : 100, hem = isM ? -250 : -372;
      const d = `M 0 ${top} C 82 ${top}, ${HR + 9} ${HY - 72}, ${HR + 9} ${HY + 8} C ${HR + 9} ${HY + 66}, ${sW + 4} -446, ${sW} -404 L ${sW + 6} ${hem} Q 0 ${hem + 34} ${-sW - 6} ${hem} L ${-sW} -404 C ${-sW - 4} -446, ${-HR - 9} ${HY + 66}, ${-HR - 9} ${HY + 8} C ${-HR - 9} ${HY - 72}, -82 ${top}, 0 ${top} Z`;
      return <path d={d} fill={look.headShade ?? mixHex(hc, '#000000', 0.2)} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />;
    }
    if (look.hairStyle === 'womanLong' || look.hairStyle === 'braid' || look.hairStyle === 'bun') return <WomanHairBack hc={look.hair ?? '#2b1d14'} ink={INK} style={look.hairStyle} len={look.hairLen} />;
    if (look.hairStyle === 'nazarene') return <NazareneBack hc={look.hair ?? '#3a2a1e'} />;
    if (look.hairStyle === 'bob' && look.hairReal) return <RealBobBehind hc={look.hair ?? '#1a1410'} ink={INK} out={OUT} />;
    if (look.hairStyle === 'bob') {
      return <path d="M -136 -560 Q -140 -470 -120 -430 L 120 -430 Q 140 -470 136 -560 Z" fill={look.hair ?? '#1a1410'} stroke={INK} strokeWidth={OUT} />;
    }
    return null;
  };

  const lookXAll = lookX;
  /** for the probe only: [upper lid, lower lid] share of each eye, a blink apart */
  const eyeSeen: [number, number][] = [];
  const eye = (cx: number, side: number) => {
    // Ultra T11 (opt-in `lookSplit`): each eye gets its own small look offset (the eyes turn in a little on a near face)
    const lookX = lookXAll + (lookSplit ? lookSplit[side < 0 ? 0 : 1] : 0);
    if (faceStyle !== 'classic') {
      const fc = look.face ?? {};
      const ex = side * (fc.eyeGap ?? 50);
      const cy2 = HY + 2;
      const k = 1 + (15 - F.pupil) * 0.03; // eyes widen slightly when surprised
      const bs = 1 - blink * 0.92; // blink squashes the eye
      const px2 = ex + lookX * 8;
      const py2 = cy2 + lookY * 9;
      if (faceStyle === 'dots') {
        return (
          <g key={side} transform={`translate(${px2} ${py2}) scale(${k} ${k * bs})`}>
            <ellipse cx={0} cy={0} rx={11} ry={15} fill={INK} />
            <circle cx={3.5} cy={-5} r={4} fill="#fff" />
          </g>
        );
      }
      const IRIS = '#6B3F1F';
      if (faceStyle === 'iris') {
        // storybook shape, but with a warm brown iris around a dark pupil (less "doll-like")
        return (
          <g key={side} transform={`translate(${px2} ${py2}) scale(${k} ${k * bs})`}>
            <ellipse cx={0} cy={0} rx={17} ry={21} fill={IRIS} stroke="#2A1A12" strokeWidth={3} />
            <ellipse cx={0} cy={1} rx={9} ry={11.5} fill="#160C07" />
            <circle cx={5} cy={-7} r={5.5} fill="#fff" />
            <circle cx={-6} cy={8} r={2.4} fill="#fff" opacity={0.7} />
          </g>
        );
      }
      if (faceStyle === 'lidded') {
        // same iris eye with a soft upper eyelid resting over the top — calm and natural; lids carry expression
        const rx = 17 * k, ry = 21 * k;
        const lid = Math.min(1, 0.15 + F.lid[0] * 0.7 + blink * 0.9);
        const ang = F.lid[1] * -side * 0.7;
        const ly = cy2 - ry + lid * ry * 2;
        return (
          <g key={side}>
            <clipPath id={`${uid}ld${side}`}><ellipse cx={ex} cy={cy2} rx={rx} ry={ry} /></clipPath>
            <g clipPath={`url(#${uid}ld${side})`}>
              <ellipse cx={ex} cy={cy2} rx={rx} ry={ry} fill={IRIS} />
              <ellipse cx={px2} cy={py2 + 2} rx={9 * k} ry={11 * k} fill="#160C07" />
              <circle cx={px2 + 5} cy={py2 - 2} r={5} fill="#fff" />
              <rect x={ex - 40} y={cy2 - ry - 40} width={80} height={40 + lid * ry * 2} fill={look.skin} transform={`rotate(${ang} ${ex} ${cy2})`} />
            </g>
            <ellipse cx={ex} cy={cy2} rx={rx} ry={ry} fill="none" stroke="#2A1A12" strokeWidth={3} />
            <path d={`M ${ex - rx - 4} ${ly + 2} Q ${ex} ${ly - 5} ${ex + rx + 4} ${ly + 2}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ang} ${ex} ${cy2})`} />
          </g>
        );
      }
      if (faceStyle === 'soft') {
        // a small almond eye: a little white, a big brown iris that fills its height, a lid line and crease — the most realistic
        const w = 28;
        const hh = 15 * (1 - blink * 0.92) * (1 - F.lid[0] * 0.45) * k;
        const shape = `M ${ex - w} ${cy2 + 2} Q ${ex - 4} ${cy2 - hh * 1.7} ${ex + w} ${cy2} Q ${ex + 2} ${cy2 + hh * 1.25} ${ex - w} ${cy2 + 2} Z`;
        return (
          <g key={side}>
            <clipPath id={`${uid}sf${side}`}><path d={shape} /></clipPath>
            <path d={shape} fill="#FBF6EC" />
            <g clipPath={`url(#${uid}sf${side})`}>
              <circle cx={px2} cy={py2 + 1} r={14.5} fill={IRIS} />
              <circle cx={px2} cy={py2 + 1} r={7.5} fill="#160C07" />
              <circle cx={px2 + 4.5} cy={py2 - 4} r={4} fill="#fff" />
              <path d={`M ${ex - w} ${cy2 - 30} H ${ex + w} V ${cy2 - hh * 1.2} Q ${ex} ${cy2 - hh * 1.9} ${ex - w} ${cy2 - hh * 1.2} Z`} fill="#000" opacity={0.12} />
            </g>
            <path d={`M ${ex - w - 3} ${cy2 + 3} Q ${ex - 4} ${cy2 - hh * 1.8} ${ex + w + 3} ${cy2}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      }
      if (faceStyle === 'storybook') {
        const es = fc.eyeScale ?? 1;
        const almond = fc.eyeShape === 'almond', deep = fc.eyeShape === 'deep';
        // lids carry the expression (01_expressions.png): the upper lid lowers over the eye (serene, smug, ashamed, sad),
        // closes into an arc (prayerful, grief), and the lower lid pushes up into smiling eyes (warm, joy).
        // FaceX (opt-in): per-eye lid, lid tightener (AU7) and cheek push (AU6); all 0 when `x` is absent
        const FX = F.x;
        const sq = FX ? (side < 0 ? FX.squintL : FX.squintR) ?? 0 : 0;
        const chk = FX ? (side < 0 ? FX.cheekL : FX.cheekR) ?? 0 : 0;
        const lidX = FX ? ((side < 0 ? FX.lidL : FX.lidR) ?? 0) + 0.22 * sq : 0;
        const wet = FX?.wet ?? 0;
        const cover0 = Math.min(1, Math.max(0, (F.lid[0] + lidX - 0.16) / 0.72));
        // MASTERY (opt-in): the upper lid rides with the eye (lid saccades, Becker & Fuchs 1988) and blinks are a lid wipe
        const gz = FX?.gazeLid ?? 0, lw = FX?.lidWipe ?? 0;
        const coverG0 = gz > 0 ? Math.min(0.8, Math.max(0, cover0 + gz * (0.34 * Math.max(0, lookY) - 0.12 * Math.max(0, -lookY)))) : cover0;
        const coverG = FX?.lidMax !== undefined ? Math.min(FX.lidMax, coverG0) : coverG0;
        const cover = lw > 0 ? coverG + (Math.max(coverG, 0.9) - coverG) * blink * lw : coverG;
        const bsE = lw > 0 ? 1 - blink * (0.92 * (1 - lw) + 0.3 * lw) : bs;
        const lower = Math.max(0, F.lid[2] - 0.05);
        const mst = (FX?.gazeLid ?? 0) > 0;                                            // MASTERY drawing: a felt smile's cheek narrows the eye clearly
        const lowerX = FX ? Math.min(FX.lowMax ?? 1, mst ? 0.7 : 0.62, lower + 0.3 * sq + (mst ? 0.62 : 0.3) * chk) : lower;   // the drawn lower lid (cheek/squint push it up)
        const lowRy = 22 + 9 * sq;                                                     // a tightened lower lid is flatter (tense)
        const lidAng = -side * F.lid[1] * 0.9;
        const sy = k * es * (almond ? 0.72 : deep ? 0.85 : 1);
        const closedArc = coverG > 0.82 && bsE > 0.3; // eyes closed in prayer / grief: a soft downward arc
        const happyArc = lower > 0.3 && bsE > 0.3;   // real smile: the eyes smile too (an upward arc)
        // READABLE GAZE (opt-in `gazeLook: 'read'`, top-tier people 2026-12-24). The storybook eye is one dark oval, so a look to
        // the side only slid both ovals 8 units and nobody could tell where a person was looking. People read the direction
        // of a look from the dark-and-white balance inside the eye opening, so: the eye's OUTLINE stays where it is, the dark
        // eye slides inside it toward what it looks at (up to 8 units) and a sliver of eye-white opens on the other side.
        // Looking UP shows white below the dark eye; looking DOWN the upper lid comes down instead (a real lid follows the
        // eye down). A dead band (under 0.2) keeps the small idle darts from flickering a white line; the dart then only
        // nudges a look that is already clear. Straight ahead nothing is added: it is the eye of today. Never on blind eyes.
        const gzOn = styleCtx.gazeLook === 'read' && !fc.blind;
        const gzRamp = (v: number) => { const u = Math.max(0, Math.min(1, (Math.abs(v) - 0.2) / 0.4)); return (v < 0 ? -1 : 1) * u * u * (3 - 2 * u); };
        const gzS = gzOn ? gzRamp(gazeSide + (lookSplit ? lookSplit[side < 0 ? 0 : 1] : 0)) : 0, gzV = gzOn ? gzRamp(gazeUpDown) : 0;
        // A LOWERED LID HIDES THE LOOK (found on a real shot: the crying father, Nicholas 38.5 s). Under a half-shut lid the band
        // of eye that is left shows dark at one end and white at the other, and that reads as a drowsy, rolled or sly eye. So
        // the slide and the white fade out between a fifth and two fifths of lid cover; under a heavier lid it is the eye of
        // today. A blink passes through the same fade, so nothing pops.
        // THE SAME FROM BELOW (found on the test page "the eye look under a smile"): a felt smile lifts the LOWER lid, and in the
        // small arch that is left the white takes over, so a thankful or joyful eye read as rolled and white. The fade therefore
        // counts how much of the eye BOTH lids hide: the upper lid's cover plus the part of the 42-unit eye the lower lid covers.
        const gzShut = cover + Math.max(0, (60 * lowerX - 1) / 42);
        const gzLid0 = gzOn ? 1 - Math.max(0, Math.min(1, (gzShut - 0.2) / 0.2)) : 0, gzLid = gzLid0 * gzLid0 * (3 - 2 * gzLid0);
        const gsx = (gzS * 8 + (gzS !== 0 ? Math.max(-1, Math.min(1, (lookX - gazeSide) * 4)) * Math.abs(gzS) : 0)) * gzLid, gsy = (gzV < 0 ? gzV * 5 : 0) * gzLid;
        // the raised lid inside the eye (opt-in `raiseIn`): the opening grows upward and a little white shows over the dark eye
        const upIn = FX?.raiseIn ? Math.min(1, (FX.lidRaise ?? 0) * 1.3) * Math.max(0, 1 - cover / 0.14) : 0;
        const gzShow = (gzOn && (Math.abs(gsx) > 0.05 || gsy < -0.05)) || (upIn > 0.02 && !fc.blind);
        // the lid that follows a look DOWN fades the same way: a lid that is already half shut is left exactly as it was
        // (with `life="own"` that lid stops at 0.06 of the eye: a look down is the eye and the head going down, not a sleepy lid. A lid the scene typed stays)
        const coverR = gzV > 0 && gz <= 0 ? (styleCtx.lifeLook === 'own' ? Math.max(cover, Math.min(0.06, cover + 0.17 * gzV * gzLid)) : Math.min(0.8, cover + 0.17 * gzV * gzLid)) : cover;
        const lidBow = 15 * Math.max(0, 1 - coverR / 0.6);
        if (probe) eyeSeen[side < 0 ? 0 : 1] = [Math.round(coverG * 1000) / 1000, Math.round(lowerX * 1000) / 1000];
        return (
          <g key={side}>
            {deep && <path d={`M ${ex - 26} ${cy2 - 14} Q ${ex} ${cy2 - 34} ${ex + 26} ${cy2 - 14}`} fill="none" stroke={look.skinShade} strokeWidth={9} strokeLinecap="round" />}
            {closedArc ? (
              <path d={`M ${ex - 18} ${cy2 + 2} Q ${ex} ${cy2 + 14} ${ex + 18} ${cy2 + 2}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${lidAng * 0.6} ${ex} ${cy2})`} />
            ) : happyArc ? (
              <path d={`M ${ex - 18} ${cy2 + 6} Q ${ex} ${cy2 - 12} ${ex + 18} ${cy2 + 6}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
            ) : (
            <g transform={`translate(${px2} ${py2}) scale(${k * es} ${k * es * bsE * (almond ? 0.72 : deep ? 0.85 : 1)})`}>
              <clipPath id={`${uid}sbl${side}`}><ellipse cx={0} cy={0} rx={19.5} ry={23.5} /></clipPath>
              {gzShow ? (
                <>
                  <clipPath id={`${uid}sbg${side}`}><ellipse cx={0} cy={0 - 3 * upIn} rx={16.1} ry={20.1 + 3.4 * upIn} /></clipPath>
                  <ellipse cx={0} cy={0 - 3 * upIn} rx={16} ry={20 + 3.4 * upIn} fill="#FBF6EC" stroke="#2A1A12" strokeWidth={2 + 1.6 * upIn} />
                  <g clipPath={`url(#${uid}sbg${side})`}>
                    <ellipse cx={gsx} cy={gsy} rx={17} ry={21} fill="#2A1A12" />
                    <circle cx={5 + gsx * 0.55} cy={-7 + gsy * 0.55} r={6.5 * (0.45 + 0.55 * (fc.shine ?? 1)) * (1 + 0.32 * wet)} fill="#fff" opacity={0.55 + 0.45 * (fc.shine ?? 1)} />
                    {(fc.shine ?? 1) > 0.6 && <circle cx={-6 + gsx * 0.55} cy={8 + gsy * 0.55} r={3} fill="#fff" opacity={0.8} />}
                  </g>
                </>
              ) : (
                <>
              <ellipse cx={0} cy={0} rx={17} ry={21} fill={fc.blind ? '#C9D0D4' : '#2A1A12'} stroke={fc.blind ? '#8E979C' : 'none'} strokeWidth={3} />
              {fc.blind && <ellipse cx={0} cy={2} rx={7} ry={8} fill="#A7B0B6" />}
              {!fc.blind && <circle cx={5} cy={-7} r={6.5 * (0.45 + 0.55 * (fc.shine ?? 1)) * (1 + 0.32 * wet)} fill="#fff" opacity={0.55 + 0.45 * (fc.shine ?? 1)} />}
              {(fc.shine ?? 1) > 0.6 && !fc.blind && <circle cx={-6} cy={8} r={3} fill="#fff" opacity={0.8} />}
                </>
              )}
              {wet > 0.02 && !fc.blind && <path d="M -13 10 Q 0 19 13 10" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" opacity={0.8 * wet} />}
              {wet > 0.02 && !fc.blind && <circle cx={-8} cy={-9} r={2.2} fill="#fff" opacity={0.7 * wet} />}
              {(fc.lashes ?? 0) > 0 && !styleCtx.noLashes && coverR < 0.5 && <path d={`M ${side * 13} -15 L ${side * 23} -22 M ${side * 16.5} -8 L ${side * 26} -12`} fill="none" stroke={INK} strokeWidth={3.6 / Math.max(0.5, sy)} strokeLinecap="round" opacity={fc.lashes} />}
              {(coverR > 0.02 || lowerX > 0.02) && (
                <g clipPath={`url(#${uid}sbl${side})`}>
                  {coverR > 0.02 && FX?.lidMax !== undefined ? <g transform={`rotate(${lidAng})`}>
                    {/* the life engine: a resting lid is ROUND like the eye under it (a straight edge cut the eye into a square); it flattens as it closes */}
                    <path d={`M -30 -60 H 30 V ${-21 + coverR * 42 + lidBow} Q 0 ${-21 + coverR * 42 - lidBow} -30 ${-21 + coverR * 42 + lidBow} Z`} fill={look.skin} />
                    <path d={`M -30 ${-21 + coverR * 42 + lidBow} Q 0 ${-21 + coverR * 42 - lidBow} 30 ${-21 + coverR * 42 + lidBow}`} fill="none" stroke={INK} strokeWidth={5 / Math.max(0.5, sy)} /></g>
                  : coverR > 0.02 && <g transform={`rotate(${lidAng})`}><rect x={-30} y={-60} width={60} height={60 - 21 + coverR * 42} fill={look.skin} />
                    <line x1={-24} x2={24} y1={-21 + coverR * 42} y2={-21 + coverR * 42} stroke={INK} strokeWidth={5 / Math.max(0.5, sy)} /></g>}
                  {lowerX > 0.02 && <ellipse cx={0} cy={21 + lowRy - lowerX * 60} rx={26} ry={lowRy} fill={look.skin} stroke={INK} strokeWidth={4} />}
                </g>
              )}
            </g>
            )}
            {(FX?.lidRaise ?? 0) > 0.02 && !FX?.raiseIn && !closedArc && !happyArc && bsE > 0.5 && (() => {
              // AU5 (MASTERY): the upper lid pulls up past the iris — a sliver of eye-white above the dark eye, lid line above it
              const lr = FX!.lidRaise!, ey = py2 - 20 * k * es * bsE, ew = 16 * k * es, op = Math.min(1, lr * 1.6);
              return <g>
                <path d={`M ${px2 - ew} ${ey + 5} Q ${px2} ${ey - 4 - 12 * lr} ${px2 + ew} ${ey + 5} Q ${px2} ${ey + 1} ${px2 - ew} ${ey + 5} Z`} fill="#FBF6EC" stroke={INK} strokeWidth={1.5} opacity={op} />
                <path d={`M ${px2 - ew - 2} ${ey + 5} Q ${px2} ${ey - 5 - 12 * lr} ${px2 + ew + 2} ${ey + 5}`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" opacity={op} />
              </g>;
            })()}
            {almond && bs > 0.3 && <path d={`M ${ex - 20} ${cy2 - 10} Q ${ex} ${cy2 - 20} ${ex + 20} ${cy2 - 10}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
            {fc.lines && <path d={`M ${ex + side * 26} ${cy2 - 4} l ${side * 12} -6 M ${ex + side * 27} ${cy2 + 4} l ${side * 13} 4`} stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />}
            {!fc.lines && fc.age !== undefined && fc.age > 38 && <path d={`M ${ex + side * 26} ${cy2 - 4} l ${side * 11} -5 M ${ex + side * 27} ${cy2 + 4} l ${side * 12} 4`} stroke={look.skinShade} strokeWidth={3} strokeLinecap="round" opacity={(styleCtx.faceLook === 'grown' ? 0.36 * Math.min(1, Math.max(0, (fc.age - 50) / 20)) : 0.6 * Math.min(1, (fc.age - 38) / 24))} />}
          </g>
        );
      }
      const w = 34;
      const hh = 17 * (1 - blink * 0.92) * (1 - F.lid[0] * 0.5) * k;
      const shape = `M ${ex - w} ${cy2} Q ${ex} ${cy2 - hh * 1.6} ${ex + w} ${cy2} Q ${ex} ${cy2 + hh * 1.2} ${ex - w} ${cy2} Z`;
      return (
        <g key={side}>
          <clipPath id={`${uid}al${side}`}><path d={shape} /></clipPath>
          <path d={shape} fill="#FFFDF7" />
          <g clipPath={`url(#${uid}al${side})`}>
            <circle cx={px2} cy={py2} r={14} fill="#3A2416" />
            <circle cx={px2 + 4} cy={py2 - 4} r={4} fill="#fff" />
          </g>
          <path d={shape} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${ex - w - 2} ${cy2 + 1} Q ${ex} ${cy2 - hh * 1.7} ${ex + w + 2} ${cy2 + 1}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    }
    const cy = HY - 4;
    const rx = 31;
    const ry = 38 + Math.max(0, 15 - F.pupil) * 1.2;
    const top = Math.min(1, F.lid[0] + blink * (1 - F.lid[0]));
    const bottom = blink > 0 ? F.lid[2] * (1 - blink) : F.lid[2];
    const ang = F.lid[1] * -side; // inner corner lower when positive
    const px = cx + lookX * 11;
    const py = cy + lookY * 11;
    const id = `${uid}e${side}`;
    return (
      <g key={side}>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFDF7" />
        <g clipPath={`url(#${id})`}>
          <circle cx={px} cy={py} r={F.pupil} fill={INK} />
          <circle cx={px + 5} cy={py - 6} r={F.pupil * 0.3} fill="#fff" />
          <rect
            x={cx - rx - 20}
            y={cy - ry - 80}
            width={rx * 2 + 40}
            height={80 + top * ry * 2}
            fill={look.skin}
            transform={`rotate(${ang} ${cx} ${cy})`}
          />
          {top > 0.02 && (
            <line
              x1={cx - rx - 10}
              x2={cx + rx + 10}
              y1={cy - ry + top * ry * 2}
              y2={cy - ry + top * ry * 2}
              stroke={INK}
              strokeWidth={6}
              transform={`rotate(${ang} ${cx} ${cy})`}
            />
          )}
          {bottom > 0 && <ellipse cx={cx} cy={cy + ry + 22 - bottom * ry * 2} rx={rx + 10} ry={26} fill={look.skin} stroke={INK} strokeWidth={5} />}
        </g>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
      </g>
    );
  };

  const brow = (side: number, b: number[]) => {
    const soft = faceStyle !== 'classic';
    const by = (soft ? HY - 52 : HY - 66) + (look.face?.browY ?? 0);   // browY (opt-in): a grown face carries its brows nearer the eyes
    const ix = (soft ? side * 22 : side * 16) - side * 8 * (F.x?.knit ?? 0);   // FaceX knit: inner ends pulled together (AU4)
    const ox = soft ? side * 76 : side * 80;
    const sc = soft ? 0.75 : 1;
    const iy = by + b[0] * sc + browTalk;
    const oy = by + b[1] * sc + browTalk * 0.6;
    const mx = (ix + ox) / 2;
    const my = (iy + oy) / 2 + b[2] * sc;
    const ob = F.x?.oblique ?? 0;
    if (ob > 0.005) {
      // MASTERY grief brow (AU1+4): the inner head is pulled UP and IN (a short steep rise), the rest of the brow runs flatter
      // to the tail — the oblique "kink" of real sadness instead of one smooth tilted arc
      // the inner head is the HIGHEST point: it drops quickly to a bend at ~30 % and the rest runs flatter to the tail
      const kx = ix + (ox - ix) * 0.3, ky = iy + (oy - iy) * (0.3 + 0.32 * ob);
      const d = `M ${ix} ${iy} Q ${ix + (kx - ix) * 0.45} ${iy - 3 * ob} ${kx} ${ky} Q ${(kx + ox) / 2} ${(ky + oy) / 2 + b[2] * sc * 0.35} ${ox} ${oy}`;
      return <path key={side} d={d} fill="none" stroke={look.beard !== 'none' && look.beardColor ? shadeBrow(look) : INK} strokeWidth={(faceStyle === 'classic' ? 15 : 10) * (look.face?.brow ?? 1)} strokeLinecap="round" strokeLinejoin="round" />;
    }
    return <path key={side} d={`M ${ix} ${iy} Q ${mx} ${my} ${ox} ${oy}`} fill="none" stroke={look.beard !== 'none' && look.beardColor ? shadeBrow(look) : INK} strokeWidth={(faceStyle === 'classic' ? 15 : 10) * (look.face?.brow ?? 1)} strokeLinecap="round" />;
  };

  const mouth = () => {
    const soft = faceStyle !== 'classic';
    if (viseme && viseme !== 'X') {
      // Rhubarb Lip Sync shapes: A closed (M/B/P), B slightly open, C open, D wide, E round, F pucker (OO/W), G F/V, H L
      const my0 = soft ? HY + 76 : HY + 78;
      const D: Record<string, [number, number]> = {B: [14, 6], C: [16, 11], D: [19, 16], E: [13, 13], F: [8, 9], G: [15, 6], H: [16, 10]};
      if (viseme === 'A') return <path d={`M -15 ${my0 + 2} Q 0 ${my0 + 4} 15 ${my0 + 2}`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />;
      // 'P' (opt-in, 2026-12-21): PARTED LIPS for a holy speaker: a narrow lens between the lips, never the round "o" that 'B' reads as in a close shot
      if (viseme === 'P') return <path d={`M -17 ${my0 + 3} Q 0 ${my0 - 1} 17 ${my0 + 3} Q 0 ${my0 + 10} -17 ${my0 + 3} Z`} fill="#3B1512" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />;
      const [rx, ry] = D[viseme] ?? D.B;
      return (
        <g>
          <ellipse cx={0} cy={my0 + 4} rx={rx} ry={ry} fill="#3B1512" stroke={INK} strokeWidth={6} />
          {(viseme === 'G' || viseme === 'D' || viseme === 'C') && <rect x={-rx * 0.6} y={my0 + 4 - ry + 2} width={rx * 1.2} height={Math.min(6, ry * 0.5)} rx={2} fill="#F4EEE4" />}
        </g>
      );
    }
    if (F.x?.smooth) return mouthSmooth(F.x);   // MASTERY: one continuous mouth shape (no jumps between drawn shapes)
    if (F.x) return mouthX(F.x);   // opt-in FACS mouth (asymmetric corners, press, chin, funnel, stretch); absent → unchanged
    const [w0, curve0, open0, dx] = F.m;
    const w = soft ? w0 * 0.85 : w0;
    const curve = soft ? curve0 + 5 * (look.face?.smile ?? 1) : curve0;   // the storybook built-in smile scales with the character's temperament
    const my = soft ? HY + 76 : HY + 78;
    const open = open0 + mouthOpen * 20; // talking opens it a little
    if (open > 3 && !mouthOpen && curve0 < -6) {
      // grief / crying: an open, down-turned mouth (a dome)
      const ww = Math.max(w * 0.8, 12);
      return <path d={`M ${dx - ww} ${my + 8} Q ${dx} ${my - 10} ${dx + ww} ${my + 8} Q ${dx} ${my + 8 + open * 0.8} ${dx - ww} ${my + 8} Z`} fill="#3B1512" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
    }
    if (look.face?.clean && look.beard && look.beard !== 'none' && open > 3 && open <= 8 && !mouthOpen && curve0 <= 4 && curve0 >= -6) {
      // CLEAN: "lips parted" (plea, worry, quiet wonder) = a narrow dark opening between the lips, never a round shocked O
      const ww = Math.max(w * 1.05, 14), h = open * 0.75;
      return <path d={`M ${dx - ww} ${my + 3} Q ${dx} ${my - h * 0.5 + curve * 0.3} ${dx + ww} ${my + 3} Q ${dx} ${my + 3 + h} ${dx - ww} ${my + 3} Z`} fill="#3B1512" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />;
    }
    if (open > 3 && !mouthOpen && curve0 <= 4) {
      // a round "O" (shocked, afraid, awe, realization) instead of a V notch
      const rx = Math.max(w * 0.42, 7), ry = Math.max(open * 0.85, 6);
      return <ellipse cx={dx} cy={my + ry * 0.6} rx={rx} ry={ry} fill="#3B1512" stroke={INK} strokeWidth={6} />;
    }
    if (open > 3 && !mouthOpen && curve0 > 8) {
      // an open, real smile (joy): wide top edge, round bottom, a strip of teeth
      const ww = Math.max(w * 0.95, 14);
      return (
        <g transform={`translate(${dx} 0)`}>
          <clipPath id={`${uid}jm`}><path d={`M ${-ww} ${my} Q 0 ${my + 6} ${ww} ${my} Q 0 ${my + open * 2.4 + curve0} ${-ww} ${my} Z`} /></clipPath>
          <path d={`M ${-ww} ${my} Q 0 ${my + 6} ${ww} ${my} Q 0 ${my + open * 2.4 + curve0} ${-ww} ${my} Z`} fill="#3B1512" />
          <g clipPath={`url(#${uid}jm)`}><rect x={-ww} y={my - 2} width={ww * 2} height={9} fill="#F4EEE4" /><ellipse cx={0} cy={my + open * 2 + curve0 * 0.6} rx={ww * 0.55} ry={9} fill="#C2544A" /></g>
          <path d={`M ${-ww} ${my} Q 0 ${my + 6} ${ww} ${my} Q 0 ${my + open * 2.4 + curve0} ${-ww} ${my} Z`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    }
    if (open > 3) {
      const ww = Math.max(w * 0.85, 12);
      return (
        <g transform={`translate(${dx} 0)`}>
          <path d={`M ${-ww} ${my} Q 0 ${my + curve * 0.5} ${ww} ${my} Q 0 ${my + open * 2 + curve * 0.8} ${-ww} ${my} Z`} fill="#3B1512" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    }
    if (look.face?.clean && look.beard && look.beard !== 'none') {
      // CLEAN closed mouth: a longer, thinner line where the lips meet (a short thick bar read as an open mouth), corners tucked
      const wc = w * 1.18;
      const y0 = my + 2 - curve * 0.25, yc = my + 2 + curve;
      // tapered like real lips meeting: ~6 units at the centre, fine at the corners (a uniform thick bar read as an open slot)
      return <path d={`M ${dx - wc} ${y0} Q ${dx} ${yc - 3.2} ${dx + wc} ${y0} Q ${dx} ${yc + 3.2} ${dx - wc} ${y0} Z`} fill={INK} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />;
    }
    return <path d={`M ${dx - w} ${my + 2 - curve * 0.25} Q ${dx} ${my + 2 + curve} ${dx + w} ${my + 2 - curve * 0.25}`} fill="none" stroke={INK} strokeWidth={soft ? 9 : 8} strokeLinecap="round" />;
  };

  /** OPT-IN FACS MOUTH (FaceParams.x present). Same shapes as mouth() — the closed line, parted lips, the O, the open smile,
   *  the grief dome — plus one-sided corners (AU12/AU15/AU14 → half smile, smirk, rueful mouth), lip press (AU24), chin raiser
   *  (AU17 → the ∩ mouth of held-back tears or stubbornness), jaw shift, funnel (AU18/22) and lip stretch (AU20, fear). */
  const mouthX = (X: FaceX) => {
    const soft = faceStyle !== 'classic';
    const [w0, curve0, open0, dx0] = F.m;
    const smK = look.face?.smile ?? 1;
    const press = X.press ?? 0, chin = X.chin ?? 0, fun = X.funnel ?? 0, str = X.stretch ?? 0;
    const c0L = X.cornerL ?? 0, c0R = X.cornerR ?? 0;
    const cL = c0L > 0 ? c0L * smK : c0L, cR = c0R > 0 ? c0R * smK : c0R;   // a temperate face (Christ) lifts its corners less too
    const dx = dx0 + (X.jawX ?? 0);
    const w = (soft ? w0 * 0.85 : w0) * (1 + 0.1 * press - 0.42 * fun + 0.22 * str);
    const curve = (soft ? curve0 + 5 * smK : curve0) * (1 - 0.45 * press) - 7 * chin - 3 * str;
    const my = soft ? HY + 76 : HY + 78;
    const open = open0 + mouthOpen * 20;
    const bearded = !!look.beard && look.beard !== 'none';
    const tickC = mixHex(look.skinShade, INK, 0.35);
    const extras: React.ReactNode[] = [];
    const ticks = (ww: number, yL: number, yR: number) => {
      // dimple tucks at a lifted corner (AU12/14) — the thing that makes a half smile read at phone size
      ([[-1, cL, yL], [1, cR, yR]] as [number, number, number][]).forEach(([sd, c, y0]) => {
        if (c > 1.8) extras.push(<path key={`tk${sd}`} d={`M ${dx + sd * (ww + 1)} ${y0 + 4} q ${sd * 6} -2 ${sd * 6} -9`} fill="none" stroke={tickC} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.85, (c - 1.8) * 0.3)} />);
        else if (c < -2.5) extras.push(<path key={`tk${sd}`} d={`M ${dx + sd * (ww + 1)} ${y0 - 1} q ${sd * 4} 4 ${sd * 3} 10`} fill="none" stroke={tickC} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.7, (-c - 2.5) * 0.25)} />);
      });
    };
    let main: React.ReactNode;
    if (open > 3 && !mouthOpen && curve0 < -6) {
      const ww = Math.max(w * 0.8, 12);
      main = <path d={`M ${dx - ww} ${my + 8 - cL} Q ${dx} ${my - 10} ${dx + ww} ${my + 8 - cR} Q ${dx} ${my + 8 + open * 0.8} ${dx - ww} ${my + 8 - cL} Z`} fill="#3B1512" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
    } else if (look.face?.clean && bearded && open > 3 && open <= 8 && !mouthOpen && curve0 <= 4 && curve0 >= -6 && str < 0.4) {
      const ww = Math.max(w * 1.05, 14), h = open * 0.75;
      main = <path d={`M ${dx - ww} ${my + 3 - cL} Q ${dx} ${my - h * 0.5 + curve * 0.3} ${dx + ww} ${my + 3 - cR} Q ${dx} ${my + 3 + h} ${dx - ww} ${my + 3 - cL} Z`} fill="#3B1512" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />;
      ticks(ww, my + 3 - cL, my + 3 - cR);
    } else if (open > 3 && !mouthOpen && curve0 <= 4 && str < 0.4) {
      const rx = Math.max(w * 0.42, 7) * (1 - 0.25 * fun), ry = Math.max(open * 0.85, 6);
      main = <ellipse cx={dx} cy={my + ry * 0.6} rx={rx} ry={ry} fill="#3B1512" stroke={INK} strokeWidth={6} transform={`rotate(${(cL - cR) * 1.4} ${dx} ${my + ry * 0.6})`} />;
    } else if (open > 3 && !mouthOpen && curve0 > 8) {
      const ww = Math.max(w * 0.95, 14);
      const d = `M ${-ww} ${my - cL} Q 0 ${my + 6} ${ww} ${my - cR} Q 0 ${my + open * 2.4 + curve0} ${-ww} ${my - cL} Z`;
      main = (
        <g transform={`translate(${dx} 0)`}>
          <clipPath id={`${uid}jmx`}><path d={d} /></clipPath>
          <path d={d} fill="#3B1512" />
          <g clipPath={`url(#${uid}jmx)`}><rect x={-ww} y={my - 2 - Math.max(cL, cR, 0)} width={ww * 2} height={9 + Math.max(cL, cR, 0)} fill="#F4EEE4" /><ellipse cx={0} cy={my + open * 2 + curve0 * 0.6} rx={ww * 0.55} ry={9} fill="#C2544A" /></g>
          <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
      ticks(ww, my - cL, my - cR);
    } else if (open > 3 && str >= 0.4 && !mouthOpen) {
      // AU20+26 fear mouth: wide, flat top lip pulled back, deep lower lip, a strip of upper teeth — reads at phone size
      const ww = Math.max(w * 1.0, 16), h = open * (1.25 + 0.45 * str), t0 = my - 1;
      const d = `M ${-ww} ${t0 + 4 - cL} C ${-ww * 0.5} ${t0 - 3} ${ww * 0.5} ${t0 - 3} ${ww} ${t0 + 4 - cR} C ${ww * 0.75} ${t0 + h} ${-ww * 0.75} ${t0 + h} ${-ww} ${t0 + 4 - cL} Z`;
      main = (
        <g transform={`translate(${dx} 0)`}>
          <clipPath id={`${uid}fmx`}><path d={d} /></clipPath>
          <path d={d} fill="#3B1512" />
          <g clipPath={`url(#${uid}fmx)`}><rect x={-ww} y={t0 - 4} width={ww * 2} height={8} fill="#F4EEE4" /></g>
          <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    } else if (open > 3) {
      // generic open mouth; with stretch it becomes the wide, flat, corners-back mouth of dread
      const ww = Math.max(w * 0.85, 12);
      main = <path d={`M ${dx - ww} ${my - cL} Q ${dx} ${my + curve * 0.5} ${dx + ww} ${my - cR} Q ${dx} ${my + open * (2 - 0.6 * str) + curve * 0.8} ${dx - ww} ${my - cL} Z`} fill="#3B1512" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      ticks(ww, my - cL, my - cR);
    } else if (look.face?.clean && bearded) {
      const wc = w * 1.18, th = 3.2 * (1 - 0.45 * press);
      const y0 = my + 2 - curve * 0.25, yc = my + 2 + curve;
      main = <path d={`M ${dx - wc} ${y0 - cL} Q ${dx + (cR - cL) * 0.5} ${yc - th - (cL + cR) * 0.25} ${dx + wc} ${y0 - cR} Q ${dx + (cR - cL) * 0.5} ${yc + th - (cL + cR) * 0.25} ${dx - wc} ${y0 - cL} Z`} fill={INK} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />;
      ticks(wc, y0 - cL, y0 - cR);
    } else {
      const y0 = my + 2 - curve * 0.25;
      main = <path d={`M ${dx - w} ${y0 - cL} Q ${dx + (cR - cL) * 0.5} ${my + 2 + curve - (cL + cR) * 0.25} ${dx + w} ${y0 - cR}`} fill="none" stroke={INK} strokeWidth={(soft ? 9 : 8) * (1 - 0.3 * press)} strokeLinecap="round" />;
      ticks(w, y0 - cL, y0 - cR);
    }
    if (!bearded && press > 0.05 && open <= 3) extras.push(<path key="pr" d={`M ${dx - w * 0.55} ${my + 17} Q ${dx} ${my + 23} ${dx + w * 0.55} ${my + 17}`} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.55 * press} />);
    if (!bearded && chin > 0.05) extras.push(<g key="ch" fill="none" stroke={look.skinShade} strokeWidth={3.5} strokeLinecap="round" opacity={0.6 * chin}>
      <path d={`M ${dx - 14} ${my + 34} q 4 -5 9 0 M ${dx + 5} ${my + 35} q 5 -5 9 0`} /><path d={`M ${dx - 18} ${my + 24} Q ${dx} ${my + 30} ${dx + 18} ${my + 24}`} /></g>);
    if (fun > 0.05 && open <= 3) extras.push(<path key="fn" d={`M ${dx - w * 0.8} ${my + 9} Q ${dx} ${my + 16} ${dx + w * 0.8} ${my + 9}`} fill="none" stroke={bearded ? mixHex(look.skin, '#A8463C', 0.35) : look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.7 * fun} />);
    return <g>{main}{extras}</g>;
  };

  /** MASTERY SMOOTH MOUTH (FaceX.smooth). ONE closed outline whose upper and lower lip edges are separate curves: closed they
   *  lie on top of each other (the old line), and as the jaw opens the LOWER lip rides down with it while the upper lip barely
   *  moves (it only flattens) — so closed → parted → open → round O → open smile are all the same shape morphing, never a
   *  swap between drawings. Funnel rounds the handles (an O), stretch flattens and widens (fear), upper teeth fade in with
   *  the opening. Research + numbers: docs/research/MASTERY_2026-12/03_FACES.md §6. */
  const mouthSmooth = (X: FaceX) => {
    const soft = faceStyle !== 'classic';
    const [w0, curve0, open0, dx0] = F.m;
    const smK = look.face?.smile ?? 1;
    const press = X.press ?? 0, chin = X.chin ?? 0, fun = X.funnel ?? 0, str = X.stretch ?? 0, ul = X.upperLip ?? 0;
    const c0L = X.cornerL ?? 0, c0R = X.cornerR ?? 0;
    const cL = c0L > 0 ? c0L * smK : c0L, cR = c0R > 0 ? c0R * smK : c0R;
    const dx = dx0 + (X.jawX ?? 0);
    const bearded = !!look.beard && look.beard !== 'none';
    const clean = !!look.face?.clean && bearded;
    const open = Math.max(0, open0 + mouthOpen * 20);
    const so = smooth(open / 8);                                   // 0 closed → 1 clearly open
    const round = Math.min(1, Math.max(0, fun)) * smooth(open / 5);  // an O needs the jaw open
    const w = (soft ? w0 * 0.85 : w0) * (1 + 0.1 * press - 0.42 * fun + 0.22 * str) * (clean ? 1.18 - 0.13 * so : 1);
    const curve = (soft ? curve0 + 5 * smK : curve0) * (1 - 0.45 * press) - 7 * chin - 3 * str;
    const my = soft ? HY + 76 : HY + 78;
    const th = clean ? 3.2 * (1 - 0.45 * press) : 0;
    const yL0 = my + 2 - curve * 0.25 - cL, yR0 = my + 2 - curve * 0.25 - cR;       // the corners
    const yc = my + 2 + curve - (cL + cR) * 0.25;                                     // the lip line's middle when closed
    // relaxed lips (no smile pulling the corners) part into an OVAL: the upper lip lifts a little as the jaw drops, so the
    // corners sit part-way down the opening (a flat top + round bottom reads as a grin)
    const relaxed = 1 - smooth((curve0 - 2) / 8);
    const yU = yc - th - (yc - (yL0 + yR0) / 2) * 0.55 * so - open * (0.12 + 0.45 * round + 0.6 * relaxed * (1 - str)) - 7 * ul;
    const yD = yc + th + open * (1.9 - 0.35 * round - 0.5 * str - 0.55 * relaxed * (1 - str)) + Math.max(0, curve) * 0.35 * so;
    const ax = 1 / 3 + 0.5 * round + 0.3 * relaxed * so, hy = Math.min(1.02, 2 / 3 + 0.33 * round + 0.33 * relaxed * so);   // 1/3, 2/3 = the old quadratic exactly
    const xL = dx - w, xR = dx + w, cx0 = dx + (cR - cL) * 0.5;
    const uls = (X.upperLipSide ?? 0) * ul * 9;                                     // a one-sided sneer lifts that half more
    const uL = yL0 + (yU - yL0) * hy + uls, uR = yR0 + (yU - yR0) * hy - uls, dL = yL0 + (yD - yL0) * hy, dR = yR0 + (yD - yR0) * hy;
    const d = `M ${xL} ${yL0} C ${cx0 - w * ax} ${uL} ${cx0 + w * ax} ${uR} ${xR} ${yR0} C ${cx0 + w * ax} ${dR} ${cx0 - w * ax} ${dL} ${xL} ${yL0} Z`;
    const fillK = smooth(open / 2.5);
    const sw0 = clean ? 1.5 + 3 * smooth(open / 4) : ((soft ? 9 : 8) + ((6 - (soft ? 9 : 8)) * smooth(open / 6))) * (1 - 0.3 * press * (1 - so));
    // teeth in a small gap (F V, S Z: `teethDrop`) need a thinner lip line, or the ink covers them (absent: the line of before)
    const sw = X.teethDrop ? sw0 * (1 - 0.5 * Math.min(1, X.teethDrop * 2)) : sw0;
    const midU = 0.125 * (yL0 + yR0) + 0.375 * (uL + uR), midD = 0.125 * (yL0 + yR0) + 0.375 * (dL + dR);
    const tA = Math.min(1, Math.max(X.teeth ?? 0, smooth((curve0 - 6) / 6), str * 0.8)) * smooth((open - 1.5) / 3);
    const tongue = 0.7 * smooth((open - 10) / 8);
    const tickC = mixHex(look.skinShade, INK, 0.35);
    const extras: React.ReactNode[] = [];
    ([[-1, cL, yL0], [1, cR, yR0]] as [number, number, number][]).forEach(([sd, c, y0]) => {
      if (c > 1.8) extras.push(<path key={`tk${sd}`} d={`M ${dx + sd * (w + 1)} ${y0 + 4} q ${sd * 6} -2 ${sd * 6} -9`} fill="none" stroke={tickC} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.85, (c - 1.8) * 0.3)} />);
      else if (c < -2.5) extras.push(<path key={`tk${sd}`} d={`M ${dx + sd * (w + 1)} ${y0 - 1} q ${sd * 4} 4 ${sd * 3} 10`} fill="none" stroke={tickC} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.7, (-c - 2.5) * 0.25)} />);
    });
    if (!bearded && press > 0.05) extras.push(<path key="pr" d={`M ${dx - w * 0.55} ${my + 17} Q ${dx} ${my + 23} ${dx + w * 0.55} ${my + 17}`} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.55 * press * (1 - so)} />);
    if (!bearded && chin > 0.05) extras.push(<g key="ch" fill="none" stroke={look.skinShade} strokeWidth={3.5} strokeLinecap="round" opacity={0.6 * chin}>
      <path d={`M ${dx - 14} ${my + 34 + open * 0.6} q 4 -5 9 0 M ${dx + 5} ${my + 35 + open * 0.6} q 5 -5 9 0`} /></g>);
    if (fun > 0.05) extras.push(<path key="fn" d={`M ${dx - w * 0.8} ${yD + 7} Q ${dx} ${yD + 14} ${dx + w * 0.8} ${yD + 7}`} fill="none" stroke={bearded ? mixHex(look.skin, '#A8463C', 0.35) : look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.6 * fun} />);
    return (
      <g>
        {fillK > 0.01 && <clipPath id={`${uid}smm`}><path d={d} /></clipPath>}
        <path d={d} fill={clean ? mixHex(INK, '#3B1512', fillK) : '#3B1512'} fillOpacity={clean ? 1 : fillK} stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
        {fillK > 0.01 && (tA > 0.01 || tongue > 0.01) && <g clipPath={`url(#${uid}smm)`}>
          {tA > 0.01 && <rect x={xL} y={midU - 6} width={w * 2} height={9 + 3 * so + Math.max(0, (X.teethDrop ?? 0) - 0.5) * 2 * Math.max(0, midD - midU)} rx={2} fill={look.face?.teeth?.shade ?? '#F4EEE4'} opacity={tA} />}
          {tA > 0.01 && (look.face?.teeth?.gaps ?? []).map((gp, gi) => <rect key={`tg${gi}`} x={dx + gp * w - 2.6} y={midU - 6} width={5.2} height={10 + 3 * so} fill="#3B1512" opacity={tA} />)}
          {tongue > 0.01 && <ellipse cx={dx} cy={midD - 2} rx={w * 0.55} ry={8} fill="#C2544A" opacity={tongue} />}
        </g>}
        {fillK > 0.01 && (tA > 0.01 || tongue > 0.01) && <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />}
        {extras}
      </g>
    );
  };

  /** MASTERY skin lines (FaceX foreheadH / foreheadC / glabella / noseWrinkle): soft skin-shade creases only where the muscle
   *  under them is working — the frontalis (AU1+2) folds the forehead across, AU1 alone folds only the middle, the corrugator
   *  (AU4) makes the short vertical lines between the brows, AU9 creases the nose bridge. Drawn under the hair. */
  const skinLines = (X: FaceX, part: 'forehead' | 'mid') => {
    if (faceStyle === 'classic') return null;
    const sh = mixHex(look.skinShade, INK, 0.22);
    const out: React.ReactNode[] = [];
    const lift = Math.min(F.bl[0], F.br[0], F.bl[1], F.br[1]) * 0.75;   // lines ride up with the brows
    if (part === 'forehead') {
      const H = X.foreheadH ?? 0, Cc = X.foreheadC ?? 0;
      if (H > 0.02) [0, 1, 2].forEach((i) => {
        const y = HY - 74 - i * 11 + lift * (0.7 - i * 0.15), half = 46 - i * 6 + H * 8;
        const op = Math.min(0.7, H * (0.95 - i * 0.22));
        if (op > 0.01) out.push(<path key={`fh${i}`} d={`M ${-half} ${y + 3} Q ${-half * 0.5} ${y - 4} 0 ${y - 2} Q ${half * 0.5} ${y - 4} ${half} ${y + 3}`} fill="none" stroke={sh} strokeWidth={4} strokeLinecap="round" opacity={op} />);
      });
      if (Cc > 0.02) [0, 1].forEach((i) => {
        const y = HY - 72 - i * 10 + lift * 0.6, half = 22 - i * 4 + Cc * 6;
        out.push(<path key={`fc${i}`} d={`M ${-half} ${y + 5} Q 0 ${y - 7 - 3 * Cc} ${half} ${y + 5}`} fill="none" stroke={sh} strokeWidth={4} strokeLinecap="round" opacity={Math.min(0.7, Cc * (0.9 - i * 0.3))} />);
      });
    } else {
      const G = X.glabella ?? 0, N = X.noseWrinkle ?? 0;
      if (G > 0.02) out.push(<path key="gl" d={`M -8 ${HY - 66} Q -11 ${HY - 56} -8 ${HY - 45} M 8 ${HY - 66} Q 11 ${HY - 56} 8 ${HY - 45}`} fill="none" stroke={sh} strokeWidth={4} strokeLinecap="round" opacity={Math.min(0.75, G * 0.75)} />);
      if (G > 0.55) out.push(<path key="gl2" d={`M -12 ${HY - 38} Q 0 ${HY - 34} 12 ${HY - 38}`} fill="none" stroke={sh} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.5, (G - 0.55) * 1.2)} />);
      if (N > 0.02) [0, 1, 2].forEach((i) => out.push(<path key={`nw${i}`} d={`M ${-13 + i * 1.5} ${HY + 4 + i * 7} Q 0 ${HY - 1 + i * 7} ${13 - i * 1.5} ${HY + 4 + i * 7}`} fill="none" stroke={sh} strokeWidth={4.5} strokeLinecap="round" opacity={Math.min(0.85, N * (1.05 - i * 0.2))} />));
      // the "bunny lines": short diagonal creases down the sides of the nose (AU9) — what makes disgust read at phone size
      if (N > 0.15) [-1, 1].forEach((sd) => out.push(<path key={`bn${sd}`} d={`M ${sd * 15} ${HY + 8} Q ${sd * 22} ${HY + 16} ${sd * 25} ${HY + 27}`} fill="none" stroke={sh} strokeWidth={4.5} strokeLinecap="round" opacity={Math.min(0.8, (N - 0.15) * 1.2)} />));
    }
    return out.length ? <g>{out}</g> : null;
  };

  /** OPT-IN FACS face folds (FaceParams.x present): the raised cheek of a felt smile (AU6), crow's feet, the nasolabial fold.
   *  Soft skin-shade marks only — no new ink lines across the face. */
  const faceFolds = (X: FaceX) => {
    if (faceStyle === 'classic') return null;
    const out: React.ReactNode[] = [];
    const eg = look.face?.eyeGap ?? 50;
    const bearded = !!look.beard && look.beard !== 'none';
    const wM = F.m[0] * 0.85;
    [-1, 1].forEach((sd) => {
      const c = (sd < 0 ? X.cheekL : X.cheekR) ?? 0;
      if (c > 0.05) {
        const ex = sd * eg;
        out.push(<path key={`ap${sd}`} d={`M ${ex - 26} ${HY + 44} Q ${ex} ${HY + 60} ${ex + 24} ${HY + 42}`} fill="none" stroke={look.skinShade} strokeWidth={5} strokeLinecap="round" opacity={0.42 * c} />);
        out.push(<ellipse key={`bl${sd}`} cx={sd * 72} cy={HY + 34} rx={22} ry={12} fill="#EE8E7C" opacity={0.16 * c * (look.face?.blush ?? 1)} />);
        if (c > 0.45) out.push(<path key={`cf${sd}`} d={`M ${sd * (eg + 27)} ${HY - 2} l ${sd * 11} -5 M ${sd * (eg + 28)} ${HY + 6} l ${sd * 12} 3`} stroke={look.skinShade} strokeWidth={3.5} strokeLinecap="round" opacity={Math.min(0.8, (c - 0.45) * 1.6)} />);
      }
      const corner = (sd < 0 ? X.cornerL : X.cornerR) ?? 0;
      const nl = (X.nasolabial ?? 0) + Math.max(0, corner) * 0.06 + c * 0.25;
      if (!bearded && nl > 0.08) out.push(<path key={`nl${sd}`} d={`M ${sd * 17} ${HY + 36} Q ${sd * (wM + 18)} ${HY + 50} ${sd * (wM + 11)} ${HY + 86}`} fill="none" stroke={look.skinShade} strokeWidth={4.5} strokeLinecap="round" opacity={Math.min(0.75, 0.6 * nl)} />);
    });
    return <g>{out}</g>;
  };

  const beard = () => {
    if (!look.beard || look.beard === 'none') return null;
    const bc = look.beardColor ?? '#3a2a1e';
    const hi = mixHex(bc, '#FFFFFF', 0.38);
    const lo = mixHex(bc, '#000000', 0.3);
    const st = look.beard;
    // jaw-hugging shapes that start at the sideburns, leave the mouth clear, and end in a natural taper
    const bottom0 = {trimmed: -452, short: -400, medium: -335, long: -262, pointed: -240, forked: -290, full: -392}[st];
    const w0 = {trimmed: 118, short: 114, medium: 100, long: 90, pointed: 86, forked: 90, full: 108}[st];
    // BEARD CUT (opt-in `look.beardCut`, look stage 1): the same length with another outline. square = broad, cut straight
    // across; round = full and rounded; wisp = thin and narrow. Without it every number below is the old one.
    const cut = st === 'trimmed' || st === 'forked' ? undefined : look.beardCut;
    // w = widest point at the cheeks; tip = the end's half width (as a share of w; -1 = the style's own); mk, lk = how wide the
    // side stays half way down and near the end; ly, tx, ty = where the side turns in to the end
    const CUT = cut === 'square' ? {w: Math.min(122, w0 * 1.08), tip: 0.66, mk: 0.9, lk: 0.84, ly: -34, tx: 8, ty: -2}
      : cut === 'round' ? {w: Math.min(126, w0 * 1.14), tip: 0.4, mk: 0.95, lk: 0.86, ly: -14, tx: 22, ty: 6}
        : cut === 'wisp' ? {w: w0 * 0.84, tip: 0, mk: 0.64, lk: 0.4, ly: -30, tx: 8, ty: 6}
          : {w: w0, tip: -1, mk: 0.82, lk: 0.62, ly: -24, tx: 10, ty: 8};
    const w = CUT.w;
    const tipCut = (tw: number) => (CUT.tip < 0 ? tw : CUT.tip === 0 ? Math.min(tw, 6) : Math.max(tw, w * CUT.tip));
    const tipW0 = tipCut({trimmed: 90, short: 62, medium: 34, long: 34, pointed: 6, forked: 20, full: 24}[st]);
    const cutEnd = (tw: number, bt: number, P: (x: number, y: number) => string = (x, y) => `${x} ${y}`): string | null =>
      cut === 'square' ? `${P(-tw, bt)} Q ${P(0, bt + 6)} ${P(tw, bt)} ` : cut === 'round' ? `${P(-tw, bt)} Q ${P(0, bt + 24)} ${P(tw, bt)} ` : null;
    const bottom = bottom0, tipW = tipW0;
    const mid = (-452 + bottom) / 2;
    // with short hair the sideburns start lower and lie on the cheek, so skin and ears show between hair and beard
    const sy = look.hairStyle === 'short' ? -500 : -528, sx = look.hairStyle === 'short' ? 116 : 120;
    const left = `M -${sx} ${sy} C -128 -470, -${w} ${mid - 20}, -${w * CUT.mk} ${mid + 8} C -${w * CUT.lk} ${bottom + CUT.ly}, -${tipW + CUT.tx} ${bottom + CUT.ty}, `;
    const bottomPart = st === 'forked'
      ? `${-tipW} ${bottom} L ${-tipW * 0.2} ${bottom - 40} L ${tipW * 0.2} ${bottom - 40} L ${tipW} ${bottom} `
      : cutEnd(tipW, bottom) ?? (st === 'full' ? `${-tipW} ${bottom} Q 0 ${bottom - 24} ${tipW} ${bottom} ` : `0 ${bottom} `);
    const right = `C ${tipW + CUT.tx} ${bottom + CUT.ty}, ${w * CUT.lk} ${bottom + CUT.ly}, ${w * CUT.mk} ${mid + 8} C ${w} ${mid - 20}, 128 -470, ${sx} ${sy} C 96 -462, 50 -452, 0 -454 C -50 -452, -96 -462, -${sx} ${sy} Z`;
    const d = left + bottomPart + right;
    const strands = st === 'trimmed' ? [] : [-58, -28, 0, 28, 58];
    if (look.face?.clean) {
      // CLEAN facial hair: the chin + lower lip stay visible in a window under the mouth; the window and the beard's centre
      // follow the turned face (sideburns stay at the skull edge); the inner edge is soft (beard tone), never an ink line
      const off = yf ? yf.beardOff : tq ? turn * 68 : turn * 42;
      const X = (x: number) => x + off * (1 - Math.min(1, (x / 132) ** 2));
      const P = (x: number, y: number) => `${X(x).toFixed(1)} ${y}`;
      // a TRIMMED beard covers the chin evenly (a short boxed beard), never a chin-strap line under the mouth
      const bottom = st === 'trimmed' ? -424 : bottom0;
      const tipW = st === 'trimmed' ? 70 : tipW0;
      const mid = (-452 + bottom) / 2;
      const dip0 = st === 'trimmed' ? bottom - 22 : bottom < -410 ? Math.min(-430, bottom - 26) : -456;
      const dip = yf ? dip0 + (-463 - dip0) * yf.ex1 : dip0;   // in profile the chin window closes (the chin is behind the beard)
      const winW = yf ? Math.max(6.5, 48 * (1 - yf.ex1)) : 48;
      const outer = `M ${P(-sx, sy)} C ${P(-128, -470)}, ${P(-w, mid - 20)}, ${P(-w * CUT.mk, mid + 8)} C ${P(-w * CUT.lk, bottom + CUT.ly)}, ${P(-(tipW + CUT.tx), bottom + CUT.ty)}, `
        + (st === 'forked' ? `${P(-tipW, bottom)} L ${P(-tipW * 0.2, bottom - 40)} L ${P(tipW * 0.2, bottom - 40)} L ${P(tipW, bottom)} `
          : cutEnd(tipW, bottom, P) ?? (st === 'full' ? `${P(-tipW, bottom)} Q ${P(0, bottom - 24)} ${P(tipW, bottom)} ` : `${P(0, bottom)} `))
        + `C ${P(tipW + CUT.tx, bottom + CUT.ty)}, ${P(w * CUT.lk, bottom + CUT.ly)}, ${P(w * CUT.mk, mid + 8)} C ${P(w, mid - 20)}, ${P(128, -470)}, ${P(sx, sy)}`;
      const inner = ` C ${P(100, -476)}, ${P(76, -470)}, ${P(winW + 6, -466)} C ${P(winW - 6, -448)}, ${P(26, dip)}, ${P(0, dip)} C ${P(-26, dip)}, ${P(-(winW - 6), -448)}, ${P(-(winW + 6), -466)} C ${P(-76, -470)}, ${P(-100, -476)}, ${P(-sx, sy)} Z`;
      const dc = outer + inner;
      return (
        <g>
          <clipPath id={`${uid}bd`}><path d={dc} /></clipPath>
          <path d={dc} fill={bc} />
          <g clipPath={`url(#${uid}bd)`}>
            <rect x={30 + off} y={-540} width={120} height={300} fill={lo} opacity={0.3} />
            {strands.map((bx, i) => (
              <path key={bx} d={`M ${X(bx * 1.3)} -446 Q ${X(bx * 1.25)} ${(-446 + bottom) / 2} ${X(bx * 0.45)} ${bottom + 14}`} fill="none" stroke={i % 2 ? hi : lo} strokeOpacity={i % 2 ? 0.6 : 0.4} strokeWidth={i % 2 ? 4 : 3.5} strokeLinecap="round" />
            ))}
            {/* soft shade just inside the chin window so the edge reads as hair growing round the lips, not a cut-out */}
            <path d={`M ${P(-(winW + 6), -466)} C ${P(-(winW - 6), -448)}, ${P(-26, dip)}, ${P(0, dip)} C ${P(26, dip)}, ${P(winW - 6, -448)}, ${P(winW + 6, -466)}`} fill="none" stroke={lo} strokeOpacity={0.55} strokeWidth={9} style={{filter: 'blur(3px)'}} />
          </g>
          <path d={dc.replace(inner, '')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M ${P(-(winW + 6), -466)} C ${P(-(winW - 6), -448)}, ${P(-26, dip)}, ${P(0, dip)} C ${P(26, dip)}, ${P(winW - 6, -448)}, ${P(winW + 6, -466)}`} fill="none" stroke={mixHex(bc, '#000000', 0.45)} strokeOpacity={0.55} strokeWidth={2.5} />
        </g>
      );
    }
    return (
      <g>
        <clipPath id={`${uid}bd`}><path d={d} /></clipPath>
        <path d={d} fill={bc} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}bd)`}>
          <rect x={30} y={-540} width={120} height={300} fill={lo} opacity={0.35} />
          {strands.map((bx, i) => (
            <path key={bx} d={`M ${bx * 1.3} -450 Q ${bx * 1.25} ${(-450 + bottom) / 2} ${bx * 0.45} ${bottom + 14}`} fill="none" stroke={i % 2 ? hi : lo} strokeOpacity={i % 2 ? 0.7 : 0.45} strokeWidth={i % 2 ? 5 : 4} strokeLinecap="round" />
          ))}
          {st !== 'trimmed' && st !== 'short' && <path d={`M -70 -470 Q -88 ${mid} -52 ${bottom - 30}`} fill="none" stroke={hi} strokeOpacity={0.55} strokeWidth={7} strokeLinecap="round" />}
        </g>
      </g>
    );
  };

  const mustache = () => {
    if (!look.beard || look.beard === 'none') return null;
    const bc = look.beardColor ?? '#3a2a1e';
    const my = HY + 66;
    const k = faceStyle === 'classic' ? 1 : 0.9;
    const st = look.face?.stache ?? 'full';
    if (st === 'droop') {
      // long ends drooping down past the mouth into the beard (elderly monk)
      return (
        <g fill={bc} stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`translate(0 ${my}) scale(${k}) translate(0 ${-my})`}>
          <path d={`M -2 ${my - 8} C -24 ${my - 24}, -50 ${my - 10}, -58 ${my + 34} C -44 ${my + 6}, -22 ${my + 2}, -2 ${my + 4} Z`} />
          <path d={`M 2 ${my - 8} C 24 ${my - 24}, 50 ${my - 10}, 58 ${my + 34} C 44 ${my + 6}, 22 ${my + 2}, 2 ${my + 4} Z`} />
        </g>
      );
    }
    const sy = st === 'thin' ? 0.55 : 1, sx = st === 'thin' ? 0.8 : 1;
    return (
      <g fill={bc} stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`translate(0 ${my}) scale(${k * sx} ${k * sy}) translate(0 ${-my})`}>
        <path d={`M -2 ${my - 8} C -22 ${my - 26}, -54 ${my - 16}, -66 ${my + 8} C -46 ${my - 2}, -22 ${my + 2}, -2 ${my + 4} Z`} />
        <path d={`M 2 ${my - 8} C 22 ${my - 26}, 54 ${my - 16}, 66 ${my + 8} C 46 ${my - 2}, 22 ${my + 2}, 2 ${my + 4} Z`} />
      </g>
    );
  };

  /** CLEAN moustache (opt-in face.clean): a soft band ABOVE the upper lip — skin shows between it and the mouth line, its
   *  ends stop at the mouth corners (never droop past them, which read as a frown), no ink outline. */
  const cleanStache = () => {
    if (!look.beard || look.beard === 'none') return null;
    const bc = look.beardColor ?? '#3a2a1e';
    const lo = mixHex(bc, '#000000', 0.4), hi = mixHex(bc, '#FFFFFF', 0.32);
    const st = look.face?.stache ?? 'full';
    const hw = st === 'thin' ? 34 : st === 'droop' ? 44 : 40;
    const th = st === 'thin' ? 8 : 12;
    const ty = HY + 50, by = ty + th;
    // top edge under the nose → out over the cheek → DOWN into the beard at the mouth corner (hair is continuous round the
    // mouth, like a real full beard) → the lower edge stays ABOVE the upper lip, so skin shows between it and the mouth
    const join = HY + 88;
    const half = (sd: number) => `M ${sd * 2} ${ty + 3} C ${sd * 14} ${ty - 4}, ${sd * (hw - 12)} ${ty - 3}, ${sd * (hw + 8)} ${ty + 12} C ${sd * (hw + 13)} ${ty + 22}, ${sd * 57} ${join - 10}, ${sd * 55} ${join} L ${sd * 44} ${join - 2} C ${sd * 42} ${by + 12}, ${sd * (hw - 8)} ${by + 2}, ${sd * (hw - 16)} ${by + 1} C ${sd * 24} ${by + 2}, ${sd * 14} ${by + 1}, ${sd * 2} ${by} Z`;
    return (
      <g>
        <path d={half(-1)} fill={bc} stroke={lo} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={half(1)} fill={bc} stroke={lo} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M -10 ${ty + 2} Q -24 ${ty - 1} -32 ${ty + 6} M 10 ${ty + 2} Q 24 ${ty - 1} 32 ${ty + 6}`} fill="none" stroke={hi} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  };
  /** the lower lip under a closed mouth (clean mode): a soft lip tone + the little shade under it, so the mouth reads as lips */
  const cleanLip = () => {
    if (!look.beard || look.beard === 'none') return null;
    if (viseme && viseme !== 'X' && viseme !== 'A') return null;
    const [w0, , open0, dx0] = F.m;
    const dx = dx0 + (F.x?.jawX ?? 0);
    const openNow = open0 + mouthOpen * 20;
    const sm = !!F.x?.smooth;                                       // MASTERY smooth mouth: the lip fades and rides the jaw
    if (!sm && openNow > 3) return null;
    const fade = sm ? 1 - smooth((openNow - 0.5) / 3) : 1;
    if (fade <= 0.01) return null;
    const my = HY + 76, lw = Math.max(13, w0 * 0.55);
    return (
      <g transform={sm ? `translate(0 ${Math.max(0, openNow) * 1.6})` : undefined} opacity={sm ? fade : undefined}>
        <path d={`M ${dx - lw} ${my + 8} Q ${dx} ${my + 21} ${dx + lw} ${my + 8} Q ${dx} ${my + 11} ${dx - lw} ${my + 8} Z`} fill={mixHex(look.skin, '#A8463C', 0.3)} opacity={0.85} />
        <path d={`M ${dx - lw * 0.7} ${my + 25} Q ${dx} ${my + 30} ${dx + lw * 0.7} ${my + 25}`} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </g>
    );
  };

  const hairFront = () => {
    const hc = look.hair ?? '#2b1d14';
    if (look.hairStyle === 'womanLong' || look.hairStyle === 'braid' || look.hairStyle === 'bun') return <WomanHairFront hc={hc} ink={INK} style={look.hairStyle} under={look.head === 'mantle' || look.head === 'headcloth'} />;
    if (look.hairReal) {
      if (look.hairStyle === 'short') return <RealShortFront hc={hc} ink={INK} out={OUT} line={look.hairLine} />;
      if (look.hairStyle === 'bob') return <RealBobFront hc={hc} ink={INK} out={OUT} />;
      if (look.hairStyle === 'nazarene') return <RealNazareneFront hc={hc} ink={INK} />;
    }
    switch (look.hairStyle) {
      case 'baldSides':
        return (
          <g fill={hc} stroke={INK} strokeWidth={6}>
            <path d="M -126 -520 Q -140 -600 -96 -640 Q -110 -580 -104 -520 Z" />
            <path d="M 126 -520 Q 140 -600 96 -640 Q 110 -580 104 -520 Z" />
            <path d="M -18 -668 Q 0 -690 16 -668" fill="none" />
          </g>
        );
      case 'short':
        // natural short hair: rounded crown, a soft uneven fringe of locks, sides that taper to points above the ears
        return (
          <g>
            <path d="M -121 -582 C -136 -650, -90 -696, 0 -698 C 90 -696, 136 -650, 121 -582 C 114 -604, 104 -614, 90 -620 C 76 -600, 50 -608, 30 -626 C 12 -606, -16 -612, -36 -628 C -56 -608, -86 -612, -100 -606 C -110 -600, -117 -592, -121 -582 Z" fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M -60 -680 Q -30 -660 -20 -632 M 20 -684 Q 46 -664 52 -636 M 80 -664 Q 100 -640 104 -612" fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      case 'bob':
        return (
          <path d="M -134 -540 Q -142 -690 0 -692 Q 142 -690 134 -540 L 112 -540 Q 108 -616 0 -622 Q -108 -616 -112 -540 Z" fill={hc} stroke={INK} strokeWidth={OUT} />
        );
      case 'nazarene':
        return <NazareneFront hc={hc} variant={look.hairVariant} />;
      case 'long':
        return <path d="M -128 -540 Q -132 -684 0 -688 Q 132 -684 128 -540 Q 98 -630 0 -636 Q -98 -630 -128 -540 Z" fill={hc} stroke={INK} strokeWidth={OUT} />;
      default:
        return null;
    }
  };

  const headwear = () => {
    const hc = look.headColor ?? C.parchment;
    switch (look.head) {
      case 'klobuk': {
        const k = look.headColor ?? '#1d1b22';
        return (
          <g>
            <path d="M -110 -606 L -118 -742 Q 0 -760 118 -742 L 110 -606 Q 0 -622 -110 -606 Z" fill={k} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 52 -612 L 58 -750 Q 100 -748 118 -742 L 110 -606 Z" fill="#000" opacity={0.25} />
            <path d="M -96 -740 Q 0 -752 96 -740" fill="none" stroke="#5a5866" strokeWidth={4} opacity={0.6} />
          </g>
        );
      }
      case 'headcloth':
        if (true) return null; // drawn by frontDrape()
        return (
          <g>
            <path d="M -134 -556 Q -138 -704 0 -708 Q 138 -704 134 -556 Q 104 -616 0 -620 Q -104 -616 -134 -556 Z" fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 50 -700 Q 128 -690 134 -556 Q 116 -590 70 -608 Z" fill={look.headShade ?? '#000'} opacity={look.headShade ? 1 : 0.15} />
            {look.headBand && <path d="M -128 -592 Q 0 -640 128 -592" fill="none" stroke={look.headBand} strokeWidth={14} />}
          </g>
        );
      case 'mantle':
        if (true) return null; // drawn by frontDrape()
        return (
          <g>
            <path d="M -138 -500 Q -146 -712 0 -716 Q 146 -712 138 -500 L 124 -440 Q 116 -606 0 -616 Q -116 -606 -124 -440 Z" fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 60 -706 Q 140 -690 138 -500 L 124 -440 Q 122 -580 80 -608 Z" fill={look.headShade ?? '#000'} opacity={look.headShade ? 1 : 0.15} />
          </g>
        );
      case 'diadem':
        if (look.imperial) {
          // Constantine's coins: a band set with two rows of pearls and a central gem, pearl strings (pendilia) at the temples
          const sw = Math.sin(t * 2.1 + seed) * 2.5;
          return (
            <g>
              <path d="M -122 -602 Q 0 -642 122 -602 L 118 -566 Q 0 -606 -118 -566 Z" fill={C.gold} stroke={INK} strokeWidth={6} />
              <path d="M -120 -596 Q 0 -634 120 -596" fill="none" stroke="#F4DC8A" strokeWidth={3} opacity={0.8} />
              {Array.from({length: 12}).map((_, i) => { const dx = -110 + i * 20; if (Math.abs(dx) < 22 || Math.abs(Math.abs(dx) - 56) < 12) return null; return <circle key={`a${i}`} cx={dx} cy={-586 + dx * dx * 0.0011} r={5.5} fill="#FBF8F0" stroke={INK} strokeWidth={2} />; })}
              <rect x={-13} y={-600} width={26} height={26} fill={C.red} stroke={INK} strokeWidth={4} transform="rotate(45 0 -587)" />
              <circle cx={-3} cy={-592} r={3.2} fill="#FFD8D0" />
              {[-56, 56].map((dx) => <ellipse key={dx} cx={dx} cy={-587 + dx * dx * 0.0011} rx={7} ry={9} fill="#2E6A4A" stroke={INK} strokeWidth={3} />)}
              {[-1, 1].map((sd) => (
                <g key={`p${sd}`} transform={`translate(${sd * 16} 0) rotate(${sw * sd} ${sd * 118} -572)`}>
                  <line x1={sd * 118} y1={-572} x2={sd * 118} y2={-512} stroke={C.gold} strokeWidth={3} />
                  {[0, 1, 2].map((k) => <circle key={k} cx={sd * 118} cy={-560 + k * 15} r={6} fill="#FBF8F0" stroke={INK} strokeWidth={2.2} />)}
                  <path d={`M ${sd * 118} -518 Q ${sd * 118 + 9} -506 ${sd * 118} -494 Q ${sd * 118 - 9} -506 ${sd * 118} -518 Z`} fill={C.red} stroke={INK} strokeWidth={2.5} />
                </g>
              ))}
            </g>
          );
        }
        return (
          <g>
            <path d="M -122 -600 Q 0 -640 122 -600 L 118 -568 Q 0 -606 -118 -568 Z" fill={C.gold} stroke={INK} strokeWidth={6} />
            {[-80, -40, 0, 40, 80].map((dx) => (
              <circle key={dx} cx={dx} cy={-598 + Math.abs(dx) * 0.12} r={8} fill={dx === 0 ? C.red : '#FBF8F0'} stroke={INK} strokeWidth={3} />
            ))}
          </g>
        );
      case 'turban': {
        // priestly linen turban wound round the head (Exodus 28:39–40); the High Priest's carries the gold plate (tzitz)
        const tc = look.headColor ?? '#F4EFE2', ts = look.headShade ?? '#D8D0BC';
        return (
          <g>
            <path d="M -132 -588 Q -150 -690 -70 -726 Q 0 -748 70 -726 Q 150 -690 132 -588 Q 0 -620 -132 -588 Z" fill={tc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 60 -722 Q 146 -688 132 -588 Q 112 -602 92 -606 Q 104 -680 50 -716 Z" fill={ts} />
            {[-608, -642, -676, -704].map((yy, i) => <path key={yy} d={`M ${-128 + i * 14} ${yy + 10} Q 0 ${yy - 26 + i * 4} ${128 - i * 14} ${yy + 10}`} fill="none" stroke={ts} strokeWidth={5} strokeLinecap="round" />)}
            {look.tzitz && (
              <g>
                <path d="M -126 -598 Q 0 -632 126 -598" fill="none" stroke="#2E4E9A" strokeWidth={6} />
                <rect x={-40} y={-630} width={80} height={24} rx={4} fill={C.gold} stroke={INK} strokeWidth={4} />
                <path d="M -28 -618 L 28 -618" stroke="#7A5A1E" strokeWidth={3} strokeDasharray="5 4" />
              </g>
            )}
          </g>
        );
      }
      case 'crown': {
        // a gold open crown that WRAPS the head (owner 2026-12-16): the band runs on an ellipse round the skull at the top of the
        // forehead, as wide as the head + hair, so the sides of the head sit INSIDE it; front points full size, side points
        // foreshortened, the far band and far points only where they rise above the head (masked by the skull)
        const gold = look.headColor ?? '#D8A83A', goldD = '#A87A22', goldL = '#F6DC8A';
        const RX = 129, RY = 15, BC = HY - 60, BH = 17, PH = 50, phi = turn * 0.55;
        const pt = (th: number) => ({x: RX * Math.sin(th + phi), c: Math.cos(th + phi)});
        const band = (from: number, to: number, off: number) => {
          const n = 24, a: string[] = [];
          for (let i = 0; i <= n; i++) { const th = from + (to - from) * i / n; const {x, c} = pt(th); a.push(`${x.toFixed(1)} ${(BC + RY * c + off).toFixed(1)}`); }
          return a;
        };
        const front = [...band(-Math.PI / 2 - phi, Math.PI / 2 - phi, BH), ...band(Math.PI / 2 - phi, -Math.PI / 2 - phi, -BH).slice(0)];
        const spikes = Array.from({length: 8}).map((_, i) => i * Math.PI / 4);
        const spike = (th: number, key: string, far: boolean) => {
          const {x, c} = pt(th); const w = 24 * Math.max(0.25, Math.abs(c)); const yb = BC + RY * c - BH + 2;
          return <g key={key}><path d={`M ${x - w} ${yb} L ${x} ${yb - PH} L ${x + w} ${yb} Z`} fill={far ? goldD : gold} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={x} cy={yb - PH} r={8} fill={far ? goldD : goldL} stroke={INK} strokeWidth={4} /></g>;
        };
        const k = look.headLift ?? 0;
        return (
          <g opacity={1 - k} transform={`translate(0 ${-130 * k * k})`}>
            <mask id={`${uid}crm`}><rect x={-400} y={-1000} width={800} height={900} fill="#fff" /><circle cx={0} cy={HY} r={HR + 16} fill="#000" /></mask>
            <g mask={k > 0.05 ? undefined : `url(#${uid}crm)`}>
              <path d={`M ${band(Math.PI / 2 - phi, 3 * Math.PI / 2 - phi, -BH).join(' L ')}`} fill="none" stroke={goldD} strokeWidth={10} strokeLinecap="round" />
              {spikes.filter((th) => pt(th).c < 0).map((th, i) => spike(th, `b${i}`, true))}
            </g>
            {spikes.filter((th) => pt(th).c >= 0).map((th, i) => spike(th, `f${i}`, false))}
            <path d={`M ${front.join(' L ')} Z`} fill={gold} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${band(-Math.PI / 2.6 - phi, Math.PI / 2.6 - phi, -BH + 6).join(' L ')}`} fill="none" stroke={goldL} strokeWidth={4} opacity={0.8} />
            {[-0.9, -0.45, 0, 0.45, 0.9].map((th, i) => { const {x, c} = pt(th); return c > 0.15 ? <ellipse key={i} cx={x} cy={BC + RY * c} rx={9 * c} ry={8} fill={['#2E5AA8', '#B0202A', '#1F7A4A'][i % 3]} stroke={INK} strokeWidth={3} /> : null; })}
            {/* the band presses into the hair: a soft shadow just under it */}
            <path d={`M ${band(-Math.PI / 2 - phi, Math.PI / 2 - phi, BH + 6).join(' L ')}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.16} />
          </g>
        );
      }
      case 'babylonCap': {
        // the NEO-BABYLONIAN KING'S CAP (stage 6, 2026-12-26, opt-in; redrawn by the checker): a tall cap about one head high, its
        // sides slightly full and narrowing to a small upright tip, a plain narrow edge at the brow (the stele of Nabonidus, British Museum 90837:
        // grade A for the shape). Its colour (undyed felt) and the narrow ribbon close to the back of the neck are our choice (C).
        const cc = look.headColor ?? '#CDBB93', band = look.headBand ?? '#A98A4E';
        const o = turn * 30, rimF = HY - 52, rimS = HY - 8, W = HR + 8, tipX = 2 + o * 0.6, tipY = HY - HR * 2.02, ty = HY - HR * 0.84, tx = HR * 0.86;            // (tx, ty) = a point on the full side, clear of the skull
        const side = (sd: number) => `C ${sd * (W + 5) + o * 0.3} ${HY - 48} ${sd * (tx + 12) + o * 0.35} ${ty + 34} ${(sd * tx + o * 0.4).toFixed(1)} ${ty.toFixed(1)}`;
        const body = `M ${-W + o * 0.3} ${rimS} ${side(-1)} C ${-tx + 18 + o * 0.45} ${ty - 44} ${tipX - 40} ${tipY + 44} ${tipX - 15} ${tipY + 17} Q ${tipX - 9} ${tipY + 9} ${tipX - 9} ${tipY - 6}`
          + ` Q ${tipX} ${tipY - 18} ${tipX + 9} ${tipY - 6} Q ${tipX + 9} ${tipY + 9} ${tipX + 15} ${tipY + 17} C ${tipX + 40} ${tipY + 44} ${tx - 18 + o * 0.45} ${ty - 44} ${tx + o * 0.4} ${ty} C ${tx + 12 + o * 0.35} ${ty + 34} ${W + 5 + o * 0.3} ${HY - 48} ${W + o * 0.3} ${rimS}`
          + ` Q ${o * 0.5} ${rimF - 20} ${-W + o * 0.3} ${rimS} Z`;
        const sd = turn > 0.05 ? -1 : 1;                                 // the ribbon shows on the side the head is turned AWAY from
        const rx = sd * (W - 2) + o * 0.3;
        return (
          <g>
            <mask id={`${uid}bcm`}><rect x={-400} y={-1100} width={800} height={1100} fill="#fff" /><circle cx={0} cy={HY} r={HR + 2} fill="#000" /></mask>
            <g mask={`url(#${uid}bcm)`}>
              <path d={`M ${rx - sd * 14} ${rimS - 14} C ${rx + sd * 10} ${HY + 30} ${rx + sd * 2} ${HY + 70} ${rx - sd * 6} ${HY + 128} L ${rx + sd * 14} ${HY + 130} C ${rx + sd * 24} ${HY + 70} ${rx + sd * 28} ${HY + 20} ${rx + sd * 6} ${rimS - 18} Z`}
                fill={band} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
            <path d={body} fill={cc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${tipX + 9} ${tipY + 26} L ${tx - 6 + o * 0.4} ${ty} Q ${W + o * 0.3} ${HY - 44} ${W - 6 + o * 0.3} ${rimS - 10} L ${W * 0.56 + o * 0.3} ${rimS - 30} Q ${W * 0.6 + o * 0.3} ${HY - 90} ${tipX + 2} ${tipY + 40} Z`} fill="#000" opacity={0.15} />
            <path d={`M ${-tx * 0.72 + o * 0.4} ${ty - 8} L ${tipX - 12} ${tipY + 56}`} fill="none" stroke="#fff" strokeWidth={7} opacity={0.22} strokeLinecap="round" />
            <path d={`M ${-W + o * 0.3} ${rimS} Q ${o * 0.5} ${rimF - 20} ${W + o * 0.3} ${rimS} L ${W - 1 + o * 0.3} ${rimS - 16} Q ${o * 0.5} ${rimF - 37} ${-W + 1 + o * 0.3} ${rimS - 16} Z`} fill={band} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d={`M ${-W + o * 0.3} ${rimS + 4} Q ${o * 0.5} ${rimF - 14} ${W + o * 0.3} ${rimS + 4}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.16} />
          </g>
        );
      }
      case 'persianCrown': {
        // the PERSIAN KING'S CROWN (stage 6, 2026-12-26, opt-in): a gold band that wraps the skull, its upper edge cut into STEPPED
        // BATTLEMENTS all the way round (Darius at Behistun; grade B). No tall points with balls, no coloured gems: small rosettes on the band.
        const gold = look.headColor ?? '#D8A83A', goldD = '#A87A22', goldL = '#F6DC8A';
        const RX = 129, RY = 15, BC = HY - 66, BH = 26, PH = 34, phi = turn * 0.55;
        const pt = (th: number) => ({x: RX * Math.sin(th + phi), c: Math.cos(th + phi)});
        const band = (from: number, to: number, off: number) => {
          const n = 24, a: string[] = [];
          for (let i = 0; i <= n; i++) { const th = from + (to - from) * i / n; const {x, c} = pt(th); a.push(`${x.toFixed(1)} ${(BC + RY * c + off).toFixed(1)}`); }
          return a;
        };
        const front = [...band(-Math.PI / 2 - phi, Math.PI / 2 - phi, BH), ...band(Math.PI / 2 - phi, -Math.PI / 2 - phi, -BH)];
        const steps = Array.from({length: 10}).map((_, i) => i * Math.PI / 5);
        // only the near half of the ring gets its battlements drawn: the far ones stand behind the skull, and at the two ends they showed as thin spikes
        const merlon = (th: number, key: string, far: boolean) => {
          const {x, c} = pt(th); const w = 27 * Math.max(0.3, Math.abs(c)); const yb = BC + RY * c - BH + 3;
          return <path key={key} d={`M ${x - w} ${yb} L ${x - w} ${yb - PH * 0.36} L ${x - w * 0.62} ${yb - PH * 0.36} L ${x - w * 0.62} ${yb - PH * 0.7} L ${x - w * 0.28} ${yb - PH * 0.7} L ${x - w * 0.28} ${yb - PH} L ${x + w * 0.28} ${yb - PH} L ${x + w * 0.28} ${yb - PH * 0.7} L ${x + w * 0.62} ${yb - PH * 0.7} L ${x + w * 0.62} ${yb - PH * 0.36} L ${x + w} ${yb - PH * 0.36} L ${x + w} ${yb} Z`}
            fill={far ? goldD : gold} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
        };
        const k = look.headLift ?? 0;
        return (
          <g opacity={1 - k} transform={`translate(0 ${-130 * k * k})`}>
            <mask id={`${uid}pcm`}><rect x={-400} y={-1000} width={800} height={900} fill="#fff" /><circle cx={0} cy={HY} r={HR + 16} fill="#000" /></mask>
            <g mask={k > 0.05 ? undefined : `url(#${uid}pcm)`} display={k > 0.05 ? undefined : 'none'}>
              <path d={`M ${band(Math.PI / 2 - phi, 3 * Math.PI / 2 - phi, -BH).join(' L ')}`} fill="none" stroke={goldD} strokeWidth={12} strokeLinecap="round" />
            </g>
            {steps.filter((th) => pt(th).c >= 0.32).map((th, i) => merlon(th, `f${i}`, false))}
            <path d={`M ${front.join(' L ')} Z`} fill={gold} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${band(-Math.PI / 2.6 - phi, Math.PI / 2.6 - phi, -BH + 7).join(' L ')}`} fill="none" stroke={goldL} strokeWidth={4} opacity={0.8} />
            {[-1.0, -0.5, 0, 0.5, 1.0].map((th, i) => { const {x, c} = pt(th); return c > 0.15 ? <g key={i}><circle cx={x} cy={BC + RY * c + 3} r={8 * c + 1} fill={goldL} stroke={INK} strokeWidth={3} /><circle cx={x} cy={BC + RY * c + 3} r={2.6} fill={goldD} /></g> : null; })}
            <path d={`M ${band(-Math.PI / 2 - phi, Math.PI / 2 - phi, BH + 6).join(' L ')}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.16} />
          </g>
        );
      }
      case 'featherBand': {
        // the PHILISTINE HEADDRESS (stage 6, 2026-12-26, opt-in; redrawn by the checker): a broad patterned band round the brow and, standing
        // on it, ONE closed brush of many thin stiff ribs that widens a little to an even, slightly rounded top; a flap behind the
        // neck and a chin strap (the captives at Medinet Habu: grade A for the relief). What the ribs were is not known (reeds,
        // leather, stiffened hair or feathers): so no loose blades, no pointed tips, nothing that waves. The brown is our choice (C).
        const strip = look.headColor ?? '#8A6E4A', ribC = '#4E3922', bandC = look.headBand ?? '#6E4426';
        const RX = 128, RY = 14, BC = HY - 66, BH = 19, phi = turn * 0.55;
        const pt = (th: number) => ({x: RX * Math.sin(th + phi), c: Math.cos(th + phi)});
        const band = (from: number, to: number, off: number) => {
          const n = 24, a: string[] = [];
          for (let i = 0; i <= n; i++) { const th = from + (to - from) * i / n; const {x, c} = pt(th); a.push(`${x.toFixed(1)} ${(BC + RY * c + off).toFixed(1)}`); }
          return a;
        };
        const L = -Math.PI / 2 - phi, R = Math.PI / 2 - phi, N = 36;
        const front = [...band(L, R, BH), ...band(R, L, -BH)];
        const foot = (u: number) => { const {x, c} = pt(L + (R - L) * u); return [x, BC + RY * c - BH + 5]; };
        // the ribs are spread evenly across the picture (not round the ring): at the two ends they would crowd into one black line
        const rib = (i: number) => { const x = -1 + (2 * i) / N, c = Math.sqrt(Math.max(0, 1 - x * x)); return {x0: RX * x, y0: BC + RY * c - BH + 5, x1: RX * x * 1.15, y1: BC - BH - 60 - 24 * c}; };
        const top = Array.from({length: N}).map((_, i) => { const a = rib(i), b = rib(i + 1); return `Q ${((a.x1 + b.x1) / 2).toFixed(1)} ${((a.y1 + b.y1) / 2 - 6).toFixed(1)} ${b.x1.toFixed(1)} ${b.y1.toFixed(1)}`; }).join(' ');
        const sd = turn > 0.05 ? -1 : 1;
        return (
          <g>
            <mask id={`${uid}fbm`}><rect x={-400} y={-1100} width={800} height={1100} fill="#fff" /><circle cx={0} cy={HY} r={HR + 2} fill="#000" /></mask>
            <g mask={`url(#${uid}fbm)`}>
              <path d={`M ${sd * (RX - 22)} ${BC} L ${sd * (RX + 2)} ${BC} Q ${sd * (RX + 20)} ${HY + 10} ${sd * (RX + 4)} ${HY + 66} L ${sd * (RX - 40)} ${HY + 72} Z`} fill={bandC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
            <path d={`M ${foot(0).map((v) => v.toFixed(1)).join(' ')} L ${rib(0).x1.toFixed(1)} ${rib(0).y1.toFixed(1)} ${top} L ${foot(1).map((v) => v.toFixed(1)).join(' ')} L ${band(R, L, -BH + 6).join(' L ')} Z`} fill={strip} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={Array.from({length: N - 1}).map((_, i) => { const r = rib(i + 1); return `M ${r.x0.toFixed(1)} ${r.y0.toFixed(1)} L ${r.x1.toFixed(1)} ${(r.y1 + 4).toFixed(1)}`; }).join(' ')} fill="none" stroke={ribC} strokeWidth={2.6} strokeLinecap="round" />
            <path d={`M ${front.join(' L ')} Z`} fill={bandC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {[-BH + 7, BH - 7].map((off) => <path key={off} d={`M ${band(L + 0.08, R - 0.08, off).join(' L ')}`} fill="none" stroke="#C2A066" strokeWidth={3} />)}
            <path d={`M ${Array.from({length: 27}).map((_, i) => { const th = L + 0.16 + ((R - L - 0.32) * i) / 26, {x, c} = pt(th); return `${x.toFixed(1)} ${(BC + RY * c + (i % 2 ? 6 : -6)).toFixed(1)}`; }).join(' L ')}`} fill="none" stroke="#C2A066" strokeWidth={3.4} strokeLinejoin="round" />
            {/* the chin strap, down both cheeks */}
            {[-1, 1].map((q) => <path key={q} d={`M ${q * (HR - 4) + turn * 14} ${BC + 14} Q ${q * (HR + 2) + turn * 18} ${HY + 40} ${q * (HR * 0.62) + turn * 24} ${HY + HR * 0.86}`} fill="none" stroke={bandC} strokeWidth={6} strokeLinecap="round" />)}
            <path d={`M ${band(L, R, BH + 5).join(' L ')}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.16} />
          </g>
        );
      }
      case 'pilleus': {
        // the Roman PILLEUS (2026-12-16): a close brimless felt cap, egg-shaped with a soft blunt point (worn by everyone at the
        // Saturnalia — Martial 14.1, Seneca Ep. 18.3). Wraps the skull down to the tops of the ears like the Phrygian cap,
        // but low and upright: no tall cone, no bent tip.
        const cc = look.headColor ?? '#C8B48A';
        const o = turn * 30, rimF = HY - 50, rimS = HY - 6, W = HR + 8;
        const body = `M ${-W + o * 0.3} ${rimS} C ${-W - 8 + o * 0.3} ${HY - 96} ${-74 + o * 0.5} ${HY - 160} ${4 + o * 0.6} ${HY - 166}`
          + ` C ${82 + o * 0.5} ${HY - 160} ${W + 8 + o * 0.3} ${HY - 96} ${W + o * 0.3} ${rimS} Q ${o * 0.5} ${rimF - 20} ${-W + o * 0.3} ${rimS} Z`;
        return (
          <g>
            <path d={body} fill={cc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${30 + o * 0.5} ${HY - 156} C ${W - 4 + o * 0.3} ${HY - 130} ${W + o * 0.3} ${HY - 80} ${W - 6 + o * 0.3} ${rimS - 8} L ${W * 0.6 + o * 0.3} ${rimS - 24} C ${W * 0.7 + o * 0.3} ${HY - 90} ${50 + o * 0.5} ${HY - 150} ${20 + o * 0.5} ${HY - 186} Z`} fill="#000" opacity={0.16} />
            <path d={`M ${-60 + o * 0.4} ${HY - 120} Q ${-50 + o * 0.5} ${HY - 140} ${-14 + o * 0.6} ${HY - 158}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.22} strokeLinecap="round" />
            <path d={`M ${-W + o * 0.3} ${rimS} Q ${o * 0.5} ${rimF - 20} ${W + o * 0.3} ${rimS}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.25} />
          </g>
        );
      }
      case 'santaCap': {
        // Santa's cap (2026-12-22, opt-in): a white fur band that WRAPS the brow on a curve (lower at the sides), a soft red
        // crown that flops over to one side, and a white bobble that hangs from the tip and swings (`look.headSwing`, degrees)
        const W = HR + 11, rimS = HY - 2, rimF = HY - 52, sw = (look as {headSwing?: number}).headSwing ?? 0, a = ((10 + sw) * Math.PI) / 180;
        const P: [number, number] = [150, HY - 142], L = 96, tip: [number, number] = [P[0] + Math.sin(a) * L, P[1] + Math.cos(a) * L];
        const RED = look.headColor ?? '#C2202A', RED_D = '#8E141C', FUR = look.headBand ?? '#F6F4EE';
        return (
          <g transform="translate(0 -38)">{/* the band sits ABOVE the brows, so the brows can act */}
            <path d={`M ${-W + 4} ${rimS - 20} C ${-W - 2} ${HY - 116} -78 ${HY - 196} 8 ${HY - 202} C 60 ${HY - 206} 104 ${HY - 186} ${W - 8} ${HY - 120} C ${W + 2} ${HY - 90} ${W} ${HY - 50} ${W - 4} ${rimS - 20} Q 0 ${rimF - 44} ${-W + 4} ${rimS - 20} Z`} fill={RED} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M 40 ${HY - 198} C 96 ${HY - 176} ${W} ${HY - 110} ${W - 6} ${rimS - 26} L ${W * 0.58} ${rimS - 42} C ${W * 0.7} ${HY - 104} 70 ${HY - 160} 24 ${HY - 190} Z`} fill={RED_D} opacity={0.55} />
            <path d={`M -84 ${HY - 110} Q -70 ${HY - 160} -26 ${HY - 184}`} fill="none" stroke="#fff" strokeWidth={9} opacity={0.24} strokeLinecap="round" />
            <path d={`M 70 ${HY - 196} C 110 ${HY - 198} ${P[0] + 14} ${P[1] - 24} ${P[0] + 16} ${P[1] + 6} L ${tip[0] + 9} ${tip[1] - 6} L ${tip[0] - 11} ${tip[1] - 4} C ${P[0] - 18} ${P[1] + 26} 124 ${HY - 124} 96 ${HY - 112} Z`} fill={RED} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${P[0] + 6} ${P[1] + 2} L ${tip[0] + 4} ${tip[1] - 8} L ${tip[0] - 9} ${tip[1] - 6} C ${P[0] - 12} ${P[1] + 26} 128 ${HY - 122} 104 ${HY - 114} Z`} fill={RED_D} opacity={0.5} />
            <circle cx={tip[0]} cy={tip[1] + 16} r={27} fill={FUR} stroke={INK} strokeWidth={7} />
            <path d={`M ${tip[0] - 14} ${tip[1] + 6} q 6 -10 16 -8`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            <path d={`M ${tip[0] + 4} ${tip[1] + 34} q 12 -4 16 -16`} fill="none" stroke="#C9C5BC" strokeWidth={6} strokeLinecap="round" />
            <path d={`M ${-W - 4} ${rimS + 6} Q 0 ${rimF - 20} ${W + 4} ${rimS + 6} L ${W + 2} ${rimS - 32} Q 0 ${rimF - 62} ${-W - 2} ${rimS - 32} Z`} fill={FUR} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${-W + 8} ${rimS - 4} Q 0 ${rimF - 30} ${W - 8} ${rimS - 4}`} fill="none" stroke="#C9C5BC" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
          </g>
        );
      }
      case 'phrygian': {
        // the soft felt "Phrygian" cap of Persian/Anatolian dress (the Magi in Ravenna, S. Apollinare Nuovo, c. 565; catacomb of
        // Priscilla): it covers the WHOLE skull down to the tops of the ears, the rim crosses the forehead above the brows, and the
        // tall soft cone BENDS FORWARD at the tip (toward the side the face points: d)
        const cc = look.headColor ?? '#B0322A', trim = look.headBand ?? '#E0B850';
        const d = turn >= 0 ? 1 : -1, o = turn * 30;
        const rimF = HY - 50, rimS = HY - 6, W = HR + 9;
        const X = (x: number) => (d * x + o).toFixed(1);   // shape drawn for d = +1, mirrored for the other side
        const k = look.headLift ?? 0;
        const body = `M ${X(-W)} ${rimS} C ${X(-W - 10)} ${HY - 120} ${X(-86)} ${HY - 214} ${X(-6)} ${HY - 246}`
          + ` C ${X(40)} ${HY - 266} ${X(96)} ${HY - 256} ${X(118)} ${HY - 222}`
          + ` C ${X(130)} ${HY - 204} ${X(124)} ${HY - 186} ${X(108)} ${HY - 186}`
          + ` C ${X(96)} ${HY - 186} ${X(92)} ${HY - 198} ${X(80)} ${HY - 200}`
          + ` C ${X(104)} ${HY - 160} ${X(W + 8)} ${HY - 110} ${X(W)} ${rimS} Q ${(o * 0.5).toFixed(1)} ${rimF - 22} ${X(-W)} ${rimS} Z`;
        return (
          <g opacity={1 - k} transform={`translate(0 ${-130 * k * k})`}>
            <g transform={`translate(0 ${rimS}) scale(1 0.84) translate(0 ${-rimS})`}>
            <path d={body} fill={cc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            {/* the fold where the tip bends over, a shade on the far side, a soft highlight on the near side */}
            <path d={`M ${X(10)} ${HY - 214} Q ${X(52)} ${HY - 222} ${X(80)} ${HY - 200}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.3} strokeLinecap="round" />
            <path d={`M ${X(80)} ${HY - 200} C ${X(104)} ${HY - 160} ${X(W + 8)} ${HY - 110} ${X(W)} ${rimS} L ${X(W * 0.62)} ${rimS - 22} C ${X(W * 0.72)} ${HY - 100} ${X(70)} ${HY - 160} ${X(52)} ${HY - 196} Z`} fill="#000" opacity={0.18} />
            <path d={`M ${X(-70)} ${HY - 150} Q ${X(-60)} ${HY - 200} ${X(-20)} ${HY - 228}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.2} strokeLinecap="round" />
            </g>
            {/* a woven band round the rim (Ravenna's caps carry a patterned band) */}
            <path d={`M ${X(-W)} ${rimS} Q ${(o * 0.5).toFixed(1)} ${rimF - 22} ${X(W)} ${rimS} L ${X(W - 2)} ${rimS - 20} Q ${(o * 0.5).toFixed(1)} ${rimF - 44} ${X(-W + 2)} ${rimS - 20} Z`} fill={trim} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {Array.from({length: 7}).map((_, n) => { const u = -0.8 + n * (1.6 / 6); const x = u * W + o * 0.5 * (1 - u * u); const y = rimS - 10 - (rimS - rimF + 11) * (1 - u * u); return <circle key={n} cx={x} cy={y} r={4.5} fill={cc} opacity={0.85} />; })}
          </g>
        );
      }
      case 'band':
        // women's hair of the cast pack (Ultra T08): a fillet that sits ON the hair and ends at the head's edge
        if (look.headBandFit === 'crown' || look.hairStyle === 'womanLong' || look.hairStyle === 'braid' || look.hairStyle === 'bun') return (
          <g clipPath={`url(#${uid}head)`}>
            <path d="M -140 -588 Q 0 -640 140 -588" fill="none" stroke={INK} strokeWidth={19} />
            <path d="M -140 -588 Q 0 -640 140 -588" fill="none" stroke={look.headBand ?? C.red} strokeWidth={12} />
          </g>
        );
        return <path d="M -130 -590 Q 0 -640 130 -590" fill="none" stroke={look.headBand ?? C.red} strokeWidth={16} />;
      case 'zucchetto': // small round skullcap on the crown (pope: white)
        return <path d="M -70 -652 Q 0 -700 70 -652 Q 0 -664 -70 -652 Z" fill={look.headColor ?? '#F6F4EE'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      case 'papalCap': // c. 1200: a tall white conical cap (camelaucum) with one gold band at the rim — no triple tiara (later)
        return (
          <g>
            <path d="M -104 -612 Q -92 -720 -40 -800 Q 0 -840 40 -800 Q 92 -720 104 -612 Q 0 -632 -104 -612 Z" fill={look.headColor ?? '#F4F1E8'} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 30 -808 Q 84 -724 104 -612 L 70 -618 Q 60 -720 18 -800 Z" fill="#000" opacity={0.08} />
            <path d="M -106 -618 Q 0 -642 106 -618 L 104 -598 Q 0 -620 -104 -598 Z" fill={C.gold} stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-842} r={10} fill={C.gold} stroke={INK} strokeWidth={4} />
          </g>
        );
      case 'dogeCap': // the doge's corno: a stiff brocade cap rising to a horn at the back, over a white linen coif
        return (
          <g>
            <path d="M -122 -560 Q -132 -640 -100 -668 L 100 -668 Q 132 -640 122 -560 Q 0 -590 -122 -560 Z" fill="#F4F1E8" stroke={INK} strokeWidth={6} />
            <path d="M -108 -616 Q -112 -700 -60 -728 Q 30 -770 96 -760 Q 118 -700 108 -616 Q 0 -640 -108 -616 Z" fill={look.headColor ?? '#B8862E'} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            {[-70, -30, 10, 50, 86].map((dx) => <circle key={dx} cx={dx} cy={-660 - (dx + 70) * 0.18} r={6} fill="#F2D27A" />)}
            <path d="M -110 -620 Q 0 -646 110 -620" fill="none" stroke="#F2D27A" strokeWidth={8} />
          </g>
        );
      default:
        return null;
    }
  };



  // Front view of a mantle (palla) or headcloth: the cloth sits on the head, frames the face (forehead and cheeks),
  // falls down both sides of the head and neck onto the shoulders, and (mantle) hangs a little way down the chest.
  // Drawn over the arms, because it covers the shoulders and upper arms.
  const frontDrape = (clipId?: string) => {
    const isMantle = look.head === 'mantle';
    const col = look.headColor ?? '#EFE3C8';
    const sh = look.headShade ?? mixHex(col, '#000000', 0.18);
    const top = HY - HR - 8;
    const sW = isMantle ? 108 : 100;
    const fy = HY - 50; // where the face opening meets the forehead line at the sides
    const hood = `M ${sW} -404 C ${sW + 4} -446, ${HR + 9} ${HY + 66}, ${HR + 9} ${HY + 8} C ${HR + 9} ${HY - 72}, 82 ${top}, 0 ${top} `
      + `C -82 ${top}, ${-HR - 9} ${HY - 72}, ${-HR - 9} ${HY + 8} C ${-HR - 9} ${HY + 66}, ${-sW - 4} -446, ${-sW} -404 `
      + `L ${-sW + 32} -398 C -100 ${HY + 62}, -106 ${HY - 14}, -92 ${fy} Q 0 ${HY - 110} 92 ${fy} C 106 ${HY - 14}, 100 ${HY + 62}, ${sW - 32} -398 Z`;
    // `yawStyle="clean"`: THE FACE OPENING TURNS WITH THE HEAD. The first pass leaves the front drawing of the cloth where it
    // is while the face slides toward the far side, so from about 25° the far edge of the cloth lies over the far eye. On a
    // real head that edge is on the side of the ball and moves toward the far outline as the head turns (by 24 units at
    // 32°, and it is at the outline from there on); the top of the head and the lower ends do not move. So the drawing is
    // sheared: nothing at the ends' top (y -400), `yDr` at the height of the face, more at the crown. It is cut to the
    // cloth's own outline, which is then drawn again, so the outline of the head does not change. Not with a wimple.
    const yDr = yClean && yf && yf.a > 0.5 && !look.wimple ? yf.s * 24 * smooth(yf.a / 34) : 0;
    const hoodOut = `M ${sW} -404 C ${sW + 4} -446, ${HR + 9} ${HY + 66}, ${HR + 9} ${HY + 8} C ${HR + 9} ${HY - 72}, 82 ${top}, 0 ${top} C -82 ${top}, ${-HR - 9} ${HY - 72}, ${-HR - 9} ${HY + 8} C ${-HR - 9} ${HY + 66}, ${-sW - 4} -446, ${-sW} -404`;
    const ends = isMantle
      ? [-1, 1].map((sd) => { const mE = -404 + 104 * (look.mantleLen ?? 1), mM = (-404 + mE) / 2 + 2; return `M ${sd * (sW - 32)} -400 L ${sd * sW} -404 Q ${sd * (sW + 8)} ${mM} ${sd * (sW - 2)} ${mE} Q ${sd * (sW - 24)} ${mE + 8} ${sd * (sW - 44)} ${mE} Q ${sd * (sW - 40)} ${mM} ${sd * (sW - 32)} -400 Z`; })
      : [];
    return (
      <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
        <g clipPath={clipId ? `url(#${clipId})` : undefined}>
        {ends.map((d, i) => (
          <g key={i} transform={(() => { const sd = i ? 1 : -1, st = clothStrand({id: `end${i}`, parent: 'head', root: [sd * (sW - 16), -402], len: 100, om: 7, damp: 4.5, drag: 0.9, cap: 16}); return st ? `rotate(${(-st.swing).toFixed(2)} ${sd * (sW - 16)} -402)` : undefined; })()}>
            <path d={d} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${(i ? 1 : -1) * (sW - 18)} -396 Q ${(i ? 1 : -1) * (sW - 14)} ${(-404 + (-404 + 104 * (look.mantleLen ?? 1))) / 2 + 2} ${(i ? 1 : -1) * (sW - 22)} ${-404 + 104 * (look.mantleLen ?? 1) - 4}`} fill="none" stroke={sh} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        {yDr !== 0 && <clipPath id={`${uid}hoodo`}><path d={`${hoodOut} L ${-sW} -380 L ${sW} -380 Z`} /></clipPath>}
        <g clipPath={yDr !== 0 ? `url(#${uid}hoodo)` : undefined}><g transform={yDr !== 0 ? `matrix(1 0 ${(-yDr / 145).toFixed(4)} 1 ${((yDr / 145) * -400).toFixed(2)} 0)` : undefined}>
        <clipPath id={`${uid}hood`}><path d={hood} /></clipPath>
        {look.wimple && (() => {
          // the wimple fills the face opening except a window for the face; the veil's own outline is drawn over its outer edge
          const open = `M ${-sW + 32} -398 C -100 ${HY + 62}, -106 ${HY - 14}, -92 ${fy} Q 0 ${HY - 110} 92 ${fy} C 106 ${HY - 14}, 100 ${HY + 62}, ${sW - 32} -398 Z`;
          const win = `M 0 ${HY - 71} C 40 ${HY - 71}, 84 ${HY - 58}, 84 ${HY - 25} L 84 ${HY + 40} C 84 ${HY + 92}, 46 ${HY + 112}, 0 ${HY + 112} C -46 ${HY + 112}, -84 ${HY + 92}, -84 ${HY + 40} L -84 ${HY - 25} C -84 ${HY - 58}, -40 ${HY - 71}, 0 ${HY - 71} Z`;
          return (
            <g>
              <path d={`${open} ${win}`} fill={look.wimple} fillRule="evenodd" />
              <path d={`M -50 ${HY + 129} Q 0 ${HY + 143} 50 ${HY + 129}`} fill="none" stroke={mixHex(look.wimple, '#000000', 0.16)} strokeWidth={5} strokeLinecap="round" />
              <path d={win} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })()}
        <path d={hood} fill={col} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}hood)`}>
          {/* shadow side, away from the light */}
          <path d={`M 56 ${top} C 124 ${HY - 60}, 150 ${HY + 30}, 150 -380 L 260 -380 L 260 ${top} Z`} fill={sh} opacity={0.85} />
          {/* depth: the inside edge round the face is in shadow */}
          <path d={`M ${-sW + 32} -398 C -100 ${HY + 62}, -106 ${HY - 14}, -92 ${fy} Q 0 ${HY - 110} 92 ${fy} C 106 ${HY - 14}, 100 ${HY + 62}, ${sW - 32} -398`} fill="none" stroke={sh} strokeWidth={14} />
          {/* soft folds where the cloth falls past the cheeks onto the shoulders */}
          <path d={`M -118 ${HY + 20} Q -122 ${HY + 80} -100 -410`} fill="none" stroke={sh} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          <path d={`M 118 ${HY + 20} Q 122 ${HY + 80} 100 -410`} fill="none" stroke={sh} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
          {/* light on the top of the head */}
          <path d={`M -60 ${top + 20} Q 0 ${top + 4} 44 ${top + 18}`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={9} strokeLinecap="round" />
        </g>
        {/* headcloth cord (two turns) sitting on the head */}
        {!isMantle && look.headBand && (
          <g fill="none" stroke={look.headBand} strokeLinecap="round">
            {look.headBandFit === 'crown' ? <>
              <path d={`M ${-HR - 4} ${HY - 80} Q 0 ${HY - 164} ${HR + 4} ${HY - 80}`} strokeWidth={11} />
              <path d={`M ${-HR - 6} ${HY - 68} Q 0 ${HY - 150} ${HR + 6} ${HY - 68}`} strokeWidth={9} opacity={0.9} />
            </> : <>
              <path d={`M ${-HR - 6} ${HY - 52} Q 0 ${HY - 96} ${HR + 6} ${HY - 52}`} strokeWidth={11} />
              <path d={`M ${-HR - 6} ${HY - 38} Q 0 ${HY - 82} ${HR + 6} ${HY - 38}`} strokeWidth={9} opacity={0.9} />
            </>}
          </g>
        )}
        </g></g>
        {yDr !== 0 && <path d={hoodOut} fill="none" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" strokeLinecap="round" />}
        </g>
      </g>
    );
  };

  // Back view of a mantle (palla) or headcloth: one piece of cloth that sits on the crown, follows the round of the head,
  // narrows onto the shoulders and falls straight down the back with soft folds. Drawn OVER the arms, because the cloth
  // covers the shoulders and upper arms; only the forearms and hands show below it.
  const backDrape = (clipId?: string, inkId?: string) => {
    const isMantle = look.head === 'mantle';
    const col = look.headColor ?? '#EFE3C8';
    const sh = look.headShade ?? mixHex(col, '#000000', 0.18);
    const top = HY - HR - 8;
    const sW = isMantle ? 108 : 100; // width over the shoulders
    const hem = isMantle ? -250 : -372; // mantle reaches the middle of the back; headcloth the shoulder blades
    const d = `M 0 ${top} C 82 ${top}, ${HR + 9} ${HY - 72}, ${HR + 9} ${HY + 8} C ${HR + 9} ${HY + 66}, ${sW + 4} -446, ${sW} -404 `
      + `L ${sW + 6} ${hem} Q 0 ${hem + 34} ${-sW - 6} ${hem} L ${-sW} -404 C ${-sW - 4} -446, ${-HR - 9} ${HY + 66}, ${-HR - 9} ${HY + 8} `
      + `C ${-HR - 9} ${HY - 72}, -82 ${top}, 0 ${top} Z`;
    // `inkId` (only from `yawStyle="clean"`): THE INKED COPY, CUT TO THE CLOTH'S OWN OUTLINE. The first pass draws this copy
    // through an ink filter and clips it only to the half-plane beyond the turn's cut. The shade inside the cloth is a big
    // polygon that the cloth's clip hides, but it still counts in the size of the filter's layer, and the last pixel row of
    // that layer shows as an ink hairline 20 to 40 units BELOW the hem: under the near hand, across a belt, out into the
    // background (found on the proof page TurnedStandTest with a search for one-pixel rows; it is in the first pass too).
    // Cut to the outline, grown by 6 %, that row is not drawn. The filter goes inside the two clips.
    const cy0 = (top + hem + 17) / 2;
    if (inkId) return (
      <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
        <clipPath id={`${uid}drapeo`}><path d={d} transform={`translate(0 ${cy0}) scale(1.06) translate(0 ${-cy0})`} /></clipPath>
        <g clipPath={`url(#${uid}drapeo)`}><g clipPath={clipId ? `url(#${clipId})` : undefined}><g filter={`url(#${inkId})`}>
          <path d={d} fill={col} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        </g></g></g>
      </g>
    );
    return (
      <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
        <g clipPath={clipId ? `url(#${clipId})` : undefined}>
        <clipPath id={`${uid}drape`}><path d={d} /></clipPath>
        <path d={d} fill={col} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}drape)`}>
          {/* shadow side, away from the light */}
          <path d={`M 52 ${top} C 120 ${HY - 60}, 140 ${HY + 40}, 150 ${hem + 40} L 260 ${hem + 40} L 260 ${top} Z`} fill={sh} opacity={0.85} />
          {/* soft folds falling from the head */}
          <path d={`M -38 ${HY + 70} Q -54 ${(HY + hem) / 2} -64 ${hem + 18}`} fill="none" stroke={sh} strokeWidth={9} strokeLinecap="round" />
          <path d={`M 6 ${HY + 90} Q 10 ${(HY + hem) / 2 + 20} 4 ${hem + 26}`} fill="none" stroke={sh} strokeWidth={7} strokeLinecap="round" opacity={0.8} />
          <path d={`M 52 ${HY + 80} Q 66 ${(HY + hem) / 2} 72 ${hem + 18}`} fill="none" stroke={sh} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          {/* gentle crease where the cloth bends from the head onto the shoulders */}
          <path d={`M ${-HR + 10} ${HY + 66} Q 0 ${HY + 96} ${HR - 10} ${HY + 66}`} fill="none" stroke={sh} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          {/* a light edge on the top of the head */}
          <path d={`M -54 ${top + 18} Q 0 ${top + 4} 40 ${top + 16}`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={9} strokeLinecap="round" />
          {/* headcloth cord seen from behind */}
          {!isMantle && look.headBand && <path d={`M ${-HR - 9} ${HY - 26} Q 0 ${HY - 6} ${HR + 9} ${HY - 26}`} fill="none" stroke={look.headBand} strokeWidth={14} />}
        </g>
        </g>
      </g>
    );
  };

  /* ---------- arms: tapered, softly curved, rounded elbow, cuffs; hands from the hand library ---------- */
  const DEFAULT_HAND: Partial<Record<Pose, [HandKind, HandKind]>> = {
    idle: ['relaxed', 'relaxed'], talking: ['relaxed', 'open'], pointing: ['relaxed', 'point'], scroll: ['grip', 'grip'], book: ['grip', 'grip'],
    writing: ['relaxed', 'pinch'], praying: ['pray', 'pray'], carry: ['relaxed', 'grip'], staff: ['relaxed', 'grip'], reins: ['grip', 'grip'],
    armsUp: ['open', 'open'], baptize: ['relaxed', 'open'], blessing: ['relaxed', 'bless'], iconBlessing: ['bless', 'relaxed'], hold: ['grip', 'grip'], spear: ['relaxed', 'grip'],
    tambourine: ['relaxed', 'open'], orans: ['open', 'open'], outstretch: ['open', 'open'], reach: ['relaxed', 'open'], grief: ['relaxed', 'relaxed'],
    cross: ['open', 'open'], chop: ['fist', 'fist'], shrug: ['open', 'open'], teach: ['open', 'grip'],
    explain: ['relaxed', 'open'], thinkChin: ['relaxed', 'fist'], welcome: ['open', 'open'], handOnHeart: ['relaxed', 'open'], reachUp: ['relaxed', 'open'],
    reachDown: ['relaxed', 'open'], headInHands: ['open', 'open'], handsToCheeks: ['open', 'open'], recoil: ['open', 'open'], stop: ['relaxed', 'open'], comfort: ['relaxed', 'open'],
  };
  const handKind = (side: number): HandKind => {
    const o = side < 0 ? handShape?.l : handShape?.r;
    if (o) return o;
    if ((side < 0 ? hold?.l : hold?.r) !== undefined) return 'grip';
    const d = DEFAULT_HAND[pose] ?? ['relaxed', 'relaxed'];
    return side < 0 ? d[0] : d[1];
  };
  const handLayers = (H: Pt, ang: number, side: number, bareW?: number): {back: React.ReactNode; front: React.ReactNode} => {
    if (styleCtx.handModel === 'true') return trueHandLayers(H, ang, side, bareW);
    const k = handKind(side);
    const def = HANDS[k];
    const palm = !!(side < 0 ? palmOut?.l : palmOut?.r);
    const hd = styleCtx.hands === 'defined' ? handDefinition(def, look.skin, look.skinShade ?? '#00000040') : null;
    const tr = `translate(${H[0]} ${H[1]}) rotate(${ang}) scale(1.3 ${1.3 * side * (def.up ? -1 : 1) * (palm ? -1 : 1)}) translate(-12 0)`;
    const back = (
      <g transform={tr}>
        <rect x={-6} y={-21} width={44} height={42} rx={16} fill={INK} stroke={INK} strokeWidth={10} />
        {capsDraw(def.caps, look.skin, 'c')}
        <rect x={-6} y={-21} width={44} height={42} rx={16} fill={look.skin} />
        {(def.up || palm)
          ? <path d="M 2 10 Q 16 0 30 6" fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />
          : <path d="M 6 -14 Q 20 -8 34 -14" fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />}
        {hd && hd.back}
      </g>
    );
    const front = def.front ? <g transform={tr}>{capsDraw(hd?.frontCaps ?? def.front, look.skin, 'f')}{hd && hd.front}</g> : null;
    return {back, front};
  };
  /** TRUE hands (opt-in): the hand is placed at the wrist (W = H − 16 along the forearm, where the cuff ends) or, for a grip /
   *  pinch / hook, with its held point exactly on H (props are drawn at H). Parts nearer the camera than the held object go in
   *  the FRONT layer (drawn after the prop), clipped at the wrist line so they never cover the cuff. */
  const trueHandLayers = (H: Pt, ang: number, side: number, bareW?: number) => {
    const o = (side < 0 ? trueHand?.l : trueHand?.r) ?? {};
    const gs = (o.mirror ? -side : side) * ((side < 0 ? saL : saR)?.mirror ? -1 : 1);   // which hand of a body the SHAPE is (the arm it is on stays `side`); THE SOLID TURN: seen from the other side, it is the other shape (the thumb stays toward the body)
    const kind = trueKind(o.kind ?? handKind(side));
    const held = (side < 0 ? hold?.l : hold?.r) !== undefined;
    const palm = !!(side < 0 ? palmOut?.l : palmOut?.r);
    const L = 72 * (styleCtx.handSize ?? 1) * (PP?.hand ?? 1) * (o.size ?? 1);
    let pose = poseAt(kind, t, seed + (side < 0 ? 0 : 7), held, palm, o, o.gripD !== undefined ? o.gripD / L : undefined, styleCtx.handStock ?? 1.3);
    const key = `${side < 0 ? 'l' : 'r'}`;
    // Ultra T10 `aim`: turn the wrist (deviation, inside its limits) until the fingers cross the shaft the scene drew
    let aimErr: number | undefined;
    const R2D = 180 / Math.PI, D2R = Math.PI / 180;
    const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
    if (o.palm && o.roll === undefined) {
      // the palm faces a direction in the picture: only the forearm's roll can do that
      const s = gs * Math.sin((o.palm[0] - ang) * D2R), cam = (o.palm[1] ?? 0) * D2R;
      pose = {...pose, roll: Math.atan2(s * Math.cos(cam), -Math.sin(cam)) * R2D};
    }
    if (o.aim !== undefined) {
      // a held shaft: line the grip up with it. Search the wrist (deviation, flexion, inside their limits) and which side of
      // the hand shows; prefer the thumb toward the shaft's upper end.
      const want = gs * (o.aim - ang), f0 = pose.flex;
      const lineOff = (a: number) => { const v = (((a - want) % 180) + 180) % 180; return Math.min(v, 180 - v); };
      let best = {roll: pose.roll, dev: pose.dev, flex: pose.flex}, bc = Infinity;
      for (const roll of o.roll !== undefined ? [pose.roll] : [pose.roll, 180 - pose.roll]) {
        for (let dv = o.dev !== undefined ? pose.dev : -38; dv <= (o.dev !== undefined ? pose.dev : 26); dv += 2) {
          for (let fx = o.flex !== undefined ? f0 : -44; fx <= (o.flex !== undefined ? f0 : 44); fx += 4) {
            const [a, len] = viewAxis({dev: dv, flex: fx, roll, pitch: pose.pitch}, 'y');
            const scr = (ang + gs * a) * D2R;   // where the thumb side of the grip points in the picture
            const thumbCost = o.thumbTo !== undefined ? Math.abs(wrap180(ang + gs * a - o.thumbTo)) * 0.5 : 34 * Math.max(0, Math.sin(scr) + 0.15);
            const c = lineOff(a) + Math.abs(dv) * 0.1 + Math.abs(fx - f0) * 0.16 + thumbCost + (len < 0.45 ? 40 : 0);
            if (c < bc) { bc = c; best = {roll, dev: dv, flex: fx}; }
          }
        }
      }
      pose = {...pose, ...best};
      aimErr = lineOff(viewAxis(pose, 'y')[0]);
    } else if (o.point !== undefined) {
      // the fingers point a direction in the picture: bend the wrist toward it as far as it goes
      const want = gs * (o.point - ang), f0 = pose.flex, d0 = pose.dev;
      let best = {dev: pose.dev, flex: pose.flex}, bc = Infinity;
      for (let dv = o.dev !== undefined ? d0 : -38; dv <= (o.dev !== undefined ? d0 : 26); dv += 2) {
        for (let fx = o.flex !== undefined ? f0 : -66; fx <= (o.flex !== undefined ? f0 : 66); fx += 3) {
          const [a, len] = viewAxis({dev: dv, flex: fx, roll: pose.roll, pitch: pose.pitch}, 'x');
          const c = Math.abs(wrap180(a - want)) + Math.abs(dv - d0) * 0.1 + Math.abs(fx - f0) * 0.1 + (len < 0.5 ? 60 * (0.5 - len) : 0);
          if (c < bc) { bc = c; best = {dev: dv, flex: fx}; }
        }
      }
      pose = {...pose, ...best};
      aimErr = Math.abs(wrap180(viewAxis(pose, 'x')[0] - want));
    }
    const ppu = scale * (styleCtx.viewZoom ?? 1), hpx = L * ppu;
    const hdm = styleCtx.handDetail;
    // 'auto': by the hand's size on screen. Without `viewZoom` the camera's own zoom is unknown, so the three-finger bundle
    // is kept for hands under 22 px (a 1.8x punch-in still leaves them under the 40 px where every finger must count).
    const detail = hdm === undefined ? undefined : hdm === 'auto' ? (hpx < (styleCtx.viewZoom === undefined ? 22 : 30) ? 'far' : hpx < 62 ? 'mid' : 'full') : hdm;
    const inkW0 = L * 0.075;
    const inkW = detail && detail !== 'full' ? Math.max(inkW0, (detail === 'far' ? 2.0 : 1.9) / ppu) : inkW0;
    const innerW = detail && detail !== 'full' ? Math.max(1.1, inkW0 * 0.42, 1.45 / ppu) : undefined;
    // the FLESH look (opt-in `handLook: 'flesh'`): shadows fall down and a little to the right of the picture (the key light is
    // upper left); turned into this hand's own frame (rotated by the forearm, mirrored for the other side)
    const fleshOn = styleCtx.handLook === 'flesh';
    const aR = ang * D2R, sx = 0.3, sy = 0.954;
    const flesh = fleshOn ? {down: [sx * Math.cos(aR) + sy * Math.sin(aR), (-sx * Math.sin(aR) + sy * Math.cos(aR)) * gs] as Pt,
      ...(bareW !== undefined ? {wrist: {back: 16, w: bareW, ink: OUT}} : {})} : undefined;
    const d = drawTrueHand(pose, {skin: look.skin, shade: look.skinShade ?? '#00000040', ink: INK, L, uid: `${uid}th`, inkW, innerW, detail, seam: hdm !== undefined, flesh}, held, key);
    const marks = probe ? (() => {
      const pts: Record<string, Pt> = {w: [0, 0], x: [L, 0], h: pose.anchor === 'wrist' ? [16, 0] : d.anchor};
      d.digits.forEach((dg) => dg.pts.forEach((q, i) => { pts[`${i === 0 ? 'a' : 'b'}${dg.finger}`] = q; }));
      return <RigProbeMarks rid={uid} part={side < 0 ? 'handl' : 'handr'} info={{kind, L, detail: d.detail, held, side, behind: !!(side < 0 ? armsBehind?.l : armsBehind?.r), skin: look.skin, ink: INK, roll: Math.round(pose.roll), dev: Math.round(pose.dev),
        across: Math.round(fingersAcross(pose)), palm: Math.round(palmFacing(pose) * 100) / 100, anchor: pose.anchor, aim: o.aim ?? o.point, shaft: o.aim !== undefined, flex: Math.round(pose.flex), ang: Math.round(ang), aimErr: aimErr === undefined ? undefined : Math.round(aimErr * 10) / 10,
        front: d.digits.filter((dg) => dg.front).map((dg) => dg.finger)}} pts={pts} />;
    })() : null;
    const inner = pose.anchor === 'wrist' ? `translate(-16 0) scale(1 ${gs})` : `scale(1 ${gs}) translate(${-d.anchor[0]} ${-d.anchor[1]})`;
    const tr = `translate(${H[0]} ${H[1]}) rotate(${ang})`;
    const cid = `${uid}thc${key}`;
    return {
      back: <g transform={tr}><g transform={inner}>{d.back}{marks}</g></g>,
      front: held ? <g transform={tr}>
        <clipPath id={cid}><rect x={hdm !== undefined ? -4000 : -16} y={hdm !== undefined ? -4000 : -400} width={8000} height={hdm !== undefined ? 8000 : 800} /></clipPath>
        <g clipPath={`url(#${cid})`}><g transform={inner}>{d.front}</g></g>
      </g> : null,
    };
  };
  // THE OPEN SHOULDER (stage 7, second repair round; fresh eyes: "a round cap, like a doll's joint" in 12 of 12 pictures).
  // A closed, outlined round shape at a joint is what reads as a doll. So the shoulder of a turned person is part of the
  // TORSO's silhouette: this is the turned body's own outline, and an arm or shoulder is inked only where it stands outside it.
  const svGeo = sv ? solidBody(bodySecs({build, breath, hemY: look.short ? -122 : -8}), sv, {walk: look.short ? undefined : solidWalk}) : null, svTorso = svGeo ? svGeo.outline : null;
  const arm = (A: {E: Pt; H: Pt}, S: Pt, side: number, part?: 'upper') => {
    const sleeve = look.sleeves ?? 'normal';
    const col = sleeve === 'bare' ? look.skin : sleeveCol;
    const [ex, ey] = A.E;
    const [hx, hy] = A.H;
    const fx = hx - ex, fy = hy - ey;
    const fl = Math.hypot(fx, fy) || 1;
    const ux = fx / fl, uy = fy / fl;
    const ang = (Math.atan2(fy, fx) * 180) / Math.PI;
    const W: Pt = [hx - ux * 16, hy - uy * 16];
    const [ws, we, ww] = (sleeve === 'bare' ? [16, 13, 10] : sleeve === 'wide' ? [27, 26, 24] : [24, 20, 16]).map((v) => v * (PP?.limb ?? 1));
    const seg = (P: Pt, Q: Pt, w0: number, w1: number) => {
      const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      // a soft, slightly bowed limb (curved outline) that tapers from w0 to w1
      const mx = (P[0] + Q[0]) / 2 + nx * 3, my = (P[1] + Q[1]) / 2 + ny * 3;
      return `M ${P[0] + nx * w0} ${P[1] + ny * w0} Q ${mx + nx * (w0 + w1) / 2} ${my + ny * (w0 + w1) / 2} ${Q[0] + nx * w1} ${Q[1] + ny * w1} L ${Q[0] - nx * w1} ${Q[1] - ny * w1} Q ${mx - nx * (w0 + w1) / 2} ${my - ny * (w0 + w1) / 2} ${P[0] - nx * w0} ${P[1] - ny * w0} Z`;
    };
    const upper = seg(S, A.E, ws, we);
    const fore = seg(A.E, W, we, ww);
    // FORMED LIMB (opt-in `limbLook: 'formed'`, top-tier people 2026-12-24). The arm was two tapered bars with a disc over the
    // joint, so a bent arm read as a bent hose. Here it is ONE outline: the outer line of the upper arm runs into the outer
    // line of the forearm through a soft POINT (the elbow bone), the inner lines meet in a corner with a short CREASE running
    // into the limb, a bare forearm swells below the elbow and tapers to the wrist, and the underside of a sleeve hangs a
    // little when the bone under it is level. Straight against curve: the outer line of each bone is straight, the inner
    // one is curved. Same joints, same widths at shoulder, elbow and wrist, so every solver, hand and held thing is unchanged.
    // A very short (foreshortened) bone falls back to the old drawing.
    const limbOne = (() => {
      if (styleCtx.limbLook !== 'formed' || part === 'upper') return null;
      const a1x = ex - S[0], a1y = ey - S[1], l1 = Math.hypot(a1x, a1y), a2x = W[0] - ex, a2y = W[1] - ey, l2 = Math.hypot(a2x, a2y);
      if (l1 < 30 || l2 < 22) return null;
      const d1: Pt = [a1x / l1, a1y / l1], d2: Pt = [a2x / l2, a2y / l2];
      const cr = d1[0] * d2[1] - d1[1] * d2[0], dot = Math.max(-1, Math.min(1, d1[0] * d2[0] + d1[1] * d2[1]));
      const os = cr < 0 ? 1 : -1;                                                 // which normal side is the OUTSIDE of the bend
      const n1: Pt = [-d1[1] * os, d1[0] * os], n2: Pt = [-d2[1] * os, d2[0] * os];
      const th = Math.acos(dot), mf = 1 / Math.max(0.42, Math.cos(th / 2));     // bend angle (0 = straight) and the corner's reach
      const bl = Math.hypot(n1[0] + n2[0], n1[1] + n2[1]) || 1, bn: Pt = [(n1[0] + n2[0]) / bl, (n1[1] + n2[1]) / bl];
      const bendK = Math.max(0, Math.min(1, (th - 0.22) / 0.7));                  // 0 under about 13 degrees, 1 from about 53
      const Mo: Pt = [ex + bn[0] * we * Math.min(mf, 1.42), ey + bn[1] * we * Math.min(mf, 1.42)];
      const Mi: Pt = [ex - bn[0] * we * Math.min(mf, 1.6), ey - bn[1] * we * Math.min(mf, 1.6)];
      const r = we * (0.35 + 0.3 * bendK);
      const bare = sleeve === 'bare', sagK = bare ? 0 : sleeve === 'wide' ? 7 : 4;
      // how far each contour bulges: a bare limb's inner line carries the muscle; a sleeve hangs on whichever side faces the ground
      const sag = (n: Pt, d: Pt, sign: number) => (n[1] * sign > 0.2 ? sagK * Math.abs(d[0]) * n[1] * sign : 0);
      const gUo = sag(n1, d1, 1), gUi = (bare ? 2.2 : 1.2) + sag(n1, d1, -1), gFo = (bare ? 2.6 : 0.6) + sag(n2, d2, 1), gFi = (bare ? 2.2 : 1) + sag(n2, d2, -1);
      const P = (q: Pt, n: Pt, w: number): Pt => [q[0] + n[0] * w, q[1] + n[1] * w];
      const f = (q: Pt) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      // a curve from A to B that bulges g along m, the bulge sitting `at` of the way along (0.5 = the middle)
      const cv = (A0: Pt, B0: Pt, m: Pt, g: number, at = 0.5) => {
        const c1: Pt = [A0[0] + (B0[0] - A0[0]) * at * 0.6 + m[0] * g * 1.5, A0[1] + (B0[1] - A0[1]) * at * 0.6 + m[1] * g * 1.5];
        const c2: Pt = [A0[0] + (B0[0] - A0[0]) * Math.min(0.95, at + 0.35) + m[0] * g * 1.1, A0[1] + (B0[1] - A0[1]) * Math.min(0.95, at + 0.35) + m[1] * g * 1.1];
        return `C ${f(c1)} ${f(c2)} ${f(B0)}`;
      };
      const So = P(S, n1, ws), Si = P(S, n1, -ws), Wo = P([W[0], W[1]], n2, ww), Wi = P([W[0], W[1]], n2, -ww);
      const Ma: Pt = [Mo[0] - d1[0] * r, Mo[1] - d1[1] * r], Mb: Pt = [Mo[0] + d2[0] * r, Mo[1] + d2[1] * r];
      const ni1: Pt = [-n1[0], -n1[1]], ni2: Pt = [-n2[0], -n2[1]];
      const d = `M ${f(So)} ${cv(So, Ma, n1, gUo)} Q ${f(Mo)} ${f(Mb)} ${cv(Mb, Wo, n2, gFo, 0.3)} L ${f(Wi)} ${cv(Wi, Mi, ni2, gFi, 0.62)} ${cv(Mi, Si, ni1, gUi)} Z`;
      // the crease: ONE short line from the inner corner into the limb, and only on an arm that is really bent. It fades in
      // between about 40 and 70 degrees of bend and there is none on an arm that hangs (the first sheet drew it from 14 degrees
      // and it read as a pen scratch on every resting sleeve). It is SHORT (under half the limb's width) and soft. A sleeve
      // had a second, shorter fold on a sharp bend: the two lines met at the inner corner and an independent eye read them
      // as a stray tick on a raised arm (2026-12-24), so there is one line now.
      const creaseK = Math.max(0, Math.min(1, (th - 0.7) / 0.52));
      const cl = we * (0.4 + 0.35 * bendK), c0: Pt = [Mi[0] + bn[0] * 2.5, Mi[1] + bn[1] * 2.5], c1: Pt = [Mi[0] + bn[0] * cl - d1[0] * 3, Mi[1] + bn[1] * cl - d1[1] * 3];
      return {d, bendK, creaseK, crease: creaseK > 0.05 ? `M ${f(c0)} L ${f(c1)}` : '', fold: ''};
    })();
    // the round deltoid cap: `arms: 'real'` slides it up the arm as the arm rises (no skin ball left in the armpit)
    const capC: Pt = (() => {
      if (!armsReal) return [S[0] - side * 2, S[1] + 4];
      const vx = ex - S[0], vy = ey - S[1], vl = Math.hypot(vx, vy) || 1;
      const elevA = (Math.acos(Math.max(-1, Math.min(1, vy / vl))) * 180) / Math.PI;
      const e = Math.max(0, Math.min(1, (elevA - 35) / 55));
      return [S[0] - side * 2 * (1 - e) + (vx / vl) * ws * 0.6 * e, S[1] + 4 * (1 - e) + (vy / vl) * ws * 0.6 * e];
    })();
    // SHOULDER JOINED (opt-in `shoulderLook: 'joined'`): no outline between the shoulder cap and the chest while the arm hangs.
    // The ink under the arm is clipped by a hole on the chest side of the cap; the hole closes as the arm rises (25 to 50
    // degrees), so a raised arm keeps its armpit line. Only where the sleeve and the chest beside it are the same cloth.
    // THE SOLID TURN (fresh eyes, 2026-12-26: "the arm looks stuck on", "round shoulder ends like a paper puppet's joints",
    // "bare skin shows above the short sleeve"). The shoulder belongs to the GARMENT: a sleeve of another colour (an
    // under-tunic) comes out from UNDER the robe's shoulder, and the short sleeve of a tunic has a round top that is part of
    // the tunic. The far shoulder is hidden by the chest when the body is seen from the side.
    const tSa = sv ? Math.abs(sv.s) : 0, yaS = sv ? (side < 0 ? yaL : yaR) : null;
    const chestS0 = look.himation && side < 0 ? look.himation : look.robe;
    const shortSl = !!sv && sleeve === 'bare' && !!look.short;
    // (the open shoulder: a mantle that lies over this shoulder stays there from 24 degrees to the back view; it had left again toward 180)
    const coverK = sv && sleeve !== 'bare' && roundShoulders && part !== 'upper' && col.toLowerCase() !== chestS0.toLowerCase() ? smooth((sv.a - 9) / 5) : 0;   // (it comes in whole, as a layer, between 9 and 14 degrees: growing from 6 to 24 it was a torn scrap on the shoulder at 8 to 15)
    const capK = sv && yaS && yaS.behind ? 1 - smooth((tSa - 0.72) / 0.2) : 1;
    // THE OPEN SHOULDER comes in between 6 and 26 degrees (in front of that the arm is the front drawing's arm). The round
    // of the shoulder sits a little lower, on the arm's own line, so the line from the neck slopes down into the arm's
    // outer line and nothing stands up beside the neck.
    const opK = svTorso && sv && roundShoulders && part !== 'upper' ? smooth((sv.a - 6) / 20) : 0;
    const capN: Pt = opK > 0 ? [capC[0] + (S[0] - capC[0]) * opK, capC[1] + 9 * opK] : capC;
    const rCap = (ws + 1 + 3 * opK) * (1 - 0.5 * coverK * opK);   // under a mantle the arm's own round stays inside the cloth
    const ovW = shortSl ? 9 : coverK > 0 ? 6 * coverK : 0, hsO = (ws + ovW + 13) / 37;
    const sot = `${uid}so${side < 0 ? 'l' : 'r'}`;
    // The round of the shoulder has no edge on its inner side: its colour runs out into the body's cloth (a flat disc on a
    // shaded back read as "a ball joint pressed onto the back"). Seen from the side there is no inner side, so nothing fades.
    const blK = opK > 0 && sv ? opK * smooth((Math.abs(sv.c) - 0.25) / 0.4) : 0, blS = S[0] > 0 ? -1 : 1;
    // SEEN FROM THE SIDE the top of the arm lies on the chest: its flat colour made a pale disc on the shaded cloth, which read
    // as a ball. There the top of the arm fades out upward, so the body's own cloth (with its shade) is the shoulder.
    const sdK = opK > 0 && sv ? opK * smooth((Math.abs(sv.s) - 0.86) / 0.09) : 0, sdM = sdK > 0.01 ? `url(#${uid}sd${side < 0 ? 'l' : 'r'})` : undefined;
    // (what lies UNDER a mantle or a short sleeve there is not drawn at all, or it would shine through the fade)
    const sdU = sdM && (shortSl || coverK > 0.99) ? `url(#${uid}sdu${side < 0 ? 'l' : 'r'})` : sdM;
    const blend = (id: string, cx: number, r: number, c: string) => <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={cx + blS * r} y1={0} x2={cx + blS * r * 0.4} y2={0}><stop offset="0" stopColor={c} stopOpacity={1 - blK} /><stop offset="1" stopColor={c} stopOpacity={1} /></linearGradient>;
    const joinD = (() => {
      if (sv && (shortSl || coverK > 0)) {
        if (styleCtx.shoulderLook !== 'joined' || !roundShoulders) return null;
        const vxS = ex - S[0], vyS = ey - S[1], vlS = Math.hypot(vxS, vyS) || 1;
        const kS = Math.max(0, Math.min(1, (50 - (Math.acos(Math.max(-1, Math.min(1, vyS / vlS))) * 180) / Math.PI) / 25)) * (shortSl ? 1 : coverK);
        if (kS < 0.03) return null;
        const tS = tSa, RS = (shortSl ? ws + 9 : ws) + 1, inS = S[0] > 0 ? -1 : 1;
        return {cx: capC[0] + inS * (RS + 4) * (1 - tS), cy: capC[1] + 9 - 7 * tS, rx: (15 + (RS - 1) * tS) * kS, ry: (shortSl ? 30 : 27) * kS};
      }
      if (sv) {
        // THE SOLID TURN: the arm hangs from a shoulder that is part of the body at every angle. Where the sleeve and the
        // cloth under it are the same, the round cap has no outline of its own on the body's side (no ball on the shoulder);
        // seen from the side the whole cap lies on the body, so the hole is as wide as the cap.
        if (styleCtx.shoulderLook !== 'joined' || !roundShoulders || sleeve === 'bare') return null;
        const chestS = look.himation && side < 0 ? look.himation : look.robe;
        if (col.toLowerCase() !== chestS.toLowerCase()) return null;
        const vxS = ex - S[0], vyS = ey - S[1], vlS = Math.hypot(vxS, vyS) || 1;
        const kS = Math.max(0, Math.min(1, (50 - (Math.acos(Math.max(-1, Math.min(1, vyS / vlS))) * 180) / Math.PI) / 25));
        if (kS < 0.03) return null;
        const tS = Math.abs(sv.s), RS = ws + 1, inS = S[0] > 0 ? -1 : 1;
        return {cx: capC[0] + inS * (RS + 4) * (1 - tS), cy: capC[1] + 13 - 9 * tS, rx: (15 + (RS - 1) * tS) * kS, ry: (34 + 4 * tS) * kS};
      }
      if (styleCtx.shoulderLook !== 'joined' || !roundShoulders || back || sleeve === 'bare' || look.armor || look.bishop || look.phelonion || look.chlamys || look.modern) return null;
      const chest = look.himation && side < 0 ? look.himation : look.robe;
      if (col.toLowerCase() !== chest.toLowerCase()) return null;
      // a raised hand in front of the chest puts this arm ON TOP of the beard (`inFront` in the arm layering below): there the
      // cap lies on hair, not on its own cloth, so it keeps its line (praying or embracing with a long beard: the blue sleeve
      // had a hole in its outline against the white beard)
      if (!!look.beard && look.beard !== 'none' && (beardOverArms === false || (beardOverArms !== true && hy < -290 && Math.abs(hx) < 200))) return null;
      const vx = ex - S[0], vy = ey - S[1], vl = Math.hypot(vx, vy) || 1;
      const elevA = (Math.acos(Math.max(-1, Math.min(1, vy / vl))) * 180) / Math.PI;
      const k = Math.max(0, Math.min(1, (50 - elevA) / 25));
      if (k < 0.03) return null;
      // the ink FADES out toward the shoulder (a soft mask). A hard hole left the arm's inner line ending in mid-air.
      const R = ws + 1;
      return {cx: capC[0] - side * (R + 4), cy: capC[1] + 13, rx: 15 * k, ry: 34 * k};
    })();
    // (the open shoulder: inside the body's outline the ink of arm and sleeve fades out toward the shoulder, so the two edge
    // lines of a sleeve run up into the body and end; outside the outline it is drawn whole, a second time.
    // From the front and from behind the line ENDS like a pen line, at the armpit: a soft end there read as "a dark smudge". From
    // the side it fades softly: there a hard end read as an arm that is cut off.)
    const inkWrap = (ink: React.ReactNode) => (opK > 0
      ? <><g mask={`url(#${uid}sj${side < 0 ? 'l' : 'r'})`}>{ink}</g><g clipPath={`url(#${sot})`} opacity={Math.min(1, opK * 2.5)}>{ink}</g></>
      : joinD ? <g mask={`url(#${uid}sj${side < 0 ? 'l' : 'r'})`}>{ink}</g> : ink);
    const nx = -uy, ny = ux;
    const cuffW = sleeve === 'wide' ? ww * 1.75 : ww * 1.18;
    const cuffBack: Pt = [W[0] - ux * (sleeve === 'wide' ? 46 : 16), W[1] - uy * (sleeve === 'wide' ? 46 : 16)];
    // CLOTH: the mouth of a WIDE sleeve hangs toward the ground and swings a moment behind the hand
    const slv = sleeve === 'wide' && part !== 'upper' ? clothStrand({id: side < 0 ? 'sleeveL' : 'sleeveR', parent: side < 0 ? 'handL' : 'handR', root: [side * 104, -218], len: 46, om: 8, damp: 4.5, drag: 0.9, cap: 40}) : null;
    const sd0 = slv ? (10 + 0) * (0.35 + 0.65 * Math.abs(ux)) : 0, sa = slv ? (slv.swing * Math.PI) / 180 : 0;
    const [qx, qy] = slv ? [Math.sin(sa) * sd0, Math.cos(sa) * sd0] : [0, 0];
    const cuff = `M ${cuffBack[0] + nx * ww} ${cuffBack[1] + ny * ww} L ${W[0] + nx * cuffW + qx} ${W[1] + ny * cuffW + qy} Q ${W[0] + ux * 6 + qx} ${W[1] + uy * 6 + qy} ${W[0] - nx * cuffW + qx} ${W[1] - ny * cuffW + qy} L ${cuffBack[0] - nx * ww} ${cuffBack[1] - ny * ww} Z`;
    // flesh look on a BARE arm: the hand is drawn over the forearm's end and the wrist flows into it (no joint line)
    const fleshBare = styleCtx.handModel === 'true' && styleCtx.handLook === 'flesh' && sleeve === 'bare' && shrug <= 0.5;
    const hand = shrug > 0.5 ? handLayers(A.H, side > 0 ? -12 : 192, -side) : handLayers(A.H, ang, side, fleshBare ? ww : undefined);
    const held = side < 0 ? hold?.l : hold?.r;
    if (part === 'upper') {
      // armsBehind: the UPPER arm stays in front at the side of the body (that is what you see from the front); the forearm
      // and hand were drawn behind the body, so the elbow reads as bending back round the hip
      return (
        <g key={`u${side}`} {...pt(side < 0 ? 'armL' : 'armR')}>
          <path d={upper} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" />
          <circle cx={ex} cy={ey} r={we + OUT} fill={INK} />
          {roundShoulders && <circle cx={capC[0]} cy={capC[1]} r={ws + 1 + OUT} fill={INK} />}
          <path d={upper} fill={col} />
          {roundShoulders && <circle cx={capC[0]} cy={capC[1]} r={ws + 1} fill={col} />}
          <circle cx={ex} cy={ey} r={we} fill={col} />
          {sleeve === 'bare' && (look.armor === 'mail' || look.armor === 'scale' || look.short) && (() => {
            const P: Pt = [S[0] + (ex - S[0]) * 0.42, S[1] + (ey - S[1]) * 0.42];
            return <path d={seg(S, P, ws + 9, we + 9)} fill={look.armor === 'mail' ? MAIL : look.armor === 'scale' ? BRONZE : look.robe} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
          })()}
        </g>
      );
    }
    return (
      <g key={side} {...pt(side < 0 ? 'armL' : 'armR')}>
        {/* the hand sits behind the sleeve cuff */}
        {!fleshBare && hand.back}
        {(joinD || opK > 0) && <>
          <radialGradient id={`${uid}sg${side < 0 ? 'l' : 'r'}`}><stop offset="0" stopColor="#000" /><stop offset="0.5" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
          {opK > 0 && <radialGradient id={`${uid}so2${side < 0 ? 'l' : 'r'}`}><stop offset="0" stopColor="#000" /><stop offset={(0.95 - 0.23 * smooth((tSa - 0.8) / 0.12)).toFixed(3)} stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>}
          {opK > 0 && svTorso && <clipPath id={sot}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 3000 H -3000 Z ${svTorso}`} /></clipPath>}
          <mask id={`${uid}sj${side < 0 ? 'l' : 'r'}`} maskUnits="userSpaceOnUse" x={-900} y={-1100} width={1800} height={1400}>
            <rect x={-900} y={-1100} width={1800} height={1400} fill="#fff" />
            {joinD && <ellipse cx={joinD.cx} cy={joinD.cy} rx={joinD.rx * (1 - opK)} ry={joinD.ry * (1 - opK)} fill={`url(#${uid}sg${side < 0 ? 'l' : 'r'})`} />}
            {opK > 0 && <ellipse cx={capN[0]} cy={S[1]} rx={50 * hsO * opK} ry={28 * hsO * opK} fill={`url(#${uid}so2${side < 0 ? 'l' : 'r'})`} />}
          </mask>
        </>}
        {inkWrap(<>
        {limbOne ? <path d={limbOne.d} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" /> : <>
        <path d={upper} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" />
        <path d={fore} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" />
        <circle cx={ex} cy={ey} r={we + OUT} fill={INK} /></>}
        {roundShoulders && capK > 0.05 && <circle cx={capN[0]} cy={capN[1]} r={rCap * capK + OUT} fill={INK} />}
        </>)}
        {sdM && <>
          <linearGradient id={`${uid}sdg${side < 0 ? 'l' : 'r'}`} gradientUnits="userSpaceOnUse" x1={0} y1={S[1] - 8} x2={0} y2={S[1] + 20}><stop offset="0" stopColor="#fff" stopOpacity={1 - sdK} /><stop offset="1" stopColor="#fff" stopOpacity={1} /></linearGradient>
          <mask id={`${uid}sd${side < 0 ? 'l' : 'r'}`} maskUnits="userSpaceOnUse" x={-900} y={-1100} width={1800} height={1400}><rect x={-900} y={-1100} width={1800} height={1400} fill={`url(#${uid}sdg${side < 0 ? 'l' : 'r'})`} /></mask>
        </>}
        {sdU !== sdM && <clipPath id={`${uid}sdu${side < 0 ? 'l' : 'r'}`}><rect x={-3000} y={S[1] + 21} width={6000} height={3000} /></clipPath>}
        <g mask={sdU === sdM ? sdM : undefined} clipPath={sdU === sdM ? undefined : sdU}>
        {limbOne ? <path d={limbOne.d} fill={col} /> : <>
        <path d={upper} fill={col} />
        <path d={fore} fill={col} /></>}
        {roundShoulders && capK > 0.05 && blK > 0.01 && blend(`${uid}oshf${side < 0 ? 'l' : 'r'}`, capN[0], rCap * capK, col)}
        {roundShoulders && capK > 0.05 && <circle cx={capN[0]} cy={capN[1]} r={rCap * capK} fill={blK > 0.01 ? `url(#${uid}oshf${side < 0 ? 'l' : 'r'})` : col} />}
        {!limbOne && <circle cx={ex} cy={ey} r={we} fill={col} />}
        {limbOne && limbOne.crease && <path d={`${limbOne.crease} ${limbOne.fold}`} fill="none" stroke={sleeve === 'bare' ? '#3A1A0A' : INK} strokeWidth={sleeve === 'bare' ? 3 : 3.4} strokeLinecap="round" opacity={(sleeve === 'bare' ? 0.42 : 0.34) * limbOne.creaseK} />}
        {fleshBare && (() => {
          // flesh look: one shadow tone down the side of the bare arm away from the light (upper left), like the hand's
          const band = (P0: Pt, Q0: Pt, w0: number, w1: number) => {
            const dx = Q0[0] - P0[0], dy = Q0[1] - P0[1], l = Math.hypot(dx, dy) || 1, n: Pt = [-dy / l, dx / l];
            const s = n[0] * 0.3 + n[1] * 0.954, sg = s >= 0 ? 1 : -1, th = 0.24 + 0.14 * Math.abs(s);
            const o = (w: number): Pt => [n[0] * sg * w * (1 - th), n[1] * sg * w * (1 - th)];
            const a = o(w0), b = o(w1);
            // the limb's own bow (seg bends 3 units along +n): keep the band on it
            return seg([P0[0] + a[0], P0[1] + a[1]], [Q0[0] + b[0], Q0[1] + b[1]], w0 * th, w1 * th);
          };
          return <g fill="#3A1A0A" opacity={0.2}><path d={band(S, A.E, ws, we)} /><path d={band(A.E, W, we, ww)} /></g>;
        })()}
        </g>
        {sleeve !== 'bare' && <path d={cuff} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        {sleeve === 'bare' && (look.armor === 'mail' || look.armor === 'scale' || look.short) && (() => {
          // short sleeve over the upper arm: mail (soldiers) or the tunic's own sleeve
          const P: Pt = [S[0] + (ex - S[0]) * 0.42, S[1] + (ey - S[1]) * 0.42];
          if (shortSl && capK > 0.05) {
            // THE SOLID TURN: the tunic's short sleeve has a round top (the tunic's own shoulder); no skin above the sleeve
            const R = (ws + 9 + 3 * opK) * capK, cSy = S[1] + 11 * opK;
            return <>
              {inkWrap(<><circle cx={S[0]} cy={cSy} r={R + OUT} fill={INK} /><path d={seg(S, P, ws + 9, we + 9)} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" /></>)}
              {blK > 0.01 && blend(`${uid}oshs${side < 0 ? 'l' : 'r'}`, S[0], R, look.robe)}
              <g mask={sdM}><circle cx={S[0]} cy={cSy} r={R} fill={blK > 0.01 ? `url(#${uid}oshs${side < 0 ? 'l' : 'r'})` : look.robe} />
              <path d={seg(S, P, ws + 9, we + 9)} fill={look.robe} /></g>
            </>;
          }
          return <path d={seg(S, P, ws + 9, we + 9)} fill={look.armor === 'mail' ? MAIL : look.armor === 'scale' ? BRONZE : look.robe} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
        })()}
        {coverK > 0.02 && opK > 0 && (() => {
          // THE OPEN SHOULDER: a mantle lies over this shoulder. It is cloth that HANGS: a little wider than the arm, down
          // over the upper arm to a soft slanted hem, with one fold. No round cap and no stroke straight across. Its top is
          // low and flat and has no line of its own inside the body: it is the body's cloth. The sleeve comes out under the hem.
          const dxu = ex - S[0], dyu = ey - S[1], lu = Math.hypot(dxu, dyu) || 1, tx = dxu / lu, ty = dyu / lu, nxu = -ty, nyu = tx;
          const wd = 6;
          const reach = 0.6 * lu, fr = Math.max(0, Math.min(1, reach / lu));
          const P: Pt = [S[0] + tx * reach, S[1] + ty * reach], w0 = ws + wd * 0.5, wP = ws + (we - ws) * fr + wd + 3;
          // the hem is lower toward the person's back (seen from the side) and toward the outside (seen from the front or from behind)
          const vx = sv ? Math.max(-1, Math.min(1, S[0] / 40)) * Math.abs(sv.c) - sv.sg * Math.abs(sv.s) : 0;
          const sl = 15 * Math.max(-1, Math.min(1, vx * nxu * 3));
          const A1: Pt = [P[0] + nxu * wP + tx * sl, P[1] + nyu * wP + ty * sl], B1: Pt = [P[0] - nxu * wP - tx * sl, P[1] - nyu * wP - ty * sl];
          const T0: Pt = [S[0] + tx * 3, S[1] + ty * 3], rot = (Math.atan2(-tx, ty) * 180) / Math.PI;
          const cidC = `${uid}sc${side < 0 ? 'l' : 'r'}`, cidE = `${uid}se${side < 0 ? 'l' : 'r'}`;
          const tube = (g: number) => `M ${T0[0] + nxu * (w0 + g)} ${T0[1] + nyu * (w0 + g)} L ${A1[0] + nxu * g + tx * 14} ${A1[1] + nyu * g + ty * 14} L ${B1[0] - nxu * g + tx * 14} ${B1[1] - nyu * g + ty * 14} L ${T0[0] - nxu * (w0 + g)} ${T0[1] - nyu * (w0 + g)} Z`;
          const top = (g: number) => <ellipse cx={T0[0]} cy={T0[1]} rx={(w0 + g) * capK} ry={(w0 * 0.7 + g) * capK} transform={`rotate(${rot} ${T0[0]} ${T0[1]})`} />;
          const bow = 3;   // (the sides bow out a little: cloth, not a box)
          const qA = `Q ${(T0[0] + nxu * w0 + A1[0]) / 2 + nxu * bow} ${(T0[1] + nyu * w0 + A1[1]) / 2 + nyu * bow} ${A1[0]} ${A1[1]}`;
          const qB = `Q ${(T0[0] - nxu * w0 + B1[0]) / 2 - nxu * bow} ${(T0[1] - nyu * w0 + B1[1]) / 2 - nyu * bow} ${T0[0] - nxu * w0} ${T0[1] - nyu * w0}`;
          const hemD = `M ${T0[0] + nxu * w0} ${T0[1] + nyu * w0} ${qA} Q ${P[0] + tx * 13} ${P[1] + ty * 13} ${B1[0]} ${B1[1]} ${qB}`;
          const fs = vx * nxu >= 0 ? 1 : -1;
          return (
            <g opacity={coverK < 0.995 ? coverK : undefined}>
              <clipPath id={cidC}><path d={hemD + ' Z'} />{capK > 0.05 && top(0)}</clipPath>
              <clipPath id={cidE}><path d={tube(OUT)} />{capK > 0.05 && top(OUT)}</clipPath>
              {svTorso && capK > 0.05 && <g clipPath={`url(#${sot})`} opacity={Math.min(1, opK * 2.5)} fill={INK}>{top(OUT)}</g>}
              <g clipPath={`url(#${cidE})`}>{inkWrap(<path d={hemD} fill="none" stroke={INK} strokeWidth={OUT * 2} strokeLinecap="round" strokeLinejoin="round" />)}</g>
              <g mask={sdM}><g clipPath={`url(#${cidC})`}>
                <rect x={-900} y={-1100} width={1800} height={1400} fill={chestS0} />
                {reach > 30 && <path d={`M ${S[0] + tx * 10 + nxu * w0 * 0.3 * fs} ${S[1] + ty * 10 + nyu * w0 * 0.3 * fs} Q ${S[0] + tx * reach * 0.5 + nxu * w0 * 0.42 * fs} ${S[1] + ty * reach * 0.5 + nyu * w0 * 0.42 * fs} ${P[0] - tx * 10 + nxu * w0 * 0.3 * fs} ${P[1] - ty * 10 + nyu * w0 * 0.3 * fs}`} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={5} strokeLinecap="round" />}
              </g></g>
            </g>
          );
        })()}
        {/* TRUE hands on bare arms: a skin bridge over the forearm's end line so the wrist flows into the hand */}
        {styleCtx.handModel === 'true' && sleeve === 'bare' && !fleshBare && <path d={seg([W[0] - ux * 7, W[1] - uy * 7], [W[0] + ux * 3, W[1] + uy * 3], ww - 1.5, ww - 2.5)} fill={col} />}
        {fleshBare && hand.back}
        {/* a held prop is parented to the hand: drawn over the palm, under the wrapping fingers */}
        {held !== undefined && !(side < 0 ? holdOver?.l : holdOver?.r) && <g transform={`translate(${hx} ${hy})`} {...pt(side < 0 ? 'holdL' : 'holdR')}>{held}</g>}
        {hand.front}
        {held !== undefined && (side < 0 ? holdOver?.l : holdOver?.r) && <g transform={`translate(${hx} ${hy})`} {...pt(side < 0 ? 'holdL' : 'holdR')}>{held}</g>}
      </g>
    );
  };

  // MOURNING (opt-in look fields, 2026-12-24). Both draw nothing unless the look asks for them.
  // The torn garment (keriah): the cloth is torn DOWN from the neckline, so the opening starts at the collar line and breaks it,
  // runs about a hand and a half down the chest and ends in a point with two loose threads. Ragged edges (a straight V reads
  // as a collar). The outer edge has fallen open: a flap in the cloth's darker inside. The chest's skin shows in the opening,
  // darker along the edge that shades it. It is drawn right after the collar and before the head and the arms, so the chin,
  // the beard, the mantle and the arms cover it as they cover cloth.
  const tornNeckArt = () => {
    // beside a beard that reaches the chest the tear sits a little further out, or the beard would hide all of it
    const sd = look.tornNeck === 'right' ? -1 : 1, off = look.beard && !['none', 'short', 'trimmed'].includes(look.beard) ? 12 : 0;
    const X = (v: number) => (sd * (v + off)).toFixed(1);
    // what shows in the opening: the chest's skin, or (a woman) her under-tunic
    const within = look.tornUnder ?? look.skinShade;
    const inside = mixHex(look.robe, '#000000', 0.36), deep = mixHex(within, '#3A1A0A', look.tornUnder ? 0.24 : 0.34);
    return (
      <g>
        <path d={`M ${X(14)} -420 L ${X(23)} -400 L ${X(17)} -388 L ${X(27)} -368 L ${X(22)} -356 L ${X(31)} -338 L ${X(28)} -328 L ${X(37)} -312 L ${X(43)} -330 L ${X(51)} -340 L ${X(48)} -356 L ${X(56)} -368 L ${X(52)} -386 L ${X(59)} -398 L ${X(55)} -426 Z`}
          fill={within} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={`M ${X(16)} -418 L ${X(25)} -400 L ${X(19)} -388 L ${X(29)} -368 L ${X(24)} -356 L ${X(32)} -340 L ${X(37)} -352 L ${X(34)} -372 L ${X(39)} -388 L ${X(35)} -404 L ${X(39)} -422 Z`} fill={deep} opacity={0.75} />
        <path d={`M ${X(55)} -426 L ${X(59)} -398 L ${X(52)} -386 L ${X(56)} -368 L ${X(69)} -384 L ${X(73)} -410 Z`} fill={inside} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M ${X(37)} -312 L ${X(34)} -299 M ${X(39)} -316 L ${X(45)} -304`} fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      </g>
    );
  };
  // Dust or ashes on the head: thrown there, so it lies thickest on the crown and thins out toward the brow. Three faint
  // smudges and a scatter of specks in two greys (a dark one reads on pale cloth, a pale one on dark hair). Never one clean
  // patch (the first try read as a glass cap) and never a ring. The places are fixed, so nothing shimmers between frames.
  const ashesArt = () => {
    const cov = look.head === 'mantle' || look.head === 'headcloth' ? 7 : 0;     // the cloth lies a little above the skull
    const at = (th: number, r: number): Pt => [Math.sin(th) * r, HY - Math.cos(th) * r];
    return (
      <g>
        {([[-0.46, 22, 28, 9], [0.06, 17, 34, 10], [0.5, 23, 26, 8]] as const).map(([th, d, rx, ry], i) => {
          const [x, y] = at(th, HR + cov - d);
          return <ellipse key={`s${i}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${(th * 57.3).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`} fill="#8D897F" opacity={0.5} />;
        })}
        {/* the specks stay on the crown: within 46 degrees of the top and 30 units of the outline, or they land on the brow */}
        {Array.from({length: 26}, (_, i) => {
          const th = (rnd(i * 3 + 1) - 0.5) * 1.6, [x, y] = at(th, HR + cov - 7 - Math.pow(rnd(i * 3 + 2), 1.5) * 30);
          return <circle key={i} cx={x} cy={y} r={2 + 3 * rnd(i * 3 + 3)} fill={i % 4 === 0 ? '#CFCBC1' : '#77736A'} opacity={0.9} />;
        })}
      </g>
    );
  };
  const prayerRope = (h: Pt) => {
    const beads = 16;
    return (
      <g>
        {Array.from({length: beads}).map((_, i) => {
          const a = (i / beads) * Math.PI * 2;
          return <circle key={i} cx={h[0] + Math.sin(a) * 24} cy={h[1] + 44 + Math.cos(a) * 40} r={7} fill="#2a1d16" stroke={INK} strokeWidth={2} />;
        })}
        <rect x={h[0] - 5} y={h[1] + 84} width={10} height={26} fill="#2a1d16" />
        <rect x={h[0] - 12} y={h[1] + 92} width={24} height={8} fill="#2a1d16" />
        <path d={`M ${h[0] - 6} ${h[1] + 110} L ${h[0] - 10} ${h[1] + 140} L ${h[0] + 10} ${h[1] + 140} L ${h[0] + 6} ${h[1] + 110} Z`} fill="#7a1f1a" />
      </g>
    );
  };

  // nazarene hair: the lock(s) that fall forward over the shoulder lie ON TOP of the arm (icon: over His left shoulder)
  const nazLocks = () => {
    if (look.hairStyle === 'braid' && !back && !(yf && yf.a > 40) && !(look.head === 'mantle' || look.head === 'headcloth')) {
      const st = clothStrand({id: 'braid', parent: 'head', root: [112, -486], len: 170 * (look.hairLen ?? 1), om: 9, damp: 4.5, drag: 0.5, cap: 10});
      return <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}${st ? ` rotate(${(-st.swing).toFixed(2)} 112 -486)` : ''}`}><WomanBraid hc={look.hair ?? '#2b1d14'} ink={INK} len={look.hairLen} /></g>;
    }
    if (look.hairStyle !== 'nazarene' || (back && !yf) || (yf && yf.a > 150)) return null;
    const v = look.hairVariant ?? 'icon';
    const sides = v === 'both' || v === 'even' ? [-1, 1] : v === 'icon' ? [1] : [];
    return sides.map((sd) => <g key={`nl${sd}`} transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2})${PP ? ` translate(0 -420) scale(${(headScale / (styleCtx.headScale ?? HEAD_SCALE)).toFixed(4)}) translate(0 420)` : ''}${(() => { const st = clothStrand({id: `lock${sd}`, parent: 'head', root: [sd * 96, -470], len: 120, om: 11, damp: 5, drag: 0.4, cap: 8}); return st ? ` rotate(${(-st.swing).toFixed(2)} ${sd * 96} -470)` : ''; })()}`} clipPath={yf ? `url(#${uid}${sd === yf.s ? 'yfh' : 'ycc'})` : undefined}>{look.hairReal && v === 'even' ? <RealNazEvenLock hc={look.hair ?? '#3a2a1e'} sd={sd} ink={INK} /> : <NazLock hc={look.hair ?? '#3a2a1e'} sd={sd} len={v === 'even' ? 0.6 : 1} />}</g>);
  };
  const breathScale = 1 + breath * 0.008 * (life?.breathDepth ?? 1);
  // TRUE 3/4 head (opt-in turnMode 'threeQuarter')
  const tq = turnMode === 'threeQuarter';
  const tqA = Math.min(1, Math.abs(turn)), tqS = turn < 0 ? -1 : 1;
  // PHYSICAL EYE FORESHORTENING (opt-in: CharacterStyleContext eyeTurn 'physical', owner 2026-12-11).
  // A round head: each eye sits ~30° either side of the nose. Yawing the head by θ shows each eye at
  // cos(θ ± 30°) of its width — the FAR eye (the side the face turns toward) narrows hard, the NEAR eye
  // stays ~full width; the far eye is also a touch smaller (farther away). Height never foreshortens.
  // The face group already squeezes x by gx, so the per-eye scale divides it back out.
  const physEyes = (styleCtx.eyeTurn === 'physical' || !!yf) && faceStyle !== 'classic' && !hb;
  const yawMax = tq ? 40 : 25; // degrees of head yaw at turn = ±1
  const groupX = yf ? yf.faceGx : tq ? 1 - 0.3 * tqA : 1 - 0.18 * Math.abs(turn);
  const physEyeK = (side: number): [number, number] => {
    const th = yf ? yf.rad : (turn * yawMax * Math.PI) / 180, ph = (30 * Math.PI) / 180;
    // side +1 = screen-right eye; turn > 0 points the face screen-right, so that eye is the far one
    const w = yf ? yawEye(yf, side).w : Math.max(0.28, Math.min(1.06, Math.cos(th + side * ph) / Math.cos(ph)));
    const ky = 1 - 0.05 * Math.sin(th) * side;
    return [w / groupX, ky];
  };
  const physEyeT = (side: number) => {
    const [kx, ky] = physEyeK(side);
    const ex = side * (look.face?.eyeGap ?? 50);
    return `translate(${ex} ${HY}) scale(${kx} ${ky}) translate(${-ex} ${-HY})`;
  };
  const physBrowT = (side: number) => {
    const [kx] = physEyeK(side);
    const bx = side * 49;
    return `translate(${bx} 0) scale(${kx} 1) translate(${-bx} 0)`;
  };
  // the old 3/4 drew a nose tip breaking the cheek line past tqA 0.62 WHILE the drawn nose stayed inside the face (two noses,
  // owner 2026-12-11). On a real head the nose only breaks the silhouette near full profile (> ~60° yaw); our 3/4 tops out
  // at ~40°, so in physical mode the edge shows the cheekbone only.
  const faceTr = yf ? `translate(${yf.faceTx.toFixed(2)} ${pitch * 24}) scale(${yf.faceGx.toFixed(3)} 1)` : tq ? `translate(${turn * 68} ${pitch * 24}) scale(${1 - 0.3 * tqA} 1)` : `translate(${turn * 42} ${pitch * 24}) scale(${1 - 0.18 * Math.abs(turn)} 1)`;
  const tqProfile = physEyes ? 0 : smooth((tqA - 0.62) / 0.38);

  // THE FAR BLUSH AND BROW ON A WIDE TURN (stage 2, 2026-12-25). On a turned head the far cheek and brow slid past the edge of the
  // face and lay on the hair as a dark patch (a girl who looks far to the side). With the grown face (`faceLook: 'grown'`, the
  // people of 2027) they are painted on the skin UNDER the hair and stay inside the skull, so the hair covers what is out of view.
  const browsUnder = styleCtx.faceLook === 'grown' && !yf && !hb && faceStyle !== 'classic';
  const cheeksArt = () => <>
    <ellipse cx={-72} cy={HY + (faceStyle === 'classic' ? 40 : 36)} rx={faceStyle === 'classic' ? 18 : 24} ry={faceStyle === 'classic' ? 10 : 14} fill="#EE8E7C" opacity={(faceStyle === 'classic' ? 0.35 : look.beard && look.beard !== 'none' ? 0.24 : 0.5) * (look.face?.blush ?? 1)} />
    <ellipse cx={72} cy={HY + (faceStyle === 'classic' ? 40 : 36)} rx={faceStyle === 'classic' ? 18 : 24} ry={faceStyle === 'classic' ? 10 : 14} fill="#EE8E7C" opacity={(faceStyle === 'classic' ? 0.35 : look.beard && look.beard !== 'none' ? 0.24 : 0.5) * (look.face?.blush ?? 1)} />
  </>;
  const browsArt = () => (physEyes ? (<g clipPath={yfeUrl}>
    {eyeVis(-1) && <g transform={physBrowT(-1)}>{brow(-1, F.bl)}</g>}
    {eyeVis(1) && <g transform={physBrowT(1)}>{brow(1, F.br)}</g>}
  </g>) : (<>
    {brow(-1, F.bl)}
    {brow(1, F.br)}
  </>));

  // the BACK-VIEW art of the head (hair by style, klobuk, beard tufts). `ears` = the two ears at the edges of a plain back view.
  const backHeadArt = (ears: boolean) => (<>
          {look.head === 'klobuk' && (
            // from behind, the klobuk hides the whole head
            <g>
              <circle cx={0} cy={HY} r={HR + 4} fill={look.head === 'klobuk' ? (look.headColor ?? '#1f1c24') : (look.headColor ?? '#EFE3C8')} stroke={INK} strokeWidth={OUT} />
              <path d={`M 40 ${HY - 110} Q 110 ${HY - 20} 70 ${HY + 110}`} fill="none" stroke={look.headShade ?? '#000'} strokeOpacity={look.headShade ? 0.9 : 0.15} strokeWidth={22} strokeLinecap="round" />
              <path d={`M -50 ${HY - 60} Q -20 ${HY + 20} -40 ${HY + 110}`} fill="none" stroke={INK} strokeOpacity={0.18} strokeWidth={5} strokeLinecap="round" />
            </g>
          )}
          {ears && !(look.head === 'headcloth' || look.head === 'mantle' || look.head === 'klobuk') && [-1, 1].map((sd) => (
            <g key={`ear${sd}`}>
              <ellipse cx={sd * (HR + 4)} cy={HY + 14} rx={17} ry={27} fill={look.skin} stroke={INK} strokeWidth={6} />
              <ellipse cx={sd * (HR + 6)} cy={HY + 14} rx={7} ry={15} fill={look.skinShade} />
            </g>
          ))}
          {!(look.head === 'headcloth' || look.head === 'mantle' || look.head === 'klobuk') && (() => {
            const hc = look.hair ?? '#2b1d14';
            if (look.hairStyle === 'short') {
              // natural hairline: tapers behind the ears, gentle curve at the nape, a few strands
              // THE SOLID TURN: the hair goes down to the NAPE (the first back view ended it in the middle of the skull, in a
              // point, and left the lower half of the head bare)
              const hl = svH
                ? `M ${-HR} ${HY} A ${HR} ${HR} 0 0 1 ${HR} ${HY} A ${HR} ${HR} 0 0 1 119.5 ${HY + 37} C ${HR - 12} ${HY + 68}, 72 ${HY + 99}, 36 ${HY + 107} Q 0 ${HY + 113} -36 ${HY + 107} C -72 ${HY + 99}, ${-HR + 12} ${HY + 68}, -119.5 ${HY + 37} A ${HR} ${HR} 0 0 1 ${-HR} ${HY} Z`
                : `M ${-HR} ${HY} A ${HR} ${HR} 0 0 1 ${HR} ${HY} L ${HR - 5} ${HY + 26} C ${HR - 28} ${HY + 58}, 44 ${HY + 74}, 0 ${HY + 82} C -44 ${HY + 74}, ${-HR + 28} ${HY + 58}, ${-HR + 5} ${HY + 26} Z`;
              return (
                <g>
                  <path d={hl} fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
                  <path d={`M -10 ${HY - 112} Q 30 ${HY - 40} 18 ${HY + 60}`} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M -60 ${HY - 90} Q -40 ${HY - 10} -46 ${HY + 52}`} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M 60 ${HY - 92} Q 76 ${HY - 20} 70 ${HY + 40}`} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M -44 ${HY - 96} Q 0 ${HY - 112} 44 ${HY - 96}`} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={8} strokeLinecap="round" />
                  {/* THE SOLID TURN: on dark hair the three dark strand lines cannot be seen and the back of the head is a smooth
                      ball ("like a helmet", fresh eyes 2026-12-26): three light ones show the hair's fall from the crown */}
                  {svH && <path d={`M -84 ${HY - 40} Q -92 ${HY + 14} -72 ${HY + 62} M 30 ${HY - 58} Q 46 ${HY + 8} 34 ${HY + 74} M 92 ${HY - 30} Q 98 ${HY + 14} 82 ${HY + 52}`} fill="none" stroke="#fff" strokeOpacity={0.1} strokeWidth={5} strokeLinecap="round" />}
                </g>
              );
            }
            if (sheetHair) {
              // THE SOLID TURN: the back of the head is the skull's own round of hair; the hair that hangs is the sheet on the back
              return (
                <g>
                  <circle cx={0} cy={HY} r={HR + 6} fill={hc} stroke={INK} strokeWidth={OUT} />
                  {look.hairStyle === 'womanLong' && <path d={`M 0 ${HY - 124} L 0 ${HY - 20}`} fill="none" stroke={mixHex(hc, '#000000', 0.34)} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />}
                  <path d={`M -40 ${HY - 90} Q 0 ${HY - 105} 40 ${HY - 90}`} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={7} strokeLinecap="round" />
                  {/* (the hair's fall, from the crown toward the nape: without it the back of the head is a smooth ball) */}
                  <path d={`M -62 ${HY - 58} Q -82 ${HY + 16} -66 ${HY + 96} M 44 ${HY - 66} Q 70 ${HY + 8} 56 ${HY + 92} M -8 ${HY - 24} Q 4 ${HY + 46} -4 ${HY + 112}`} fill="none" stroke={mixHex(hc, '#000000', 0.34)} strokeOpacity={0.42} strokeWidth={4} strokeLinecap="round" />
                </g>
              );
            }
            if (look.hairStyle === 'nazarene') {
              return (
                <g>
                  <path d={`M ${-HR - 6} ${HY} A ${HR + 6} ${HR + 6} 0 0 1 ${HR + 6} ${HY} C ${HR + 14} ${HY + 90}, ${HR + 4} ${HY + 160}, ${HR - 6} ${HY + 230} Q 60 ${HY + 250} 30 ${HY + 236} Q 0 ${HY + 256} -30 ${HY + 236} Q -60 ${HY + 250} ${-HR + 6} ${HY + 230} C ${-HR - 4} ${HY + 160}, ${-HR - 14} ${HY + 90}, ${-HR - 6} ${HY} Z`} fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
                  <path d={`M -40 ${HY - 90} Q 0 ${HY - 105} 40 ${HY - 90} M -50 ${HY + 20} Q -40 ${HY + 120} -56 ${HY + 220} M 46 ${HY + 10} Q 60 ${HY + 120} 50 ${HY + 220}`} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={7} strokeLinecap="round" />
                </g>
              );
            }
            if (look.hairStyle === 'womanLong' || look.hairStyle === 'braid' || look.hairStyle === 'bun') return <WomanHairRear hc={hc} ink={INK} out={OUT} style={look.hairStyle} len={look.hairLen} />;
            if (look.hairStyle === 'bob' || look.hairStyle === 'long') {
              return (
                <g>
                  <path d={`M ${-HR} ${HY} A ${HR} ${HR} 0 0 1 ${HR} ${HY} L ${HR - 4} ${HY + 120} Q 0 ${HY + 150} ${-HR + 4} ${HY + 120} Z`} fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
                  <path d={`M -40 ${HY - 90} Q 0 ${HY - 105} 40 ${HY - 90}`} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={8} strokeLinecap="round" />
                </g>
              );
            }
            if (look.hairStyle === 'baldSides' && svH) {
              // THE SOLID TURN: a bald crown from behind. The hair is a fringe from temple to temple that follows the skull
              // down to the nape (the first back view drew a narrow sagging band: it read as a bandage; the second left a strip
              // of skin under it and five even strand lines: a white crescent with lines on a ball read as a row of teeth)
              // (from behind, 125 degrees on, its top edge goes up: it goes from ear to ear ABOVE the ears and is nearly level.
              // Low and sagging it had the place and the shape of a beard: "a man with no face and a big white beard".)
              const bK = smooth((svH.a - 125) / 20), bY = -14 - 12 * bK, bX = Math.sqrt(HR * HR - bY * bY), bA = 14 - 30 * bK, bB = 34 - 44 * bK, bC = 42 - 50 * bK;
              return (
                <g>
                  <path d={`M ${-bX} ${HY + bY} C -112 ${HY + bA}, -84 ${HY + bB}, -46 ${HY + bC} Q -22 ${HY + bC + 8 - 12 * bK} 0 ${HY + bC + 4 - 8 * bK} Q 22 ${HY + bC + 8 - 12 * bK} 46 ${HY + bC} C 84 ${HY + bB}, 112 ${HY + bA}, ${bX} ${HY + bY} A ${HR} ${HR} 0 1 1 ${-bX} ${HY + bY} Z`} fill={hc} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  <path d={`M -82 ${HY + 40} Q -80 ${HY + 62} -68 ${HY + 86} M -30 ${HY + 58} Q -28 ${HY + 86} -22 ${HY + 112} M 26 ${HY + 62} Q 26 ${HY + 82} 20 ${HY + 100} M 76 ${HY + 44} Q 76 ${HY + 70} 62 ${HY + 94}`} fill="none" stroke="#000" strokeOpacity={0.16} strokeWidth={3.5} strokeLinecap="round" />
                  {bK > 0.5 && <path d={`M -104 ${HY + 4} Q -106 ${HY + 28} -96 ${HY + 58} M -56 ${HY + 4} Q -58 ${HY + 30} -52 ${HY + 52} M -8 ${HY + 6} Q -8 ${HY + 34} -4 ${HY + 58} M 40 ${HY + 4} Q 44 ${HY + 26} 40 ${HY + 50} M 92 ${HY + 2} Q 96 ${HY + 26} 88 ${HY + 56}`} fill="none" stroke="#000" strokeOpacity={0.32 * (bK - 0.5)} strokeWidth={3.5} strokeLinecap="round" />}
                </g>
              );
            }
            if (look.hairStyle === 'baldSides') {
              return <path d={`M ${-HR + 4} ${HY + 10} Q 0 ${HY + 60} ${HR - 4} ${HY + 10} L ${HR - 10} ${HY + 60} Q 0 ${HY + 112} ${-HR + 10} ${HY + 60} Z`} fill={hc} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
            }
            return null;
          })()}
          {look.beard && look.beard !== 'none' && look.beardRear === 'full' && [-1, 1].map((sd) => {
            // the beard seen from behind: it stands out past the jaw at each side, under the ear, and wraps in toward the neck
            const bc = look.beardColor ?? '#3a2a1e', bd = mixHex(bc, '#000000', 0.24), X = (v: number) => sd * v;
            return (
              <g key={`br${sd}`}>
                <path d={REAR_BEARD(X)} fill={bc} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d={`M ${X(122)} ${HY + 52} C ${X(129)} ${HY + 78}, ${X(124)} ${HY + 106}, ${X(108)} ${HY + 128}`} fill="none" stroke={bd} strokeWidth={4.5} strokeLinecap="round" opacity={0.65} />
                <path d={`M ${X(110)} ${HY + 58} C ${X(114)} ${HY + 84}, ${X(108)} ${HY + 108}, ${X(94)} ${HY + 128}`} fill="none" stroke={bd} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
              </g>
            );
          })}
          {look.beard && look.beard !== 'none' && look.beardRear !== 'full' && !svH && ['long', 'medium', 'pointed', 'forked'].includes(look.beard) && (
            <g fill={look.beardColor ?? '#3a2a1e'} stroke={INK} strokeWidth={5}>
              <path d={`M ${-HR + 6} ${HY + 50} Q ${-HR - 6} ${HY + 110} ${-HR + 30} ${HY + 140} Z`} />
              <path d={`M ${HR - 6} ${HY + 50} Q ${HR + 6} ${HY + 110} ${HR - 30} ${HY + 140} Z`} />
            </g>
          )}
  </>);
  // TRUE TURNAROUND pieces (only with `yaw` past the 3/4 view)
  const yOn = !!yf;
  const yCloth = look.head === 'headcloth' || look.head === 'mantle';
  const yPhi = yCloth ? 62 : !look.hairStyle || ['short', 'baldSides', 'bald', 'none'].includes(look.hairStyle as string) ? 84 : 76;
  const yFHs = yf && svH && !yCloth ? solidFrontHair(yf.a, yf.s) : null;
  const yFH = yf ? yFHs ?? (svH ? {...frontHair(yf), clip: solidFrontHair(yf.a, yf.s).clip} : frontHair(yf)) : null;
  // THE SOLID TURN: the cut between the front and the back drawing of the hair follows a hairline (cloth keeps the plain cut)
  // THE SOLID TURN: long loose hair lies on the back as ONE SHEET at the body's angle (SolidTurn.solidHairFall)
  const sheetHair = !!svH && !!sv && !yCloth && look.head !== 'klobuk' && (look.hairStyle === 'nazarene' || look.hairStyle === 'womanLong');
  // (the skull's round of hair in the body's coordinates: the head is scaled about the neck, lifted on the neck and made deeper)
  const hairBall = sheetHair && svH ? {cx: svH.s * 96 * (1 - headStretch[0] * headDeep) * headScale + (headOffset?.[0] ?? 0) + headForward(svH), cy: -420 + (HY + 420) * headScale - neckLen + (headOffset?.[1] ?? 0),
    rx: 131 * headStretch[0] * headDeep * headScale, ry: 131 * headStretch[1] * headScale, rx0: 131 * headStretch[0] * headScale} : null;
  const fall = hairBall && sv ? solidHairFall(sv, hairBall, {len: look.hairStyle === 'womanLong' ? 140 + 110 * (look.hairLen ?? 1) : 244}) : null;
  const fallArt = fall ? (() => {
    const hc = look.hair ?? (look.hairStyle === 'womanLong' ? '#2b1d14' : '#3a2a1e');
    return (
      <g>
        <path d={fall.d} fill={hc} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        {fall.strands.map((d, i) => <path key={i} d={d} fill="none" stroke={mixHex(hc, '#000000', 0.34)} strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
    );
  })() : null;
  const yCut = (grow = 0): string => (!yf ? '' : svH && !yCloth ? solidHairCut(yf.a, yf.s, yPhi === 84 ? 'short' : 'long', yPhi, {grow, sheet: sheetHair}) : hairCut(yf, yPhi, false, false, grow));
  // `yawStyle="clean"`: where a turned beard is cut on the far side of the jaw (so that it never sticks out past the cheek)
  // the cut is a gentle curve, and a band of the beard just outside it is drawn in ink: the cut becomes the beard's own
  // drawn edge. First pass: a straight edge with no line, which ends in a hard corner.
  // THE SOLID TURN: a TRIMMED beard lies on the jaw, so on a turned head it ends at the head's own outline (its far corner stood out as a spike)
  const yTrim = !!svH && look.beard === 'trimmed';
  const yBeardCut = yClean && !yTrim && yf && yf.a > 10 && yf.beardOn && !!look.beard && look.beard !== 'none' ? (() => {
    const X = (x: number) => (yf.s * x).toFixed(1);
    const A = [56, HY + 66], Cq = [107.8, HY + 87.4], B = [136, HY + 136];
    const at = (u: number, g: number): string => { const k = 1 - u; return `${X(k * k * A[0] + 2 * u * k * Cq[0] + u * u * B[0] + 0.66 * g)},${(k * k * A[1] + 2 * u * k * Cq[1] + u * u * B[1] - 0.75 * g).toFixed(1)}`; };
    const us = Array.from({length: 15}, (_, i) => 0.3 + (0.7 * i) / 14);
    return {
      clip: `M ${X(-900)} ${A[1]} L ${X(A[0])} ${A[1]} Q ${X(Cq[0])} ${Cq[1]} ${X(B[0])} ${B[1]} L ${X(900)} ${B[1]} L ${X(900)} 2000 L ${X(-900)} 2000 Z`,
      band: [...us.map((u) => at(u, 0)), ...us.slice().reverse().map((u) => at(u, 7))].join(' '),
    };
  })() : null;
  const yFHink = !!yFH && yFH.on > 0.02 && (yCloth || ['short', 'nazarene', 'bob', 'long', 'womanLong', 'braid', 'bun'].includes((look.hairStyle ?? '') as string));
  const yNose = ({dot: 0.75, button: 0.85, long: 1.1, hook: 1.2} as Record<string, number>)[look.face?.nose ?? 'dot'] ?? 0.8;
  // how far the jaw is open (0..1), for the profile: Rhubarb mouth shapes, the generic talking mouth, or an open-mouthed face
  const yJaw = !yf ? 0 : viseme && viseme !== 'X' ? ({A: 0, B: 0.3, C: 0.65, D: 1, E: 0.6, F: 0.3, G: 0.18, H: 0.45} as Record<string, number>)[viseme] ?? 0.3 : Math.min(1, mouthOpen * 1.15 + Math.max(0, (F.m?.[2] ?? 0) - 3) / 16);
  const yProf = yOn && yf ? profilePath(yf, yNose, look.beard && look.beard !== 'none' ? 0.35 : 1, yJaw) : null;
  // THE SOLID TURN: a beard seen from the side (SolidTurn.ts `profileBeard`). `pbInk` goes under the squeezed front beard and
  // `pbFill` over it, so the two together have ONE outline; `pbBehind` is the same shape behind the body, for a head that
  // has turned past profile (the beard hangs in front of the chest: from behind, the body hides it).
  const pb = svH && yf && yf.beardOn !== undefined && !!look.beard && look.beard !== 'none' ? profileBeard(yf.a, ({short: 52, medium: 117, long: 190, pointed: 212, forked: 162, full: 60} as Record<string, number>)[look.beard] ?? 0, look.beard === 'pointed' ? 'point' : look.beard === 'forked' ? 'fork' : 'round') : null;
  const pbCol = look.beardColor ?? '#3a2a1e';
  const pbT = pb && yf ? `translate(0 ${(yJaw * 7 * yf.p).toFixed(2)}) scale(${yf.s} 1) translate(${pb.ax.toFixed(2)} 0) scale(${pb.bx.toFixed(4)} 1)` : undefined;
  const pbClips = pb && yf ? <>
    <clipPath id={`${uid}ypr`}><rect x={yf.s > 0 ? pb.reveal : -3000} y={-3000} width={yf.s > 0 ? 3000 - pb.reveal : 3000 - pb.reveal} height={6000} /></clipPath>
    <clipPath id={`${uid}ypt`}><rect x={-3000} y={-3000} width={6000} height={3000 + pb.chinY} /><rect x={yf.s > 0 ? pb.topKeep : -3000} y={pb.chinY - 1} width={yf.s > 0 ? 3000 - pb.topKeep : 3000 - pb.topKeep} height={3000} /></clipPath>
    <clipPath id={`${uid}ybo`}><rect x={yf.s > 0 ? -3000 : -pb.oldKeep} y={-3000} width={3000 + pb.oldKeep} height={6000} /></clipPath>
  </> : null;
  const pbWrap = (node: React.ReactNode) => <g clipPath={`url(#${uid}ypr)`}><g clipPath={`url(#${uid}ypt)`}><g transform={pbT}>{node}</g></g></g>;
  const pbInk = pb ? pbWrap(<path d={pb.d} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" />) : null;
  const pbFill = pb ? pbWrap(<><path d={pb.d} fill={pbCol} />{pb.lines.map((d, i) => <path key={i} d={d} fill="none" stroke={mixHex(pbCol, '#000000', 0.3)} strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}</>) : null;
  const pbTB = pb && yf ? `translate(0 ${(yJaw * 7 * yf.p).toFixed(2)}) scale(${yf.s} 1) translate(${pb.axB.toFixed(2)} 0) scale(${pb.bxB.toFixed(4)} 1)` : undefined;
  const pbBehind = pb && pb.behind ? <g transform={pbTB}><path d={pb.d} fill={INK} stroke={INK} strokeWidth={OUT * 2} strokeLinejoin="round" /><path d={pb.d} fill={pbCol} /></g> : null;
  const yEars = yOn && yf && !yCloth && (!look.head || look.head === 'none' || look.head === 'band') && (!look.hairStyle || ['short', 'baldSides', 'bald', 'none'].includes(look.hairStyle as string)) ? yawEars(yf) : null;
  const yEar = (ex: number, rx: number, k: number) => k > 0.03 && (
    <g>
      <ellipse cx={ex} cy={HY + 12} rx={rx * k} ry={27 * k} fill={look.skin} stroke={INK} strokeWidth={6} />
      <ellipse cx={ex} cy={HY + 12} rx={rx * 0.42 * k} ry={15 * k} fill={look.skinShade} />
    </g>
  );
  // (THE SOLID TURN: a far eye narrower than four tenths is a scratch at the edge of the face, not an eye: it is not drawn.
  // So from 40 degrees the far eye is out of sight. The near eye stays until the face has turned away, at about 106)
  const eyeVis = (side: number) => !yf || (yawEye(yf, side).vis && !(svH && !eyeShown(yawEye(yf, side).w, yawEye(yf, -side).w)));
  // THE SOLID TURN: the far eye and the far brow end before the hair or cloth at the far edge of the face (a brow lay on the hair)
  const yfeUrl = svH && yf && !hb ? `url(#${uid}yfe)` : undefined;
  const yawFaceEdge = () => yProf && (
    <g>
      {yProf.mouth && <polygon points={yProf.mouth} fill="#3B1512" stroke="#3B1512" strokeWidth={3} strokeLinejoin="round" />}
      <path d={yProf.fill} fill={look.skin} />
      <path d={yProf.line} fill="none" stroke={INK} strokeWidth={OUT} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  // CLOTH: the free back edge of a mantle or headcloth. At rest it hangs hidden behind the body; a gust or a quick move
  // carries it out past the silhouette on the lee side, and it settles back.
  const clothTails = () => {
    if (!cloth || back || yOn || !(look.head === 'headcloth' || look.head === 'mantle')) return null;
    const isM = look.head === 'mantle', col = look.headColor ?? '#EFE3C8', sh = look.headShade ?? mixHex(col, '#000000', 0.18);
    return [-1, 1].map((sd) => {
      const st = clothStrand({id: `tail${sd}`, parent: 'body', root: [sd * 82 * build, -436], len: isM ? 214 : 118, n: 4, om: 2.4, damp: 2.4, drag: 1.25, cap: 80, fabric: 'veil'});
      if (!st) return null;
      // a SAIL, not a ribbon: the cloth stays attached down the back; its free edge is the simulated line
      const P = st.pts, n = P.length - 1, tip = P[n], f = (v: number) => v.toFixed(1);
      if ((tip[0] - P[0][0]) * sd < 26) return null;                     // still hidden behind the body
      let edge = `M ${f(P[0][0] - sd * 30)} ${f(P[0][1] - 26)} L ${f(P[0][0])} ${f(P[0][1])}`;
      for (let i = 1; i < n; i++) edge += ` Q ${f(P[i][0])} ${f(P[i][1])} ${f((P[i][0] + P[i + 1][0]) / 2)} ${f((P[i][1] + P[i + 1][1]) / 2)}`;
      edge += ` L ${f(tip[0])} ${f(tip[1])}`;
      const inY = P[0][1] + (isM ? 214 : 118) * 0.96;
      const d = `${edge} Q ${f((tip[0] + sd * 40) / 2)} ${f(Math.max(tip[1], inY) + 10)} ${f(sd * 40)} ${f(inY)} L ${f(sd * 40)} ${f(P[0][1] - 26)} Z`;
      const mid = P[Math.max(1, n >> 1)];
      return <g key={`ct${sd}`}><path d={d} fill={mixHex(col, sh, 0.75)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${f(sd * 70)} ${f(P[0][1] + 20)} Q ${f((mid[0] + sd * 70) / 2)} ${f(mid[1] + 6)} ${f(mid[0] - sd * 16)} ${f(mid[1] + 34)}`} fill="none" stroke={sh} strokeWidth={5} strokeLinecap="round" opacity={0.8} /></g>;
    });
  };
  const spW = (kind: 'body' | 'feet', node: React.ReactNode) => (spF ? <SpineWarp f={spF} kind={kind} id={`${uid}sw`}>{node}</SpineWarp> : node);
  const spNaz = () => (spF ? <g transform={`translate(${spHead[0].toFixed(2)} ${spHead[1].toFixed(2)})`}>{nazLocks()}</g> : nazLocks());
  if (layer === 'arms') {
    return (
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})`} opacity={opacity}>
        <g transform={`translate(0 ${bob + (hangK > 0 ? hangDrop : 0)}) rotate(${sway})`} {...pt('body')}>{!armsBehind?.l && arm(armL, SL, -1)}{!armsBehind?.r && arm(armR, SR, 1)}{spNaz()}{probe && <RigProbeMarks rid={uid} part="rig" info={{seed, x, y, scale, flip, back, turn, pitch, tilt, pose, layer, hands: !!handsProp, big, holdL: hold?.l !== undefined, holdR: hold?.r !== undefined, hsL: handKind(-1), hsR: handKind(1), brear: look.beardRear ?? 'none', mirL: !!trueHand?.l?.mirror, mirR: !!trueHand?.r?.mirror, palmL: !!palmOut?.l, palmR: !!palmOut?.r, build, real: armsReal, round: !!roundShoulders, eas: !!elbowsAtSides, nat: armSolve === 'natural', yaw: yf ? yf.deg : undefined, byaw: yb ? yb.deg : undefined, sp: spF ? {b: spF.bDeg, SL: SL0, SR: SR0} : undefined, behindL: !!armsBehind?.l, behindR: !!armsBehind?.r, elb: !!elbowsProp, hang, walking, hideBelow, robe: look.robe, skin: look.skin, beard: look.beard, head: look.head, m: F.m, lid: F.lid, bl: F.bl, br: F.br, mo: mouthOpen, vis: viseme ?? null, bth: breath, sw: sway, bob, holy: null, ...probeInfo}} pts={{SL, SR, EL: armL.E, HL: armL.H, ER: armR.E, HR: armR.H, TL: hands.l, TR: hands.r, foot: [0, 0], hipL: [-(roundShoulders ? 100 : 90) * build, -300], hipR: [(roundShoulders ? 100 : 90) * build, -300], neck: [0, -430]}} />}</g>
      </g>
    );
  }
  return (
    <g
      transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})`}
      opacity={opacity}
    >
      {!hideBelow && life?.groundShadow !== false && !(hang > 0) && <ellipse cx={0} cy={2} rx={135 * build} ry={20} fill="#1B1208" opacity={0.18} />}
      <g transform={`translate(0 ${bob + (hangK > 0 ? hangDrop : 0)}) rotate(${sway})`} {...pt('body')}>
        <g transform={`rotate(${headTilt} 0 -430) ${lift} ${headT}`}>
          {SHOW_HALOS && look.halo && <circle cx={0} cy={HY - 20} r={172} fill={C.gold} stroke={INK} strokeWidth={6} opacity={0.95} />}
          {SHOW_HALOS && look.halo && <circle cx={0} cy={HY - 20} r={152} fill="none" stroke="#F3DE8A" strokeWidth={6} opacity={0.7} />}
          {!back && (yOn && yf ? (sheetHair ? null : <><clipPath id={`${uid}yvf`}><polygon points={hairCut(yf, yPhi, true)} /></clipPath><g clipPath={`url(#${uid}yvf)`}><g transform={`scale(${(yb ?? yf).bodyW.toFixed(3)} 1)`}>{veilBack()}</g></g></>) : veilBack())}
        </g>
        {fall && !fall.over && fallArt}
        {clothTails()}
        {sv && !jointed && !hideBelow && hangK <= 0 ? spW('feet', <g transform={`rotate(${-sway}) translate(0 ${-bob})`}><SolidLegs look={look} v={sv} uid={uid} ink={INK} build={build} footK={PP?.foot ?? 1} formed={styleCtx.shoeLook === 'formed' || styleCtx.shoeLook === 'legs'} bare={!!look.short} feet={solidFeet} /></g>) : spW('feet', jointed ? <g transform={`rotate(${-sway}) translate(${(yb ? yb.s * 12 * Math.abs(Math.sin(yb.rad)) : 0).toFixed(1)} ${-bob})`}>{feet()}</g> : hangK > 0 ? <g transform={`translate(0 ${-hangLift})`}>{feet()}</g> : strideHem || (robeStride && feetOv) ? <g transform={`rotate(${-sway}) translate(0 ${-bob})`}>{feet()}</g> : yb && (look.short || look.modern || look.kilt) ? <g transform={`translate(${(yb.s * 12 * Math.abs(Math.sin(yb.rad))).toFixed(1)} 0) scale(${(feetOv ? 1 : Math.max(0.5, Math.abs(Math.cos(yb.rad)))).toFixed(3)} 1)`}>{feet()}</g> : feet())}
        {armsBehind?.l && arm(armL, SL, -1)}
        {armsBehind?.r && arm(armR, SR, 1)}
        {yawBehindL && arm(armL, SL, -1)}
        {yawBehindR && arm(armR, SR, 1)}
        {pbBehind && <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`}>{pbBehind}</g>}
        {sv ? spW('body', <g transform={`translate(0 -430) skewX(${hemSway}) translate(0 430)`}><SolidBodyArt look={look} v={sv} uid={uid} ink={INK} out={OUT} build={build} breath={breath} contact={styleCtx.shadeLook === 'contact'} neckLen={neckLen} headX={svH ? headForward(svH) : 0} walk={solidWalk} short={!!look.short} /></g>) : clothBands && clothSkirt
          ? <g transform={`scale(${build * (yb ? yb.bodyW : 1)} ${breathScale})`}><SkirtWarp sk={clothRows ?? clothSkirt} id={`${uid}cw`}>{body()}</SkirtWarp></g>
          : spW('body', <g transform={`translate(0 -430) skewX(${hemSway}) translate(0 430) scale(${build * (yb ? yb.bodyW : 1)} ${breathScale})`}>{body()}</g>)}
        {armsBehind?.l && armsBehind.l !== 'fore' && arm(armL, SL, -1, 'upper')}
        {armsBehind?.r && armsBehind.r !== 'fore' && arm(armR, SR, 1, 'upper')}
        {(hb || yOn) && !sheetHair && !(look.head === 'headcloth' || look.head === 'mantle') && <g transform={`rotate(${headTilt} 0 -430) ${lift} ${headT}`}>{yOn && yf ? <g clipPath={`url(#${uid}yc)`}><g transform={`scale(${(yb ?? yf).bodyW.toFixed(3)} 1)`}>{veilBack()}</g></g> : veilBack()}</g>}
        {neckLen > 0 && !look.kilt && !sv && (
          <g transform={spF ? spF.chestMatrix : undefined}>
            <rect x={-26} y={-440 - neckLen} width={52} height={neckLen + 22} rx={10} fill={look.skinShade} stroke={INK} strokeWidth={7} />
            <path d={`M -78 -432 Q 0 ${-392} 78 -432`} fill={look.bishop ? "#FBF8F0" : look.robe} stroke={INK} strokeWidth={7} />
          </g>
        )}
        {/* the torn neckline (opt-in). It lies on the chest, so it is as wide as the body is drawn (`build`); on a body turned
            more than 35 degrees, and from behind, it is not drawn */}
        {look.tornNeck && !backProp && !look.kilt && !look.modern && !(yb && yb.a > 35) && !sv && (
          <g transform={spF ? spF.chestMatrix : undefined}><g transform={`scale(${(build * (yb ? yb.bodyW : 1)).toFixed(3)} 1)`}>{tornNeckArt()}</g></g>
        )}
        <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
          {!hb && !tq && look.hairStyle === 'short' && (!look.head || look.head === 'none' || look.head === 'band') && [-1, 1].map((sd) => (
            <g key={`fear${sd}`}>
              <ellipse cx={sd * (HR + 2)} cy={HY + 4} rx={16} ry={26} fill={look.skin} stroke={INK} strokeWidth={6} />
              <ellipse cx={sd * (HR + 4)} cy={HY + 4} rx={6} ry={14} fill={look.skinShade} />
            </g>
          ))}
          {yEars && yEar(yEars.far.x, yEars.far.rx, yEars.far.k)}
          {/* head */}
          <circle cx={0} cy={HY} r={HR} fill={look.skin} stroke={INK} strokeWidth={OUT} />
          <clipPath id={`${uid}head`}>
            <circle cx={0} cy={HY} r={HR - 4} />
          </clipPath>
          {/* (THE SOLID TURN: this shade lies at the picture's right edge of a head that faces us. On a head turned to the right
              it would lie down the MIDDLE of the face, through the eye: "a hard darker band", fresh eyes 2026-12-26. It goes
              out as the head turns) */}
          <path d={`M 60 ${HY - 108} A ${HR} ${HR} 0 0 1 60 ${HY + 110} Q 112 ${HY} 60 ${HY - 108} Z`} fill={look.skinShade} clipPath={`url(#${uid}head)`} opacity={svH && yf ? 1 - smooth((yf.a - 16) / 30) : undefined} />
          {(look.face?.jaw ?? 0) > 0 && !hb && !yOn && [-1, 1].map((sd) => (
            // ADULT JAW (opt-in): the round face is shaded away below the cheekbones, leaving a jaw and a chin
            <path key={`jw${sd}`} d={`M ${sd * 130} ${HY + 26} Q ${sd * 92} ${HY + 62} ${sd * 62} ${HY + 96} Q ${sd * 44} ${HY + 116} ${sd * 22} ${HY + 132} L ${sd * 132} ${HY + 132} Z`}
              fill={look.skinShade} opacity={Math.min(1, look.face!.jaw!) * (sd > 0 ? 0.5 : 0.62)} clipPath={`url(#${uid}head)`} />
          ))}
          <circle cx={0} cy={HY} r={HR} fill="none" stroke={INK} strokeWidth={OUT} />
          {!hb && tq && tqA > 0.05 && (yOn ? yawFaceEdge() : (
            // TRUE 3/4: the cheekbone and jaw on the turned side bulge past the round skull; near profile the nose breaks the silhouette
            <g>
              {physEyes ? (
                // physical mode (owner 2026-12-11, Forgive v5: "the face line is weird"): the old cheek bulge ended ~20 units OUTSIDE
                // the skull circle, so the jaw stepped in to the chin and the skull outline showed through the cheek as a second line.
                // Here the bulge leaves the circle at the temple and lands back ON the circle at the jaw, and its skin fill covers
                // the skull outline underneath — one continuous cheek-to-chin contour.
                <>
                  <path d={`M ${tqS * Math.sqrt(HR * HR - 36)} ${HY - 6} Q ${tqS * (HR + 12 * tqA)} ${HY + 36} ${tqS * Math.sqrt(HR * HR - 88 * 88)} ${HY + 88} L ${tqS * (Math.sqrt(HR * HR - 88 * 88) - 14)} ${HY + 80} L ${tqS * (HR - 14)} ${HY - 4} Z`} fill={look.skin} />
                  <path d={`M ${tqS * Math.sqrt(HR * HR - 36)} ${HY - 6} Q ${tqS * (HR + 12 * tqA)} ${HY + 36} ${tqS * Math.sqrt(HR * HR - 88 * 88)} ${HY + 88}`} fill="none" stroke={INK} strokeWidth={OUT} strokeLinecap="round" />
                </>
              ) : (<>
              <path d={`M ${tqS * (HR - 3)} ${HY - 6} Q ${tqS * (HR + 10 * tqA)} ${HY + 34} ${tqS * (HR - 14)} ${HY + 84} L ${tqS * (HR - 30)} ${HY + 60} Z`} fill={look.skin} />
              <path d={`M ${tqS * (HR - 3)} ${HY - 6} Q ${tqS * (HR + 10 * tqA)} ${HY + 34} ${tqS * (HR - 14)} ${HY + 84}`} fill="none" stroke={INK} strokeWidth={OUT} strokeLinecap="round" />
              </>)}
              {tqProfile > 0.02 && (
                <path d={`M ${tqS * (HR - 4)} ${HY + 4} L ${tqS * (HR + 24 * tqProfile)} ${HY + 34} Q ${tqS * (HR + 20 * tqProfile)} ${HY + 44} ${tqS * (HR - 6)} ${HY + 44}`} fill={look.skin} stroke={INK} strokeWidth={OUT * 0.85} strokeLinejoin="round" />
              )}
              {(look.hairStyle === 'short' || look.hairStyle === 'baldSides') && (!look.head || look.head === 'none' || look.head === 'band') && (
                <g>
                  <ellipse cx={-tqS * HR * (1 - 0.62 * tqA)} cy={HY + 10} rx={15 + 3 * tqA} ry={26} fill={look.skin} stroke={INK} strokeWidth={6} />
                  <path d={`M ${-tqS * HR * (1 - 0.62 * tqA) + tqS * 4} ${HY - 4} Q ${-tqS * HR * (1 - 0.62 * tqA) - tqS * 6} ${HY + 10} ${-tqS * HR * (1 - 0.62 * tqA) + tqS * 4} ${HY + 26}`} fill="none" stroke={look.skinShade} strokeWidth={6} strokeLinecap="round" />
                </g>
              )}
            </g>
          ))}
          {yProf && <clipPath id={`${uid}yfc`}><circle cx={0} cy={HY} r={HR - 3} /><path d={yProf.fill} /></clipPath>}
          {yfeUrl && yf && <clipPath id={`${uid}yfe`}><circle cx={-yf.s * (yPhi === 84 ? 12 : 22) * smooth((yf.a - 8) / 20)} cy={HY} r={HR - 3} transform={`scale(${(1 / yf.faceGx).toFixed(4)} 1) translate(${(-yf.faceTx).toFixed(2)} ${-pitch * 24})`} /></clipPath>}
          {!hb && (<>
          {F.x && (F.x.foreheadH || F.x.foreheadC) ? <g clipPath={yProf ? `url(#${uid}yfc)` : undefined}><g transform={faceTr}>{skinLines(F.x, 'forehead')}</g></g> : null}
          {browsUnder && <g clipPath={`url(#${uid}head)`}><g transform={faceTr}>{cheeksArt()}{F.x && (F.x.glabella || F.x.noseWrinkle) ? skinLines(F.x, 'mid') : null}{browsArt()}</g></g>}
          {tq && tqA > 0.3 && !physEyes && (look.hairStyle === 'short' || look.hairStyle === 'baldSides') ? (
            // 3/4: the temple hair on the FACE side turns out of view (it would collide with the nose and cheek)
            <>
              <clipPath id={`${uid}tqh`}><rect x={tqS > 0 ? -400 : -(HR + 20) + 90 * tqA} y={HY - 400} width={400 + HR + 20 - 90 * tqA} height={800} /></clipPath>
              <g clipPath={`url(#${uid}tqh)`}>{hairFront()}</g>
            </>
          ) : yf && yFH ? (<>
            {/* (THE SOLID TURN: over the forehead the front drawing of the hair, or of a head cloth, stays ON the skull and ends
                inside the skull's own outline. A flap of it stood out past the forehead with a square end: "like a cap peak",
                fresh eyes 2026-12-26, on Christ. A fan that is tight at the forehead and wide over the crown; from 40 degrees on) */}
            {svH && <clipPath id={`${uid}yfs`}><rect x={yf.s > 0 ? -3000 : -2} y={-3000} width={3002} height={6000} /><rect x={-3000} y={HY - 30} width={6000} height={3000} /><polygon points={(() => { const pts = [`0,${HY}`]; for (let ph = -30; ph <= 100; ph += 5) { const r = HR - 1 + 27 * smooth((ph - 55) / 40) + 300 * (1 - smooth((yf.a - 40) / 8)); pts.push(`${(yf.s * r * Math.cos((ph * Math.PI) / 180)).toFixed(1)},${(HY - r * Math.sin((ph * Math.PI) / 180)).toFixed(1)}`); } return pts.join(' '); })()} /></clipPath>}
            <clipPath id={`${uid}yfh`} clipPath={svH ? `url(#${uid}yfs)` : undefined}><polygon points={yFH.clip} /></clipPath>
            {yFHs && <clipPath id={`${uid}yfw`}><rect x={yf.s > 0 ? -3000 : -yFHs.wipe} y={-3000} width={3000 + yFHs.wipe} height={6000} /></clipPath>}
            {yFHs && <clipPath id={`${uid}yfb`}><rect x={yf.s > 0 ? -16 : -3000} y={HY - 60} width={3016} height={3000} /><circle cx={yf.s * yFHs.topC} cy={HY} r={yFHs.topR} /><circle cx={0} cy={HY} r={yFHs.backR} /></clipPath>}
            <g clipPath={yFHs ? `url(#${uid}yfb)` : undefined}><g clipPath={yFHs ? `url(#${uid}yfw)` : undefined}><g clipPath={`url(#${uid}yfh)`}>{hairFront()}</g></g></g>
            {yFHink && yFH.line && <path d={yFH.line} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={yFH.on} clipPath={`url(#${uid}head)`} />}
          </>) : hairFront()}
          {yf && yf.a > 40 && <clipPath id={`${uid}ybd`}><polygon points={(() => { const c = (HR + 30) + (Math.abs(yf.faceTx) - 20 - (HR + 30)) * Math.min(1, (yf.a - 40) / 35); const P = (x: number, y: number) => `${(yf.s * x).toFixed(1)},${y}`; return [P(-900, -2400), P(c, -2400), P(c, HY + 56), P(900, HY + 56), P(900, 900), P(-900, 900)].join(' '); })()} /></clipPath>}
          {/* a turned beard never sticks out past the cheek: above the jaw, on the face side, it stays inside the head (and the profile) */}
          {yf && yf.a > 10 && <clipPath id={`${uid}ybh`}><circle cx={0} cy={HY} r={HR + 1 + 34 * (1 - Math.min(1, Math.max(0, (yf.a - 10) / (yTrim ? 3 : 20))))} />{yProf && (!yTrim || yf.a > 30) && <path d={yProf.fill} />}{yBeardCut ? <path d={yBeardCut.clip} /> : yTrim ? null : <polygon points={`${-900 * yf.s},${HY + 66} ${56 * yf.s},${HY + 66} ${136 * yf.s},${HY + 136} ${900 * yf.s},${HY + 136} ${900 * yf.s},2000 ${-900 * yf.s},2000`} />}<rect x={yf.s > 0 ? -900 : -30} y={-2400} width={930} height={3000} /></clipPath>}
          {pbClips}{pbInk}
          <g clipPath={pb ? `url(#${uid}ybo)` : undefined}>
          {yBeardCut && <>
            <clipPath id={`${uid}ybb`}><polygon points={yBeardCut.band} /></clipPath>
            <filter id={`${uid}ybf`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.106  0 0 0 0 0.086  0 0 0 0 0.067  0 0 0 1 0" /></filter>
            <g clipPath={`url(#${uid}ybb)`}><g filter={`url(#${uid}ybf)`}><g clipPath={yf && yf.a > 40 ? `url(#${uid}ybd)` : undefined}><g transform={yf && yf.a > 40 ? `translate(${yf.beardPivot.toFixed(1)} ${(yJaw * 7 * yf.p).toFixed(2)}) scale(${yf.beardK.toFixed(3)} 1) translate(${(-yf.beardPivot).toFixed(1)} 0)` : undefined}><g transform={look.face?.clean ? `rotate(${beardSway} 0 -452)` : tq ? `translate(${turn * 30} 0) translate(${turn * 30} ${HY}) scale(${1 - 0.14 * tqA} 1) translate(${-turn * 30} ${-HY}) rotate(${beardSway} 0 -452)` : `translate(${turn * 16} 0) rotate(${beardSway} 0 -452)`}>{beard()}</g></g></g></g></g>
          </>}
          {(!yf || yf.beardOn) && <g clipPath={yf && yf.a > 10 ? `url(#${uid}ybh)` : undefined}><g clipPath={yf && yf.a > 40 ? `url(#${uid}ybd)` : undefined}><g transform={yf && yf.a > 40 ? `translate(${yf.beardPivot.toFixed(1)} ${(yJaw * 7 * yf.p).toFixed(2)}) scale(${yf.beardK.toFixed(3)} 1) translate(${(-yf.beardPivot).toFixed(1)} 0)` : undefined}><g transform={look.face?.clean ? `rotate(${beardSway} 0 -452)` : tq ? `translate(${turn * 30} 0) translate(${turn * 30} ${HY}) scale(${1 - 0.14 * tqA} 1) translate(${-turn * 30} ${-HY}) rotate(${beardSway} 0 -452)` : `translate(${turn * 16} 0) rotate(${beardSway} 0 -452)`}>{beard()}</g></g></g></g>}
          </g>
          {pbFill}
          <g clipPath={yProf ? `url(#${uid}yfc)` : undefined}><g transform={faceTr}>
          {/* cheeks */}
          {!browsUnder && (yfeUrl ? <g clipPath={yfeUrl}>{cheeksArt()}</g> : cheeksArt())}
          {F.x && faceFolds(F.x)}
          {!browsUnder && F.x && (F.x.glabella || F.x.noseWrinkle) ? skinLines(F.x, 'mid') : null}
          {/* (THE SOLID TURN: in a side view the mouth and the moustache are at the FRONT edge of the face, and the half on the far
              side is out of sight. They stayed a full front drawing a hand's width behind the lips: "stuck on the side of the face") */}
          <g transform={svH && yf && yf.a > 58 ? `translate(${((yf.s * 23 * smooth((yf.a - 58) / 27)) / yf.faceGx).toFixed(2)} 0)` : undefined}>
          {look.face?.clean ? (<>{cleanLip()}{cleanStache()}{mouth()}</>) : (<>{mouth()}{mustache()}</>)}
          </g>
          {physEyes ? (<g clipPath={yfeUrl}>
            {eyeVis(-1) && <g transform={physEyeT(-1)}>{eye(-46, -1)}</g>}
            {eyeVis(1) && <g transform={physEyeT(1)}>{eye(46, 1)}</g>}
          </g>) : (<>
          <g transform={tq ? (turn > 0 ? `translate(-46 ${HY}) scale(${1 - 0.46 * tqA} ${1 - 0.08 * tqA}) translate(46 ${-HY})` : `translate(-46 ${HY}) scale(${1 + 0.04 * tqA}) translate(46 ${-HY})`) : turn > 0.15 ? `translate(-50 ${HY}) scale(${1 - 0.2 * turn}) translate(50 ${-HY})` : ''}>{eye(-46, -1)}</g>
          <g transform={tq ? (turn < 0 ? `translate(46 ${HY}) scale(${1 - 0.46 * tqA} ${1 - 0.08 * tqA}) translate(-46 ${-HY})` : `translate(46 ${HY}) scale(${1 + 0.04 * tqA}) translate(-46 ${-HY})`) : turn < -0.15 ? `translate(50 ${HY}) scale(${1 + 0.2 * turn}) translate(-50 ${-HY})` : ''}>{eye(46, 1)}</g>
          </>)}
          {/* nose */}
          <g opacity={yf ? yf.noseIn : undefined}><NoseLift dy={F.x?.noseWrinkle ? -4 * F.x.noseWrinkle : 0}>
          {tq && tqA > 0.12 && faceStyle !== 'classic' ? (
            // 3/4 nose: the bridge line on the far side and the tip pointing toward the turned side, plus one nostril
            <g>
              <path d={`M ${-tqS * 4} ${HY - 4} Q ${tqS * 20 * tqA} ${HY + 22} ${tqS * 18 * tqA} ${HY + 36} Q ${tqS * 6} ${HY + 44} ${-tqS * 10} ${HY + 38}`} fill="none" stroke={look.skinShade} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
              <ellipse cx={tqS * 2} cy={HY + 38} rx={5} ry={3.5} fill={look.skinShade} opacity={0.9} />
            </g>
          ) : faceStyle === 'classic' ? (
            <path d={`M 4 ${HY + 18} Q 18 ${HY + 40} 2 ${HY + 46}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeOpacity={0.7} />
          ) : (
            (() => {
              const n = look.face?.nose ?? 'dot';
              if (n === 'long') return <path d={`M 2 ${HY + 2} Q 8 ${HY + 24} 4 ${HY + 38} Q -4 ${HY + 42} -8 ${HY + 36}`} fill="none" stroke={look.skinShade} strokeWidth={6} strokeLinecap="round" />;
              if (n === 'hook') return <path d={`M 0 ${HY + 4} Q 16 ${HY + 26} 6 ${HY + 40} Q -2 ${HY + 42} -6 ${HY + 36}`} fill="none" stroke={look.skinShade} strokeWidth={7} strokeLinecap="round" />;
              if (n === 'button') return <ellipse cx={0} cy={HY + 32} rx={13} ry={10} fill={look.skinShade} opacity={0.95} />;
              return <ellipse cx={0} cy={HY + 32} rx={9} ry={7} fill={look.skinShade} opacity={0.9} />;
            })()
          )}
          </NoseLift></g>
          {look.face?.lines && <path d={`M -44 ${HY - 78} Q 0 ${HY - 88} 44 ${HY - 78} M -32 ${HY - 66} Q 0 ${HY - 74} 32 ${HY - 66}`} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />}
          {look.face?.age !== undefined && (() => {
            // AGEING LINES BY AGE (Ultra T11, opt-in `face.age` in years): soft skin-shade marks that come in gradually -
            // forehead lines from ~45, a rest line between the brows from ~58, the fold from the nose wing from ~42, the under-eye
            // crease from ~50. They sit in the face group, so they turn and tilt with the head. Never dark, never a scar.
            const a = look.face!.age!, r = (from: number, span: number) => Math.max(0, Math.min(1, (a - from) / span));
            const fh = look.face?.lines ? 0 : r(45, 25), gl = r(58, 20), nf = r(42, 30), ue = r(50, 25);
            const sh = look.skinShade, hasM = look.beard !== undefined && look.beard !== 'none';
            return <g fill="none" stroke={sh} strokeLinecap="round">
              {fh > 0.02 && <path d={`M -40 ${HY - 78} Q 0 ${HY - 87} 40 ${HY - 78} M -30 ${HY - 66} Q 0 ${HY - 73} 30 ${HY - 66}`} strokeWidth={3.2} opacity={0.6 * fh} />}
              {a >= 66 && !look.face?.lines && <path d={`M -34 ${HY - 90} Q 0 ${HY - 98} 34 ${HY - 90}`} strokeWidth={3} opacity={0.5 * r(66, 14)} />}
              {gl > 0.02 && <path d={`M -6 ${HY - 50} q -2 8 0 15`} strokeWidth={3} opacity={0.5 * gl} />}
              {nf > 0.02 && [-1, 1].filter(eyeVis).map((sd) => <path key={`anf${sd}`} d={`M ${sd * 22} ${HY + 34} Q ${sd * 34} ${HY + 44} ${sd * (hasM ? 36 : 38)} ${HY + (hasM ? 54 : 66)}`} strokeWidth={3} opacity={0.5 * nf} />)}
              {ue > 0.02 && [-1, 1].filter(eyeVis).map((sd) => { const ex = sd * (look.face?.eyeGap ?? 50); return <path key={`aue${sd}`} d={`M ${ex - 20} ${HY + 27} Q ${ex + sd * 2} ${HY + 36} ${ex + 22} ${HY + 26}`} strokeWidth={3} opacity={0.45 * ue} />; })}
            </g>;
          })()}
          {look.face?.hollow && !look.face?.hollowSoft && [-1, 1].map((sd) => <path key={`hc${sd}`} d={`M ${sd * 84} ${HY + 14} Q ${sd * 70} ${HY + 44} ${sd * 80} ${HY + 72}`} fill="none" stroke={look.skinShade} strokeWidth={7} strokeLinecap="round" />)}
          {look.face?.hollow && look.face?.hollowSoft && [-1, 1].map((sd) => <ellipse key={`hs${sd}`} cx={sd * 74} cy={HY + 44} rx={16} ry={30} fill={look.skinShade} opacity={0.38} style={{filter: 'blur(7px)'}} />)}
          {!browsUnder && browsArt()}
          {knit > 0.02 && <path d={`M -7 ${HY - 64} Q -9 ${HY - 56} -7 ${HY - 48} M 7 ${HY - 64} Q 9 ${HY - 56} 7 ${HY - 48}`} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" opacity={knit * 0.55} />}
          {/* turned past the far eye: tears, flush and sweat on the hidden side of the face are not drawn (Ultra T11) */}
          {yf && yf.a > 48 && yf.a < 132 ? <><clipPath id={`${uid}yfx`}><rect x={yf.s < 0 ? -20 : -400} y={HY - 300} width={420} height={600} /></clipPath><g clipPath={`url(#${uid}yfx)`}>{faceExtras}</g></> : faceExtras}
          </g></g>
          </>)}
          {yOn && yf ? (<>
            {yCloth && yf.a < 160 && <g clipPath={`url(#${uid}yfh)`}>{headwear()}</g>}
            <clipPath id={`${uid}yc`}><polygon points={yCut()} /></clipPath>
            <clipPath id={`${uid}ycc`}><polygon points={hairCut(yf, yPhi, false, true)} /></clipPath>
            {/* the ink line along the cut: the same art once more, all ink, cut 5 units further toward the face */}
            <clipPath id={`${uid}ycg`}><polygon points={yCut(5)} /></clipPath>
            {/* `yawStyle="clean"`: AN INKED COPY IS DRAWN ONLY IN THE BAND WHERE IT IS MEANT TO SHOW (between the cut and the cut
                grown by 5 units). An ink filter turns every pixel of its layer into ink, and the last pixel row of that layer
                can come out half covered: a one-pixel ink line under a hand, across a belt or beside a head, wherever the
                clip lets it through (found with a search for one-pixel rows on the proof page; the first pass has it too). */}
            {yClean && <clipPath id={`${uid}ycb`}><path clipRule="evenodd" d={`M ${yCut(5)} Z M ${yCut()} Z`} /></clipPath>}
            <filter id={`${uid}yink`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.106  0 0 0 0 0.086  0 0 0 0 0.067  0 0 0 1 0" /></filter>
            {yf.a > 6 && <g clipPath={`url(#${uid}${yClean ? 'ycb' : 'ycg'})`}><g filter={`url(#${uid}yink)`}>{backHeadArt(false)}</g></g>}
            <g clipPath={`url(#${uid}yc)`}>{backHeadArt(false)}</g>
            {yEars && (<>
              {/* the near ear comes round from behind the head: at first only the part outside the head shows */}
              <clipPath id={`${uid}yer`}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 2000 H -3000 Z M ${yf.s * yEars.near.reveal * 110 + HR + OUT / 2} ${HY} a ${HR + OUT / 2} ${HR + OUT / 2} 0 1 0 ${-(2 * HR + OUT)} 0 a ${HR + OUT / 2} ${HR + OUT / 2} 0 1 0 ${2 * HR + OUT} 0 Z`} /></clipPath>
              <g clipPath={yEars.near.reveal < 0.995 ? `url(#${uid}yer)` : undefined}>{yEar(yEars.near.x, yEars.near.rx, yEars.near.k)}</g>
            </>)}
            {!yCloth && headwear()}
          </>) : (<>
            {hb && backHeadArt(true)}
            {!(hb && (look.head === 'headcloth' || look.head === 'mantle')) && headwear()}
          </>)}
          {probe && <RigProbeMarks rid={uid} part="head" info={{back, lx: gazeSide, ly: gazeUpDown, gaze: styleCtx.gazeLook, bk: blink, ex: gazeSide + sacX, ey: gazeUpDown + sacY, dt: [sacX, sacY], lids: eyeSeen}} pts={{c: [0, HY], r: [HR, HY], t: [0, HY - HR], b: [0, HY + HR]}} />}
        </g>
        {fall && !fall.over && hairBall && sv && Math.abs(sv.s) > 0.8 && <>
          {/* seen from the SIDE the hair on the back is one mass with the hair on the skull: inside the skull's round, below the
              height where the hair leaves it, the sheet's colour covers the skull's lower line (no line between the two).
              It comes in between 53 and 56 degrees, where nobody is held: half-way it is a see-through patch */}
          <clipPath id={`${uid}yfr`}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 3000 H -3000 Z M ${hairBall.cx - hairBall.rx + 0.6 * OUT} ${hairBall.cy} a ${hairBall.rx - 0.6 * OUT} ${hairBall.ry - 0.6 * OUT} 0 1 0 ${2 * (hairBall.rx - 0.6 * OUT)} 0 a ${hairBall.rx - 0.6 * OUT} ${hairBall.ry - 0.6 * OUT} 0 1 0 ${-2 * (hairBall.rx - 0.6 * OUT)} 0 Z`} /></clipPath>
          <clipPath id={`${uid}ysn`}><ellipse cx={hairBall.cx} cy={hairBall.cy} rx={hairBall.rx + OUT / 2 + 1} ry={hairBall.ry + OUT / 2 + 1} /></clipPath>
          {/* (only behind the neck: further forward the sheet lies behind the cheek and the jaw, and must not be painted over them) */}
          <clipPath id={`${uid}ysm`}><rect x={sv.s < 0 ? 18 : -3000} y={fall.y0} width={2982} height={3000} /></clipPath>
          {/* ... and it LIES ON the nape and the upper back: from about 70 degrees on, the part of the sheet behind the neck is
              drawn over the body too (below the skull's round), as it is from 91 degrees on. It comes in between 64 and 70
              degrees, a range nobody is held in */}
          <clipPath id={`${uid}yso`}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 3000 H -3000 Z M ${hairBall.cx - hairBall.rx - OUT / 2} ${hairBall.cy} a ${hairBall.rx + OUT / 2} ${hairBall.ry + OUT / 2} 0 1 0 ${2 * hairBall.rx + OUT} 0 a ${hairBall.rx + OUT / 2} ${hairBall.ry + OUT / 2} 0 1 0 ${-(2 * hairBall.rx + OUT)} 0 Z`} /></clipPath>
          {Math.abs(sv.s) > 0.9 && <g clipPath={`url(#${uid}yso)`} opacity={smooth((Math.abs(sv.s) - 0.9) / 0.04)}><g clipPath={`url(#${uid}ysm)`}>{fallArt}</g></g>}
          <g clipPath={`url(#${uid}ysn)`} opacity={smooth((Math.abs(sv.s) - 0.8) / 0.03)}><g clipPath={`url(#${uid}ysm)`}><path d={fall.d} fill={look.hair ?? (look.hairStyle === 'womanLong' ? '#2b1d14' : '#3a2a1e')} /><g clipPath={`url(#${uid}yfr)`}><path d={fall.edgeL} fill="none" stroke={INK} strokeWidth={OUT} strokeLinecap="round" strokeLinejoin="round" /></g></g></g>
        </>}
        {fall && fall.over && hairBall && <>
          {/* seen from behind the hair falls FROM the skull: its outline begins at the skull's outline, and inside the skull's
              round there is no line between the two (the sheet's colour alone covers the skull's lower line) */}
          <clipPath id={`${uid}yfo`}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 3000 H -3000 Z M ${hairBall.cx - hairBall.rx - OUT / 2} ${hairBall.cy} a ${hairBall.rx + OUT / 2} ${hairBall.ry + OUT / 2} 0 1 0 ${2 * hairBall.rx + OUT} 0 a ${hairBall.rx + OUT / 2} ${hairBall.ry + OUT / 2} 0 1 0 ${-(2 * hairBall.rx + OUT)} 0 Z`} /></clipPath>
          {/* (the hair's own side line is drawn again on the skull's rim only, or the colour below would leave a hole in the outline there) */}
          <clipPath id={`${uid}yfr`}><path clipRule="evenodd" d={`M -3000 -3000 H 3000 V 3000 H -3000 Z M ${hairBall.cx - hairBall.rx + 0.6 * OUT} ${hairBall.cy} a ${hairBall.rx - 0.6 * OUT} ${hairBall.ry - 0.6 * OUT} 0 1 0 ${2 * (hairBall.rx - 0.6 * OUT)} 0 a ${hairBall.rx - 0.6 * OUT} ${hairBall.ry - 0.6 * OUT} 0 1 0 ${-2 * (hairBall.rx - 0.6 * OUT)} 0 Z`} /></clipPath>
          <clipPath id={`${uid}yfi`}><ellipse cx={hairBall.cx} cy={hairBall.cy} rx={hairBall.rx + OUT / 2 + 1} ry={hairBall.ry + OUT / 2 + 1} /></clipPath>
          <clipPath id={`${uid}yfl`}><rect x={-3000} y={fall.y0} width={6000} height={3000} /></clipPath>
          <g clipPath={`url(#${uid}yfo)`}>{fallArt}</g>
          <g clipPath={`url(#${uid}yfi)`}><g clipPath={`url(#${uid}yfl)`}><path d={fall.d} fill={look.hair ?? (look.hairStyle === 'womanLong' ? '#2b1d14' : '#3a2a1e')} /><g clipPath={`url(#${uid}yfr)`}><path d={`${fall.edgeL} ${fall.edgeR}`} fill="none" stroke={INK} strokeWidth={OUT} strokeLinecap="round" strokeLinejoin="round" /></g></g></g>
        </>}
        {(() => {
          // AUTO beard layering (owner 2026-12-03): long beards fall in front of resting arms; raised hands in front of the chest stay on top.
          if (layer === 'body') return null;
          const hasBeard = !hb && !(yf && yf.a > 25) && !!look.beard && look.beard !== 'none' && beardOverArms !== false;
          const inFront = (A: {H: Pt}) => beardOverArms !== true && A.H[1] < -290 && Math.abs(A.H[0]) < 200;
          const front0 = armsBehind ? [[armL, SL, -1], [armR, SR, 1]].filter(([, , sd]) => { const bh = sd === -1 ? armsBehind.l : armsBehind.r; return !bh || bh === 'fore'; }) : [[armL, SL, -1], [armR, SR, 1]];
          // a far arm that is going behind the body stays in this list while its front copy is still being wiped away
          const front = yf ? front0.filter(([, , sd]) => { const ya = sd === -1 ? yaL : yaR; return !ya || !ya.behind || ya.wipe < 0.995; }) : front0;
          const under = hasBeard ? front.filter(([A]) => !inFront(A as {H: Pt})) : [];
          const over = hasBeard ? front.filter(([A]) => inFront(A as {H: Pt})) : front;
          const draw = (list: unknown[][]) => list.map(([A, S, sd]) => {
            if ((sd === -1 ? armsBehind?.l : armsBehind?.r) === 'fore') {
              const id = `${uid}fo${sd === -1 ? 'l' : 'r'}`;
              // the front copy ends at the elbow, along the robe's own edge, so its inner line runs into the robe's side line (a mask,
              // not a clip: a clip cuts ink and colour one by one and leaves a hairline)
              const ey = (A as {E: Pt}).E[1], s1 = sd as number, ed = s1 * (122 * build - 4), far = s1 * 900;
              return <g key={`fo${sd}`}><mask id={id} maskUnits="userSpaceOnUse" x={-900} y={-1400} width={1800} height={2000}><path d={`M ${-far} -1400 L ${far} -1400 L ${far} ${ey + 6} L ${ed} ${ey + 6} L ${ed} ${ey + 3} L ${-far} ${ey + 3} Z`} fill="#fff" /></mask><g mask={`url(#${id})`}>{arm(A as {E: Pt; H: Pt}, S as Pt, sd as number)}</g></g>;
            }
            const ya = yf ? (sd === -1 ? yaL : yaR) : null;
            if (!ya || !ya.behind) return arm(A as {E: Pt; H: Pt}, S as Pt, sd as number);
            const cid = `${uid}yaw${sd === -1 ? 'l' : 'r'}`;
            // `yawStyle="clean"`: the cut edge gets its ink line (the same arm in ink, cut 7 units further in, underneath),
            // so the few degrees in which the far arm goes behind the body are a drawn edge too, never a slice
            // (only the 8 units at the cut: the rest of this copy is under the front copy, and the last pixel row of an ink
            // filter's layer would show as a hairline across the body and out into the background)
            // THE SOLID TURN: the cut runs along the body's OWN side line, moved in or out, so a half-way arm reads as an arm partly
            // behind the body. (A straight upright cut went through the sleeve and the fingers like a knife: at 5, 8, 160 and 165
            // degrees, on every person. Independent review of stage 7.) It also happens in fewer degrees: about 8 to 11.5 and 152 to 158.
            const sgE = ya.keep[0] > -2999 ? 1 : -1;
            const cutBy = svGeo ? ((): ((d: number) => string) => {
              const E0 = (sgE > 0 ? svGeo.right : svGeo.left), xAt = (y: number) => { if (y <= E0[0][1]) return E0[0][0]; for (let i = 1; i < E0.length; i++) if (y <= E0[i][1]) return E0[i - 1][0] + ((E0[i][0] - E0[i - 1][0]) * (y - E0[i - 1][1])) / (E0[i][1] - E0[i - 1][1] || 1); return E0[E0.length - 1][0]; };
              const inMost = Math.max(...[S as Pt, (A as {E: Pt}).E, (A as {H: Pt}).H].map((q) => (xAt(q[1]) - q[0]) * sgE)) + 72;
              const k = Math.max(0, Math.min(1, (ya.wipe - 0.65) / 0.35)), dIn = Math.max(0, inMost) * (1 - k);
              if (k <= 0) return () => '';   // not on its way yet: the whole arm is in front
              return (d: number) => `M ${sgE * 3000} -3000 L ${(E0[0][0] - sgE * (dIn + d)).toFixed(1)} -3000 ${E0.map((q) => `L ${(q[0] - sgE * (dIn + d)).toFixed(1)} ${q[1].toFixed(1)}`).join(' ')} L ${(E0[E0.length - 1][0] - sgE * (dIn + d)).toFixed(1)} 3000 L ${sgE * 3000} 3000 Z`;
            })() : null;
            if (cutBy && !cutBy(0)) return arm(A as {E: Pt; H: Pt}, S as Pt, sd as number);
            const ink = yClean ? (ya.keep[0] > -2999 ? [ya.keep[0] - 7, ya.keep[0] + 1] : [ya.keep[1] - 1, ya.keep[1] + 7]) : null;
            return (
              <g key={`yw${sd as number}`}>
                {ink && <>
                  <clipPath id={`${cid}i`}>{cutBy ? <path clipRule="evenodd" d={`${cutBy(7)} ${cutBy(-1)}`} /> : <rect x={ink[0]} y={-3000} width={ink[1] - ink[0]} height={6000} />}</clipPath>
                  <filter id={`${cid}f`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.106  0 0 0 0 0.086  0 0 0 0 0.067  0 0 0 1 0" /></filter>
                  <g clipPath={`url(#${cid}i)`}><g filter={`url(#${cid}f)`}>{arm(A as {E: Pt; H: Pt}, S as Pt, sd as number)}</g></g>
                </>}
                <clipPath id={cid}>{cutBy ? <path d={cutBy(0)} /> : <rect x={ya.keep[0]} y={-3000} width={ya.keep[1] - ya.keep[0]} height={6000} />}</clipPath>
                <g clipPath={`url(#${cid})`}>{arm(A as {E: Pt; H: Pt}, S as Pt, sd as number)}</g>
              </g>
            );
          });
          return (
            <>
              {draw(under)}
              {hasBeard && under.length > 0 && (
                <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
                  <clipPath id={`${uid}bchin`}><rect x={-700} y={HY + HR - 12} width={1400} height={1400} /></clipPath>
                  <g clipPath={`url(#${uid}bchin)`}><g transform={look.face?.clean ? `rotate(${beardSway} 0 -452)` : `translate(${turn * 16} 0) rotate(${beardSway} 0 -452)`}>{beard()}</g></g>
                </g>
              )}
              {draw(over)}
              {spNaz()}
            </>
          );
        })()}
        {look.prayerRope && (pose === 'praying' ? prayerRope([0, -345]) : hold?.l === undefined && armL.H[1] > -330 ? prayerRope(armL.H) : null)}
        {extra && extra({l: armL.H, r: armR.H})}
        {probe && <RigProbeMarks rid={uid} part="rig" info={{seed, x, y, scale, flip, back, turn, pitch, tilt, pose, layer, hands: !!handsProp, big, holdL: hold?.l !== undefined, holdR: hold?.r !== undefined, hsL: handKind(-1), hsR: handKind(1), brear: look.beardRear ?? 'none', mirL: !!trueHand?.l?.mirror, mirR: !!trueHand?.r?.mirror, palmL: !!palmOut?.l, palmR: !!palmOut?.r, build, real: armsReal, round: !!roundShoulders, eas: !!elbowsAtSides, nat: armSolve === 'natural', yaw: yf ? yf.deg : undefined, byaw: yb ? yb.deg : undefined, sp: spF ? {b: spF.bDeg, SL: SL0, SR: SR0} : undefined, behindL: !!armsBehind?.l, behindR: !!armsBehind?.r, elb: !!elbowsProp, hang, walking, hideBelow, robe: look.robe, skin: look.skin, beard: look.beard, head: look.head, m: F.m, lid: F.lid, bl: F.bl, br: F.br, mo: mouthOpen, vis: viseme ?? null, bth: breath, sw: sway, bob, holy: null, ...probeInfo}} pts={{SL, SR, EL: armL.E, HL: armL.H, ER: armR.E, HR: armR.H, TL: hands.l, TR: hands.r, foot: [0, 0], hipL: [-(roundShoulders ? 100 : 90) * build, -300], hipR: [(roundShoulders ? 100 : 90) * build, -300], neck: [0, -430]}} />}
        {yOn && yf ? (yCloth && <>{yf.a < 160 && frontDrape(`${uid}yfh`)}{yf.a > 6 && (yClean ? backDrape(`${uid}ycb`, `${uid}yink`) : <g filter={`url(#${uid}yink)`}>{backDrape(`${uid}ycg`)}</g>)}{backDrape(`${uid}yc`)}</>) : (<>
        {hb && (look.head === 'headcloth' || look.head === 'mantle') && backDrape()}
        {!hb && (look.head === 'headcloth' || look.head === 'mantle') && frontDrape()}
        </>)}
        {look.ashes && (
          <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>{ashesArt()}</g>
        )}
        {look.tefillin && !hb && !(yf && yf.a > 55) && (
          // head tefillin: a small black leather box above the hairline, held by a strap round the head
          <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
            <path d={`M ${-HR + 2} ${HY - 52} Q 0 ${HY - 112} ${HR - 2} ${HY - 52}`} fill="none" stroke="#141214" strokeWidth={7} />
            <rect x={-15} y={HY - 120} width={30} height={28} rx={3} fill="#1A1718" stroke={INK} strokeWidth={4} />
            <path d="M -9 -652 L 9 -652" stroke="#4A4448" strokeWidth={3} />
          </g>
        )}
        {(look.helm === 'roman' || look.helm === 'romanCrest') && (
          // 1st-c. Roman iron helmet (Imperial-Gallic type): bowl, brass-trimmed brow ridge, neck-guard flanges, hinged cheek pieces
          <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
            {look.helm === 'romanCrest' && (
              // centurion: a TRANSVERSE crest (side to side) of red horsehair
              <g>
                <path d="M -190 -742 Q -160 -858 0 -868 Q 160 -858 190 -742 Q 100 -766 0 -768 Q -100 -766 -190 -742 Z" fill="#B0262A" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
                {[-150, -100, -50, 0, 50, 100, 150].map((x) => <path key={x} d={`M ${x * 0.85} -770 Q ${x * 0.95} -812 ${x} -${850 - Math.abs(x) * 0.5}`} fill="none" stroke="#7A161A" strokeWidth={4} strokeLinecap="round" />)}
                <rect x={-14} y={-772} width={28} height={26} fill="#C9A24A" stroke={INK} strokeWidth={4} />
              </g>
            )}
            {[-1, 1].map((sd) => <path key={`ng${sd}`} d={`M ${sd * 118} -612 L ${sd * 176} -596 Q ${sd * 180} -580 ${sd * 166} -574 L ${sd * 120} -586 Z`} fill={MAIL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
            <path d="M -130 -604 Q -128 -744 0 -756 Q 128 -744 130 -604 Q 0 -632 -130 -604 Z" fill={MAIL} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 30 -752 Q 124 -730 130 -604 L 96 -612 Q 92 -712 22 -744 Z" fill={MAIL_D} opacity={0.55} />
            <path d="M -70 -726 Q -30 -748 10 -750" fill="none" stroke="#D6DCE0" strokeWidth={6} strokeLinecap="round" />
            <path d="M -128 -646 Q 0 -680 128 -646" fill="none" stroke="#C9A24A" strokeWidth={9} />
            <path d="M -132 -616 Q 0 -646 132 -616 L 130 -598 Q 0 -626 -130 -598 Z" fill="#6E747A" stroke={INK} strokeWidth={5} />
            {look.helm === 'roman' && <circle cx={0} cy={-758} r={11} fill="#C9A24A" stroke={INK} strokeWidth={4} />}
            {!back && [-1, 1].map((sd) => (
              <g key={`ck${sd}`}>
                <path d={`M ${sd * 104} -606 L ${sd * 134} -604 Q ${sd * 136} -520 ${sd * 120} -478 Q ${sd * 104} -474 ${sd * 96} -490 Q ${sd * 92} -560 ${sd * 104} -606 Z`} fill={MAIL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <circle cx={sd * 116} cy={-560} r={4} fill="#C9A24A" />
              </g>
            ))}
          </g>
        )}
        {look.helm === 'bronze' && (
          // Iron Age bronze cap helmet: a rounded bowl with a raised brow band and a small knob, sitting HIGH on the skull so the
          // forehead below it stays bare (the stone "sank into his forehead", 1 Sam 17:49); no cheek pieces, no nasal.
          // `headLift` (0 → 1) raises it 220 units off the head WITHOUT fading (a real object being put on / taken off by hand)
          <g transform={`translate(0 ${-220 * (look.headLift ?? 0)}) rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`}>
            <path d="M -138 -608 Q -138 -730 0 -746 Q 138 -730 138 -608 Q 0 -632 -138 -608 Z" fill={BRONZE} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 34 -740 Q 130 -708 138 -608 L 104 -614 Q 94 -694 24 -732 Z" fill={BRONZE_D} opacity={0.6} />
            <path d="M -78 -712 Q -36 -738 6 -740" fill="none" stroke={BRONZE_L} strokeWidth={8} strokeLinecap="round" />
            <path d="M -142 -616 Q 0 -644 142 -616 L 134 -594 Q 0 -620 -134 -594 Z" fill={BRONZE_D} stroke={INK} strokeWidth={5} />
            {[-100, -60, -20, 20, 60, 100].map((x) => <circle key={x} cx={x} cy={-608 - (1 - (x / 142) ** 2) * 13} r={4} fill={BRONZE_L} stroke={INK} strokeWidth={1.5} />)}
            <path d="M -10 -746 L 0 -770 L 10 -746 Z" fill={BRONZE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
        {look.helm === 'nasal' && (
          <g transform={`rotate(${headTilt} 0 -430) ${lift} translate(0 ${-breath * 2}) ${headT} ${headShape}`} {...pt('head')}>
            <path d="M -126 -612 Q -120 -740 0 -790 Q 120 -740 126 -612 Q 0 -640 -126 -612 Z" fill="#8E949A" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
            <path d="M 20 -786 Q 112 -730 126 -612 L 92 -620 Q 84 -720 10 -778 Z" fill="#5E646A" opacity={0.6} />
            <path d="M -60 -760 Q -20 -784 10 -786" fill="none" stroke="#D6DCE0" strokeWidth={6} strokeLinecap="round" />
            <path d="M -128 -616 Q 0 -646 128 -616 L 126 -596 Q 0 -624 -126 -596 Z" fill="#6E747A" stroke={INK} strokeWidth={5} />
            {!back && <path d="M -11 -604 L 11 -604 L 9 -520 Q 0 -510 -9 -520 Z" fill="#8E949A" stroke={INK} strokeWidth={5} />}
          </g>
        )}
      </g>
    </g>
  );
};


/* ---- 'nazarene' hair (Christ, owner 2026-12-06: "his hair is like a box") ----
   Long, centre-parted, gently waved hair as in the icons: a darker back mass that falls BEHIND the shoulders in soft locks,
   and two front curtains that leave a centre part, frame the forehead and temples and flow down past the cheeks into the beard. */
/* v2 (owner 2026-12-06: "too wide in the back… pony tails"): as in the icons (Sinai Pantocrator) the hair lies CLOSE to the head,
   narrows into the neck and falls away BEHIND the shoulders; only a lock (or two) comes forward over the shoulder. */
export type NazVariant = 'icon' | 'behind' | 'both' | 'even';
function nazBackPath() {
  const half = (sd: number) => {
    const X = (x: number) => sd * x;
    return `C ${X(84)} -686, ${X(136)} -646, ${X(137)} -568 C ${X(139)} -522, ${X(132)} -488, ${X(118)} -464 C ${X(102)} -446, ${X(80)} -434, ${X(56)} -428`;
  };
  // tucks in BEHIND the jaw/beard: nothing hangs down beside the beard
  return `M 0 -684 ${half(1)} L 0 -426 L -56 -428 C -80 -434, -102 -446, -118 -464 C -132 -488, -139 -522, -137 -568 C -136 -646, -84 -686, 0 -684 Z`;
}
export const NazareneBack: React.FC<{hc: string}> = ({hc}) => {
  const lo = mixHexN(hc, '#000000', 0.18);
  return <path d={nazBackPath()} fill={lo} stroke={INK_N} strokeWidth={8} strokeLinejoin="round" />;
};
/** a lock of hair falling forward over the shoulder (drawn in front of the robe, under the beard) */
/* 'even' (owner 2026-12-07: "fix Jesus's hair… long on one side… make it obviously how his hair is depicted"): the familiar
   depiction — centre parting, waves falling EVENLY on both sides to rest on the shoulders (both locks, shortened to the shoulder). */
export const NazLock: React.FC<{hc: string; sd: number; len?: number}> = ({hc, sd, len = 1}) => (len === 1 ? <NazLockShape hc={hc} sd={sd} /> : <NazEvenLock hc={hc} sd={sd} />);
/** the even side mass: continues the front curtain beside the beard and rests on the shoulder in soft wave tips */
const NazEvenLock: React.FC<{hc: string; sd: number}> = ({hc, sd}) => {
  // starts at the TEMPLE (y −540) exactly over the front curtain (same width, no outline across the top) so the hair reads as
  // one continuous fall from the parting to the shoulder, then rests on the shoulder in soft wave tips
  const X = (x: number) => sd * x;
  const hi = mixHexN(hc, '#FFFFFF', 0.3), lo = mixHexN(hc, '#000000', 0.3);
  const edges = `M ${X(137)} -548 C ${X(139)} -510, ${X(142)} -474, ${X(148)} -446 C ${X(153)} -424, ${X(157)} -408, ${X(155)} -396 C ${X(154)} -388, ${X(150)} -384, ${X(146)} -382 Q ${X(142)} -390 ${X(136)} -386 Q ${X(131)} -378 ${X(124)} -384 Q ${X(119)} -390 ${X(113)} -387 C ${X(116)} -404, ${X(121)} -430, ${X(121)} -456 C ${X(120)} -490, ${X(113)} -520, ${X(108)} -548`;
  return (
    <g>
      <path d={`${edges} Z`} fill={hc} />
      <path d={edges} fill="none" stroke={INK_N} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${X(124)} -530 C ${X(128)} -490, ${X(136)} -444, ${X(140)} -400`} fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${X(116)} -520 C ${X(118)} -480, ${X(122)} -440, ${X(126)} -396`} fill="none" stroke={lo} strokeOpacity={0.5} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};
const NazLockShape: React.FC<{hc: string; sd: number}> = ({hc, sd}) => {
  const X = (x: number) => sd * x;
  const hi = mixHexN(hc, '#FFFFFF', 0.32), lo = mixHexN(hc, '#000000', 0.28);
  // the lock CONTINUES the front curtain (its top hides under the curtain's end: filled, but no outline across the top)
  const edges = `M ${X(134)} -470 C ${X(142)} -430, ${X(140)} -386, ${X(133)} -360 C ${X(128)} -342, ${X(131)} -328, ${X(125)} -312 Q ${X(120)} -318 ${X(118)} -328 Q ${X(113)} -314 ${X(106)} -318 C ${X(109)} -336, ${X(106)} -352, ${X(103)} -368 C ${X(98)} -390, ${X(99)} -420, ${X(108)} -450`;
  const fill = `${edges} C ${X(112)} -462, ${X(118)} -474, ${X(122)} -482 L ${X(132)} -480 Z`;
  return (
    <g>
      <path d={fill} fill={hc} />
      <path d={edges} fill="none" stroke={INK_N} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${X(122)} -462 C ${X(130)} -428, ${X(130)} -388, ${X(122)} -334`} fill="none" stroke={hi} strokeOpacity={0.32} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${X(110)} -432 C ${X(112)} -404, ${X(114)} -372, ${X(110)} -340`} fill="none" stroke={lo} strokeOpacity={0.6} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};
export const NazareneFront: React.FC<{hc: string; variant?: NazVariant}> = ({hc, variant = 'icon'}) => {
  const hi = mixHexN(hc, '#FFFFFF', 0.34), lo = mixHexN(hc, '#000000', 0.3);
  const side = (sd: number) => {
    const X = (x: number) => sd * x;
    return `M ${X(5)} -674 C ${X(70)} -680, ${X(130)} -646, ${X(133)} -574 C ${X(136)} -530, ${X(131)} -500, ${X(128)} -472 C ${X(126)} -452, ${X(118)} -440, ${X(110)} -448 C ${X(116)} -490, ${X(112)} -538, ${X(101)} -578 C ${X(88)} -618, ${X(48)} -644, ${X(7)} -652 Z`;
  };
  void variant;
  return (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={side(sd)} fill={hc} stroke={INK_N} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M ${sd * 28} -664 C ${sd * 84} -664, ${sd * 118} -624, ${sd * 121} -560 C ${sd * 123} -526, ${sd * 120} -500, ${sd * 119} -476`} fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${sd * 60} -652 C ${sd * 100} -640, ${sd * 116} -606, ${sd * 118} -560`} fill="none" stroke={lo} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

const INK_N = '#1B1611';
function mixHexN(a: string, b: string, p: number) { return mixHex(a, b, p); }
function mixHex(a: string, b: string, p: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (v: number) => [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  const [r1, g1, b1] = c(pa), [r2, g2, b2] = c(pb);
  const h = (x: number) => Math.round(x).toString(16).padStart(2, '0');
  return `#${h(r1 + (r2 - r1) * p)}${h(g1 + (g2 - g1) * p)}${h(b1 + (b2 - b1) * p)}`;
}

function shadeBrow(look: Look) {
  // grey-bearded elders get grey brows with an ink core
  return look.beardColor && /^#[cdef]/i.test(look.beardColor) ? '#6b6560' : INK;
}
