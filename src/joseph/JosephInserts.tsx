/* Joseph — the 2D insert shots: the "who speaks" ledger, Herod's torches over Bethlehem, the map to Egypt, the crown that
   falls, the Matthew page ("he got up" ×3), the Temple court (Luke 2:48), the manger and the last word. Everything that is
   read on screen is Scripture or a plain fact, readable on mute (CHANNEL_DIRECTION §8A). */
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Cam} from '../components/Cam';
import {CharacterRig} from '../engine/CharacterRig';
import {TempleCourt} from '../figtree/FigProps';
import {SCRIBE, PHARISEE, LEVITE, GALILEAN_WOMAN, SAMARITAN, ESSENE, TEMPLE_PRIEST, FISHERMAN} from '../lore/loreCast';
import {Column} from '../fx/Architecture';
import {Cartouche, Compass, Hill, MapLabel, MapShip, Palm, Parchment, Peak, Pyramid, SeaWaves, Stipple, TravellerIcon, Village, WalledCity, measure, projector, smoothD} from '../engine/IllustratedMap';
import {CHRIST} from '../characters/cast';
import {Look} from '../characters/Person';
import * as M from '../manger/MangerSets';
import {CaveInterior} from '../manger/MangerScenes';
import {Shade} from '../god2/God2Scenes';
import {FONT, GOLD_L, INK, Label, SERIF, Stamp, Wrap, clamp, easeOut, lerp, pop, ramp, shakeAt, smooth, JOSEPH, MARY} from './JosephScenes';
import {ShotProps, T, josephLip} from './josephTimes';

const svgFull: React.CSSProperties = {position: 'absolute', inset: 0};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={svgFull}>{children}</svg>
);
const PARCH = '#EFE2C2', PARCH_D = '#D8C49A', RED = '#9E2B22';

/* ======================= S3 (3.55 → 5.86): the ledger — who speaks in the birth stories? ======================= */
const ROWS: {who: string; ref: string; at: number}[] = [
  {who: 'MARY', ref: 'LUKE 1:38', at: 3.6},
  {who: 'ZECHARIAH', ref: 'LUKE 1:18', at: 3.92},
  {who: 'ELIZABETH', ref: 'LUKE 1:42', at: 4.24},
  {who: 'THE SHEPHERDS', ref: 'LUKE 2:15', at: 4.56},
];
export const S3: React.FC<ShotProps> = ({t}) => {
  const jo = 4.88, zero = T.bible1;
  const [sx, sy] = shakeAt(t, zero, 6);
  return (
    <Wrap t={t} seed="j3" grade="covenant" particles="dust">
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
        <Svg>
          <Cam t={t} keys={[{t: 3.55, x: 540, y: 990, z: 1.0}, {t: 5.9, x: 540, y: 1010, z: 1.05, ease: 'sine'}]}>
            {/* lamp-lit table, the sheet lying on it */}
            <rect x={-200} y={-200} width={1480} height={2320} fill="#3A2616" />
            <rect x={-200} y={-200} width={1480} height={2320} fill="url(#jl_v)" />
            <defs><radialGradient id="jl_v" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#7A5030" stopOpacity={0.9} /><stop offset="1" stopColor="#120A05" stopOpacity={0.95} /></radialGradient></defs>
            <g transform="rotate(-1.5 540 900)">
              <rect x={120} y={360} width={840} height={1060} rx={8} fill={PARCH} stroke={INK} strokeWidth={7} />
              <rect x={150} y={390} width={780} height={1000} rx={4} fill="none" stroke={PARCH_D} strokeWidth={4} />
              <text x={540} y={478} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={RED} letterSpacing={4}>WHO SPEAKS?</text>
              <text x={540} y={530} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={34} fill="#5A4030">the birth of Jesus · Matthew 1–2, Luke 1–2</text>
              {ROWS.map((r, i) => {
                const s = pop(t, r.at);
                if (s <= 0) return null;
                const y = 630 + i * 112;
                return (
                  <g key={i} transform={`translate(190 ${y}) scale(${s})`}>
                    <text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#2A1E14">{r.who}</text>
                    <text x={700} y={0} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#7A5A40">{r.ref}</text>
                    <path d="M 0 22 L 700 22" stroke={PARCH_D} strokeWidth={3} />
                    {/* speech mark = a quote glyph, green tick */}
                    <path d={`M ${-44} -16 l 12 14 l 24 -30`} stroke="#3E7A3A" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              })}
              {pop(t, jo) > 0 && (
                <g transform={`translate(190 ${630 + 4 * 112 + 20}) scale(${pop(t, jo)})`}>
                  <rect x={-20} y={-62} width={740} height={92} rx={8} fill="#E8D2A0" opacity={0.6} />
                  <text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={54} fill="#2A1E14">JOSEPH</text>
                  <path d="M 0 22 L 700 22" stroke={PARCH_D} strokeWidth={3} />
                </g>
              )}
              {/* the stamp: 0 WORDS, slammed on "Bible" */}
              {t >= zero && (
                <g transform={`translate(700 ${630 + 4 * 112 + 4}) rotate(-8) scale(${lerp(1.6, 1, easeOut((t - zero) / 0.12))})`} opacity={clamp((t - zero) / 0.06)}>
                  <rect x={-150} y={-56} width={300} height={100} rx={10} fill="none" stroke={RED} strokeWidth={9} />
                  <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={RED}>0 WORDS</text>
                </g>
              )}
            </g>
          </Cam>
        </Svg>
      </AbsoluteFill>
    </Wrap>
  );
};

/** a soldier walking LEFT up the road at night with a torch held high: a dark silhouette rim-lit by his own torch.
 *  Herodian troops wore Hellenistic kit: a bronze helmet with a small crest, a short tunic, a cloak, a spear (src/lore/01).
 *  Legs swing from the distance walked (2 steps per ~0.9 body heights), so the feet never skate. */
const TorchSoldier: React.FC<{x: number; y: number; H: number; walked: number; t: number; seed: number}> = ({x, y, H, walked, t, seed}) => {
  const ph = (walked / (0.9 * H)) * Math.PI * 2 + seed * 1.3;
  const bob = Math.abs(Math.sin(ph)) * 0.02 * H;
  const hipY = y - 0.47 * H - bob, shY = y - 0.8 * H - bob, headY = y - 0.9 * H - bob;
  const leg = (s: number) => {
    const sw = Math.sin(ph + s * Math.PI) * 0.15 * H;           // + = forward (to the left)
    const lift = Math.max(0, Math.cos(ph + s * Math.PI)) * 0.05 * H;
    const fx = x - sw, fy = y - lift;
    const kx = (x + fx) / 2 - 0.05 * H, ky = (hipY + fy) / 2 + 0.01 * H;   // knee bends forward
    return `M ${x} ${hipY} L ${kx} ${ky} L ${fx} ${fy} L ${fx - 0.06 * H} ${fy}`;
  };
  const fl = 0.85 + Math.sin(t * 13 + seed * 2.1) * 0.15;
  const hx = x - 0.17 * H, hy = y - 0.99 * H - bob;                // torch hand: raised forward
  const tx = hx - 0.05 * H, ty = hy - 0.24 * H;                     // torch head
  const body = `M ${x - 0.07 * H} ${shY} L ${x + 0.08 * H} ${shY} L ${x + 0.09 * H} ${hipY + 0.06 * H} L ${x - 0.09 * H} ${hipY + 0.06 * H} Z`;
  const cloak = `M ${x + 0.04 * H} ${shY} Q ${x + 0.2 * H} ${hipY - 0.05 * H} ${x + 0.16 * H + Math.sin(ph) * 0.01 * H} ${hipY + 0.12 * H} L ${x + 0.05 * H} ${hipY + 0.08 * H} Z`;
  const DARK = '#141018', RIM = '#FF9A4A';
  const fig = (fill: string, dx: number, dy: number, w: number) => (
    <g transform={`translate(${dx} ${dy})`}>
      <path d={leg(0)} stroke={fill} strokeWidth={w * 0.075 * H} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={leg(1)} stroke={fill} strokeWidth={w * 0.075 * H} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={cloak} fill={fill} />
      <path d={body} fill={fill} />
      {/* spear upright in the back hand */}
      <path d={`M ${x + 0.11 * H} ${y - 0.3 * H - bob} L ${x + 0.08 * H} ${y - 1.42 * H - bob}`} stroke={fill} strokeWidth={w * 0.022 * H} strokeLinecap="round" />
      <path d={`M ${x + 0.065 * H} ${y - 1.42 * H - bob} L ${x + 0.08 * H} ${y - 1.52 * H - bob} L ${x + 0.095 * H} ${y - 1.42 * H - bob} Z`} fill={fill} />
      <path d={`M ${x + 0.07 * H} ${shY + 0.02 * H} L ${x + 0.11 * H} ${hipY - 0.04 * H}`} stroke={fill} strokeWidth={w * 0.05 * H} strokeLinecap="round" />
      {/* torch arm and the torch stick */}
      <path d={`M ${x - 0.04 * H} ${shY + 0.02 * H} L ${x - 0.12 * H} ${shY - 0.06 * H} L ${hx} ${hy}`} stroke={fill} strokeWidth={w * 0.05 * H} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${hx + 0.015 * H} ${hy + 0.05 * H} L ${tx} ${ty}`} stroke={fill} strokeWidth={w * 0.028 * H} strokeLinecap="round" />
      {/* head + crested helmet */}
      <circle cx={x - 0.01 * H} cy={headY} r={0.075 * H} fill={fill} />
      <path d={`M ${x - 0.09 * H} ${headY - 0.01 * H} Q ${x - 0.01 * H} ${headY - 0.13 * H} ${x + 0.08 * H} ${headY - 0.01 * H} Z`} fill={fill} />
      <path d={`M ${x - 0.05 * H} ${headY - 0.1 * H} Q ${x + 0.01 * H} ${headY - 0.16 * H} ${x + 0.06 * H} ${headY - 0.1 * H}`} stroke={fill} strokeWidth={w * 0.045 * H} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <circle cx={tx} cy={ty - 0.05 * H} r={0.55 * H * fl} fill="#FF8A3A" opacity={0.3} style={{filter: 'blur(10px)'}} />
      <ellipse cx={x} cy={y + 2} rx={0.5 * H} ry={0.09 * H} fill="#FF9A4A" opacity={0.18} style={{filter: 'blur(6px)'}} />
      <ellipse cx={x + 0.04 * H} cy={y + 1} rx={0.22 * H} ry={0.035 * H} fill="#000" opacity={0.45} />
      {fig(RIM, -0.008 * H, -0.006 * H, 1.12)}
      {fig(DARK, 0, 0, 1)}
      <path d={`M ${tx - 0.04 * H} ${ty + 0.02 * H} Q ${tx + Math.sin(t * 9 + seed) * 0.02 * H} ${ty - (0.22 + 0.05 * fl) * H} ${tx + 0.04 * H} ${ty + 0.02 * H} Z`} fill="#FFC060" />
      <path d={`M ${tx - 0.018 * H} ${ty + 0.01 * H} Q ${tx} ${ty - 0.11 * H * fl} ${tx + 0.018 * H} ${ty + 0.01 * H} Z`} fill="#FFF0B0" />
    </g>
  );
};

/* ======================= S8 (16.48 → 18.04): "Herod wants the child dead." — torches on the road to Bethlehem ======================= */
const STARS = M.makeStars('jh', 160, -100, -100, 1280, 1100);
export const S8: React.FC<ShotProps> = ({t}) => {
  const u = (t - 16.3) / 1.9;
  return (
    <Wrap t={t} seed="j8" grade="trial" particles={null} light={{color: '#FF9A4A', angle: 200, strength: 0.5}}>
      <Svg>
        <Cam t={t} keys={[{t: 16.48, x: 540, y: 940, z: 1.0}, {t: 18.1, x: 560, y: 980, z: 1.12, ease: 'sine'}]}>
          <M.NightSky />
          <M.Stars stars={STARS} t={t} o={0.8} />
          {/* a waxing moon high over the hills: the one bright accent of the night (soft halo, crisp disc) */}
          <circle cx={830} cy={430} r={150} fill="#DCE4F4" opacity={0.12} style={{filter: 'blur(30px)'}} />
          <circle cx={830} cy={430} r={58} fill="#EEF0F6" stroke="#1B1611" strokeWidth={4} />
          <circle cx={852} cy={420} r={50} fill="#1E2340" opacity={0.85} />
          <g transform="translate(0 -250)">
          <M.NightHills y={1180} t={t} />
          {/* the road winding up to the village, and a line of torches on it (soldiers, unseen in the dark) */}
          <path d="M 1180 1500 Q 900 1420 820 1300 Q 760 1210 600 1130" stroke="#3A3A5C" strokeWidth={26} fill="none" opacity={0.8} />
          {Array.from({length: 7}).map((_, i) => {
            // a column of Herod's soldiers marching up the road with torches held high (owner 2026-12-10: people, not floating torches).
            // Marching pace ≈ 1.4 m/s; feet planted: the leg phase comes from the distance walked along the road.
            const k = clamp(0.9 - i * 0.115 + u * 0.2);
            const a = k < 0.5 ? k / 0.5 : 1, b = k < 0.5 ? 0 : (k - 0.5) / 0.5;
            const qx = (p0: number, p1: number, p2: number, s: number) => (1 - s) * (1 - s) * p0 + 2 * (1 - s) * s * p1 + s * s * p2;
            const x = (k < 0.5 ? qx(1180, 900, 820, a) : qx(820, 760, 600, b)) + (i % 2 ? 10 : -10);
            const y = k < 0.5 ? qx(1500, 1420, 1300, a) : qx(1300, 1210, 1130, b);
            const sc = 0.95 + (y - 1100) / 600;
            return <TorchSoldier key={i} x={x} y={y} H={104 * sc} walked={k * 820} t={t} seed={i} />;
          }).reverse()}
          </g>
        </Cam>
        <Stamp text="HEROD THE GREAT · MATTHEW 2:13" t={t} at={T.herod1 + 0.05} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S9 (18.04 → 19.76): "Flee to Egypt." — an ILLUSTRATED map (skill illustrated-maps) ======================
   True geography from lon/lat (projector with the cos-lat correction): the Levant coast, Galilee and its lake, the Jordan,
   the Dead Sea, the Judean hills, the Negev and Sinai between the two gulfs, the Nile with its delta branches (the old
   Pelusiac branch too), the Fayum, the pyramids. The route is the usual coast road (Gaza → Raphia → Rhinocorura →
   Pelusium): Matthew names no road and no town in Egypt, so NO town in Egypt is labelled and no distance is claimed. */
const MP = projector({lon0: 30.4, lat0: 33.9, x0: 40, y0: 170, pxPerDeg: 161});
const ll = (a: [number, number][]) => a.map(([lo, la]) => MP(lo, la));
const COAST = ll([[35.47, 34.05], [35.37, 33.56], [35.19, 33.27], [35.07, 32.93], [34.95, 32.83], [34.91, 32.62], [34.89, 32.5], [34.8, 32.2],
  [34.75, 32.05], [34.69, 31.88], [34.63, 31.79], [34.55, 31.67], [34.43, 31.52], [34.33, 31.42], [34.22, 31.3], [33.95, 31.18], [33.8, 31.15],
  [33.4, 31.17], [33.0, 31.19], [32.75, 31.12], [32.55, 31.08], [32.3, 31.27], [31.83, 31.52], [31.5, 31.57], [31.0, 31.6], [30.7, 31.52],
  [30.36, 31.46], [30.1, 31.4]]);
const SEA = [...COAST, MP(30.1, 34.1), MP(35.47, 34.1)];
const DESERT = ll([[32.4, 31.07], [33.8, 31.15], [34.22, 31.3], [34.43, 31.52], [34.9, 31.35], [35.35, 31.05], [35.45, 30.6], [36.7, 30.2],
  [36.7, 27.8], [31.55, 27.8], [31.45, 29.4], [31.5, 30.25], [32.1, 30.8]]);
const WDESERT = ll([[30.1, 31.2], [30.85, 30.45], [30.95, 29.4], [30.85, 27.8], [30.1, 27.8]]);
const GREEN_N = ll([[34.95, 34.1], [36.0, 34.1], [36.0, 32.35], [35.3, 32.3], [34.97, 32.55], [34.92, 32.8]]);
const DELTA = ll([[31.2, 30.2], [30.95, 30.6], [30.7, 31.0], [30.45, 31.3], [30.36, 31.46], [30.7, 31.52], [31.0, 31.6], [31.5, 31.57], [31.83, 31.52],
  [32.3, 31.27], [32.55, 31.08], [32.25, 30.95], [31.9, 30.75], [31.5, 30.5]]);
const NILE_UP = ll([[30.85, 27.8], [30.95, 28.6], [31.05, 29.2], [31.2, 29.6], [31.25, 30.0], [31.2, 30.2]]);
const ROSETTA = ll([[31.2, 30.2], [30.95, 30.6], [30.7, 31.0], [30.45, 31.3], [30.36, 31.46]]);
const DAMIETTA = ll([[31.2, 30.2], [31.25, 30.6], [31.4, 31.0], [31.6, 31.3], [31.83, 31.52]]);
const PELUSIAC = ll([[31.2, 30.2], [31.5, 30.5], [31.9, 30.75], [32.25, 30.95], [32.55, 31.08]]);
const SUEZ = ll([[32.55, 29.97], [32.62, 29.6], [32.72, 29.2], [32.95, 28.8], [33.3, 28.3], [33.45, 27.8], [33.75, 27.8], [33.55, 28.3], [33.2, 28.8],
  [32.95, 29.2], [32.8, 29.6], [32.62, 29.97]]);
const AQABA = ll([[34.92, 29.52], [34.75, 29.0], [34.6, 28.5], [34.45, 27.8], [34.68, 27.8], [34.82, 28.5], [34.92, 29.0], [35.02, 29.55]]);
const JORDAN = ll([[35.6, 33.15], [35.62, 33.0], [35.6, 32.9], [35.58, 32.71], [35.55, 32.5], [35.58, 32.3], [35.53, 32.1], [35.56, 31.9], [35.55, 31.77]]);
const DEADSEA = ll([[35.5, 31.77], [35.58, 31.6], [35.6, 31.4], [35.55, 31.1], [35.45, 31.05], [35.4, 31.3], [35.42, 31.6]]);
const KINNERET = ll([[35.55, 32.9], [35.65, 32.86], [35.65, 32.74], [35.58, 32.7], [35.52, 32.8]]);
const BARDAWIL = ll([[32.8, 31.12], [33.1, 31.06], [33.38, 31.12], [33.1, 31.15]]);
const ROUTE_PTS = ll([[35.2, 31.7], [35.0, 31.62], [34.75, 31.56], [34.46, 31.5], [34.3, 31.36], [34.22, 31.27], [33.95, 31.12], [33.8, 31.08],
  [33.4, 31.01], [33.0, 31.0], [32.7, 30.98], [32.55, 31.0], [32.25, 30.86], [31.95, 30.72], [31.72, 30.62]]);
const ROUTE_M = measure(ROUTE_PTS);
const HILLS_J = ll([[35.12, 31.92], [35.27, 31.95], [35.0, 31.45], [35.4, 31.15], [35.1, 32.2], [35.25, 32.3],
  [35.4, 33.1], [35.2, 33.05], [35.78, 31.75], [35.8, 31.45], [35.75, 31.15], [35.85, 32.2]]);
const PEAKS = ll([[33.95, 28.55], [34.18, 28.7], [33.7, 28.85], [34.35, 28.95], [33.55, 29.15], [34.05, 29.05]]);
const PLATEAU = ll([[33.6, 29.75], [34.0, 29.85], [34.4, 30.05], [33.2, 29.9], [34.7, 30.4], [34.3, 30.6], [33.6, 30.45]]);
const PALMS = ll([[31.05, 30.45], [31.35, 30.85], [30.8, 30.95], [31.6, 31.15], [31.15, 29.4], [31.15, 28.95], [30.98, 28.4], [32.0, 30.9]]);
export const S9: React.FC<ShotProps> = ({t}) => {
  const draw = smooth(clamp((t - 18.22) / 1.38));
  const head = ROUTE_M.at(draw);
  const [bx, by] = MP(35.2, 31.7), [jx, jy] = MP(35.23, 31.8), [nx, ny] = MP(35.3, 32.7), [gx, gy] = MP(34.46, 31.5);
  const egyptPop = pop(t, T.egypt - 0.05);
  return (
    <Wrap t={t} seed="j9" grade="covenant" particles={null}>
      <Svg>
        <defs><clipPath id="j9card"><rect x={46} y={176} width={988} height={1088} rx={6} /></clipPath></defs>
        <Cam t={t} keys={[{t: 18.04, x: 760, y: 610, z: 1.42}, {t: 18.45, x: 745, y: 615, z: 1.4, ease: 'sine'}, {t: 19.7, x: 545, y: 760, z: 1.08}]}>
          <rect x={-200} y={-200} width={1480} height={2320} fill="#2B1D12" />
          <Parchment x={40} y={170} w={1000} h={1100} seed="j9" />
          <g clipPath="url(#j9card)">
            {/* lands: deserts ochre with stipple, the fertile north green, the delta + Nile valley green */}
            <path d={smoothD(DESERT, true)} fill="#E4C88E" opacity={0.75} />
            <path d={smoothD(WDESERT, true)} fill="#E4C88E" opacity={0.75} />
            <Stipple area={[MP(31.5, 31)[0], MP(31.5, 31)[1], MP(36.6, 27.8)[0], MP(36.6, 27.8)[1]]} n={170} seed="j9d" clip="j9card" />
            <Stipple area={[MP(30.1, 31)[0], MP(30.1, 31)[1], MP(30.8, 27.8)[0], MP(30.8, 27.8)[1]]} n={30} seed="j9w" />
            <path d={smoothD(GREEN_N, true)} fill="#B9C98E" opacity={0.75} />
            <path d={smoothD(DELTA, true)} fill="#A9C484" opacity={0.9} />
            {/* field strips in the delta */}
            {Array.from({length: 14}).map((_, i) => {
              const [fx, fy] = MP(30.75 + (i % 5) * 0.22 + random(`j9f${i}`) * 0.08, 30.65 + Math.floor(i / 5) * 0.25);
              return <rect key={i} x={fx} y={fy} width={20} height={11} transform={`rotate(${-20 + random(`j9g${i}`) * 40} ${fx} ${fy})`} fill="none" stroke="#6E8E50" strokeWidth={2} opacity={0.8} />;
            })}
            <path d={smoothD(NILE_UP)} stroke="#A9C484" strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.9} />
            {/* the Fayum oasis + Lake Moeris */}
            <ellipse cx={MP(30.8, 29.3)[0]} cy={MP(30.8, 29.3)[1]} rx={24} ry={18} fill="#A9C484" />
            <ellipse cx={MP(30.62, 29.45)[0]} cy={MP(30.62, 29.45)[1]} rx={14} ry={5} fill="#8FB6C8" stroke={INK} strokeWidth={1.6} />
            {/* the sea */}
            <path d={smoothD(SEA, true)} fill="#A9C8D2" />
            <path d={smoothD(COAST)} stroke="#7FA9BB" strokeWidth={22} fill="none" opacity={0.55} strokeLinejoin="round" />
            <path d={smoothD(COAST)} stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round" />
            <SeaWaves t={t} area={[60, 190, 760, 560]} n={22} seed="j9s" />
            <path d={smoothD(SUEZ, true)} fill="#A9C8D2" stroke={INK} strokeWidth={3} />
            <path d={smoothD(AQABA, true)} fill="#A9C8D2" stroke={INK} strokeWidth={3} />
            <path d={smoothD(BARDAWIL, true)} fill="#A9C8D2" stroke={INK} strokeWidth={2} />
            {/* rivers taper: the Nile and its branches, the Jordan */}
            <path d={smoothD(NILE_UP)} stroke="#4E86A6" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={smoothD(ROSETTA)} stroke="#4E86A6" strokeWidth={4.5} fill="none" strokeLinecap="round" />
            <path d={smoothD(DAMIETTA)} stroke="#4E86A6" strokeWidth={4.5} fill="none" strokeLinecap="round" />
            <path d={smoothD(PELUSIAC)} stroke="#4E86A6" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={smoothD(JORDAN)} stroke="#4E86A6" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <path d={smoothD(KINNERET, true)} fill="#A9C8D2" stroke={INK} strokeWidth={2.6} />
            <path d={smoothD(DEADSEA, true)} fill="#9FC0C4" stroke={INK} strokeWidth={2.6} />
            {/* relief: Judean/Galilean hills, the Sinai granite peaks, the Tih plateau */}
            {HILLS_J.map(([x, y], i) => <Hill key={i} x={x} y={y} s={0.85} />)}
            {PLATEAU.map(([x, y], i) => <Hill key={i} x={x} y={y} s={0.95} color="#A27C48" />)}
            {PEAKS.map(([x, y], i) => <Peak key={i} x={x} y={y} s={1.05} />)}
            {PALMS.map(([x, y], i) => <Palm key={i} x={x} y={y} s={1.1} />)}
            {[[31.13, 29.98], [31.1, 29.96], [31.16, 29.95]].map(([lo, la], i) => { const [x, y] = MP(lo, la); return <Pyramid key={i} x={x - 18 + i * 14} y={y + 6 - i * 3} s={0.75 - i * 0.12} />; })}
            <MapShip x={MP(33.6, 32.1)[0] - (t - 18) * 6} y={MP(33.6, 32.1)[1]} t={t} s={1.1} />
            <MapShip x={MP(31.3, 32.6)[0] + (t - 18) * 4} y={MP(31.3, 32.6)[1]} t={t + 1.3} s={0.85} />
            {/* region names (old-map lettering) */}
            <MapLabel x={MP(32.5, 32.75)[0]} y={MP(32.5, 32.75)[1]} text="THE GREAT SEA" size={34} region />
            <MapLabel x={MP(35.45, 33.12)[0]} y={MP(35.45, 33.12)[1]} text="GALILEE" size={22} region />
            <MapLabel x={MP(35.12, 31.27)[0]} y={MP(35.12, 31.27)[1]} text="JUDEA" size={22} region />
            <MapLabel x={MP(34.0, 29.6)[0]} y={MP(34.0, 29.6)[1]} text="SINAI" size={30} region />
            <MapLabel x={MP(31.08, 28.85)[0] - 16} y={MP(31.08, 28.85)[1]} text="NILE" size={18} region rotate={-72} />
            {/* towns: walled Jerusalem with the Temple, Bethlehem, Nazareth, Gaza */}
            <Village x={nx} y={ny} s={1.0} />
            <circle cx={nx} cy={ny + 6} r={6} fill="#9E2B22" stroke={INK} strokeWidth={2} />
            <MapLabel x={nx - 18} y={ny + 14} text="NAZARETH" size={24} anchor="end" />
            <WalledCity x={jx} y={jy} s={0.9} />
            <MapLabel x={jx + 24} y={jy - 12} text="JERUSALEM" size={20} anchor="start" />
            <circle cx={bx} cy={by} r={9} fill="#9E2B22" stroke={INK} strokeWidth={3} />
            <MapLabel x={bx - 14} y={by - 6} text="BETHLEHEM" size={24} anchor="end" />
            <circle cx={gx} cy={gy} r={5.5} fill={INK} />
            <MapLabel x={gx - 10} y={gy + 4} text="GAZA" size={18} anchor="end" />
            {/* the route draws on: red road, footprints inside it, the family riding at its head */}
            <path d={'M ' + head.upto.map((p) => p.join(' ')).join(' L ')} stroke="#9E2B22" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={'M ' + head.upto.map((p) => p.join(' ')).join(' L ')} stroke="#F4E6C4" strokeWidth={3} fill="none" strokeDasharray="4 10" strokeLinecap="round" />
            {<TravellerIcon x={head.p[0]} y={head.p[1] + 44} ang={head.ang} t={t} s={1.05} />}
            <g transform={`translate(${MP(32.15, 29.9)[0]} ${MP(32.15, 29.9)[1]}) scale(${egyptPop})`} opacity={egyptPop > 0 ? 1 : 0}>
              <MapLabel x={0} y={0} text="EGYPT" size={60} region />
            </g>
          </g>
          <Compass x={MP(34.0, 33.45)[0]} y={MP(34.0, 33.45)[1]} s={0.9} />
          <Cartouche x={MP(32.0, 32.05)[0]} y={MP(32.0, 32.05)[1]} w={430} text="THE FLIGHT INTO EGYPT" size={30} />
        </Cam>
        <Stamp text="MATTHEW 2:13" t={t} at={T.flee + 0.05} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S11 (21.62 → 22.40): "Herod dies." — the crown falls and rolls to a stop ======================= */
const Crown: React.FC<{s: number}> = ({s}) => (
  <g transform={`scale(${s})`}>
    <path d="M -110 30 L -110 -40 L -70 -6 L -36 -64 L 0 -14 L 36 -64 L 70 -6 L 110 -40 L 110 30 Z" fill="#D9A53A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-114} y={18} width={228} height={30} rx={6} fill="#B8862E" stroke={INK} strokeWidth={7} />
    {[-60, 0, 60].map((x, i) => <circle key={i} cx={x} cy={33} r={9} fill={['#9E2B22', '#2F5A8A', '#3E7A3A'][i]} stroke={INK} strokeWidth={3} />)}
    <path d="M -96 -20 L -96 14" stroke="#F2D27A" strokeWidth={6} opacity={0.7} />
  </g>
);
export const S11: React.FC<ShotProps> = ({t}) => {
  const t0 = T.herod2 + 0.02;
  // fall (½gt²) → one low bounce (stone, restitution 0.2) → roll to the right with a decaying wobble
  const u = t - t0, g = 9.8 * 380;                              // px/s² at this scale
  const land = 0.16;
  let y = 1000, rot = -18, x = 470;
  if (u < land) { y = 620 + 0.5 * g * u * u; rot = -18 + u * 60; }
  else {
    const v = u - land;
    const b = Math.max(0, 70 * Math.sin(Math.min(1, v / 0.14) * Math.PI)) * Math.exp(-v * 10);
    y = 1000 - b; x = 470 + 170 * (1 - Math.exp(-v * 3.2));
    rot = -8 + 38 * (1 - Math.exp(-v * 3.2)) + Math.sin(v * 22) * 12 * Math.exp(-v * 5);
  }
  y = Math.min(y, 1000);
  const [sx, sy] = shakeAt(t, t0 + land, 5);
  return (
    <Wrap t={t} seed="j11" grade="grief" particles="dust">
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
        <Svg>
          <defs><linearGradient id="jc_f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A1512" /><stop offset="0.5" stopColor="#3A2E26" /><stop offset="1" stopColor="#5A4A3E" /></linearGradient></defs>
          <rect width={1080} height={1920} fill="url(#jc_f)" />
          {/* marble floor slabs in perspective */}
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${540 + (i - 4) * 60} 700 L ${540 + (i - 4) * 340} 1920`} stroke="#241C16" strokeWidth={4} />)}
          {[760, 860, 1000, 1200, 1480].map((y0, i) => <path key={i} d={`M 0 ${y0} L 1080 ${y0}`} stroke="#241C16" strokeWidth={4} />)}
          {/* one shaft of light from a high palace window onto the floor where the crown lands: the lit focal area */}
          <defs><radialGradient id="jc_pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#F0D49C" stopOpacity={0.85} /><stop offset="0.6" stopColor="#B08A5A" stopOpacity={0.35} /><stop offset="1" stopColor="#B08A5A" stopOpacity={0} /></radialGradient></defs>
          <path d="M 380 -40 L 760 -40 L 900 1060 L 300 1060 Z" fill="#E8C890" opacity={0.07} style={{filter: 'blur(30px)'}} />
          <ellipse cx={590} cy={1030} rx={420} ry={150} fill="url(#jc_pool)" />
          <ellipse cx={x} cy={1048} rx={140 * (0.6 + 0.4 * clamp(y / 1000))} ry={18} fill="#000" opacity={0.45 * clamp((y - 600) / 400)} />
          <g transform={`translate(${x} ${y}) rotate(${rot})`}><Crown s={1.45} /></g>
          {/* a puff of dust where it lands */}
          {u > land && u < land + 0.5 && Array.from({length: 7}).map((_, i) => {
            const k = (u - land) / 0.5, a = (i / 6) * Math.PI;
            return <circle key={i} cx={470 + Math.cos(a) * 140 * k} cy={1040 - Math.sin(a) * 40 * k} r={10 + 20 * k} fill="#8A7A6A" opacity={0.35 * (1 - k)} />;
          })}
        </Svg>
      </AbsoluteFill>
      <Svg>
        <Stamp text="MATTHEW 2:19" t={t} at={T.dies + 0.05} y={300} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S13 (24.72 → 28.92): the Matthew page — "he got up" three times ======================= */
const LINES: {ref: string; greek: string; rest: string; at: number; glow: number}[] = [
  {ref: '1:24', greek: 'ἐγερθεὶς', rest: '…and took Mary home', at: T.times, glow: T.he5},
  {ref: '2:14', greek: 'ἐγερθεὶς', rest: '…and fled by night', at: T.matthew, glow: T.got},
  {ref: '2:21', greek: 'ἐγερθεὶς', rest: '…and came back home', at: T.writes, glow: T.up3},
];
export const S13: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="j13" grade="covenant" particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: 24.72, x: 540, y: 880, z: 1.0}, {t: 27.6, x: 540, y: 890, z: 1.04, ease: 'sine'}, {t: 28.95, x: 540, y: 900, z: 1.08, ease: 'cubic'}]}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#2E2014" />
        <rect x={60} y={300} width={960} height={880} rx={10} fill={PARCH} stroke={INK} strokeWidth={7} />
        <text x={540} y={410} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={RED} letterSpacing={6}>MATTHEW</text>
        <text x={540} y={466} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={36} fill="#5A4030">the same Greek word, three times</text>
        {LINES.map((l, i) => {
          const s = pop(t, l.at);
          if (s <= 0) return null;
          const y = 550 + i * 205, g = ramp(t, l.glow - 0.05, 0.18);
          return (
            <g key={i} transform={`translate(110 ${y}) scale(${s})`}>
              <text x={0} y={0} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#7A5A40">{l.ref}</text>
              <text x={120} y={0} fontFamily={SERIF} fontStyle="italic" fontSize={40} fill="#5A4030">{l.greek}</text>
              {g > 0 && <rect x={110} y={22} width={470} height={86} rx={10} fill="#FFD24A" opacity={0.55 * g} />}
              <text x={120} y={88} fontFamily={FONT} fontWeight={900} fontSize={72} fill="#2A1E14">HE GOT UP</text>
              <text x={120} y={138} fontFamily={SERIF} fontStyle="italic" fontSize={38} fill="#4A3424">{l.rest}</text>
            </g>
          );
        })}
      </Cam>
    </Svg>
  </Wrap>
);

/* ======================= S14 (28.92 → 32.88): the Temple, Jesus at twelve — Mary speaks, Joseph is silent (LUKE 2:48) =======================
   v2 (owner 2026-12-10: the pillars ran past everyone's feet and off the bottom of the screen; the court was empty). Now a
   real place, in perspective, horizon at eye height (y 860): the inner court's Herodian ashlar wall with its bronze gate and
   semicircular steps, the sanctuary rising white and gold behind it, the smoke of the altar, doves; on the right the PORTICO
   where teachers sat (Luke 2:46) — Corinthian columns, each with its base, standing on a stepped stylobate that recedes to the
   horizon; pilgrims crossing the court; the paving runs to the vanishing point. Everything is drawn far → near by its ground y. */
const BOY_JESUS: Look = {...CHRIST, beard: 'none', himation: '#1F3A5F', face: {...CHRIST.face, long: 0.98, eyeScale: 1.0, stache: undefined, blush: 0.15}} as Look;
const VP = {x: 520, y: 860};
const persp = (yBase: number) => (yBase - VP.y) / (1520 - VP.y);       // 1 at the nearest column line, → 0 at the horizon
const Cloud: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x + t * 6 * s} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={120} ry={34} fill="#F6F3EC" />
    <ellipse cx={-50} cy={-18} rx={60} ry={34} fill="#FBF9F4" /><ellipse cx={30} cy={-26} rx={70} ry={42} fill="#FBF9F4" />
    <ellipse cx={10} cy={10} rx={110} ry={16} fill="#D8DEE8" opacity={0.8} />
  </g>
);
const Sanctuary: React.FC<{t: number}> = ({t}) => (
  // Herod's sanctuary: the great square front (100 × 100 cubits) faced with white stone and gold, the golden vine over the
  // porch, gold spikes on the roof (Josephus, War 5.5.4–6); the lower side wings step down on both sides
  <g transform="translate(520 830) scale(1.08)">
    <rect x={-300} y={-150} width={600} height={150} fill="#E9E0CA" stroke={INK} strokeWidth={3} />
    {Array.from({length: 20}).map((_, i) => <rect key={i} x={-292 + i * 29.5} y={-140} width={10} height={130} fill="#D8CCB0" />)}
    <rect x={-170} y={-560} width={340} height={410} fill="#F6F0E2" stroke={INK} strokeWidth={4} />
    <rect x={-170} y={-560} width={340} height={40} fill="#E8BE48" stroke={INK} strokeWidth={3} />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-166 + i * 11.3} -560 l 3 -16 l 3 16`} fill="#E8BE48" stroke={INK} strokeWidth={1} />)}
    {[-120, -60, 60, 120].map((gx) => <rect key={gx} x={gx - 6} y={-520} width={12} height={370} fill="#E6DCC6" />)}
    <rect x={-52} y={-470} width={104} height={320} fill="#2E2418" stroke={INK} strokeWidth={3} />
    <rect x={-66} y={-486} width={132} height={16} fill="#E8BE48" stroke={INK} strokeWidth={2} />
    {[-66, 52].map((gx) => <rect key={gx} x={gx} y={-470} width={14} height={320} fill="#E8BE48" stroke={INK} strokeWidth={2} />)}
    <path d="M -44 -452 Q -22 -440 0 -454 Q 22 -468 44 -452" stroke="#E8BE48" strokeWidth={6} fill="none" />
    {[-32, -8, 16, 38].map((gx, i) => <circle key={i} cx={gx} cy={-442 + (i % 2) * 6} r={7} fill="#E8BE48" />)}
    <circle cx={-120 + ((t * 50) % 240)} cy={-546} r={5} fill="#FFFBE8" opacity={0.9} />
  </g>
);
/** the altar's smoke rising from behind the inner-court wall: soft puffs drifting up and leaning with the breeze */
const AltarSmoke: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g style={{filter: 'blur(9px)'}}>
    {Array.from({length: 14}).map((_, i) => {
      const u = ((t * 0.12 + i / 14) % 1);
      return <ellipse key={i} cx={x + 60 * Math.pow(u, 1.3) + Math.sin(t * 0.7 + i) * 8} cy={y - u * 420} rx={26 + u * 70} ry={20 + u * 50} fill="#D8D2C8" opacity={0.55 * (1 - u) * Math.min(1, u * 6)} />;
    })}
  </g>
);
/** the inner court's wall: Herodian ashlars with drafted margins, a coping on top, and the bronze-doored gate on its steps */
const InnerWall: React.FC = () => {
  const top = 690, bot = 862;
  return (
    <g>
      <rect x={-120} y={top} width={1320} height={bot - top} fill="#D6C6A2" stroke={INK} strokeWidth={4} />
      {Array.from({length: 5}).map((_, r) => Array.from({length: 16}).map((_, c) => {
        const bx = -120 + c * 90 + (r % 2) * 45, by = top + 14 + r * 30;
        return <g key={`${r}-${c}`}><rect x={bx + 3} y={by + 3} width={84} height={24} fill="#CDBC96" stroke="#B4A27C" strokeWidth={2} />
          <rect x={bx + 9} y={by + 7} width={72} height={16} fill="#D8C9A6" /></g>;
      }))}
      <rect x={-120} y={top - 16} width={1320} height={18} fill="#E2D4B2" stroke={INK} strokeWidth={3} />
      {/* the gate: a tall opening with bronze doors folded open, a lintel, and curved steps down into the court */}
      <rect x={455} y={top - 70} width={130} height={bot - top + 60} fill="#2A2018" stroke={INK} strokeWidth={4} />
      <rect x={440} y={top - 86} width={160} height={22} fill="#C9A44E" stroke={INK} strokeWidth={3} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${520 + sd * 65} ${top - 64} L ${520 + sd * 94} ${top - 54} L ${520 + sd * 94} ${bot - 6} L ${520 + sd * 65} ${bot - 10} Z`} fill="#B8863A" stroke={INK} strokeWidth={3} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${430 - i * 20} ${bot + 4 + i * 9} Q 520 ${bot + 16 + i * 12} ${610 + i * 20} ${bot + 4 + i * 9}`} stroke="#B8A47E" strokeWidth={5} fill="none" />)}
    </g>
  );
};
type Drawable = {y: number; el: React.ReactNode};
export const S14: React.FC<ShotProps> = ({t}) => {
  const speak = t > T.mary2 - 0.1;
  const items: Drawable[] = [];
  // the portico on the right: columns on a stepped stylobate receding toward the horizon (far → near)
  const cols = [0, 1, 2, 3, 4, 5].map((i) => {
    const k = Math.pow(0.72, 5 - i);                                  // depth: far columns bunch toward the vanishing point
    const yb = VP.y + (1520 - VP.y) * k * 0.98 + 6;
    const x = VP.x + (1050 - VP.x) * k + 210 * k;
    return {x, yb, s: persp(yb)};
  });
  const near = cols[cols.length - 1], far = cols[0];
  const sty = (lift: number, out: number) => `M ${far.x - 40 * far.s - out * far.s} ${far.yb + lift * far.s} L ${near.x - 70 * near.s - out * near.s} ${near.yb + lift * near.s} L 1200 ${near.yb + lift * near.s} L 1200 ${far.yb + lift * far.s} Z`;
  items.push({y: far.yb - 1, el: <g key="sty">
    {/* the portico floor and its back wall in shade */}
    <path d={`M ${far.x + 20 * far.s} ${far.yb - 300 * far.s} L 1200 ${far.yb - 700} L 1200 ${near.yb} L ${far.x + 20 * far.s} ${far.yb} Z`} fill="#8E7E62" opacity={0.85} />
    <path d={sty(34, 40)} fill="#C8B690" stroke={INK} strokeWidth={3} />
    <path d={sty(17, 20)} fill="#D6C6A2" stroke={INK} strokeWidth={3} />
    <path d={sty(0, 0)} fill="#E2D4B2" stroke={INK} strokeWidth={3} />
  </g>});
  cols.forEach((c, i) => {
    const h = 980 * c.s, d = 118 * c.s;
    items.push({y: c.yb, el: <g key={`c${i}`}><Column x={c.x} yBase={c.yb} h={h} d={d} order="corinthian" col="#E2D6BC" light="left" outline={Math.max(2, 4 * c.s)} />
      <rect x={c.x - d * 0.85} y={c.yb - 4 * c.s} width={d * 1.7} height={8 * c.s + 4} fill="#D6C8A8" stroke={INK} strokeWidth={Math.max(1.5, 3 * c.s)} /></g>});
  });
  // the entablature resting on the capitals, receding
  const tops = cols.map((c) => ({x: c.x, y: c.yb - 980 * c.s}));
  items.push({y: 1e5, el: <path key="ent" d={`M ${tops[0].x - 40 * far.s} ${tops[0].y - 50 * far.s} L ${tops[5].x - 90 * near.s} ${tops[5].y - 120 * near.s} L ${tops[5].x - 90 * near.s} ${tops[5].y} L ${tops[0].x - 40 * far.s} ${tops[0].y} Z`} fill="#D8CAA8" stroke={INK} strokeWidth={4} />});
  // pilgrims crossing the court and teachers by the portico (Luke 2:46), drawn at their depth
  const ppl: {look: Look; x: number; y: number; walk?: number; seed: number; turn: number; flip?: boolean; acting?: string}[] = [
    {look: LEVITE, x: 330 + (t - 28.9) * 14, y: 940, walk: 14, seed: 71, turn: 0.4},
    {look: GALILEAN_WOMAN, x: 120 + (t - 28.9) * 12, y: 965, walk: 12, seed: 72, turn: 0.4},
    {look: SAMARITAN, x: 640 - (t - 28.9) * 12, y: 925, walk: 12, seed: 73, turn: -0.4, flip: false},
    {look: TEMPLE_PRIEST, x: 560, y: 900, seed: 74, turn: -0.2},
    {look: ESSENE, x: 40, y: 1010, seed: 75, turn: 0.3},
    {look: FISHERMAN, x: 250, y: 1000, seed: 76, turn: -0.35},
  ];
  ppl.forEach((pp, i) => {
    const sc = 0.9 * persp(pp.y) + 0.05;
    items.push({y: pp.y, el: <CharacterRig key={`p${i}`} look={pp.look} t={t} x={pp.x} y={pp.y} scale={sc} seed={pp.seed} turn={pp.turn} turnMode="threeQuarter"
      walking={!!pp.walk} walkSpeed={pp.walk ? pp.walk / sc : undefined} acting={[[-1, 'neutral']]} aim={[pp.turn, 0.1]} />});
  });
  items.push({y: 1205, el: <CharacterRig key="scribe" look={SCRIBE} t={t} x={800} y={1205} scale={0.56} seed={47} turn={-0.4} turnMode="threeQuarter" aim={[-0.6, 0.2]} acting={[[-1, 'awe', 0.5]]} />});
  items.push({y: 1235, el: <CharacterRig key="phar" look={PHARISEE} t={t} x={930} y={1235} scale={0.58} seed={48} turn={-0.45} turnMode="threeQuarter" aim={[-0.7, 0.2]} acting={[[-1, 'skepticism', 0.4]]} />});
  // the boy Jesus, Mary (speaking), Joseph a half step behind her — silent, mouth closed
  items.push({y: 1390, el: <CharacterRig key="jesus" look={BOY_JESUS} holy t={t} x={720} y={1390} scale={0.72} seed={61} turn={-0.4} turnMode="threeQuarter" aim={[-0.6, 0.1]} acting={[[-1, 'calm']]}
    hands={{l: [-100, -222], r: [100, -222]}} handShape={{l: 'relaxed', r: 'relaxed'}} />});
  items.push({y: 1360, el: <CharacterRig key="jo" look={JOSEPH} holy t={t} x={200} y={1360} scale={0.84} seed={91} turn={0.4} turnMode="threeQuarter" aim={[0.6, 0.15]} acting={[[-1, 'concern', 0.7]]}
    hands={{l: [-102, -222], r: [100, -222]}} handShape={{l: 'relaxed', r: 'relaxed'}} />});
  items.push({y: 1400, el: <CharacterRig key="mary" look={MARY} holy t={t} x={410} y={1400} scale={0.84} seed={92} turn={0.45} turnMode="threeQuarter" aim={[0.6, 0.15]}
    acting={[[-1, 'concern', 0.8]]} hands={{l: [-102, -222], r: speak ? [176, -318] : [102, -222]}} handShape={{l: 'relaxed', r: speak ? 'palmUp' : 'relaxed'}} />});
  items.sort((a, b) => a.y - b.y);
  return (
    <Wrap t={t} seed="j14" grade="neutral" particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 28.92, x: 560, y: 960, z: 1.0}, {t: 31.2, x: 530, y: 960, z: 1.05, ease: 'sine'}, {t: 32.9, x: 480, y: 950, z: 1.1, ease: 'sine'}]}>
          <defs>
            <linearGradient id="j14s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A86C8" /><stop offset="0.75" stopColor="#A8CCE8" /><stop offset="1" stopColor="#EFE6D2" /></linearGradient>
            <linearGradient id="j14f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8C8A6" /><stop offset="1" stopColor="#B8A47E" /></linearGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={VP.y + 200} fill="url(#j14s)" />
          <Cloud x={160} y={330} s={0.9} t={t} /><Cloud x={880} y={240} s={0.7} t={t} /><Cloud x={-60} y={520} s={0.6} t={t} />
          <Sanctuary t={t} />
          <AltarSmoke x={340} y={700} t={t} />
          {/* doves circling over the court */}
          {[0, 1, 2].map((i) => { const a = t * 0.6 + i * 2.1, bx = 760 + Math.cos(a) * 120, by = 420 + Math.sin(a) * 40, f = Math.sin(t * 14 + i * 3) * 10;
            return <path key={i} d={`M ${bx - 16} ${by - f} Q ${bx - 8} ${by - 6} ${bx} ${by} Q ${bx + 8} ${by - 6} ${bx + 16} ${by - f}`} stroke="#3A3A44" strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}
          <InnerWall />
          {/* the paving of the court in perspective, toward the vanishing point */}
          <rect x={-200} y={VP.y} width={1480} height={2120 - VP.y} fill="url(#j14f)" />
          {Array.from({length: 16}).map((_, i) => { const yy = VP.y + Math.pow(i / 15, 1.8) * (2000 - VP.y); return <path key={i} d={`M -200 ${yy} L 1280 ${yy}`} stroke="#9A8662" strokeWidth={1 + i * 0.25} opacity={0.55} />; })}
          {Array.from({length: 21}).map((_, i) => <path key={`v${i}`} d={`M ${VP.x + (i - 10) * 26} ${VP.y} L ${VP.x + (i - 10) * 300} 2000`} stroke="#9A8662" strokeWidth={2} opacity={0.45} />)}
          {items.map((d) => d.el)}
        </Cam>
        <Label x={200} y={740} text="JOSEPH" size={34} color="#FFFFFF" t={t} at={T.even + 0.3} />
        <Label x={420} y={770} text="MARY" size={34} color="#FFFFFF" t={t} at={T.even + 0.15} />
        <Stamp text="LUKE 2:48" t={t} at={T.missing} y={300} />
        {/* the card with HER words (Luke 2:48) */}
        {pop(t, T.mary2 - 0.05) > 0 && (
          <g transform={`translate(540 470) scale(${pop(t, T.mary2 - 0.05)})`}>
            <rect x={-430} y={-80} width={860} height={150} rx={14} fill={PARCH} stroke={INK} strokeWidth={6} />
            <text x={0} y={16} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={52} fill="#2A1E14">"Son, why have you treated us so?"</text>
          </g>
        )}
      </Svg>
    </Wrap>
  );
};

/* ======================= S16 + S17 (36.22 → end): the manger — the one word Scripture gives him ======================= */
const Manger: React.FC<{t: number; jo: {acting: React.ComponentProps<typeof CharacterRig>['acting']; viseme: string}}> = ({t, jo}) => (
  <CaveInterior t={t} glow={0.65}>
    <M.DonkeyHead x={1010} y={860} s={1.0} t={t} flip seed={2} steam={0.5} />
    {/* Mary kneeling at the manger's left, looking down at Him */}
    <M.Maphorion part="back" x={300} y={1500} scale={1.0} t={t} seed={23} tilt={4} />
    <CharacterRig look={M.THEOTOKOS} holy t={t} x={300} y={1500} scale={1.0} seed={23} hideBelow feetHidden aim={[0.4, 0.8]} pitch={0.7} tilt={4}
      acting={[[-1, 'calm']]} hands={{l: [-60, -300], r: [70, -296]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
    <M.Maphorion part="front" x={300} y={1500} scale={1.0} t={t} seed={23} tilt={4} />
    {/* Joseph leaning in from the right */}
    <CharacterRig look={JOSEPH} holy t={t} x={820} y={1520} scale={1.05} seed={91} hideBelow feetHidden turn={-0.35} turnMode="threeQuarter" aim={[-0.45, 0.7]} pitch={0.6} tilt={-5}
      acting={jo.acting} viseme={jo.viseme} hands={{l: [-96, -230], r: [100, -226]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
    <M.Manger x={560} y={1150} s={1.05} t={t} />
    <M.Infant x={555} y={1125} s={0.82} t={t} glow={0.4} lookY={-0.2} lookX={0.25} />
  </CaveInterior>
);
export const S16: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="j16" grade="covenant" particles="dust" light={{color: '#FFB060', angle: 200, strength: 0.75}}>
    <Svg>
      <Cam t={t} keys={[{t: 36.22, x: 560, y: 1010, z: 1.0}, {t: 38.7, x: 600, y: 990, z: 1.12, ease: 'sine'}]}>
        <Manger t={t} jo={{acting: [[-1, 'calm']], viseme: 'X'}} />
      </Cam>
      <Shade lights={[{x: 560, y: 1100, r: 900}, {x: 930, y: 760, r: 380}]} dark={0.35} />
      <Stamp text="MATTHEW 1:25" t={t} at={T.one} y={300} />
    </Svg>
  </Wrap>
);
export const S17: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="j17" grade="covenant" particles="dust" light={{color: '#FFB060', angle: 200, strength: 0.75}}>
    <Svg>
      <Cam t={t} keys={[{t: 38.66, x: 800, y: 900, z: 2.0}, {t: 40.5, x: 805, y: 905, z: 2.3, ease: 'sine'}, {t: 41.6, x: 805, y: 905, z: 2.42, ease: 'sine'}]}>
        <Manger t={t} jo={{acting: [[-1, 'calm'], [T.name, 'awe', 0.55], [T.jesus3 - 0.2, 'conviction', 0.5]], viseme: josephLip(t)}} />
      </Cam>
      <Shade lights={[{x: 560, y: 900, r: 1100}]} dark={0.25} />
      <Label x={540} y={470} text={'JESUS = "THE LORD SAVES"'} size={50} color={GOLD_L} t={t} at={T.jesus3 + 0.12} />
      <Stamp text="MATTHEW 1:21" t={t} at={T.jesus3 + 0.3} y={300} />
    </Svg>
  </Wrap>
);
