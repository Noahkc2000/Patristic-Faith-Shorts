/* "The Bible never says there were three wise men" — the shots (2D painted sets in <Cam>, rig people placed in the world).
   Myth layer (the Christmas card: crowned kings at a stable) is shown ONLY as the wrong picture, then corrected from the text.
   Holy figures (the Theotokos, the Child) are `holy` (reverence guard). No halos. Word times: wmTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam, Layer} from '../components/Cam';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext, Look, withCleanBeard} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {THEOTOKOS} from '../god/GodProps';
import {PHARISEE} from '../lore/loreCast';
import {HerodianLamp, LampGlow, ReedPenHeld} from '../props/Period1st';
import {TexPath, TexRect} from '../components/Tex';
import {Label, Stamp, Wrap, clamp, lerp, ramp, smooth} from '../joseph/JosephScenes';
import * as M from '../manger/MangerSets';
import {CardSky, CardStable, WoodManger, DeskTop, DesertNight, GoldCasket, HouseInside, IncenseBowl, INK, MyrrhJar, MyrrhTears, RockTomb, StudyRoom} from './WmSets';
import {ShotProps, T} from './wmTimes';

const FONT = "'Montserrat', 'Arial Black', sans-serif";
const SERIF = "'EB Garamond', 'Times New Roman', serif";
const R = (l: Look): Look => ({...l, hairReal: true} as Look);   // real hair on everyone (never box hair)
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
/** head-top of a rig drawn at (x, y, scale) — the storybook head (HEAD_Y −545, head radius ≈ 118 at headScale 1.12) */
const HEAD_TOP = 668;
const headTop = (x: number, y: number, s: number, dx = 0): [number, number] => [x + dx * s, y - HEAD_TOP * s];

/* ============================== cast (casting cards: docs/wisemen/script.md) ============================== */
/** the Christmas-card kings (MYTH layer, shown only to be corrected): old white-bearded, middle dark-bearded, young */
const KING_OLD: Look = R(withCleanBeard({skin: '#E6B892', skinShade: '#C99A72', robe: '#8E1E22', robeShade: '#6A1418', sleeves: 'wide', sleeveColor: '#8E1E22',
  himation: '#D8A83A', belt: '#D8A83A', hair: '#ECE8E0', hairStyle: 'short', beard: 'long', beardColor: '#F0ECE4', feet: '#5A3E26',
  face: {eyeGap: 44, eyeScale: 0.9, eyeShape: 'deep', nose: 'long', lines: true, brow: 1.1, blush: 0, smile: 0.2, long: 1.04}} as Look));
const KING_MID: Look = R(withCleanBeard({skin: '#C8946A', skinShade: '#A87650', robe: '#1E5A3A', robeShade: '#143E28', sleeves: 'wide', sleeveColor: '#1E5A3A',
  himation: '#5A2A6A', belt: '#D8A83A', hair: '#2A1C12', hairStyle: 'short', beard: 'full', beardColor: '#2A1C12', feet: '#5A3E26',
  face: {eyeGap: 46, eyeScale: 0.94, eyeShape: 'almond', nose: 'hook', brow: 1.15, blush: 0, smile: 0.2}} as Look));
const KING_YOUNG: Look = R(withCleanBeard({skin: '#7A4E30', skinShade: '#5E3A22', robe: '#2E3A8A', robeShade: '#1E2866', sleeves: 'wide', sleeveColor: '#2E3A8A',
  himation: '#C89A3A', belt: '#C89A3A', hair: '#1A120C', hairStyle: 'short', beard: 'short', beardColor: '#1A120C', feet: '#5A3E26',
  face: {eyeGap: 46, eyeScale: 0.98, eyeShape: 'round', nose: 'button', brow: 1.05, blush: 0, smile: 0.2}} as Look));
/** the MAGI as the earliest Christian art shows them (catacomb of Priscilla, 3rd c.; Ravenna, 6th c.): Persian travellers —
 *  long belted tunics with bands, short travelling cloaks pinned at the shoulder, soft Phrygian caps (drawn over the head) */
const magus = (skin: string, shade: string, robe: string, robeShade: string, cloak: string, hair: string, beard: Look['beard'], face: Look['face']): Look =>
  R(withCleanBeard({skin, skinShade: shade, robe, robeShade, sleeves: 'normal', sleeveColor: robe, chlamys: cloak, belt: '#C8A050', stripes: '#E0C070',
    hair, hairStyle: 'short', beard, beardColor: hair, feet: '#4A3020', face} as Look));
export const MAGI: {look: Look; cap: string}[] = [
  {look: magus('#D6A47A', '#B8865C', '#8A2E2A', '#6A221E', '#3A4A7A', '#3A2A1E', 'full', {eyeGap: 45, eyeShape: 'deep', nose: 'hook', brow: 1.12, blush: 0, lines: true}), cap: '#C84A2A'},
  {look: magus('#C08A60', '#A06E46', '#2E5A6A', '#1E404E', '#8A3A2A', '#1E1410', 'pointed', {eyeGap: 47, eyeShape: 'almond', nose: 'long', brow: 1.1, blush: 0}), cap: '#2E6A8A'},
  {look: magus('#E0B48A', '#C2966C', '#6A4A8A', '#4E3468', '#C89A3A', '#D8D2C8', 'long', {eyeGap: 43, eyeShape: 'deep', nose: 'long', brow: 1.08, blush: 0, lines: true}), cap: '#7A3A8A'},
  {look: magus('#A8744C', '#8A5A36', '#5A6A2E', '#404E1E', '#7A2E2A', '#2A1C12', 'short', {eyeGap: 46, eyeShape: 'round', nose: 'dot', brow: 1.0, blush: 0}), cap: '#B8862A'},
  {look: magus('#CC9A70', '#AE7C52', '#9A5A2A', '#7A421E', '#2E4A3A', '#4A3626', 'trimmed', {eyeGap: 44, eyeShape: 'almond', nose: 'button', brow: 1.05, blush: 0}), cap: '#3A6A4A'},
];
/** crowned kings (the card) and capped magi for the QA sheet WmHeadTest */
export const crowned = (l: Look): Look => ({...l, head: 'crown'} as Look);
export const capped = (m: {look: Look; cap: string}, band = '#E0B850'): Look => ({...m.look, head: 'phrygian', headColor: m.cap, headBand: band} as Look);
const MARY: Look = R(THEOTOKOS);
/** the Child at about one to two years old (Matthew 2:11 paidion; 2:16 "two and under"): a toddler, not a newborn — a big head
 *  (~1/4 of his height), short soft curls, a plain cream tunic, bare feet */
const CHILD: Look = R({...CHRIST, beard: 'none', himation: undefined, robe: '#EFE4CC', robeShade: '#D6C6A6', sleeveColor: '#EFE4CC', sleeves: 'normal',
  hair: '#5A3A22', hairStyle: 'short', feet: '#E2B184', face: {...(CHRIST.face ?? {}), long: 0.92, eyeScale: 1.12, stache: undefined, blush: 0.35, lines: false, smile: 0.3}} as Look);
const CHILD_SCALE = 0.46, CHILD_HEAD = 1.75;
/** Nicodemus (John 3:1 "a ruler of the Jews"; 19:39): an older Pharisee — long white robe, a mantle with blue-corded tassels
 *  (Numbers 15:38), grey hair and beard; a serious, devout man */
const NICODEMUS: Look = R(withCleanBeard({...PHARISEE, tefillin: false, hair: '#B8B2A8', beardColor: '#C8C2B8', beard: 'long',
  face: {...(PHARISEE.face ?? {}), lines: true, eyeShape: 'deep', brow: 1.08, blush: 0}} as Look));
/** Irenaeus of Lyon (c. 130–202): a 2nd-century bishop — a plain white tunic and a dark wool pallium (the later vestments did not
 *  exist yet), grey hair and beard */
const IRENAEUS: Look = R(withCleanBeard({skin: '#E0B48C', skinShade: '#C49670', robe: '#E8E0CC', robeShade: '#CCC2AA', sleeves: 'normal', sleeveColor: '#E8E0CC',
  himation: '#4A3E5A', hair: '#A8A29A', hairStyle: 'short', beard: 'medium', beardColor: '#B8B2A8', feet: '#4A3020',
  face: {eyeGap: 45, eyeScale: 0.92, eyeShape: 'deep', nose: 'long', lines: true, brow: 1.1, blush: 0, smile: 0.15, long: 1.04}} as Look));

const WARM = {color: '#FFD09A', angle: 120, strength: 0.75};
const STAR_L = {color: '#CFE0FF', angle: 60, strength: 0.6};
const DUSK = {color: '#FFB07A', angle: 150, strength: 0.7};

/* ============================== the Christmas card world (S1, S1b, S4, S7) ============================== */
type CardOpts = {t: number; crowns?: number; stable?: number; count?: number; strike?: number; infant?: boolean; lidOpen?: number; glint?: number; kingsLook?: number};
export const LIFT = 300;   // the card world is drawn 300 px higher so faces and gifts sit above the caption band
const K1 = {x: 330, y: 1770, s: 1.0}, K2 = {x: 150, y: 1650, s: 0.86}, K3 = {x: 500, y: 1640, s: 0.84};
const MANGER = {x: 760, y: 1700, s: 1.0};
const MARY_C = {x: 930, y: 1640, s: 0.9};
const kingHands = {l: [-30, -318] as [number, number], r: [70, -322] as [number, number]};   // both hands under the gift, held out
const CardWorld: React.FC<CardOpts> = ({t, crowns = 1, stable = 1, count = 0, strike = 0, infant = true, lidOpen = 0, glint = 0, kingsLook = 0}) => {
  const king = (look: Look, p: {x: number; y: number; s: number}, seed: number, gift: React.ReactNode, giftDx: number) => {
    return (
      <g key={seed}>
        <CharacterRig look={{...crowned(look), headLift: 1 - crowns} as Look} x={p.x} y={p.y} scale={p.s} t={t} seed={seed} turn={0.42} turnMode="threeQuarter" aim={[0.7 - kingsLook * 0.7, 0.35 - kingsLook * 0.35]} pitch={0.25 - kingsLook * 0.25}
          acting={[[-1, 'awe', 0.6]]} hands={kingHands} handShape={{l: 'cup', r: 'cup'}} elbowsAtSides roundShoulders light={WARM} formLight bounce="#A88E6C" />
        <g transform={`translate(${p.x + giftDx * p.s} ${p.y - 318 * p.s})`}>{gift}</g>
      </g>
    );
  };
  return (
    <g transform={`translate(0 ${-LIFT})`}>
      <CardSky t={t} starY={300} ray={{x: MANGER.x, y: MANGER.y - 170}} />
      <CardStable t={t} k={stable}>
        {/* the ox and the donkey at the back (Isaiah 1:3 — tradition, part of the card) */}
        <g opacity={stable}><M.OxHead x={600} y={1330} s={0.85} t={t} steam={1} seed={1} /><M.DonkeyHead x={1010} y={1300} s={0.8} t={t} flip seed={2} /></g>
      </CardStable>
      {/* ground once the stable is gone (the night field) */}
      {stable < 1 && <path d="M -100 1560 Q 540 1530 1180 1560 L 1180 2600 L -100 2600 Z" fill="#3A3040" opacity={1 - stable} />}
      <CharacterRig look={MARY} holy x={MARY_C.x} y={MARY_C.y} scale={MARY_C.s} t={t} seed={92} flip turn={-0.3} turnMode="threeQuarter" aim={[-0.6, 0.5]} pitch={0.4}
        acting={[[-1, 'calm']]} hands={{l: [-60, -250], r: [60, -250]}} handShape={{l: 'palmUp', r: 'palmUp'}} elbowsAtSides roundShoulders light={WARM} formLight bounce="#A88E6C" />
      <WoodManger x={MANGER.x} y={MANGER.y} s={0.8} t={t} />
      {infant && <M.Infant x={MANGER.x + 26} y={MANGER.y - 196} s={0.66} t={t} glow={0.55} eyes={1} lookY={-0.2} />}
      {king(KING_MID, K2, 31, <IncenseBowl x={0} y={0} s={0.8} t={t} />, 22)}
      {king(KING_YOUNG, K3, 32, <MyrrhJar x={0} y={0} s={0.62} />, 22)}
      {king(KING_OLD, K1, 33, <GoldCasket x={0} y={0} s={0.85} open={lidOpen} glint={glint} t={t} />, 22)}
      {count > 0 && [K2, K1, K3].map((p, i) => {
        const k = clamp((count - i * 0.18) / 0.3);
        const [hx, hy] = headTop(p.x, p.y, p.s);
        return k > 0.01 ? <g key={i} transform={`translate(${hx} ${hy - 150 * p.s}) scale(${0.8 + 0.2 * k})`} opacity={k}>
          <circle r={46} fill="#FFD93B" stroke={INK} strokeWidth={8} /><text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={INK}>{i + 1}</text></g> : null;
      })}
      {strike > 0.01 && (() => {
        const a = headTop(K2.x, K2.y, K2.s), b = headTop(K3.x, K3.y, K3.s);
        const y0 = a[1] - 150 * K2.s, y1 = b[1] - 150 * K3.s, x0 = a[0] - 70, x1 = lerp(x0, b[0] + 70, strike);
        return <g style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'}}>
          <line x1={x0} y1={y0} x2={x1} y2={lerp(y0, y1, strike)} stroke="#E0262A" strokeWidth={18} strokeLinecap="round" />
          <text x={(a[0] + b[0]) / 2} y={Math.min(y0, y1) - 80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={14}
            paintOrder="stroke" strokeLinejoin="round" opacity={strike}>NO NUMBER</text></g>;
      })()}
    </g>
  );
};

/* ======================= S1 HOOK (0 → 2.45): CU — the old king holds out gold to the Child at a stable ======================= */
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const lid = smooth((t - (T.gold1 - 0.12)) / 0.3);
  return (
    <Wrap t={t} seed="wm1" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 0, x: 515, y: 960, z: 1.5}, {t: T.gold1 - 0.22, x: 512, y: 968, z: 1.56, ease: 'sine'}, {t: T.gold1 + 0.1, x: 440, y: 890, z: 1.85, ease: 'expo'}, {t: 2.5, x: 445, y: 895, z: 1.93, ease: 'sine'}]}>
          <CardWorld t={t} lidOpen={lid} glint={lid} />
        </Cam>
      </Svg>
    </Wrap>
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ======================= S1b (2.45 → 6.45): WIDE — the card loses what Matthew never says ======================= */
export const S1b: React.FC<ShotProps> = ({t}) => {
  const out = 1 - ramp(t, T.kings2 - 0.12, 0.22);
  const count = clamp((t - (T.three1 - 0.35)) / 0.5) * out;
  const strike = ramp(t, T.three1 + 0.15, 0.25) * out;
  const crowns = 1 - ramp(t, T.kings2 + 0.02, 0.38);
  const stable = 1 - ramp(t, T.stable2 + 0.02, 0.45);
  return (
    <Wrap t={t} seed="wm1b" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={t < T.kings2 - 0.12 ? [{t: 2.45, x: 560, y: 960, z: 1.05}, {t: T.kings2, x: 552, y: 968, z: 1.09, ease: 'sine'}]
          : t < T.stable2 - 0.1 ? [{t: T.kings2 - 0.12, x: 330, y: 900, z: 1.55}, {t: T.stable2, x: 336, y: 896, z: 1.62, ease: 'sine'}]
          : [{t: T.stable2 - 0.1, x: 560, y: 930, z: 0.98}, {t: 6.5, x: 556, y: 940, z: 1.04, ease: 'sine'}]}>
          <CardWorld t={t} crowns={crowns} stable={stable} count={count * 1.4} strike={strike} lidOpen={1} />
        </Cam>
        <Stamp text="MATTHEW 2:1–12" t={t} at={T.matthew + 0.05} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= the gifts on a cloth (S2, S8, S12) ======================= */
const GIFT_Y = 1180;                                             // the cloth line the gifts stand on (above the caption band)
const GX = {gold: 225, inc: 545, myrrh: 860};
const GiftsTable: React.FC<{t: number; open?: number; smoke?: number; lit?: [number, number, number]; jarGlow?: number; jarCol?: string}> = ({t, open = 1, smoke = 0, lit = [1, 1, 1], jarGlow, jarCol}) => (
  <g>
    {/* a woven cloth over straw, lamplit */}
    <rect x={-300} y={-300} width={1680} height={2620} fill="#2A1A10" />
    <TexRect x={-300} y={-300} w={1680} h={1300} name="plaster" s={1.2} blend="multiply" o={0.5} />
    <path d={`M -300 ${GIFT_Y - 120} L 1380 ${GIFT_Y - 120} L 1380 2400 L -300 2400 Z`} fill="#6E3A26" />
    <TexPath d={`M -300 ${GIFT_Y - 120} L 1380 ${GIFT_Y - 120} L 1380 2400 L -300 2400 Z`} name="cloth" s={0.8} blend="multiply" o={0.7} />
    {[GIFT_Y - 70, GIFT_Y - 46].map((y, i) => <line key={i} x1={-300} y1={y} x2={1380} y2={y} stroke="#C89A3A" strokeWidth={i ? 4 : 9} opacity={0.7} />)}
    <g style={{mixBlendMode: 'screen'}}><ellipse cx={540} cy={GIFT_Y - 120} rx={640} ry={340} fill="#FFB45A" opacity={0.26} style={{filter: 'blur(60px)'}} /></g>
    <g opacity={0.3 + 0.7 * lit[0]}><GoldCasket x={GX.gold} y={GIFT_Y} s={2.3} open={open} glint={lit[0]} t={t} /></g>
    <g opacity={0.3 + 0.7 * lit[1]}><IncenseBowl x={GX.inc} y={GIFT_Y + 6} s={2.1} smoke={smoke} t={t} /></g>
    <g opacity={0.3 + 0.7 * lit[2]}><MyrrhJar x={GX.myrrh} y={GIFT_Y + 10} s={1.95} glow={jarGlow ?? lit[2] * 0.6} glowCol={jarCol} /><MyrrhTears x={GX.myrrh - 140} y={GIFT_Y + 14} s={1.6} /></g>
  </g>
);
/** the same jar, same place, at a rock tomb's low door in the evening (the match cut in S2 and the payoff) */
const TombBehindJar: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><linearGradient id="wmTsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2A58" /><stop offset="0.65" stopColor="#9A5A72" /><stop offset="1" stopColor="#E8945A" /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2800} fill="url(#wmTsky)" />
    <RockTomb x={1010} y={GIFT_Y + 10} s={0.5} roll={1} t={t} />
    <MyrrhJar x={GX.myrrh} y={GIFT_Y + 10} s={1.95} glow={0.45} glowCol="#FFC890" />
  </g>
);

/* ======================= S2 (6.45 → 9.0): the three gifts → match cut: the myrrh jar at a tomb's door on "tomb" ======================= */
export const S2: React.FC<ShotProps> = ({t}) => {
  const swap = t >= T.tomb - 0.04;
  return (
    <Wrap t={t} seed="wm2" grade={swap ? 'grief' : 'covenant'} light={swap ? DUSK : WARM} particles={swap ? null : 'dust'}>
      <Svg>
        {!swap ? (
          <Cam t={t} keys={[{t: 6.45, x: 420, y: 1010, z: 1.42}, {t: T.gifts1, x: 470, y: 1015, z: 1.48, ease: 'sine'}, {t: T.tomb, x: 830, y: 1010, z: 1.85, ease: 'cubic'}]}>
            <GiftsTable t={t} />
          </Cam>
        ) : (
          <Cam t={t} keys={[{t: T.tomb - 0.04, x: 830, y: 1010, z: 1.85}, {t: 9.05, x: 820, y: 990, z: 1.62, ease: 'sine'}]}>
            <TombBehindJar t={t} />
          </Cam>
        )}
      </Svg>
    </Wrap>
  );
};

/* ======================= S3 (9.0 → 13.45): the magi — star-watchers from the east, walking west under the star ======================= */
const MAGI_ROW = [{x0: 700, y: 1540, s: 0.7}, {x0: 900, y: 1515, s: 0.66}, {x0: 1080, y: 1550, s: 0.72}, {x0: 1270, y: 1505, s: 0.64}, {x0: 1440, y: 1535, s: 0.68}];
const DLIFT = 260;
export const S3: React.FC<ShotProps> = ({t}) => {
  const u = t - 9.0;
  const v = 52;                                                  // px/s: an unhurried night walk (rig speed = v / scale)
  return (
    <Wrap t={t} seed="wm3" grade="revelation" light={STAR_L} particles={null}>
      <Svg>
        <Cam t={t} keys={t < T.stars - 0.35 ? [{t: 9.0, x: 700, y: 960, z: 1.12}, {t: T.stars, x: 640, y: 956, z: 1.16, ease: 'sine'}]
          : [{t: T.stars - 0.35, x: 770, y: 900, z: 1.62, r: 2}, {t: 13.5, x: 675, y: 905, z: 1.7, r: 1, ease: 'sine'}]}>
          <g transform={`translate(0 ${-DLIFT})`}><DesertNight t={t} /></g>
          <M.BethlehemStar x={170} y={420} s={1.15} t={t} />
          <g transform={`translate(0 ${-DLIFT})`}>
            {MAGI_ROW.map((p, i) => {
              const x = p.x0 - v * u;
              const m = MAGI[i];
              return (
                <g key={i}>
                  <CharacterRig look={capped(m)} x={x} y={p.y} scale={p.s} t={t} seed={41 + i} flip walking walkSpeed={v / p.s} turn={0.2} turnMode="threeQuarter"
                    aim={[0.35, -0.7]} pitch={-0.25} acting={[[-1, 'awe', 0.55]]} roundShoulders light={STAR_L} formLight bounce="#6A5A7A" />
                </g>
              );
            })}
          </g>
        </Cam>
        <Label x={540} y={610} text="STAR-WATCHERS" size={58} t={t} at={T.stars - 0.1} />
        <Stamp text="FROM THE EAST · MATTHEW 2:1" t={t} at={T.east - 0.1} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S4 (13.45 → 15.6): the card's manger — empty ======================= */
export const S4: React.FC<ShotProps> = ({t}) => {
  const xk = ramp(t, T.manger + 0.05, 0.2);
  return (
    <Wrap t={t} seed="wm4" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 13.45, x: 700, y: 1000, z: 1.55}, {t: T.manger, x: 740, y: 1030, z: 1.85, ease: 'sine'}, {t: 15.7, x: 745, y: 1036, z: 1.9, ease: 'sine'}]}>
          <g transform={`translate(0 ${-LIFT})`}>
            <CardSky t={t} />
            <CardStable t={t}><M.OxHead x={600} y={1330} s={0.85} t={t} steam={1} seed={1} /></CardStable>
            <WoodManger x={MANGER.x} y={MANGER.y} s={0.8} t={t} />
          </g>
        </Cam>
        {xk > 0.01 && <g transform={`translate(560 560) scale(${0.7 + 0.3 * xk})`} opacity={xk}>
          <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke="#E0262A" strokeWidth={26} strokeLinecap="round" style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))'}} /></g>}
      </Svg>
    </Wrap>
  );
};

/* ======================= the house (S5) ======================= */
export const HLIFT = 300;
const MARY_H = {x: 820, y: 1640, s: 0.95};
const CHILD_H = {x: 640, y: 1650, s: CHILD_SCALE};
/** Mary stands with the Child beside her, her near hand resting on his far shoulder (body → Child → her arms on top).
 *  The Child stands at her side on the same floor: his shoulder (≈ 216 units up) is where her hanging hand already is. */
export const MaryAndChild: React.FC<{t: number; childAim?: [number, number]; childPitch?: number}> = ({t, childAim = [-0.6, 0.1], childPitch = 0}) => {
  const shoulder = (CHILD_H.y - MARY_H.y - 470 * CHILD_H.s * 0.98) / MARY_H.s;            // rig y of his shoulder, in Mary's units
  const dx = (CHILD_H.x + 46 - MARY_H.x) / MARY_H.s;                                      // his NEAR shoulder (the side toward her)
  const mp = {look: MARY, holy: true, x: MARY_H.x, y: MARY_H.y, scale: MARY_H.s, t, seed: 92, flip: true, turn: -0.3, turnMode: 'threeQuarter' as const,
    aim: [-0.55, 0.35] as [number, number], pitch: 0.25, acting: [[-1, 'calm']] as React.ComponentProps<typeof CharacterRig>['acting'],
    hands: {l: [-100, -222] as [number, number], r: [-dx, shoulder] as [number, number]}, handShape: {l: 'relaxed', r: 'open'} as React.ComponentProps<typeof CharacterRig>['handShape'],
    roundShoulders: true, light: WARM, formLight: true as const, bounce: '#A88E6C'};
  return (
    <g>
      <CharacterRig {...mp} layer="body" feetHidden={false} />
      <CharacterRig look={CHILD} holy x={CHILD_H.x} y={CHILD_H.y} scale={CHILD_H.s} headScale={CHILD_HEAD} t={t} seed={61} flip turn={-0.35} turnMode="threeQuarter"
        aim={childAim} pitch={childPitch} acting={[[-1, 'calm']]} hands={{l: [-96, -230], r: [100, -230]}} handShape={{l: 'relaxed', r: 'relaxed'}} roundShoulders light={WARM} formLight bounce="#A88E6C" />
      <CharacterRig {...mp} layer="arms" feetHidden />
    </g>
  );
};
/* S5 (15.6 → 18.45): they walk into a HOUSE and see the CHILD (Matthew 2:11) */
export const S5: React.FC<ShotProps> = ({t}) => {
  const u = clamp((t - 15.6) / 1.4);
  const ex = lerp(-70, 0, smooth(u));                            // the two magi step in through the door, then stop and bow
  const bow = ramp(t, T.see, 0.5);
  return (
    <Wrap t={t} seed="wm5" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 15.6, x: 540, y: 960, z: 1.06}, {t: T.child - 0.05, x: 600, y: 990, z: 1.16, ease: 'sine'}, {t: T.child + 0.25, x: 700, y: 1010, z: 1.36, ease: 'expo'}, {t: 18.5, x: 705, y: 1012, z: 1.4, ease: 'sine'}]}>
          <g transform={`translate(0 ${-HLIFT})`}>
            <HouseInside t={t} />
            {[{x: 400, y: 1640, s: 0.9, m: 0, gift: <GoldCasket x={0} y={0} s={0.8} open={0} t={t} />}, {x: 235, y: 1615, s: 0.85, m: 2, gift: <MyrrhJar x={0} y={0} s={0.6} />}].map((p, i) => {
              const x = p.x + ex;
              return (
                <g key={i}>
                  <CharacterRig look={capped(MAGI[p.m])} x={x} y={p.y} scale={p.s} t={t} seed={41 + p.m} walking={u < 0.98} walkSpeed={u < 0.98 ? 50 / p.s : 0} turn={0.4} turnMode="threeQuarter"
                    aim={[0.6, 0.35 + bow * 0.2]} pitch={0.1 + bow * 0.35} acting={[[-1, 'awe', 0.7]]} hands={kingHands} handShape={{l: 'cup', r: 'cup'}} elbowsAtSides roundShoulders light={WARM} formLight bounce="#A88E6C" />
                  <g transform={`translate(${x + 22 * p.s} ${p.y - 318 * p.s})`}>{p.gift}</g>
                </g>
              );
            })}
            <MaryAndChild t={t} childAim={[-0.7, 0.15]} />
          </g>
        </Cam>
        <Stamp text="A HOUSE · MATTHEW 2:11" t={t} at={T.house} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S6 (18.45 → 21.15): Herod's order — the decree (Matthew 2:16) ======================= */
const DECREE: [string, string?][] = [['Every', 'every'], ['boy', 'every'], ['in'], ['Bethlehem'], ['and'], ['all'], ['its'], ['region,'],
  ['two', 'two'], ['years', 'two'], ['old', 'two'], ['and', 'two'], ['under.', 'two']];
export const S6: React.FC<ShotProps> = ({t}) => {
  const unroll = 0.45 + 0.55 * smooth((t - 18.45) / 0.3);   // already half open on the cut: never an empty board
  const kE = ramp(t, T.every - 0.05, 0.3), kT = ramp(t, T.two - 0.05, 0.45);
  const W = 920 * unroll;
  return (
    <Wrap t={t} seed="wm6" grade="trial" light={WARM} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: 18.45, x: 540, y: 960, z: 1.0}, {t: 21.2, x: 540, y: 960, z: 1.06, ease: 'sine'}]}>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#2A1C14" />
          <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={1.2} blend="multiply" o={0.8} />
          <g style={{mixBlendMode: 'screen'}}><ellipse cx={540} cy={820} rx={700} ry={600} fill="#FFB45A" opacity={0.2} style={{filter: 'blur(80px)'}} /></g>
          {/* Herod's diadem lying beside the order (a gold band with gems — a client king's crown) */}
          <g transform="translate(800 1290) rotate(-6) scale(1.2)">
            <ellipse cx={0} cy={22} rx={120} ry={22} fill="#000" opacity={0.4} />
            <path d="M -110 0 Q 0 40 110 0 L 104 -36 Q 0 4 -104 -36 Z" fill="#D8A83A" stroke={INK} strokeWidth={6} />
            {[-70, -24, 24, 70].map((gx, i) => <circle key={i} cx={gx} cy={-8 + Math.abs(gx) * 0.12} r={9} fill={i % 2 ? '#B0202A' : '#1F5AA0'} stroke={INK} strokeWidth={3} />)}
          </g>
          {/* the papyrus order, unrolling left → right, with a red wax seal */}
          <g transform="translate(80 470)">
            <rect x={0} y={0} width={W} height={690} fill="#E6CF98" stroke="#8A6E48" strokeWidth={4} />
            <TexRect x={0} y={0} w={W} h={690} name="parchment" s={1} blend="multiply" o={0.55} />
            <rect x={W - 30} y={-14} width={44} height={718} rx={18} fill="#C8A870" stroke={INK} strokeWidth={4} />
            <g opacity={clamp((unroll - 0.8) / 0.2)}>
              <text x={460} y={92} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={50} letterSpacing={5} fill="#7A2A1E">BY ORDER OF THE KING</text>
              <foreignObject x={56} y={130} width={810} height={480}>
                <div style={{fontFamily: SERIF, fontSize: 66, lineHeight: '92px', color: '#33251A'}}>
                  {DECREE.map(([w, m], i) => {
                    const k = m === 'every' ? kE : m === 'two' ? kT : 0;
                    return <span key={i} style={{backgroundImage: 'linear-gradient(rgba(200,40,30,0.55), rgba(200,40,30,0.55))', backgroundRepeat: 'no-repeat',
                      backgroundSize: `${k * 100}% 80%`, backgroundPosition: '0 70%', fontWeight: k > 0.3 ? 700 : 400, color: k > 0.3 ? '#4A0E08' : undefined}}>{w} </span>;
                  })}
                </div>
              </foreignObject>
              <circle cx={790} cy={610} r={52} fill="#9A1E1A" stroke="#5A0E0A" strokeWidth={6} />
              <text x={790} y={628} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={50} fill="#E8B0A0" opacity={0.8}>H</text>
            </g>
          </g>
        </Cam>
        <Stamp text="HEROD · MATTHEW 2:16" t={t} at={T.herod + 0.05} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S6b (21.15 → 22.8): "…says time had passed": star seen → magi arrive, up to 2 years ======================= */
const S6B_STARS = M.makeStars('wm6b', 220, -200, -300, 1500, 2400);
export const S6b: React.FC<ShotProps> = ({t}) => {
  const draw = smooth((t - (T.time - 0.15)) / 0.85);
  const x0 = 250, x1 = 830, y = 900;
  const xc = lerp(x0, x1, draw);
  const txt = {fontFamily: FONT, fontWeight: 900, fontSize: 40, fill: '#FFFFFF', stroke: INK, strokeWidth: 10, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const};
  return (
    <Wrap t={t} seed="wm6b" grade="revelation" light={STAR_L} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: 21.15, x: 540, y: 960, z: 1.03}, {t: 22.85, x: 542, y: 965, z: 1.08, ease: 'sine'}]}>
          <defs><linearGradient id="wm6bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141C44" /><stop offset="0.75" stopColor="#4A4A86" /><stop offset="1" stopColor="#B88A7A" /></linearGradient></defs>
          <rect x={-300} y={-400} width={1680} height={1460} fill="url(#wm6bsky)" />
          <M.Stars stars={S6B_STARS} t={t} glintMin={4.5} />
          {/* moonlit dunes: a bright sand foreground so the line reads (value range) */}
          <path d="M -300 1060 Q 200 1010 560 1050 Q 900 1090 1380 1030 L 1380 2400 L -300 2400 Z" fill="#B88A58" />
          <TexPath d="M -300 1060 Q 200 1010 560 1050 Q 900 1090 1380 1030 L 1380 2400 L -300 2400 Z" name="dirt" s={0.8} blend="multiply" o={0.45} />
          <path d="M -300 1300 Q 300 1220 700 1290 Q 1000 1340 1380 1270 L 1380 2400 L -300 2400 Z" fill="#D6AA6E" />
          <path d="M -300 1300 Q 300 1220 700 1290 Q 1000 1340 1380 1270" stroke="#F0CC8E" strokeWidth={6} fill="none" opacity={0.7} />
          <g transform="translate(830 1060)" opacity={0.95}>{[[-60, 0, 70, 50], [10, -10, 60, 60], [-10, -60, 50, 50]].map(([hx, hy, w, h], k) =>
            <g key={k}><rect x={hx} y={hy - h} width={w} height={h} fill="#E8D8B8" stroke={INK} strokeWidth={4} /><rect x={hx + w * 0.4} y={hy - h * 0.55} width={w * 0.22} height={h * 0.3} fill="#FFC870" /></g>)}</g>
          <line x1={x0} y1={y} x2={x1} y2={y} stroke="#FFFFFF" strokeWidth={8} opacity={0.25} strokeLinecap="round" />
          <line x1={x0} y1={y} x2={xc} y2={y} stroke="#FFD93B" strokeWidth={12} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px rgba(255,210,80,0.6))'}} />
          <M.BethlehemStar x={x0} y={y - 150} s={0.6} t={t} />
          <circle cx={x0} cy={y} r={18} fill="#FFD93B" stroke={INK} strokeWidth={5} />
          <text x={x0} y={y + 80} textAnchor="middle" {...txt}>STAR SEEN</text>
          <g opacity={ramp(t, T.time + 0.55, 0.25)}>
            <circle cx={x1} cy={y} r={18} fill="#FFD93B" stroke={INK} strokeWidth={5} />
            <GoldCasket x={x1} y={y - 30} s={0.55} open={1} t={t} />
            <text x={x1} y={y + 80} textAnchor="middle" {...txt}>MAGI ARRIVE</text>
          </g>
        </Cam>
        <Label x={540} y={640} text="UP TO 2 YEARS" size={80} color="#FFD93B" t={t} at={T.passed - 0.1} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S7 (22.8 → 24.95): RE-HOOK — back to the card, low: "So where did 'three' come from?" ======================= */
export const S7: React.FC<ShotProps> = ({t}) => {
  const q = ramp(t, T.three2 - 0.05, 0.25);
  return (
    <Wrap t={t} seed="wm7" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 22.8, x: 330, y: 1030, z: 1.36, r: -2}, {t: 25.0, x: 360, y: 1000, z: 1.48, r: 1, ease: 'sine'}]}>
          <CardWorld t={t} lidOpen={1} />
        </Cam>
        {q > 0.01 && <g transform={`translate(540 470) scale(${0.75 + 0.25 * q})`} opacity={q}>
          <text textAnchor="middle" y={60} fontFamily={FONT} fontWeight={900} fontSize={230} fill="#FFD93B" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round"
            style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.5))'}}>3?</text></g>}
      </Svg>
    </Wrap>
  );
};

/* ======================= S8 (24.95 → 28.7): "Probably their gifts. Gold. Frankincense. Myrrh." — wide, then a close-up on each word ======================= */
export const S8: React.FC<ShotProps> = ({t}) => {
  const all = ramp(t, T.gifts2 - 0.1, 0.25);
  const ph = t < T.gold2 - 0.08 ? 0 : t < T.frank - 0.08 ? 1 : t < T.myrrh1 - 0.08 ? 2 : 3;
  const lit: [number, number, number] = ph === 0 ? [0.6 + 0.4 * all, 0.6 + 0.4 * all, 0.6 + 0.4 * all] : [ph === 1 ? 1 : 0.2, ph === 2 ? 1 : 0.2, ph === 3 ? 1 : 0.2];
  const gx = [0, GX.gold, GX.inc, GX.myrrh][ph];
  const t0 = [24.95, T.gold2 - 0.08, T.frank - 0.08, T.myrrh1 - 0.08][ph];
  const keys = ph === 0 ? [{t: 24.95, x: 540, y: 960, z: 1.02}, {t: T.gold2, x: 540, y: 970, z: 1.07, ease: 'sine' as const}]
    : [{t: t0, x: gx, y: GIFT_Y - 150, z: 1.95}, {t: t0 + 1.2, x: gx, y: GIFT_Y - 160, z: 2.06, ease: 'sine' as const}];
  return (
    <Wrap t={t} seed="wm8" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={keys}>
          <GiftsTable t={t} open={ph === 1 ? smooth((t - t0) / 0.3) : 1} smoke={ph === 2 ? 1 : ph === 0 ? 0 : 0.3} lit={lit} />
        </Cam>
        <Label x={540} y={470} text="3 GIFTS" size={96} color="#FFD93B" t={t} at={T.gifts2 - 0.05} until={T.gold2 - 0.1} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S9 (28.7 → 30.8): "Myrrh was used to wrap the dead." — linen strips + myrrh on a tomb bench ======================= */
const BENCH = 1000;
export const S9: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="wm9" grade="grief" light={{color: '#C8D4E8', angle: 70, strength: 0.6}} particles={null}>
    <Svg>
      <Cam t={t} keys={[{t: 28.7, x: 540, y: 960, z: 1.15}, {t: 30.85, x: 600, y: 960, z: 1.3, ease: 'sine'}]}>
        {/* inside a rock-cut tomb: rough walls, a cut bench, light from the doorway on the left */}
        <rect x={-300} y={-300} width={1680} height={2620} fill="#3A3230" />
        <TexRect x={-300} y={-300} w={1680} h={2620} name="grime" s={1.1} blend="multiply" o={0.8} />
        <TexRect x={-300} y={-300} w={1680} h={2620} name="cracks" s={1.0} blend="multiply" o={0.4} />
        <g style={{mixBlendMode: 'screen'}}><ellipse cx={120} cy={800} rx={500} ry={700} fill="#C8D4E8" opacity={0.25} style={{filter: 'blur(70px)'}} /></g>
        <path d={`M -300 ${BENCH} L 1380 ${BENCH} L 1380 ${BENCH + 420} L -300 ${BENCH + 420} Z`} fill="#6A5E58" stroke={INK} strokeWidth={6} />
        <TexPath d={`M -300 ${BENCH} L 1380 ${BENCH} L 1380 ${BENCH + 420} L -300 ${BENCH + 420} Z`} name="grime" s={0.9} blend="multiply" o={0.6} />
        <path d={`M -300 ${BENCH} L 1380 ${BENCH}`} stroke="#A89C94" strokeWidth={6} opacity={0.6} />
        {/* long linen strips folded in layers, a rolled strip lying on its side, myrrh resin and oil stains on the cloth */}
        {[0, 1, 2].map((k) => <path key={k} d={`M ${200 + k * 8} ${BENCH - 6 - k * 34} L ${660 - k * 8} ${BENCH - 6 - k * 34} Q ${690 - k * 8} ${BENCH - 22 - k * 34} ${660 - k * 8} ${BENCH - 38 - k * 34} L ${200 + k * 8} ${BENCH - 38 - k * 34} Q ${170 + k * 8} ${BENCH - 22 - k * 34} ${200 + k * 8} ${BENCH - 6 - k * 34} Z`}
          fill={k % 2 ? '#E8E0D0' : '#F2ECE0'} stroke={INK} strokeWidth={4} />)}
        {[290, 420, 560].map((x, i) => <ellipse key={i} cx={x} cy={BENCH - 92 + (i % 2) * 30} rx={36} ry={9} fill="#9A5A2A" opacity={0.4} />)}
        <g transform={`translate(400 ${BENCH - 150})`}>
          <rect x={-120} y={-36} width={240} height={72} rx={36} fill="#F0E8DA" stroke={INK} strokeWidth={5} />
          <ellipse cx={120} cy={0} rx={22} ry={36} fill="#E2D8C6" stroke={INK} strokeWidth={5} /><ellipse cx={120} cy={0} rx={9} ry={16} fill="none" stroke="#B8AC98" strokeWidth={3} />
          {[-80, -30, 20, 70].map((x, i) => <line key={i} x1={x} y1={-34} x2={x + 10} y2={34} stroke="#D2C8B4" strokeWidth={3} />)}
        </g>
        <MyrrhTears x={270} y={BENCH - 110} s={1.3} />
        <MyrrhJar x={830} y={BENCH} s={1.75} glow={0.35} glowCol="#C8D4E8" />
      </Cam>
      <Label x={540} y={520} text="BURIAL SPICE" size={78} color="#FFB08A" t={t} at={T.wrap - 0.1} />
    </Svg>
  </Wrap>
);

/* ======================= S10 (30.8 → 35.45): years later — Nicodemus carries myrrh to Jesus' tomb (John 19:39) ======================= */
const TLIFT = 300;
export const S10: React.FC<ShotProps> = ({t}) => {
  const u = t - 30.8;
  const v = 32;                                                  // px/s: slow — the jar is heavy (myrrh and aloes, John 19:39)
  const x = 860 - v * u, y = 1660, s = 1.0;
  const nrig = {look: NICODEMUS, x, y, scale: s, t, seed: 71, flip: true, walking: true, walkSpeed: v / s, turn: 0.3, turnMode: 'threeQuarter' as const,
    aim: [0.5, 0.2] as [number, number], pitch: 0.15, tilt: -3, acting: [[-1, 'grief', 0.45]] as React.ComponentProps<typeof CharacterRig>['acting'],
    hands: {l: [-66, -268] as [number, number], r: [40, -272] as [number, number]}, handShape: {l: 'grip', r: 'grip'} as React.ComponentProps<typeof CharacterRig>['handShape'],
    elbowsAtSides: true, roundShoulders: true, light: DUSK, formLight: true as const, bounce: '#8A6A5A'};
  // the big storage jar held against his chest in both arms (the load leans him back a little)
  const jar = (
    <g transform={`translate(${x - 14 * s} ${y - 300 * s}) scale(${s})`}>
      <path d="M -26 -100 L -22 -84 Q -74 -60 -72 0 Q -66 70 -20 86 L 20 86 Q 66 70 72 0 Q 74 -60 22 -84 L 26 -100 Z" fill="#B87048" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -50 -30 Q -58 10 -44 50" stroke="#DA9A6C" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
      <path d="M -30 -100 Q 0 -112 30 -100 L 26 -92 Q 0 -100 -26 -92 Z" fill="#D0905E" stroke={INK} strokeWidth={4} />
      <path d="M -16 -104 Q 0 -126 16 -104 Z" fill="#7A3A22" stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <Wrap t={t} seed="wm10" grade="grief" light={DUSK} particles={null}>
      <Svg>
        <Cam t={t} keys={t < T.nicodemus - 0.1 ? [{t: 30.8, x: 640, y: 960, z: 1.05}, {t: T.nicodemus, x: 610, y: 972, z: 1.1, ease: 'sine'}]
          : [{t: T.nicodemus - 0.1, x: 750, y: 940, z: 1.6}, {t: 35.5, x: 705, y: 950, z: 1.68, ease: 'sine'}]}>
          <defs><linearGradient id="wm10sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2A58" /><stop offset="0.6" stopColor="#A8607A" /><stop offset="1" stopColor="#F0A060" /></linearGradient></defs>
          <rect x={-400} y={-400} width={1880} height={2000} fill="url(#wm10sky)" />
          <M.Stars stars={M.makeStars('wm10', 60, -200, -300, 1500, 700)} t={t} o={0.5} glintMin={5} />
          <g transform={`translate(0 ${-TLIFT})`}>
            <RockTomb x={380} y={1660} s={0.6} roll={1} t={t} inner={0.6} />
            <path d="M -400 1660 L 1480 1660 L 1480 2600 L -400 2600 Z" fill="#6A5240" />
            <TexPath d="M -400 1660 L 1480 1660 L 1480 2600 L -400 2600 Z" name="dirt" s={0.7} blend="multiply" o={0.6} />
            <CharacterRig {...nrig} layer="body" />
            {jar}
            <CharacterRig {...nrig} layer="arms" />
          </g>
        </Cam>
        <Label x={540} y={540} text="YEARS LATER" size={82} color="#FFFFFF" t={t} at={T.later - 0.15} until={T.nicodemus - 0.2} />
        <Stamp text="NICODEMUS · JOHN 19:39" t={t} at={T.nicodemus} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S11 (35.45 → 40.45): around 180, Irenaeus, bishop of Lyon, writes ======================= */
export const S11: React.FC<ShotProps> = ({t}) => {
  const P = {x: 540, y: 1560, s: 1.35};
  const write = Math.sin(t * 9) * 4 * (1 - ramp(t, T.read, 0.3));
  const look = ramp(t, T.read - 0.1, 0.4);                       // on "read the gifts like this" he looks up to us
  const rig = {look: IRENAEUS, x: P.x, y: P.y, scale: P.s, t, seed: 81, turn: lerp(0.15, 0.02, look), turnMode: 'threeQuarter' as const,
    aim: [lerp(0.1, 0, look), lerp(0.75, 0.02, look)] as [number, number], pitch: lerp(0.45, -0.02, look),
    acting: [[-1, 'calm'], [T.read, 'conviction', 0.6]] as React.ComponentProps<typeof CharacterRig>['acting'],
    hands: {l: [-78, -238] as [number, number], r: [70 + write, -240] as [number, number]}, handShape: {l: 'open', r: 'pinch'} as React.ComponentProps<typeof CharacterRig>['handShape'],
    hold: {r: <g transform="rotate(34)"><ReedPenHeld s={1.1} /></g>}, elbowsAtSides: true, roundShoulders: true, light: WARM, formLight: true as const, bounce: '#A88E6C'};
  const deskY = P.y - 300 * P.s + 40;
  return (
    <Wrap t={t} seed="wm11" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={t < T.irenaeus - 0.1 ? [{t: 35.45, x: 540, y: 1060, z: 1.04}, {t: T.irenaeus, x: 540, y: 1052, z: 1.09, ease: 'sine'}]
          : [{t: T.irenaeus - 0.1, x: 545, y: 930, z: 1.5}, {t: 40.5, x: 540, y: 915, z: 1.62, ease: 'sine'}]}>
          <StudyRoom t={t} />
          <CharacterRig {...rig} layer="body" feetHidden />
          <DeskTop y={deskY} />
          {/* an open papyrus sheet under his hands, an inkpot on the writing side, the lamp on the other */}
          <path d={`M 330 ${deskY + 60} L 760 ${deskY + 60} L 790 ${deskY + 230} L 300 ${deskY + 230} Z`} fill="#E6CF98" stroke="#8A6E48" strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={340 + i * 4} y1={deskY + 95 + i * 26} x2={lerp(400, 740, ramp(t, 35.45 + i * 0.6, 1.2))} y2={deskY + 95 + i * 26} stroke="#3A2A1A" strokeWidth={4} opacity={0.6} />)}
          <g transform={`translate(860 ${deskY + 150})`}><ellipse cx={0} cy={10} rx={34} ry={8} fill="#000" opacity={0.4} /><path d="M -26 10 L -22 -30 Q 0 -44 22 -30 L 26 10 Z" fill="#5A4A3A" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-32} rx={14} ry={5} fill="#120C08" /></g>
          <HerodianLamp x={200} y={deskY + 150} s={4.0} t={t} dir={1} />
          <LampGlow x={230} y={deskY + 120} r={330} t={t} o={0.38} />
          <CharacterRig {...rig} layer="arms" feetHidden />
        </Cam>
        <Stamp text="c. AD 180" t={t} at={T.y180 - 0.05} y={300} />
        <Stamp text="IRENAEUS · BISHOP OF LYON" t={t} at={T.irenaeus} y={360} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S12 PAYOFF (40.45 → end): the gifts at the Child's feet — King · God · grave; on "grave" the jar at the tomb ======================= */
const PG = {gold: 440, inc: 595, myrrh: 765, y: 1760};          // the three gifts on the mat in front of the Child (world, before HLIFT)
export const S12: React.FC<ShotProps> = ({t}) => {
  const kK = ramp(t, T.king - 0.08, 0.2), kG = ramp(t, T.god - 0.08, 0.2), kR = ramp(t, T.myrrh4 - 0.06, 0.25);
  const tomb = t >= T.grave - 0.03;                              // on "grave": a NEW, wide angle of the tomb (callback, not a repeat)
  const look = ramp(t, T.myrrh4 - 0.1, 0.45);                    // on "myrrh for His grave" the Child looks down at the jar
  if (tomb) {
    return (
      <Wrap t={t} seed="wm12b" grade="grief" light={DUSK} particles={null}>
        <Svg>
          <Cam t={t} keys={[{t: T.grave - 0.03, x: 600, y: 900, z: 1.0}, {t: 44.9, x: 640, y: 905, z: 1.08, ease: 'sine'}]}>
            <defs><linearGradient id="wm12sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2A58" /><stop offset="0.6" stopColor="#A8607A" /><stop offset="1" stopColor="#F0A060" /></linearGradient></defs>
            <rect x={-400} y={-400} width={1880} height={2000} fill="url(#wm12sky)" />
            <g transform="translate(0 -300)">
              <RockTomb x={600} y={1660} s={0.72} roll={1} t={t} inner={0.4} />
              <path d="M -400 1660 L 1480 1660 L 1480 2600 L -400 2600 Z" fill="#6A5240" />
              <TexPath d="M -400 1660 L 1480 1660 L 1480 2600 L -400 2600 Z" name="dirt" s={0.7} blend="multiply" o={0.6} />
              <MyrrhJar x={740} y={1672} s={1.0} glow={0.5} glowCol="#FFC890" />
            </g>
          </Cam>
        </Svg>
      </Wrap>
    );
  }
  return (
    <Wrap t={t} seed="wm12" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 40.45, x: 600, y: 1060, z: 1.16}, {t: T.god, x: 610, y: 1075, z: 1.24, ease: 'sine'}, {t: T.myrrh4, x: 730, y: 1100, z: 1.5, ease: 'cubic'}, {t: T.grave, x: 745, y: 1106, z: 1.58, ease: 'sine'}]}>
          <g transform="translate(0 -600)">
            <HouseInside t={t} />
            <MaryAndChild t={t} childAim={[lerp(-0.2, 0.25, look), lerp(0.2, 0.85, look)]} childPitch={lerp(0.1, 0.45, look)} />
            {/* Matthew 2:11 "opening their treasures, they offered him gifts" — on the mat at His feet */}
            <GoldCasket x={PG.gold} y={PG.y} s={1.35} open={1} glint={kK} t={t} />
            <IncenseBowl x={PG.inc} y={PG.y + 4} s={1.2} smoke={kG} t={t} />
            <MyrrhJar x={PG.myrrh} y={PG.y + 6} s={0.95} glow={kR * 0.8} glowCol="#FFE6A8" />
          </g>
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ======================= THUMBNAIL — the familiar card picture + 2–3 plain words that add a question ======================= */
const THUMB_TEXT: Record<string, [string, string, string, string]> = {
  a: ['ONE GIFT', 'FOR A GRAVE?', '#FFFFFF', '#FFB08A'],
  b: ['NOT KINGS.', 'NOT THREE.', '#FFFFFF', '#FFD93B'],
  c: ['A BURIAL', 'GIFT?', '#FFFFFF', '#FFB08A'],
  d: ['WRONG', 'CARD?', '#FFFFFF', '#FFD93B'],
};
export const WmThumb: React.FC<{v?: string}> = ({v = 'a'}) => {
  const [l1, l2, c1, c2] = THUMB_TEXT[v] ?? THUMB_TEXT.a;
  const txt = {textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 900, stroke: INK, strokeWidth: 24, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const};
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
    <AbsoluteFill>
      <Wrap t={0.5} seed="wmthumb" grade="covenant" light={WARM} particles="dust">
        <Svg><Cam t={0} keys={[{t: 0, x: 540, y: 930, z: 1.42}]}><CardWorld t={0.5} lidOpen={1} glint={1} /></Cam></Svg>
      </Wrap>
      <Svg>
        <text x={540} y={290} fontSize={118} fill={c1} {...txt}>{l1}</text>
        <text x={540} y={440} fontSize={l2.length > 9 ? 120 : 150} fill={c2} {...txt}>{l2}</text>
      </Svg>
    </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

export const WM_TEST_LOOKS: {look: Look; label: string}[] = [
  {look: crowned(KING_OLD), label: 'crown · old king'}, {look: crowned(KING_YOUNG), label: 'crown · young king'},
  {look: capped(MAGI[0]), label: 'phrygian · magus 1'}, {look: capped(MAGI[2]), label: 'phrygian · magus 3 (long white)'},
];
