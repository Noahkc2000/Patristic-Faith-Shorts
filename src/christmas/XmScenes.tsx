/* "Was Christmas stolen from pagans?" — the shots. Opener family: wrong-answer (the common claim shown, then checked on a
   calendar — a question mark, never a ✕, because the cause is debated: COMMON_TRAPS 22). Through-line: THE CALENDAR (the
   viewer counts along). Re-hook at 42 %: "But Christians had been counting long before that." Answer at 74 %: the cross.
   Second turn: Christmas can still turn pagan — when the Child is covered up. Payoff: Luke 2:11 at the manger.
   Personality touch (owner 2026-12-16: "something different once in a while… without taking away the seriousness"): the
   family cat — it bats a bauble in the hook and is asleep in the gift box at the end. Holy figures: `holy`, no halos. */
import React from 'react';
import {Cam} from '../components/Cam';
import {TexPath} from '../components/Tex';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext, Look, withCleanBeard} from '../characters/Person';
import {THEOTOKOS} from '../god/GodProps';
import {JOSEPH} from '../joseph/JosephScenes';
import {Label, Stamp, Wrap, clamp, lerp, ramp, smooth} from '../joseph/JosephScenes';
import {HerodianLamp, LampGlow, ReedPenHeld} from '../props/Period1st';
import * as M from '../manger/MangerSets';
import {CardSky, CardStable, DeskTop, StudyRoom, WoodManger, HouseInside} from '../wisemen/WmSets';
import {CalWall, CalendarPage, ChristmasTree, TertPage, Codex, CrossHill, GiftBox, INK, LivingRoom, NativitySet, NeboView, RomanDining, RomanTable, SolStatue, Sofa} from './XmSets';
import {ShotProps, T} from './xmTimes';
import {StaffHeld} from '../war/WarScenes';

const FONT = "'Montserrat', 'Arial Black', sans-serif";
const R = (l: Look): Look => ({...l, hairReal: true, roundShoulders: true} as Look);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
type Acting = React.ComponentProps<typeof CharacterRig>['acting'];
type Hands = React.ComponentProps<typeof CharacterRig>['handShape'];

/* ============================== cast (casting cards: docs/christmas/script.md) ============================== */
/** present day: DAN (late 20s, grey hoodie, jeans) makes the claim; MAYA (his sister, cream sweater, a mug) doubts it;
 *  LEO (their nephew, ~8, red jumper) tears paper at the end. Modern clothes = `modern` on the Look. */
const DAN: Look = R(withCleanBeard({skin: '#E2B48C', skinShade: '#C49670', robe: '#7A808A', robeShade: '#5E646E', sleeves: 'normal', sleeveColor: '#7A808A',
  hair: '#3A2A1E', hairStyle: 'short', beard: 'short', beardColor: '#3A2A1E', modern: {pants: '#2E4A6E', shoes: '#E8E8E8', hood: true},
  face: {eyeGap: 45, eyeScale: 0.96, eyeShape: 'almond', nose: 'long', brow: 1.1, blush: 0, smile: 0.3}} as Look));
const MAYA: Look = R({skin: '#C8946A', skinShade: '#A87650', robe: '#E8D8BC', robeShade: '#CCBA9A', sleeves: 'normal', sleeveColor: '#E8D8BC',
  hair: '#1E1410', hairStyle: 'bob', beard: 'none', modern: {pants: '#3A3A44', shoes: '#5A3A2A'},
  face: {eyeGap: 44, eyeScale: 1.0, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.25, smile: 0.25}} as Look);
export const LEO: Look = R({skin: '#E6BC95', skinShade: '#C99A73', robe: '#B82A30', robeShade: '#8E1E22', sleeves: 'normal', sleeveColor: '#B82A30',
  hair: '#6A4A2A', hairStyle: 'short', beard: 'none', modern: {pants: '#2E3A5A', shoes: '#3A6ACA'},
  face: {eyeGap: 46, eyeScale: 1.12, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.35, smile: 0.5, long: 0.92}} as Look);
/** Rome at the Saturnalia: free men in tunics wearing the felt PILLEUS (the cap everyone wore for the festival — Martial 14.1;
 *  Seneca, Ep. 18.3): a soft brimless cap built into the rig so it wraps the skull (head 'phrygian', felt colour) */
const roman = (skin: string, shade: string, robe: string, robeShade: string, hair: string, beard: Look['beard'], face: Look['face'], cap: string): Look =>
  R(withCleanBeard({skin, skinShade: shade, robe, robeShade, sleeves: 'normal', sleeveColor: robe, belt: '#5A3E26', stripes: '#8E2A22',
    hair, hairStyle: 'short', beard, beardColor: hair, feet: '#5A3E26', head: 'pilleus', headColor: cap, face} as Look));
const ROMANS = [
  roman('#E2B48C', '#C49670', '#F0E6D0', '#D4C8AE', '#3A2A1E', 'none', {eyeGap: 45, eyeShape: 'almond', nose: 'long', brow: 1.08, blush: 0.2, smile: 0.6}, '#C8B08A'),
  roman('#C8946A', '#A87650', '#C89A5A', '#A87C3C', '#1E1410', 'short', {eyeGap: 46, eyeShape: 'deep', nose: 'hook', brow: 1.12, blush: 0, smile: 0.6, lines: true}, '#9A5A3A'),
  roman('#D8A47A', '#BB885C', '#6A8A9A', '#4E6E7E', '#6A6058', 'trimmed', {eyeGap: 44, eyeShape: 'round', nose: 'dot', brow: 1.05, blush: 0.15, smile: 0.6}, '#E2D6BC'),
];
/** Tertullian of Carthage (c. 155–240): a North African Roman, writing in Latin c. 200 — a white tunic and a dark pallium,
 *  dark hair and beard, olive-brown skin (no vestments: the later forms did not exist yet) */
const TERTULLIAN: Look = R(withCleanBeard({skin: '#B8835A', skinShade: '#9A6A44', robe: '#ECE4D0', robeShade: '#D0C6AE', sleeves: 'normal', sleeveColor: '#ECE4D0',
  himation: '#3A3430', hair: '#1E1612', hairStyle: 'short', beard: 'medium', beardColor: '#1E1612', feet: '#4A3020',
  face: {eyeGap: 45, eyeScale: 0.92, eyeShape: 'deep', nose: 'hook', lines: true, brow: 1.14, blush: 0, smile: 0.12, long: 1.04}} as Look));
const MARY: Look = R(THEOTOKOS);
const JOSEPH_R: Look = R(withCleanBeard(JOSEPH));
/** shepherds of Bethlehem (Luke 2:8–20): rough wool tunics and goat-hair cloaks, a staff; an old one and a young one */
const SHEP_OLD: Look = R(withCleanBeard({skin: '#C08A5E', skinShade: '#A06E44', robe: '#8A7458', robeShade: '#6A583E', sleeves: 'normal', sleeveColor: '#8A7458',
  chlamys: '#4A3E30', belt: '#3A2A1C', hair: '#B8B0A4', hairStyle: 'short', beard: 'long', beardColor: '#C8C0B4', feet: '#4A3020',
  face: {eyeGap: 45, eyeShape: 'deep', nose: 'long', lines: true, brow: 1.1, blush: 0, smile: 0.2}} as Look));
const SHEP_YOUNG: Look = R({skin: '#C8946A', skinShade: '#A87650', robe: '#A88A62', robeShade: '#887048', sleeves: 'normal', sleeveColor: '#A88A62',
  belt: '#3A2A1C', hair: '#2A1C12', hairStyle: 'short', beard: 'none', feet: '#4A3020',
  face: {eyeGap: 46, eyeScale: 1.05, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.2, smile: 0.3}} as Look);

/** Moses at 120 on Mount Nebo (Deuteronomy 34:1–7: "his eye was not dim, nor his natural force abated"): white hair and a
 *  long white beard as in the icons, plain wool tunic, a brown mantle over the shoulders, a shepherd's staff. Strong, not frail. */
const MOSES: Look = R(withCleanBeard({skin: '#C08A60', skinShade: '#A06E48', robe: '#C2AE8A', robeShade: '#A28E6C', sleeves: 'normal', sleeveColor: '#C2AE8A',
  belt: '#5A3E26', himation: '#7A5638', hair: '#E6E0D6', hairStyle: 'short', head: 'headcloth', headColor: '#D8CCB0', beard: 'full', beardColor: '#ECE6DC', feet: '#5A3E26',
  face: {eyeGap: 45, eyeShape: 'deep', nose: 'hook', stache: 'full', lines: true, brow: 0.95, blush: 0, smile: 0.1, hollowSoft: true}} as Look));

const WARM = {color: '#FFD09A', angle: 120, strength: 0.75};
const LAMP = {color: '#FFB86A', angle: 140, strength: 0.8};
const DUSK = {color: '#FFB07A', angle: 150, strength: 0.7};
const STAR_L = {color: '#CFE0FF', angle: 60, strength: 0.6};

/* ============================== small things ============================== */
/** the family cat (personality touch — light comedy on an animal only, never on holy figures) */
const Cat: React.FC<{x: number; y: number; s?: number; t: number; swat?: number; asleep?: boolean}> = ({x, y, s = 1, t, swat = 0, asleep = false}) => {
  const tail = Math.sin(t * 2.2) * 14;
  const paw = asleep ? 0 : Math.sin(clamp(swat) * Math.PI) * 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.3} />
      <path d={`M 60 -30 Q 120 ${-40 + tail} 130 ${-90 + tail}`} stroke="#E08A3A" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={`M 60 -30 Q 120 ${-40 + tail} 130 ${-90 + tail}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" opacity={0} />
      <ellipse cx={10} cy={-40} rx={78} ry={asleep ? 36 : 46} fill="#E8963E" stroke={INK} strokeWidth={6} />
      {[-30, 0, 30].map((sx) => <path key={sx} d={`M ${sx} -84 Q ${sx + 6} -60 ${sx} -40`} stroke="#B8642A" strokeWidth={6} fill="none" opacity={0.8} />)}
      <g transform={asleep ? 'translate(-60 -40)' : 'translate(-62 -88)'}>
        <path d="M -40 -20 L -34 -62 L -10 -34 Z M 40 -20 L 34 -62 L 10 -34 Z" fill="#E8963E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={46} ry={40} fill="#EFA04A" stroke={INK} strokeWidth={6} />
        {asleep ? <path d="M -24 -2 Q -14 6 -4 -2 M 4 -2 Q 14 6 24 -2" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          : <g><ellipse cx={-16} cy={-4} rx={8} ry={11} fill="#2A3A1A" /><ellipse cx={16} cy={-4} rx={8} ry={11} fill="#2A3A1A" /><circle cx={-13} cy={-8} r={3} fill="#FFF" /><circle cx={19} cy={-8} r={3} fill="#FFF" /></g>}
        <path d="M -5 12 L 5 12 L 0 18 Z" fill="#C85A5A" />
        <path d="M -20 16 L -56 10 M -20 20 L -56 24 M 20 16 L 56 10 M 20 20 L 56 24" stroke="#F4E8D8" strokeWidth={2.5} />
      </g>
      {/* the swatting front paw */}
      {!asleep && <ellipse cx={-70 - paw * 26} cy={-14 - paw * 60} rx={16} ry={12} fill="#EFA04A" stroke={INK} strokeWidth={5} />}
    </g>
  );
};
/** a glass bauble swinging on its hook (it swings when the cat taps it) */
const Bauble: React.FC<{x: number; y: number; t: number; hit: number}> = ({x, y, t, hit}) => {
  const a = hit > 0 ? Math.sin((t - hit) * 7) * 26 * Math.exp(-(t - hit) * 1.6) * (t > hit ? 1 : 0) : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <line x1={0} y1={0} x2={0} y2={40} stroke="#C8A050" strokeWidth={2} />
      <rect x={-7} y={36} width={14} height={10} fill="#C8A050" stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={72} r={28} fill="#2A6ACA" stroke={INK} strokeWidth={4} /><circle cx={-9} cy={62} r={7} fill="#FFFFFF" opacity={0.6} />
    </g>
  );
};
/** a rubber-stamp "FACT CHECK" mark (the channel's own device, used once per myth video) */
const FactStamp: React.FC<{x: number; y: number; t: number; at: number; text?: string}> = ({x, y, t, at, text = 'FACT CHECK'}) => {
  const k = clamp((t - at) / 0.12);
  if (k <= 0) return null;
  const sc = 1.6 - 0.6 * smooth(k);
  return (
    <g transform={`translate(${x} ${y}) rotate(-8) scale(${sc})`} opacity={k}>
      <rect x={-250} y={-62} width={500} height={124} rx={14} fill="none" stroke="#D8262A" strokeWidth={12} />
      <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={74} letterSpacing={4} fill="#D8262A">{text}</text>
    </g>
  );
};

/* ======================= S1 HOOK (0 → T.saturnalia1 − 0.35 ≈ 3.4 s): the living room — Dan points at the tree: "stolen from pagans" ======================= */
const ROOM_P = {dan: {x: 600, y: 1690, s: 0.98}, maya: {x: 845, y: 1700, s: 0.94}, tree: {x: 260, y: 1600, s: 1.08}};
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const lit = smooth((t - 0.75) / 0.45);                               // 1.0 s event: the tree lights switch on, tier by tier
  return (
    <Wrap t={t} seed="xm1" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 0, x: 560, y: 1140, z: 1.3}, {t: 0.8, x: 565, y: 1138, z: 1.34, ease: 'sine'}, {t: 1.05, x: 590, y: 1110, z: 1.56, ease: 'expo'}, {t: 2.5, x: 600, y: 1105, z: 1.64, ease: 'sine'}, {t: 2.62, x: 600, y: 1105, z: 1.64}, {t: 3.5, x: 660, y: 1100, z: 1.72, ease: 'sine'}]}>
          <LivingRoom t={t} />
          <Sofa x={760} y={1560} w={620} />
          <ChristmasTree x={ROOM_P.tree.x} y={ROOM_P.tree.y} s={ROOM_P.tree.s} t={t} lit={lit} />
          <Bauble x={ROOM_P.tree.x - 120} y={1430} t={t} hit={1.05} />
          <Cat x={ROOM_P.tree.x - 70} y={1640} s={0.62} t={t} swat={(t - 0.9) / 0.3} />
          <GiftBox x={380} y={1640} w={130} h={100} col="#2A6A3A" rib="#D8B040" />
          <CharacterRig look={MAYA} x={ROOM_P.maya.x} y={ROOM_P.maya.y} scale={ROOM_P.maya.s} t={t} seed={12} flip turn={-0.35} turnMode="threeQuarter"
            aim={[-0.7, 0.1]} acting={[[-1, 'skepticism', 0.7], [T.pagans + 0.3, 'skepticism', 1.0]] as Acting} hands={{l: [-40, -300], r: [36, -296]}} handShape={{l: 'cup', r: 'grip'} as Hands}
            hold={{r: <g><rect x={-22} y={-40} width={44} height={52} rx={6} fill="#C83A3A" stroke={INK} strokeWidth={4} /><path d="M 22 -30 Q 40 -18 22 -4" stroke={INK} strokeWidth={5} fill="none" /></g>}}
            elbowsAtSides light={WARM} formLight bounce="#A86A4A" />
          <CharacterRig look={DAN} x={ROOM_P.dan.x} y={ROOM_P.dan.y} scale={ROOM_P.dan.s} t={t} seed={11} turn={0.2} turnMode="threeQuarter"
            pose="gesturePoint" actionAt={-0.6} pointAt={[-230, -380]} pointHand="l" aim={[0.05, 0.05]}
            acting={[[-1, 'smug', 0.55], [1.0, 'smug', 0.75]]as Acting} light={WARM} formLight bounce="#A86A4A" />
        </Cam>
      </Svg>
    </Wrap>
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ======================= S2 (2.45 → 3.68): "Saturnalia." — a Roman dinner in felt caps ======================= */
export const S2: React.FC<ShotProps> = ({t}) => {
  const toast = smooth((t - (T.saturnalia1 + 0.05)) / 0.35);
  return (
    <Wrap t={t} seed="xm2" grade="trial" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.saturnalia1 - 0.4, x: 540, y: 1150, z: 1.22}, {t: T.sun1, x: 560, y: 1130, z: 1.32, ease: 'sine'}]}>
          <RomanDining t={t} />
          {ROMANS.map((look, i) => {
            const P = [{x: 300, y: 1640, s: 0.92}, {x: 560, y: 1610, s: 0.88}, {x: 820, y: 1640, s: 0.92}][i];
            const up = i === 1 ? toast : 0;
            return <CharacterRig key={i} look={look} x={P.x} y={P.y} scale={P.s} t={t} seed={20 + i} flip={i === 2} turn={[0.3, 0, -0.3][i]} turnMode="threeQuarter"
              aim={[[0.5, 0], [0, 0.1], [-0.5, 0]][i] as [number, number]} acting={[[-1, 'joy', 0.7]] as Acting}
              hands={{l: [-60, -260], r: [lerp(70, 84, up), lerp(-292, -345, up)]}} handShape={{l: 'relaxed', r: 'grip'} as Hands}
              hold={{r: <g><path d="M -16 -44 L 16 -44 L 8 -8 L -8 -8 Z" fill="#C8A050" stroke={INK} strokeWidth={4} /><rect x={-3} y={-8} width={6} height={16} fill="#C8A050" /></g>}}
              elbowsAtSides light={LAMP} formLight bounce="#8A5A3A" />;
          })}
          <RomanTable x={560} y={1700} />
        </Cam>
        <Stamp text="ROME · A WINTER FESTIVAL" t={t} at={T.saturnalia1 - 0.2} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S3 (3.68 → 4.86): "The sun god." — Sol, low angle ======================= */
export const S3: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm3" grade="revelation" light={{color: '#FFD27A', angle: 90, strength: 0.8}} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.sun1 - 0.1, x: 540, y: 1120, z: 1.05, r: 3}, {t: T.dec1, x: 540, y: 1090, z: 1.14, r: 1, ease: 'sine'}]}>
        <defs><linearGradient id="xm3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A3A1E" /><stop offset="0.6" stopColor="#C8823A" /><stop offset="1" stopColor="#F0C070" /></linearGradient></defs>
        <rect x={-400} y={-400} width={1880} height={2800} fill="url(#xm3sky)" />
        {[-120, 1200].map((cx) => <g key={cx}><rect x={cx - 60} y={200} width={120} height={1700} fill="#E2DCCF" stroke={INK} strokeWidth={6} />
          {Array.from({length: 7}).map((_, i) => <line key={i} x1={cx - 40 + i * 13} y1={240} x2={cx - 40 + i * 13} y2={1880} stroke="#BEB6A6" strokeWidth={4} />)}</g>)}
        <SolStatue x={540} y={1900} s={1.12} t={t} />
      </Cam>
      <Label x={540} y={300} text="SOL · THE SUN GOD" size={78} color="#FFD93B" t={t} at={T.sun1 - 0.08} />
    </Svg>
  </Wrap>
);

/* ======================= S4 (4.86 → 6.22): "December twenty-fifth." — the claim lands on the calendar ======================= */
export const S4: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm4" grade="neutral" light={WARM} particles={null}>
    <Svg>
      <Cam t={t} keys={[{t: T.dec1 - 0.1, x: 540, y: 900, z: 1.0}, {t: T.check, x: 600, y: 930, z: 1.12, ease: 'sine'}]}>
        <CalWall t={t} />
        <CalendarPage x={540} y={820} s={0.78} month={11} ring={[25, smooth((t - T.dec1) / 0.4), '#E0262A']} q={[25, ramp(t, T.dec1 + 0.35, 0.2)]} />
      </Cam>
      <Label x={540} y={330} text="25 DECEMBER?" size={86} color="#FFFFFF" t={t} at={T.dec1 - 0.05} />
    </Svg>
  </Wrap>
);

/* ======================= S5 (6.22 → 10.85): "So check the calendar. Saturnalia ended on December twenty-third." ======================= */
export const S5: React.FC<ShotProps> = ({t}) => {
  const close = t >= T.saturnalia2 - 0.1;
  const fill = smooth((t - (T.saturnalia2 - 0.05)) / 0.9);
  const end23 = smooth((t - T.dec23) / 0.35);
  const to25 = smooth((t - (T.dec23 + 0.6)) / 0.6);
  const keys = !close ? [{t: T.check - 0.12, x: 540, y: 900, z: 0.94}, {t: T.saturnalia2, x: 540, y: 910, z: 1.0, ease: 'sine' as const}]
    : [{t: T.saturnalia2 - 0.1, x: 500, y: 1080, z: 1.5}, {t: T.dec23 + 0.5, x: 520, y: 1090, z: 1.58, ease: 'sine' as const}, {t: T.feast1, x: 610, y: 1095, z: 1.68, ease: 'cubic' as const}];
  return (
    <Wrap t={t} seed="xm5" grade="neutral" light={WARM} particles={null}>
      <Svg>
        <Cam t={t} keys={keys}>
          <CalWall t={t} />
          <CalendarPage x={540} y={820} s={0.78} month={11} shade={[17, 23, '#C8262A', fill]} ring={[23, end23, '#FFD93B']} q={[25, to25]}
            tags={[{day: 18, text: 'SATURNALIA', col: '#FFFFFF', k: fill}, {day: 23, text: 'ENDS', col: '#FFD93B', k: end23}]} />
        </Cam>
        {!close && <FactStamp x={540} y={470} t={t} at={T.check + 0.05} />}
      </Svg>
    </Wrap>
  );
};

/* ======================= S6 (10.85 → 12.7): "And the sun god's December feast?" — CU on Sol's crown ======================= */
export const S6: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm6" grade="revelation" light={{color: '#FFD27A', angle: 90, strength: 0.8}} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.feast1 - 0.1, x: 560, y: 860, z: 1.9, r: -2}, {t: T.first, x: 540, y: 830, z: 2.05, r: 0, ease: 'sine'}]}>
        <defs><linearGradient id="xm6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2E18" /><stop offset="1" stopColor="#D89A4A" /></linearGradient></defs>
        <rect x={-400} y={-400} width={1880} height={2800} fill="url(#xm6sky)" />
        <SolStatue x={540} y={1800} s={1.12} t={t} />
      </Cam>
      {(() => { const q = ramp(t, T.feastQ - 0.05, 0.2); return q > 0.01 ? <text x={850} y={640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200 * (0.8 + 0.2 * q)} fill="#FFD93B" stroke={INK} strokeWidth={20} paintOrder="stroke" opacity={q}>?</text> : null; })()}
    </Svg>
  </Wrap>
);

/* ======================= S7 (12.7 → 16.0): "Its first clear record comes from the year 354." — the codex ======================= */
const STUDY_BG = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#2A1C14" />
    <g style={{mixBlendMode: 'screen'}}><ellipse cx={540} cy={900} rx={760} ry={640} fill="#FFB45A" opacity={0.18} style={{filter: 'blur(80px)'}} /></g>
    <rect x={-400} y={1380} width={1880} height={1200} fill="#4A3020" />
    <LampGlow x={980} y={1240} r={360} t={t} o={0.4} />
  </g>
);
export const S7: React.FC<ShotProps> = ({t}) => {
  const hi = smooth((t - (T.record - 0.1)) / 0.5);
  return (
    <Wrap t={t} seed="xm7" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.first - 0.15, x: 540, y: 1060, z: 0.98}, {t: T.y354, x: 700, y: 1060, z: 1.35, ease: 'cubic'}, {t: T.roman, x: 720, y: 1064, z: 1.42, ease: 'sine'}]}>
          {STUDY_BG(t)}
          <Codex x={540} y={1060} s={1.0} title="ROMAN CALENDAR" sub="the Chronograph of 354" pic="sun" picLabel="DECEMBER"
            lines={[['DEC 24', 'VIIII Kal. Ian.'], ['DEC 25: BIRTHDAY\nOF THE UNCONQUERED\nSUN · 30 RACES', 'N(atalis) Invicti · C(ircenses) M(issus) XXX'], ['DEC 26', 'VII Kal. Ian.']]} hi={[[1], hi]} />
          <HerodianLamp x={980} y={1400} s={3.2} t={t} dir={-1} />
        </Cam>
        <Label x={540} y={430} text="AD 354" size={120} color="#FFD93B" t={t} at={T.y354 - 0.05} />
        <Stamp text="THE CHRONOGRAPH OF 354" t={t} at={T.first} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S8 (16.0 → 20.1): "In a Roman calendar that also lists Christ's birth that day." ======================= */
export const S8: React.FC<ShotProps> = ({t}) => {
  const close = t >= T.christs - 0.1;
  const hi = smooth((t - (T.christs - 0.05)) / 0.6);
  const turn = 1 - smooth((t - (T.roman - 0.1)) / 0.35);
  return (
    <Wrap t={t} seed="xm8" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={!close ? [{t: T.roman - 0.1, x: 540, y: 1060, z: 1.0}, {t: T.christs, x: 560, y: 1050, z: 1.06, ease: 'sine'}]
          : [{t: T.christs - 0.1, x: 760, y: 1090, z: 1.5}, {t: T.but1, x: 780, y: 1095, z: 1.58, ease: 'sine'}]}>
          {STUDY_BG(t)}
          <g transform={`translate(${turn * 300} 0)`}>
            <Codex x={540} y={1060} s={1.0} title="FEASTS OF THE MARTYRS" sub="the same book, another page" pic="star" picLabel="BETHLEHEM"
              lines={[['DEC 25:', 'VIII Kal. Ian.'], ['CHRIST IS BORN', 'natus Christus'], ['IN BETHLEHEM\nOF JUDEA', 'in Betleem Iudeae']]} hi={[[0, 1, 2], hi]} />
          </g>
          <HerodianLamp x={980} y={1400} s={3.2} t={t} dir={-1} />
        </Cam>
        <Label x={540} y={430} text="SAME BOOK" size={96} color="#FFFFFF" t={t} at={T.roman} until={T.christs - 0.15} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S9 RE-HOOK (20.1 → 22.8): "But Christians had been counting long before that." ======================= */
export const S9: React.FC<ShotProps> = ({t}) => {
  const back = smooth((t - (T.counting - 0.1)) / 0.9);
  const x354 = 880, x200 = 200, xm = lerp(x354, x200, back), y = 980;
  const txt = {fontFamily: FONT, fontWeight: 900, textAnchor: 'middle' as const};
  return (
    <Wrap t={t} seed="xm9" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.but1 - 0.1, x: 560, y: 990, z: 1.0}, {t: T.around, x: 520, y: 990, z: 1.05, ease: "sine"}]}>
          <rect x={-400} y={-400} width={1880} height={2800} fill="#3A2418" />
          <path d="M 40 620 L 1040 600 L 1050 1360 L 30 1380 Z" fill="#EADBB4" stroke={INK} strokeWidth={8} />
          <TexPath d="M 40 620 L 1040 600 L 1050 1360 L 30 1380 Z" name="parchment" s={0.8} blend="multiply" o={0.55} />
          {Array.from({length: 9}).map((_, i) => { const x = 200 + i * 85; return <line key={i} x1={x} y1={y - 18} x2={x} y2={y + 18} stroke="#6A5440" strokeWidth={4} />; })}
          <line x1={150} y1={y} x2={930} y2={y} stroke="#6A5440" strokeWidth={10} strokeLinecap="round" />
          <line x1={xm} y1={y} x2={x354} y2={y} stroke="#C8262A" strokeWidth={18} strokeLinecap="round" />
          {/* AD 354: the codex · AD 200: Tertullian's scroll */}
          <g transform={`translate(${x354} ${y - 170})`}><rect x={-70} y={-60} width={140} height={110} fill="#7A2A1E" stroke={INK} strokeWidth={6} /><rect x={-58} y={-48} width={116} height={86} fill="#E8D8B2" /><path d="M 0 -48 L 0 38" stroke={INK} strokeWidth={4} /></g>
          <g transform={`translate(${x200} ${y - 170})`} opacity={back}><rect x={-60} y={-50} width={120} height={90} fill="#F2E6C4" stroke={INK} strokeWidth={6} /><circle cx={-60} cy={-5} r={20} fill="#C8A870" stroke={INK} strokeWidth={5} /><circle cx={60} cy={-5} r={20} fill="#C8A870" stroke={INK} strokeWidth={5} />
            {[0, 1, 2].map((i) => <line key={i} x1={-34} y1={-26 + i * 22} x2={34} y2={-26 + i * 22} stroke="#5A4A38" strokeWidth={4} />)}</g>
          {[[x200, 'AD 200'], [x354, 'AD 354']].map(([x, l], i) => <g key={i}><line x1={x as number} y1={y - 40} x2={x as number} y2={y + 40} stroke={INK} strokeWidth={10} />
            <text x={x as number} y={y + 120} fontSize={70} fill="#3A2418" {...txt}>{l}</text></g>)}
          <g transform={`translate(${xm} ${y})`}><circle r={30} fill="#C8262A" stroke={INK} strokeWidth={6} /></g>
        </Cam>
        <Label x={540} y={430} text="150 YEARS EARLIER" size={80} color="#FFD93B" t={t} at={T.before - 0.1} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S10 (22.8 → 26.3): Tertullian writes in Carthage, c. AD 200 ======================= */
export const S10: React.FC<ShotProps> = ({t}) => {
  const P = {x: 540, y: 1560, s: 1.35};
  const LINE = 0.95, RET = 0.16;                                       // s per written line · s for the lifted return
  const wp = Math.max(0, t - (T.around - 0.1)) / LINE, li = Math.min(3, Math.floor(wp)), lu = Math.min(1, wp - li);
  const along = lu < 1 - RET / LINE ? smooth(lu / (1 - RET / LINE) * 0.98 + 0.02) : 1 - smooth((lu - (1 - RET / LINE)) / (RET / LINE));
  const lifting = lu >= 1 - RET / LINE;
  const strokeY = lifting ? -7 : Math.sin(t * Math.PI * 2 * 6) * 2.2;    // letters: tiny up-down strokes; lifted on the return
  const handX = 46 + 54 * along, handY = -244 + li * 4 + strokeY;     // rig units (scale 1.35): a 90 px line on the sheet
  const close = t >= T.tertullian - 0.1;
  const rig = {look: TERTULLIAN, x: P.x, y: P.y, scale: P.s, t, seed: 91, turn: 0.15, turnMode: 'threeQuarter' as const,
    aim: [0.1, 0.75] as [number, number], pitch: 0.45, acting: [[-1, 'calm'], [T.march - 0.3, 'conviction', 0.5]] as Acting,
    hands: {l: [-78, -238] as [number, number], r: [handX, handY] as [number, number]}, handShape: {l: 'open', r: 'pinch'} as Hands,
    hold: {r: <g transform="rotate(34)"><ReedPenHeld s={1.1} /></g>}, elbowsAtSides: true, light: LAMP, formLight: true as const, bounce: '#A88E6C'};
  const deskY = P.y - 300 * P.s + 40;
  return (
    <Wrap t={t} seed="xm10" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={!close ? [{t: T.around - 0.1, x: 540, y: 1060, z: 1.04}, {t: T.tertullian, x: 540, y: 1052, z: 1.09, ease: 'sine'}]
          : [{t: T.tertullian - 0.1, x: 560, y: 900, z: 1.1}, {t: T.dated, x: 580, y: 905, z: 1.15, ease: 'sine'}]}>
          <g transform="translate(0 -200)">{/* the whole study lifted so the writing hands sit ABOVE the caption band (y < 58 %) */}
          <StudyRoom t={t} />
          <rect x={-100} y={1600} width={1280} height={700} fill="#3A2616" />
          <CharacterRig {...rig} layer="body" feetHidden />
          <DeskTop y={deskY} />
          <path d={`M 330 ${deskY + 60} L 760 ${deskY + 60} L 790 ${deskY + 230} L 300 ${deskY + 230} Z`} fill="#E6CF98" stroke="#8A6E48" strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => {
            const x0 = P.x + 40 * P.s, full = P.x + 100 * P.s;
            const end = i < li || (i === li && lifting) ? full : i === li ? P.x + (handX - 6) * P.s : x0;
            const yy = P.y + (-244 + i * 4) * P.s + 74 + i * 22;
            return end > x0 + 2 ? <path key={i} d={`M ${x0} ${yy} ${Array.from({length: Math.max(2, Math.floor((end - x0) / 7))}).map((_, k, arr) => { const xx = x0 + (end - x0) * (k + 1) / arr.length; return `L ${xx.toFixed(1)} ${(yy + Math.sin(k * 1.9) * 3).toFixed(1)}`; }).join(' ')}`}
              stroke="#2A1C10" strokeWidth={3.5} fill="none" opacity={0.75} strokeLinejoin="round" /> : null; })}
          <g transform={`translate(860 ${deskY + 150})`}><ellipse cx={0} cy={10} rx={34} ry={8} fill="#000" opacity={0.4} /><path d="M -26 10 L -22 -30 Q 0 -44 22 -30 L 26 10 Z" fill="#5A4A3A" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-32} rx={14} ry={5} fill="#120C08" /></g>
          <HerodianLamp x={200} y={deskY + 150} s={4.0} t={t} dir={1} />
          <LampGlow x={230} y={deskY + 120} r={330} t={t} o={0.38} />
          <CharacterRig {...rig} layer="arms" feetHidden />
          </g>
        </Cam>
        <Stamp text="c. AD 200" t={t} at={T.y200 - 0.05} y={300} />
        <Stamp text="EARLY CHRISTIAN WRITER · CARTHAGE" t={t} at={T.tertullian} y={360} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S10c ("dated Jesus' death to March twenty-fifth"): Tertullian's own page, close ======================= */
export const S10c: React.FC<ShotProps> = ({t}) => {
  const write = 1;   // his finished page (no pen moving by itself); the entries light up as they are spoken
  const hi = smooth((t - (T.death - 0.05)) / 0.5);
  const gloss = ramp(t, T.march + 0.1, 0.18);
  return (
    <Wrap t={t} seed="xm10c" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.dated - 0.15, x: 540, y: 1000, z: 1.02, r: -2}, {t: T.death - 0.1, x: 560, y: 900, z: 1.14, r: -1, ease: 'sine'}, {t: T.march + 0.4, x: 540, y: 930, z: 1.2, r: 0, ease: 'sine'}]}>
          <TertPage write={write} hi={hi} gloss={gloss} />
          {/* his writing hand: forearm in from the lower right (the writer sits on this side), the reed pen pinched between
              thumb and two fingers, nib on the line; the hand lifts away once the entry is written */}

        </Cam>
        <Stamp text="TERTULLIAN · c. AD 200" t={t} at={T.dated - 0.1} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S10b (26.3 → 28.45): "…Jesus' death to March twenty-fifth." — the cross at dusk ======================= */
export const S10b: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm10b" grade="grief" light={DUSK} particles={null}>
    <Svg>
      <Cam t={t} keys={[{t: T.march + 0.35, x: 540, y: 980, z: 1.04}, {t: T.many, x: 540, y: 950, z: 1.12, ease: 'sine'}]}>
        <CrossHill t={t} sky="dusk" />
      </Cam>
      <Label x={540} y={430} text="HIS DEATH" size={90} color="#FFFFFF" t={t} at={T.march + 0.35} />
      <Label x={540} y={560} text="25 MARCH" size={110} color="#FFD93B" t={t} at={T.march + 0.45} />
    </Svg>
  </Wrap>
);

/* ======================= S10d (v4): "Many believed the righteous die on the day their life began." — Moses on Nebo =======================
   The belief needs an EXAMPLE the viewer can see (VISUAL_STORYTELLING ladder: example rung): Jewish tradition says Moses died on
   his birthday, 7 Adar (b. Kiddushin 38a; b. Sotah 13b). He looks out over the land at sunset (Deut 34:1–4), the staff planted. */
export const S10d: React.FC<ShotProps> = ({t}) => {
  const look = smooth((t - (T.righteous - 0.2)) / 0.8);
  return (
    <Wrap t={t} seed="xm10d" grade="covenant" light={DUSK} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.many - 0.1, x: 540, y: 1010, z: 1.1}, {t: T.began1 - 0.3, x: 510, y: 1025, z: 1.18, ease: 'sine'}, {t: T.began1 - 0.05, x: 430, y: 1000, z: 1.42, ease: 'expo'}, {t: T.so2, x: 420, y: 1005, z: 1.48, ease: 'sine'}]}>
          <NeboView t={t} />
          <CharacterRig look={MOSES} holy x={330} y={1500} scale={0.92} t={t} seed={141} turn={0.25 + 0.3 * look} turnMode="threeQuarter"
            aim={[0.35 + 0.5 * look, -0.05]} pitch={-0.05} acting={[[-1, 'calm', 0.5], [T.righteous, 'awe', 0.45]] as Acting}
            hands={{l: [-104, -218], r: [200, -300]}} handShape={{r: 'grip'} as Hands} hold={{r: <StaffHeld foot={300} />}} elbowsAtSides light={DUSK} formLight bounce="#B08A6A" />
        </Cam>
        <Stamp text="AN OLD JEWISH TRADITION" t={t} at={T.many} y={300} />
        <Label x={540} y={410} text="MOSES" size={96} color="#FFFFFF" t={t} at={T.righteous} />
        <Label x={540} y={520} text="DIED ON" size={84} color="#FFD93B" t={t} at={T.began1 - 0.1} />
        <Label x={540} y={620} text="HIS BIRTHDAY" size={96} color="#FFD93B" t={t} at={T.began1 + 0.05} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S11 (28.45 → 31.5): "…conceived on that same day." — the cross | Nazareth, both 25 MARCH ======================= */
export const S11: React.FC<ShotProps> = ({t}) => {
  const split = smooth((t - (T.began2 + 0.2)) / 0.5);
  const same = ramp(t, T.same - 0.05, 0.25);
  return (
    <Wrap t={t} seed="xm11" grade="revelation" light={WARM} particles="dust">
      <Svg>
        {/* right half: Mary in the house at Nazareth, light from the window (Luke 1:26–38) */}
        <g>
          <Cam t={t} keys={[{t: T.so2 - 0.1, x: 640, y: 850, z: 1.3}, {t: T.count, x: 660, y: 840, z: 1.42, ease: 'sine'}]}>
            <g transform="translate(0 -600)">
              <HouseInside t={t} doorLight={1.2} />
              <g style={{mixBlendMode: 'screen'}}>{Array.from({length: 5}).map((_, i) => <path key={i} d={`M ${300 + i * 30} 1100 L ${520 + i * 60} 1900 L ${580 + i * 60} 1900 L ${330 + i * 30} 1100 Z`} fill="#FFE8B0" opacity={0.12} />)}</g>
              <CharacterRig look={MARY} holy x={680} y={1700} scale={1.0} t={t} seed={92} turn={-0.25} turnMode="threeQuarter" aim={[-0.5, -0.5]} pitch={-0.25}
                acting={[[-1, 'awe', 0.5]] as Acting} hands={{l: [-104, -218], r: [34, -330]}} handShape={{l: 'relaxed', r: 'open'} as Hands} elbowsAtSides light={WARM} formLight bounce="#A88E6C" />
            </g>
          </Cam>
        </g>
        {/* left half slides in: the cross */}
        {split > 0.01 && (
          <g clipPath="url(#xm11clip)">
            <defs><clipPath id="xm11clip"><rect x={0} y={0} width={540 * split} height={1920} /></clipPath></defs>
            <g transform={`translate(${-540 * (1 - split)} 0)`}>
              <Cam t={t} keys={[{t: T.so2 - 0.1, x: 540, y: 1000, z: 1.1}, {t: T.count, x: 540, y: 980, z: 1.15, ease: 'sine'}]}><g transform="translate(-270 0)"><CrossHill t={t} sky="dusk" /></g></Cam>
            </g>
            <rect x={540 * split - 6} y={0} width={12} height={1920} fill="#FFFFFF" />
          </g>
        )}
        <Label x={810} y={580} text="CONCEIVED" size={60} color="#FFFFFF" t={t} at={T.began2 - 0.1} />
        <Label x={810} y={680} text="25 MARCH" size={64} color="#FFD93B" t={t} at={T.began2 + 0.05} />
        {split > 0.3 && <Label x={270} y={580} text="DIED" size={60} color="#FFFFFF" t={t} at={T.began2 + 0.45} />}
        {split > 0.3 && <Label x={270} y={680} text="25 MARCH" size={64} color="#FFD93B" t={t} at={T.began2 + 0.5} />}
        {same > 0.01 && <Label x={540} y={385} text="SAME DAY" size={100} color="#FFFFFF" t={t} at={T.same - 0.05} />}
        <Stamp text="AUGUSTINE · ON THE TRINITY 4.5" t={t} at={T.so2} y={285} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S12 (31.5 → 35.35): "Now count nine months on the calendar. December twenty-fifth." ======================= */
export const S12: React.FC<ShotProps> = ({t}) => {
  const t0 = T.nine - 0.05, t1 = T.dec25 - 0.1;
  const u = clamp((t - t0) / (t1 - t0));
  const n = Math.min(9, Math.floor(u * 9.0001));                   // months counted
  const sub = u * 9 - n;
  const month = 2 + n;                                             // March (2) → December (11)
  const flip = n < 9 ? smooth((sub - 0.75) / 0.25) : 0;
  const ring = smooth((t - T.dec25) / 0.45);
  return (
    <Wrap t={t} seed="xm12" grade={n >= 9 ? 'revelation' : 'neutral'} light={WARM} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.count - 0.15, x: 560, y: 860, z: 1.12, r: -3}, {t: T.dec25, x: 540, y: 880, z: 1.16, r: -1, ease: 'sine'}, {t: T.oldest, x: 630, y: 1100, z: 1.5, r: 0, ease: 'cubic'}]}>
          <CalWall t={t} tone="dusk" />
          <CalendarPage x={540} y={820} s={0.78} month={month} flip={flip} ring={n >= 9 ? [25, ring, '#FFD93B'] : month === 2 ? [25, 1, '#E0262A'] : undefined}
            tags={n >= 9 ? [{day: 25, text: 'CHRISTMAS', col: '#FFD93B', k: ring}] : month === 2 ? [{day: 25, text: 'CONCEIVED', col: '#FFFFFF', k: 1}] : []} />
        </Cam>
        {/* the count the viewer follows: 1 … 9 */}
        {n >= 1 && <g transform={`translate(430 300) scale(${1 + 0.15 * (1 - smooth(sub / 0.25))})`}>
          <circle r={86} fill="#FFD93B" stroke={INK} strokeWidth={10} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={INK}>{n}</text>
        </g>}
        {n >= 1 && <text x={540} y={318} textAnchor="start" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">{n === 1 ? 'MONTH' : 'MONTHS'}</text>}
      </Svg>
    </Wrap>
  );
};

/* ======================= S13 (35.35 → 38.85): "The oldest reason Christians gave wasn't a pagan feast." ======================= */
export const S13: React.FC<ShotProps> = ({t}) => {
  const grey = smooth((t - (T.pagan2 - 0.2)) / 0.6);
  const slide = smooth((t - (T.pagan2 + 0.15)) / 0.5);
  return (
    <Wrap t={t} seed="xm13" grade="neutral" light={{color: '#FFD27A', angle: 90, strength: 0.7}} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.oldest - 0.15, x: 540, y: 1120, z: 1.02}, {t: T.it, x: 540, y: 1100, z: 1.1, ease: 'sine'}]}>
          <rect x={-400} y={-400} width={1880} height={2800} fill="#2A2420" />
          <rect x={-400} y={1700} width={1880} height={700} fill="#1E1A17" />
          <g transform={`translate(${slide * -300} 0)`}><ellipse cx={540} cy={1840} rx={430} ry={80} fill="#FFD27A" opacity={0.16 * (1 - grey)} /><SolStatue x={540} y={1900} s={1.08} t={t} grey={grey} /></g>
        </Cam>
        <Label x={540} y={320} text="WHY 25 DECEMBER?" size={80} color="#FFFFFF" t={t} at={T.oldest - 0.05} />
        <Label x={540} y={420} text="THEIR OWN REASON:" size={62} color="#FFD93B" t={t} at={T.pagan2 + 0.2} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S14 (38.85 → 40.0): "It was the cross." — dawn behind the empty cross, low ======================= */
export const S14: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm14" grade="revelation" light={{color: '#FFE2A8', angle: 90, strength: 0.8}} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.it - 0.1, x: 540, y: 900, z: 1.25, r: 2}, {t: T.but2, x: 540, y: 880, z: 1.36, r: 0, ease: 'sine'}]}>
        <CrossHill t={t} sky="dawn" rays={smooth((t - T.cross + 0.2) / 0.5)} />
      </Cam>
    </Svg>
  </Wrap>
);

/* ======================= S15 (40.0 → 44.9): "But Christmas can still turn pagan. When we forget whose birthday it is." ======================= */
export const S15: React.FC<ShotProps> = ({t}) => {
  const cover = smooth((t - (T.forget - 0.25)) / 0.3);          // on "forget": the box (carried in) covers the nativity
  const close = t >= T.forget - 0.9;
  return (
    <Wrap t={t} seed="xm15" grade="covenant" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={!close ? [{t: T.but2 - 0.1, x: 560, y: 1180, z: 1.1}, {t: T.forget, x: 580, y: 1190, z: 1.16, ease: 'sine'}]
          : [{t: T.forget - 0.9, x: 740, y: 1110, z: 1.7}, {t: T.unto, x: 750, y: 1110, z: 1.9, ease: 'sine'}]}>
          <g transform={close ? 'translate(0 -420)' : undefined}>
          <LivingRoom t={t} />
          <ChristmasTree x={160} y={1600} s={1.0} t={t} lit={1} />
          {/* a pile of gifts and torn paper on the rug */}
          {[[300, 1700, 150, 110, '#B82A30', '#E8C860'], [440, 1720, 120, 80, '#2A6A3A', '#F0F0F0'], [600, 1730, 170, 120, '#3A5AA8', '#E8C860']].map(([x, y, w, h, c, r], i) =>
            <GiftBox key={i} x={x as number} y={y as number} w={w as number} h={h as number} col={c as string} rib={r as string} open={i === 2 ? 1 : 0} />)}
          {[[520, 1760], [700, 1790], [360, 1800]].map(([x, y], i) => <path key={i} d={`M ${x - 50} ${y} L ${x - 20} ${y - 40} L ${x + 30} ${y - 20} L ${x + 60} ${y - 50} L ${x + 50} ${y + 10} Z`} fill={['#B82A30', '#3A5AA8', '#2A6A3A'][i]} stroke={INK} strokeWidth={4} />)}
          {/* the cat asleep in the empty gift box */}
          <g transform="translate(250 1790)"><rect x={-110} y={-90} width={220} height={90} fill="#C89A5A" stroke={INK} strokeWidth={5} /><Cat x={0} y={-60} s={0.55} t={t} asleep /></g>
          <CharacterRig look={LEO} x={600} y={1760} scale={0.62} t={t} seed={13} turn={-0.2} turnMode="threeQuarter" aim={[0, 0.6]} pitch={0.3}
            acting={[[-1, 'joy', 0.8]] as Acting} hands={{l: [-60, -250], r: [60, -250]}} handShape={{l: 'grip', r: 'grip'} as Hands} elbowsAtSides light={WARM} formLight
            hold={{l: <g transform="translate(58 4)"><rect x={-58} y={-44} width={116} height={86} fill="#3A5AA8" stroke={INK} strokeWidth={5} /><rect x={-8} y={-44} width={16} height={86} fill="#E8C860" stroke={INK} strokeWidth={3} /><path d="M -58 -44 L -20 -10 L -58 10 Z" fill="#F2E8D6" stroke={INK} strokeWidth={3} /></g>}} />
          <CharacterRig look={DAN} x={430} y={1690} scale={0.92} t={t} seed={11} turn={0.25} turnMode="threeQuarter" aim={[0.1, 0.55]} pitch={0.4}
            acting={[[-1, 'neutral']] as Acting} hands={{l: [-34, -300], r: [30, -306]}} handShape={{l: 'grip', r: 'grip'} as Hands}
            hold={{r: <rect x={-20} y={-36} width={40} height={66} rx={7} fill="#1A1A22" stroke={INK} strokeWidth={4} />}} elbowsAtSides light={WARM} formLight />
          {!close && <CharacterRig look={MAYA} x={690} y={1660} scale={0.88} t={t} seed={12} turn={-0.15} turnMode="threeQuarter" aim={[-0.3, 0.3]}
            acting={[[-1, 'joy', 0.5]] as Acting} light={WARM} formLight />}
          {/* the side table at the right with the little nativity set — then the box covers it */}
          <g transform="translate(800 1600)">
            <rect x={-150} y={-20} width={300} height={24} fill="#6A4428" stroke={INK} strokeWidth={5} />
            <path d="M -130 4 L -130 120 M 130 4 L 130 120" stroke="#5A3820" strokeWidth={14} />
            <NativitySet x={0} y={-20} s={0.9} glow={1 - cover} />
            {(() => {
              const carry = smooth((t - (T.forget - 0.75)) / 0.75);          // the box comes down into frame in her hands
              const release = smooth((t - (T.forget + 0.15)) / 0.8);          // set down on "forget" → hands let go, rise away
              const bx = lerp(40, 0, carry), by = lerp(-520, 0, carry);
              const lift = release * 560, open = release * 30;
              const Arm: React.FC<{side: -1 | 1}> = ({side}) => (
                <g transform={`translate(${bx + side * (128 + open)} ${by - 110 - lift})`}>
                  <path d={`M ${side * 10} 0 L ${side * 70} -760 L ${side * 190} -740 L ${side * 64} 30 Z`} fill="#E8D8BC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  <path d={`M ${side * 40} -40 L ${side * 120} -700`} stroke="#CCBA9A" strokeWidth={10} opacity={0.8} />
                  <path d={`M ${side * -6} -30 Q ${side * -16} 30 ${side * 6} 70 Q ${side * 40} 84 ${side * 56} 50 Q ${side * 66} 0 ${side * 54} -36 Q ${side * 26} -56 ${side * -6} -30 Z`} fill="#C8946A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  <path d={`M ${side * 4} 20 Q ${side * 16} 30 ${side * 30} 24 M ${side * 6} 44 Q ${side * 18} 54 ${side * 32} 48`} stroke="#A87650" strokeWidth={3} fill="none" />
                </g>
              );
              return carry > 0.01 ? (
                <g>
                  <g transform={`translate(${bx} ${by})`}><GiftBox x={0} y={-16} w={240} h={190} col="#C8A040" rib="#B82A30" /></g>
                  {release < 0.999 && <><Arm side={-1} /><Arm side={1} /></>}
                </g>) : null;
            })()}
          </g>
          </g>
        </Cam>
        <Label x={540} y={430} text="STILL PAGAN?" size={86} color="#FFFFFF" t={t} at={T.turn - 0.1} until={T.forget - 0.95} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S16 PAYOFF (44.9 → end): "Unto you is born this day a Saviour." — the manger at Bethlehem ======================= */
export const S16: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="xm16" grade="revelation" light={STAR_L} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.unto - 0.1, x: 620, y: 1240, z: 1.2}, {t: T.end, x: 660, y: 1260, z: 1.4, ease: 'sine'}]}>
        <g transform="translate(0 -300)">
          <CardSky t={t} starY={300} ray={{x: 690, y: 1530}} />
          <CardStable t={t} k={1}>
            <g><M.OxHead x={560} y={1330} s={0.8} t={t} steam={1} seed={1} /></g>
          </CardStable>
          <CharacterRig look={JOSEPH_R} x={910} y={1600} scale={0.84} t={t} seed={95} flip turn={-0.35} turnMode="threeQuarter" aim={[-0.6, 0.55]} pitch={0.4}
            acting={[[-1, 'awe', 0.4]] as Acting} light={WARM} formLight bounce="#A88E6C" />
          <CharacterRig look={MARY} holy x={820} y={1690} scale={0.9} t={t} seed={92} flip turn={-0.3} turnMode="threeQuarter" aim={[-0.6, 0.6]} pitch={0.45}
            acting={[[-1, 'calm']] as Acting} hands={{l: [-60, -250], r: [60, -250]}} handShape={{l: 'palmUp', r: 'palmUp'} as Hands} elbowsAtSides light={WARM} formLight bounce="#A88E6C" />
          <WoodManger x={680} y={1720} s={0.8} t={t} />
          <M.Infant x={706} y={1524} s={0.66} t={t} glow={0.7} eyes={1} lookY={-0.2} />
          {/* the shepherds kneel (Luke 2:16) */}
          <CharacterRig look={SHEP_OLD} x={300} y={1760} scale={0.95} t={t} seed={96} turn={0.35} turnMode="threeQuarter" aim={[0.7, 0.4]} pitch={0.3}
            pose="kneel" actionAt={-2} acting={[[-1, 'awe', 0.6]] as Acting} light={WARM} formLight bounce="#A88E6C" />
          <CharacterRig look={SHEP_YOUNG} x={470} y={1730} scale={0.82} t={t} seed={97} turn={0.3} turnMode="threeQuarter" aim={[0.6, 0.45]} pitch={0.3}
            pose="kneel" actionAt={-2} acting={[[-1, 'awe', 0.7]] as Acting} light={WARM} formLight bounce="#A88E6C" />
        </g>
      </Cam>
      <Label x={540} y={430} text="LUKE 2:11" size={72} color="#FFD93B" t={t} at={T.unto + 0.1} />
    </Svg>
  </Wrap>
);

/* ============================== thumbnails (3 options; compared at feed size) ============================== */
const THUMB: Record<string, [string, string]> = {a: ['STOLEN FROM', 'PAGANS?'], b: ['A PAGAN', 'DATE?'], c: ['WHY', 'DEC 25?']};
export const XmThumb: React.FC<{v?: string}> = ({v = 'a'}) => {
  const [l1, l2] = THUMB[v] ?? THUMB.a;
  const txt = {textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 900, stroke: INK, strokeWidth: 24, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const};
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {v === 'a' && <foreignObject x={0} y={0} width={1080} height={1920}><div style={{width: 1080, height: 1920, position: 'relative'}}><S1Picture t={2.2} /></div></foreignObject>}
      {v === 'b' && <g>
        <g clipPath="url(#xmtL)"><defs><clipPath id="xmtL"><rect x={0} y={0} width={540} height={1920} /></clipPath></defs>
          <rect x={0} y={0} width={540} height={1920} fill="#2A1A20" /><ChristmasTree x={290} y={1600} s={1.1} t={1} lit={1} /></g>
        <g clipPath="url(#xmtR)"><defs><clipPath id="xmtR"><rect x={540} y={0} width={540} height={1920} /></clipPath></defs>
          <rect x={540} y={0} width={540} height={1920} fill="#C8823A" /><SolStatue x={790} y={1770} s={0.9} t={1} /></g>
        <rect x={532} y={0} width={16} height={1920} fill="#FFFFFF" />
      </g>}
      {v === 'c' && <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#2A2230" />
        <CalendarPage x={540} y={1060} s={1.05} month={11} ring={[25, 1, '#FFD93B']} q={[25, 1]} />
      </g>}
      <text x={540} y={290} fontSize={118} fill="#FFFFFF" {...txt}>{l1}</text>
      <text x={540} y={450} fontSize={160} fill="#FFD93B" {...txt}>{l2}</text>
    </svg>
    </CharacterStyleContext.Provider>
  );
};
