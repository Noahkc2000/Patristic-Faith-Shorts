/* "Santa Claus was a real man" — the shots (docs/santa/script.md). Opener family: hidden-detail (a figure everyone knows, the
   detail almost nobody knows). Structure: time-jump (now ↔ c. 300, the link revealed). Through-line: the GOLD (it glints in
   the hook, flies through the window three times, and the coat that gave it away turns back into Santa's).
   Re-hook at 57 %: the third night (the father hides). Answer at 82 %: Sinterklaas → Santa Claus. Second turn: he gave in
   secret — now the whole world knows. Nicholas is a saint: `holy` (reverence guard), no halo, no squash, no cartoon snaps.
   The gift story is LEGEND (written c. 830) — the label THE OLDEST LEGEND stays on screen through the whole story. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam, CamKey} from '../components/Cam';
import {CharacterRig} from '../engine/CharacterRig';
import {Look, withCleanBeard} from '../characters/Person';
import {NICHOLAS} from '../characters/cast';
import {Label, Stamp, Wrap, clamp, lerp, ramp, smooth} from '../joseph/JosephScenes';
import {LivingRoom} from '../christmas/XmSets';
import {MyraTown} from './SantaMyra';
import {Apse, Crypt, FONT, GoldPouch, INK, NightStreet, PoorRoom, SERIF, SleighSil, Skull, WIN, WIN_OUT_RECT, WorldWindows, rnd} from './SantaSets';
import {ShotProps, T} from './santaTimes';
import {GospelHeld} from '../moral/MoralV2Scenes';

const R = (l: Look): Look => ({...l, hairReal: true, roundShoulders: true} as Look);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
type Acting = React.ComponentProps<typeof CharacterRig>['acting'];
type Hands = React.ComponentProps<typeof CharacterRig>['handShape'];

/* ============================== cast ============================== */
/** ONE face for Santa and for Nicholas (the point of the hook: the same man). From the reconstruction: an old man's broad
 *  face, a short rounded white beard, bald crown with white hair at the sides, a strong (once broken) nose. */
const NICK_FACE = {eyeGap: 46, eyeScale: 0.95, eyeShape: 'deep', nose: 'hook', stache: 'full', lines: true, brow: 1.0, blush: 0.15, smile: 0.35, hollowSoft: true} as Look['face'];
/** Nicholas, bishop of Myra (c. 300): white linen tunic, a PLAIN red phelonion (no polystavrion crosses — later), the white
 *  omophorion with crosses, bare head (no mitre in the 4th c.) */
export const NICK: Look = R(withCleanBeard({...NICHOLAS, robe: '#F2ECE0', robeShade: '#D8CFBE', phelonion: '#A82A24', bishopPattern: 'plain',
  beard: 'medium', beardColor: '#F2EFE8', hair: '#EAE6DE', hairStyle: 'baldSides', halo: false, build: 1.08, face: NICK_FACE} as Look));
/** Santa: the same man in the red coat and cap (white-trimmed soft cap built into the rig so it wraps the skull) */
export const SANTA: Look = R(withCleanBeard({skin: NICHOLAS.skin, skinShade: NICHOLAS.skinShade, robe: '#C41E28', robeShade: '#8E141C', sleeves: 'normal', sleeveColor: '#C41E28',
  belt: '#1B1611', beard: 'medium', beardColor: '#F6F4EE', hair: '#F2EFE8', hairStyle: 'baldSides', head: 'phrygian', headColor: '#C41E28', headBand: '#F6F4EE',
  feet: '#1B1611', build: 1.12, face: NICK_FACE} as Look));
/** Nicholas at night, unrecognised: a plain dark wool cloak drawn over his head */
const NICK_NIGHT: Look = R(withCleanBeard({skin: NICHOLAS.skin, skinShade: NICHOLAS.skinShade, robe: '#3E3228', robeShade: '#2A2018', sleeves: 'normal', sleeveColor: '#3E3228',
  head: 'mantle', headColor: '#4A3A2E', headShade: '#2E241A', beard: 'medium', beardColor: '#F2EFE8', hair: '#EAE6DE', hairStyle: 'baldSides', feet: '#3A2A1C', build: 1.08, face: NICK_FACE} as Look));
const NICK_NIGHT_BARE: Look = {...NICK_NIGHT, head: undefined} as Look;
/** the poor father (once well-off — a good tunic now worn thin), about 50: greying beard, tired face */
const FATHER: Look = R(withCleanBeard({skin: '#D2A276', skinShade: '#B4855A', robe: '#8A7A62', robeShade: '#6A5C48', sleeves: 'normal', sleeveColor: '#8A7A62',
  stripes: '#5A3A2A', belt: '#4A3220', hair: '#6A6058', hairStyle: 'short', beard: 'medium', beardColor: '#7A7068', feet: '#3A2A1C',
  face: {eyeGap: 45, eyeShape: 'almond', nose: 'long', lines: true, brow: 1.05, blush: 0, smile: 0, hollowSoft: true}} as Look));
/** three daughters (c. 15–20), long tunics and pallas over the head (4th-c. Roman East) */
const daughter = (skin: string, shade: string, robe: string, palla: string, face: Look['face']): Look =>
  R({skin, skinShade: shade, robe, robeShade: robe, sleeves: 'normal', sleeveColor: robe, belt: '#8A6A3A', head: 'mantle', headColor: palla, headShade: palla,
    beard: 'none', feet: '#5A3A22', face} as Look);
const DAUGHTERS = [
  daughter('#E2B184', '#C79466', '#5E7A6A', '#E2D6BC', {eyeGap: 44, eyeScale: 1.04, eyeShape: 'almond', nose: 'button', brow: 1.0, blush: 0.2, smile: 0}),
  daughter('#D8A77C', '#BC8A60', '#7A5A6A', '#D8C8A0', {eyeGap: 45, eyeScale: 1.08, eyeShape: 'round', nose: 'dot', brow: 0.98, blush: 0.25, smile: 0}),
  daughter('#E6BA90', '#CA9C72', '#6A6A8A', '#E8DCC4', {eyeGap: 46, eyeScale: 1.12, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.3, smile: 0, long: 0.95}),
];

const FIRE = {color: '#FFB060', angle: 130, strength: 0.85};
const APSE_L = {color: '#FFD9A0', angle: 125, strength: 0.75};
const MOON = {color: '#B8C8F0', angle: 60, strength: 0.6};
const LAMP = {color: '#FFB86A', angle: 140, strength: 0.8};
const DUSK = {color: '#FFB07A', angle: 150, strength: 0.7};

/* ============================== helpers ============================== */
/** a vertical sweep of light: picture B replaces picture A behind a moving gold edge (a costume/time change, never a dissolve) */
const Sweep: React.FC<{t: number; at: number; dur?: number; A: React.ReactNode; B: React.ReactNode; dir?: 1 | -1}> = ({t, at, dur = 0.45, A, B, dir = 1}) => {
  const k = smooth((t - at) / dur);
  const edge = dir > 0 ? -60 + k * 1200 : 1140 - k * 1200;
  return (
    <AbsoluteFill>
      {k < 1 && <AbsoluteFill>{A}</AbsoluteFill>}
      {k > 0 && <AbsoluteFill style={{clipPath: dir > 0 ? `inset(0 ${Math.max(0, 1080 - edge)}px 0 0)` : `inset(0 0 0 ${Math.max(0, edge)}px)`}}>{B}</AbsoluteFill>}
      {k > 0 && k < 1 && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: edge - 70, top: 0, width: 140, height: 1920, background: 'linear-gradient(90deg, rgba(255,214,120,0) 0%, rgba(255,226,150,0.85) 50%, rgba(255,214,120,0) 100%)', mixBlendMode: 'screen'}} />
          <div style={{position: 'absolute', left: edge - 4, top: 0, width: 8, height: 1920, background: '#FFF4D0', boxShadow: '0 0 30px 10px rgba(255,220,140,0.8)'}} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
/** the persistent honesty label for the story section (FACT_ILLUSTRATION: label the layer) */
export const LegendTag: React.FC<{t: number}> = ({t}) => {
  const k = smooth((t - (T.legend - 0.05)) / 0.25) * (1 - smooth((t - (T.jesus - 0.25)) / 0.2));
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 168, width: 1080, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * -14}px)`}}>
      <span style={{display: 'inline-block', padding: '10px 26px', borderRadius: 40, background: 'rgba(20,14,10,0.62)', border: '2px solid #D8B060',
        fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#F2D890'}}>THE OLDEST LEGEND · WRITTEN c. AD 830</span>
    </div>
  );
};
/** NIGHT 1 / 2 / 3 counter (bottom-left of the upper band) */
const NightTag: React.FC<{t: number; at: number; n: number}> = ({t, at, n}) => (
  <Svg><Label x={540} y={330} text={`NIGHT ${n}`} size={84} color="#FFD93B" t={t} at={at} /></Svg>
);
/** a pouch flying along an arc (from → to over [t0, t1]), turning as it goes; lands with a slump */
const FlyingPouch: React.FC<{t: number; t0: number; t1: number; from: [number, number]; to: [number, number]; s?: number; seed?: number; spill?: boolean}> = ({t, t0, t1, from, to, s = 1, seed = 0, spill = true}) => {
  if (t < t0) return null;
  const u = clamp((t - t0) / (t1 - t0));
  const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 160;
  const landed = t >= t1;
  const slump = landed ? smooth((t - t1) / 0.12) : 0;
  return <GoldPouch x={landed ? to[0] : x} y={landed ? to[1] : y} s={s} rot={landed ? 0 : -40 + u * 300} slump={slump} spill={spill ? smooth((t - t1 - 0.05) / 0.4) : 0} t={t} seed={seed} />;
};

/* ---- a REAL throw (owner 2026-12-17: "the throw itself and the physics and the gold moving through the window accurately") ----
   One gravity for every pouch (≈ 9.8 m/s² at 340 rig units per metre). Nicholas lobs the pouch UNDERARM up to a window above
   his head: hold → wind-up (the arm swings down and back) → the swing forward and up, fastest at the release → follow-through
   high toward the window → the arm settles. The pouch leaves the hand at the release point with the velocity that carries it
   on a true parabola through the opening, spinning; past the window plane it is INSIDE — clipped to the opening, smaller as
   it moves away into the dark room. Inside, the same pouch drops from the window, grows as it comes toward us, lands with a
   thud (a short hop, then it slumps), spills coins and raises a little dust. */
const G = 3300;
type P2 = [number, number];
const lobAt = (P0: P2, V: P2, dt: number): P2 => [P0[0] + V[0] * dt, P0[1] + V[1] * dt + 0.5 * G * dt * dt];
const aimLob = (P0: P2, P1: P2, T: number): P2 => [(P1[0] - P0[0]) / T, (P1[1] - P0[1] - 0.5 * G * T * T) / T];
const easeIn = (u: number) => clamp(u) * clamp(u) * clamp(u);
const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
/** the throwing hand (rig units) through hold → wind-up → swing → follow-through → settle; `at` = the release */
const throwHand = (t: number, at: number): P2 => {
  // rig +x = toward the window (he faces it, flipped): hold at the chest → wind-up low at the hip, arm hanging back → swing
  // forward and up, fastest at the release → follow-through, arm extended up toward the window → back to rest
  const K: [number, P2, (u: number) => number][] = [[at - 0.62, [-60, -300], smooth], [at - 0.24, [58, -226], smooth], [at, [196, -468], easeIn], [at + 0.18, [226, -536], easeOut], [at + 0.95, [-80, -260], smooth]];
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) {
    if (t <= K[i][0]) { const u = K[i][2]((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return [lerp(K[i - 1][1][0], K[i][1][0], u), lerp(K[i - 1][1][1], K[i][1][1], u)]; }
  }
  return K[K.length - 1][1];
};
/** world position of the pouch in the throwing hand of the night-cloaked Nicholas at (x, y), scale sc, flipped */
const NICK_RIG = {x: 790, y: 1720, sc: 0.96};
const handWorld = (h: P2): P2 => [NICK_RIG.x - h[0] * NICK_RIG.sc, NICK_RIG.y + h[1] * NICK_RIG.sc + 40];
const POUCH_S = 0.6 * NICK_RIG.sc;
/** outside: the pouch on its parabola from the release, through the open window (WIN_OUT_RECT) */
const ThrownPouch: React.FC<{t: number; at: number; T?: number}> = ({t, at, T: Tf = 0.55}) => {
  if (t < at) return null;
  const R = handWorld(throwHand(at, at));
  const W: P2 = [WIN_OUT_RECT.x + WIN_OUT_RECT.w * 0.5, WIN_OUT_RECT.y + WIN_OUT_RECT.h * 0.55];
  const V = aimLob(R, W, Tf);
  const dt = t - at;
  const [x, y] = lobAt(R, V, dt);
  const rot = -20 - 620 * dt;
  if (dt <= Tf) return <GoldPouch x={x} y={y} s={POUCH_S} rot={rot} t={t} />;
  const d2 = dt - Tf, k = smooth(d2 / 0.2);
  if (d2 > 0.3) return null;
  return (
    <g>
      <defs><clipPath id="winOpen"><rect x={WIN_OUT_RECT.x} y={WIN_OUT_RECT.y} width={WIN_OUT_RECT.w} height={WIN_OUT_RECT.h} /></clipPath></defs>
      <g clipPath="url(#winOpen)" opacity={1 - smooth((d2 - 0.12) / 0.18)}>
        <GoldPouch x={x + (W[0] - x) * 0.4 * k} y={y - 30 * k} s={POUCH_S * (1 - 0.35 * k)} rot={rot} t={t} />
        <rect x={WIN_OUT_RECT.x} y={WIN_OUT_RECT.y} width={WIN_OUT_RECT.w} height={WIN_OUT_RECT.h} fill="#07060C" opacity={0.6 * k} />
      </g>
    </g>
  );
};
/** inside: the pouch comes in through the window, falls, lands with a thud, hops, slumps, spills; dust puff */
const IncomingPouch: React.FC<{t: number; t0: number; T?: number; to: P2; s0: number; s1: number; seed?: number}> = ({t, t0, T: Tf = 0.5, to, s0, s1, seed = 0}) => {
  if (t < t0) return null;
  const P0: P2 = [WIN.x + WIN.w * 0.5, WIN.y + WIN.h * 0.5];
  const V = aimLob(P0, to, Tf);
  const dt = t - t0;
  if (dt < Tf) {
    const [x, y] = lobAt(P0, V, dt);
    return <GoldPouch x={x} y={y} s={lerp(s0, s1, dt / Tf)} rot={30 - 560 * dt} t={t} seed={seed} />;
  }
  const u = dt - Tf;
  const hop = u < 0.16 ? Math.sin((u / 0.16) * Math.PI) * 16 * s1 : 0;      // a cloth bag of coins barely bounces
  const slump = smooth((u - 0.1) / 0.14);
  const dust = clamp(u / 0.6);
  return (
    <g>
      {u < 0.6 && [-1, 1].map((d) => (
        <ellipse key={d} cx={to[0] + d * (30 + 110 * dust) * s1} cy={to[1] - 8 - 20 * dust} rx={(30 + 50 * dust) * s1} ry={(12 + 18 * dust) * s1} fill="#C8B49A" opacity={0.45 * (1 - dust)} style={{filter: 'blur(6px)'}} />
      ))}
      <GoldPouch x={to[0]} y={to[1] - hop} s={s1} rot={0} slump={slump} spill={smooth((u - 0.08) / 0.45)} t={t} seed={seed} />
    </g>
  );
};

/* ======================= S1 HOOK (0 → T.bones − 0.15): Santa by the fire — on "real" he becomes the bishop ======================= */
export const S1Santa: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa1" grade="covenant" light={FIRE} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: 0, x: 560, y: 1190, z: 1.95}, {t: 2.6, x: 552, y: 1175, z: 2.12, ease: 'sine'}]}>
        <LivingRoom t={t} view="village" />
        <CharacterRig look={SANTA} x={560} y={1760} scale={1.0} t={t} seed={31} turn={0.18} turnMode="threeQuarter" holy
          aim={[0.04, 0.02]} acting={[[-1, 'joy', 0.45], [0.7, 'curious', 0.5]] as Acting} light={FIRE} formLight bounce="#A8502A" />
      </Cam>
    </Svg>
  </Wrap>
);
export const S1Bishop: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa1b" grade="covenant" light={APSE_L} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: 0, x: 560, y: 1190, z: 1.95}, {t: 2.6, x: 552, y: 1175, z: 2.12, ease: 'sine'}]}>
        <Apse t={t} />
        <CharacterRig look={NICK} x={560} y={1760} scale={1.0} t={t} seed={31} turn={0.18} turnMode="threeQuarter" holy
          aim={[0.04, 0.02]} acting={[[-1, 'curious', 0.5], [T.real + 0.2, 'warm', 0.5]] as Acting} light={APSE_L} formLight bounce="#A8702A" />
      </Cam>
    </Svg>
  </Wrap>
);
export const S1Picture: React.FC<{t: number}> = ({t}) => (
  <Sweep t={t} at={T.real - 0.12} dur={0.5} A={<S1Santa t={t} />} B={<S1Bishop t={t} />} />
);
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ======================= S2 (→ T.scientists): "His bones are in a church in Italy." — the crypt of San Nicola, Bari ======================= */
export const S2: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="sa2" grade="covenant" light={LAMP} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.bones - 0.15, x: 540, y: 1300, z: 1.35}, {t: T.italy, x: 540, y: 1420, z: 1.55, ease: 'sine'}, {t: T.scientists, x: 540, y: 1460, z: 1.62, ease: 'sine'}]}>
        <Crypt t={t} glow={0.6 + 0.4 * smooth((t - T.church) / 0.4)} />
      </Cam>
      <Label x={540} y={420} text="BARI, ITALY" size={96} color="#FFD93B" t={t} at={T.italy - 0.1} />
      <Label x={540} y={520} text="HIS TOMB SINCE 1087" size={56} color="#FFFFFF" t={t} at={T.italy + 0.25} />
    </Svg>
  </Wrap>
);

/* ======================= S3 (→ T.name): "Scientists rebuilt his face from his skull." ======================= */
const S3Face: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa3f" grade="neutral" light={APSE_L} particles={null}>
    <Svg>
      <rect x={0} y={0} width={1080} height={1920} fill="#14202A" />
      {Array.from({length: 24}).map((_, i) => <line key={i} x1={i * 48} y1={0} x2={i * 48} y2={1920} stroke="#2A4A5A" strokeWidth={1.5} opacity={0.5} />)}
      {Array.from({length: 40}).map((_, i) => <line key={i} x1={0} y1={i * 48} x2={1080} y2={i * 48} stroke="#2A4A5A" strokeWidth={1.5} opacity={0.5} />)}
      <Cam t={t} keys={[{t: T.scientists - 0.1, x: 540, y: 1130, z: 2.2}, {t: T.name, x: 540, y: 1120, z: 2.32, ease: 'sine'}]}>
        <CharacterRig look={{...NICK, bishop: false, robe: '#5A6A78', robeShade: '#46525E', sleeves: 'normal', sleeveColor: '#5A6A78'} as Look} x={540} y={1760} scale={1.0} t={t} seed={33} holy
          aim={[0, 0]} acting={[[-1, 'neutral', 0.4]] as Acting} light={APSE_L} formLight rim={false} />
      </Cam>
    </Svg>
  </Wrap>
);
const S3Skull: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa3s" grade="neutral" light={APSE_L} particles={null}>
    <Svg>
      <rect x={0} y={0} width={1080} height={1920} fill="#14202A" />
      {Array.from({length: 24}).map((_, i) => <line key={i} x1={i * 48} y1={0} x2={i * 48} y2={1920} stroke="#2A4A5A" strokeWidth={1.5} opacity={0.5} />)}
      {Array.from({length: 40}).map((_, i) => <line key={i} x1={0} y1={i * 48} x2={1080} y2={i * 48} stroke="#2A4A5A" strokeWidth={1.5} opacity={0.5} />)}
      <Cam t={t} keys={[{t: T.scientists - 0.1, x: 540, y: 1000, z: 1.0}, {t: T.name, x: 540, y: 990, z: 1.06, ease: 'sine'}]}>
        <Skull x={540} y={960} s={1.25} k={smooth((t - T.scientists) / 0.6)} />
      </Cam>
    </Svg>
  </Wrap>
);
export const S3: React.FC<ShotProps> = ({t}) => (
  <AbsoluteFill>
    <Sweep t={t} at={T.skull - 0.05} dur={0.7} A={<S3Skull t={t} />} B={<S3Face t={t} />} />
    <Svg>
      <Label x={540} y={330} text="FACE REBUILT" size={92} color="#FFFFFF" t={t} at={T.face1 - 0.05} />
      <Label x={540} y={430} text="FROM HIS SKULL" size={70} color="#3AC8F0" t={t} at={T.skull - 0.05} />
    </Svg>
  </AbsoluteFill>
);

/* ======================= S4 (→ T.but1): "His name was Nicholas. A bishop, seventeen hundred years ago." — Myra at dusk ======================= */
const S4Body: React.FC<ShotProps & {keys?: CamKey[]}> = ({t, keys}) => (
  <Wrap t={t} seed="sa4" grade="covenant" light={DUSK} particles="dust">
    <Svg>
      <Cam t={t} keys={keys ?? [{t: T.name - 0.1, x: 620, y: 1440, z: 1.45}, {t: T.bishop, x: 600, y: 1430, z: 1.38, ease: 'sine'}, {t: T.but1, x: 540, y: 1420, z: 1.28, ease: 'cubic'}]}>
          <g transform="translate(0 -230)">
        <MyraTown t={t} />
        <CharacterRig look={NICK} x={700} y={1760} scale={0.84} t={t} seed={34} turn={-0.25} turnMode="threeQuarter" holy pose="iconBlessing" hold={{r: <GospelHeld />}}
          aim={[-0.1, 0]} acting={[[-1, 'warm', 0.5]] as Acting} light={DUSK} formLight bounce="#A8702A" />
                </g>
        </Cam>
      <Label x={540} y={330} text="NICHOLAS" size={110} color="#FFD93B" t={t} at={T.name} />
      <Label x={540} y={440} text="BISHOP OF MYRA · NOW TURKEY" size={50} color="#FFFFFF" t={t} at={T.bishop} />
      <Label x={540} y={520} text="c. AD 300" size={60} color="#FFFFFF" t={t} at={T.years} />
    </Svg>
  </Wrap>
);

/* ======================= S5 (→ T.poor): "But his oldest legend has no sleigh. Just gold." ======================= */
export const S5: React.FC<ShotProps> = ({t}) => {
  const x = smooth((t - T.sleigh) / 0.2);
  const drop = T.just - 0.15;
  return (
    <Wrap t={t} seed="sa5" grade="covenant" light={MOON} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.but1 - 0.1, x: 540, y: 960, z: 1.0}, {t: T.poor, x: 540, y: 1000, z: 1.1, ease: 'sine'}]}>
          <rect x={-400} y={-400} width={1880} height={2800} fill="#121A3A" />
          {Array.from({length: 70}).map((_, i) => <circle key={i} cx={-300 + rnd(i) * 1700} cy={-300 + rnd(i + 70) * 2400} r={1.5 + rnd(i + 3) * 2.5} fill="#FFFFFF" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}
          <circle cx={560} cy={760} r={330} fill="#F4F0DC" opacity={0.08} />
          <circle cx={560} cy={760} r={250} fill="#F2EDD6" />
          <circle cx={490} cy={700} r={40} fill="#E2DCC2" /><circle cx={640} cy={820} r={56} fill="#E2DCC2" /><circle cx={600} cy={660} r={22} fill="#E2DCC2" />
          <g opacity={1 - smooth((t - drop) / 0.25) * 0.75}>
            <SleighSil x={250 + (t - T.but1) * 60} y={820} s={0.82} t={t} />
          </g>
          {x > 0 && <g opacity={1 - smooth((t - drop) / 0.25)}><path d="M 250 560 L 870 1000 M 870 560 L 250 1000" stroke="#E0262A" strokeWidth={38 * x} strokeLinecap="round" /></g>}
          <FlyingPouch t={t} t0={drop} t1={drop + 0.35} from={[540, 300]} to={[540, 1360]} s={2.4} seed={2} />
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ======================= S6 (→ T.sell): "A poor father couldn't pay for his three daughters' weddings." ======================= */
const ROOM_FATHER = {x: 330, y: 1700, s: 0.95};
const ROOM_GIRLS = [{x: 600, y: 1640, s: 0.84}, {x: 760, y: 1660, s: 0.86}, {x: 900, y: 1690, s: 0.82}];
/** the father's despair (owner 2026-12-17): head bowed INTO both hands, each hand over its own eye, fingers up on the brow;
 *  elbows forward under the chest (both bones foreshortened toward the camera), just inside the torso edge, never crossed */
const HEAD_IN_HANDS = {hands: {l: [-50, -506] as [number, number], r: [50, -506] as [number, number]}, elbows: {l: [-78, -372] as [number, number], r: [78, -372] as [number, number]}, handShape: {l: 'open', r: 'open'} as Hands};
/** a startle: a quick jolt away from the landing bag (0.08 s), then it eases back (owner: "a flinch or a small motion") */
const flinch = (t: number, at: number | undefined, dir: number, amt: number): [number, number] => {
  if (at === undefined || t < at) return [0, 0];
  const u = t - at, k = u < 0.08 ? smooth(u / 0.08) : Math.exp(-(u - 0.08) * 4.5);
  return [dir * 24 * amt * k, -10 * amt * k];
};
const Family: React.FC<{t: number; mood: 'worry' | 'wonder'; light?: typeof LAMP; girlsLook?: number; flinchAt?: number}> = ({t, mood, light = LAMP, girlsLook = -0.4, flinchAt}) => (
  <g>
    {DAUGHTERS.map((look, i) => (
      <CharacterRig key={i} look={look} x={ROOM_GIRLS[i].x} y={ROOM_GIRLS[i].y} scale={ROOM_GIRLS[i].s} t={t} seed={40 + i} flip turn={-0.3} turnMode="threeQuarter"
        aim={[girlsLook, 0.1]} light={light} formLight bounce="#8A5A3A"
        acting={(flinchAt !== undefined ? [[-1, 'awe', 0.6], [flinchAt + 0.06, 'shock', 0.4], [flinchAt + 0.6, 'awe', 0.6]] : [[-1, mood === 'worry' ? 'concern' : 'awe', 0.6]]) as Acting}
        motion={(tt: number) => { const [dx, dy] = flinch(tt, flinchAt === undefined ? undefined : flinchAt + 0.06, 1, 0.6); return [ROOM_GIRLS[i].x + dx, ROOM_GIRLS[i].y + dy]; }} pose="idle" />
    ))}
    <CharacterRig look={FATHER} x={ROOM_FATHER.x} y={ROOM_FATHER.y} scale={ROOM_FATHER.s} t={t} seed={44} turn={0.2} turnMode="threeQuarter"
      aim={[0.1, 0.35]} light={light} formLight bounce="#8A5A3A"
      acting={(flinchAt !== undefined ? [[-1, 'awe', 0.6], [flinchAt, 'shock', 0.5], [flinchAt + 0.6, 'awe', 0.6]] : [[-1, mood === 'worry' ? 'grief' : 'awe', 0.6]]) as Acting}
      motion={(tt: number) => { const [dx, dy] = flinch(tt, flinchAt, -1, 1); return [ROOM_FATHER.x + dx, ROOM_FATHER.y + dy]; }}
      {...(mood === 'worry' ? HEAD_IN_HANDS : {pose: 'idle'})} />
  </g>
);
const S6Body: React.FC<ShotProps & {keys?: CamKey[]}> = ({t, keys}) => (
  <Wrap t={t} seed="sa6" grade="grief" light={LAMP} particles="dust">
    <Svg>
      <Cam t={t} keys={keys ?? [{t: T.poor - 0.1, x: 600, y: 1500, z: 1.12}, {t: T.sell, x: 600, y: 1500, z: 1.2, ease: 'sine'}]}>
          <g transform="translate(0 -230)">
        <PoorRoom t={t} shutter={0} />
        <Family t={t} mood="worry" />
                </g>
        </Cam>
      <Label x={540} y={330} text="NO DOWRY" size={96} color="#FFFFFF" t={t} at={T.three} />
      <Label x={540} y={440} text="= NO WEDDING" size={80} color="#FFD93B" t={t} at={T.weddings - 0.1} />
    </Svg>
  </Wrap>
);

/* ======================= S7 (→ T.night1): "He was about to sell them." — close on the father ======================= */
export const S7: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="sa7" grade="grief" light={LAMP} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.sell - 0.1, x: 320, y: 1150, z: 2.1}, {t: T.night1, x: 330, y: 1160, z: 2.25, ease: 'sine'}]}>
        <PoorRoom t={t} shutter={0} />
        <Family t={t} mood="worry" />
      </Cam>
    </Svg>
  </Wrap>
);

/* ======================= S8 (→ T.night2): "One night, gold flew through their window." — outside, then inside ======================= */
export const S8: React.FC<ShotProps> = ({t}) => {
  const inside = t >= T.window - 0.15;
  const throwAt = T.flew - 0.25;
  if (!inside) {
    return (
      <Wrap t={t} seed="sa8" grade="exile" light={MOON} particles={null}>
        <Svg>
          <Cam t={t} keys={[{t: T.night1 - 0.1, x: 520, y: 1160, z: 1.15}, {t: T.window, x: 540, y: 1100, z: 1.28, ease: 'sine'}]}>
            <NightStreet t={t} open />
            <CharacterRig look={NICK_NIGHT} x={NICK_RIG.x} y={NICK_RIG.y} scale={NICK_RIG.sc} t={t} seed={35} flip turn={-0.35} turnMode="threeQuarter" holy
              aim={[-0.6, -0.3]} acting={[[-1, 'calm', 0.5]] as Acting} light={MOON} formLight
              hands={{l: [-80, -250], r: throwHand(t, throwAt)}} handShape={{l: 'relaxed', r: t < throwAt ? 'grip' : 'open'} as Hands} elbowsAtSides
              hold={t < throwAt ? {r: <GoldPouch x={0} y={72} s={0.6} t={t} />} : undefined} />
            <ThrownPouch t={t} at={throwAt} />
          </Cam>
        </Svg>
        <NightTag t={t} at={T.night1} n={1} />
      </Wrap>
    );
  }
  return (
    <Wrap t={t} seed="sa8b" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.window - 0.15, x: 660, y: 1150, z: 1.25}, {t: T.night2, x: 650, y: 1150, z: 1.34, ease: 'sine'}]}>
          <PoorRoom t={t} shutter={1} />
          <ellipse cx={420} cy={1100} rx={700} ry={620} fill="#FFB45A" opacity={0.22} style={{filter: 'blur(40px)', mixBlendMode: 'screen'}} />
          <path d={`M ${WIN.x + 10} ${WIN.y + 20} L ${WIN.x + WIN.w - 10} ${WIN.y + 20} L 860 1660 L 380 1660 Z`} fill="#D8E4FF" opacity={0.26} style={{filter: 'blur(10px)', mixBlendMode: 'screen'}} />
          <rect x={-400} y={1500} width={420} height={600} fill="#000" opacity={0.45} style={{filter: 'blur(30px)'}} />
          <ellipse cx={620} cy={1640} rx={360} ry={110} fill="#BFD0F4" opacity={0.42} style={{filter: 'blur(18px)', mixBlendMode: 'screen'}} />
          <IncomingPouch t={t} t0={T.window - 0.2} T={0.5} to={[620, 1640]} s0={0.95} s1={1.3} seed={1} />
        </Cam>
      </Svg>
      <NightTag t={t} at={T.night1} n={1} />
    </Wrap>
  );
};

/* ======================= S9 (→ T.third): "The next night, more gold." ======================= */
export const S9: React.FC<ShotProps> = ({t}) => {
  const land = T.more + 0.05;
  return (
    <Wrap t={t} seed="sa9" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.night2 - 0.1, x: 520, y: 1070, z: 1.5}, {t: T.third, x: 530, y: 1066, z: 1.6, ease: 'sine'}]}>
          <g transform="translate(0 -230)">
          <PoorRoom t={t} shutter={1} />
          <GoldPouch x={620} y={1640} s={1.3} slump={1} spill={1} t={t} seed={1} />
          <Family t={t} mood="wonder" girlsLook={-0.2} flinchAt={land} />
          <IncomingPouch t={t} t0={land - 0.5} T={0.5} to={[520, 1700]} s0={0.9} s1={1.2} seed={5} />
                  </g>
        </Cam>
      </Svg>
      <NightTag t={t} at={T.night2} n={2} />
    </Wrap>
  );
};

/* ======================= S10 (→ T.itwas): "But on the third night, the father hid and caught him." ======================= */
export const S10: React.FC<ShotProps> = ({t}) => {
  const grab = smooth((t - (T.caught - 0.15)) / 0.3);
  const throwAt = T.hid - 0.1;
  return (
    <Wrap t={t} seed="sa10" grade="exile" light={MOON} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.third - 0.1, x: 380, y: 1200, z: 1.4}, {t: T.caught - 0.2, x: 440, y: 1190, z: 1.45, ease: 'sine'}, {t: T.caught + 0.3, x: 580, y: 1150, z: 1.42, ease: 'cubic'}, {t: T.itwas, x: 590, y: 1150, z: 1.46, ease: 'sine'}]}>
          <NightStreet t={t} open />
          {/* the father waits in the dark doorway, then lunges and catches the cloak */}
          <CharacterRig look={FATHER} x={lerp(170, 590, grab)} y={1700} scale={0.95} t={t} seed={44} turn={0.35} turnMode="threeQuarter"
            aim={[0.6, -0.1]} acting={[[-1, 'skepticism', 0.5], [T.caught - 0.1, 'conviction', 0.6]] as Acting} light={MOON} formLight
            hands={{l: [lerp(90, 150, grab), lerp(-250, -330, grab)], r: [lerp(-96, -80, grab), lerp(-240, -250, grab)]}} handShape={{l: grab > 0.5 ? 'grip' : 'relaxed', r: 'relaxed'} as Hands} elbowsAtSides />
          {/* the doorway's shadow hides him until he steps out */}
          <rect x={-400} y={900} width={720} height={900} fill="#06060E" opacity={0.78 * (1 - smooth((t - (T.caught - 0.35)) / 0.25))} />
          <CharacterRig look={NICK_NIGHT} x={NICK_RIG.x} y={NICK_RIG.y} scale={NICK_RIG.sc} t={t} seed={35} flip turn={grab > 0.5 ? -0.55 : -0.35} turnMode="threeQuarter" holy
            aim={[-0.6, -0.3 + 0.3 * grab]} acting={[[-1, 'calm', 0.5], [T.caught, 'concern', 0.45]] as Acting} light={MOON} formLight
            hands={{l: [-80, -250], r: throwHand(t, throwAt)}} handShape={{l: 'relaxed', r: t < throwAt ? 'grip' : 'open'} as Hands} elbowsAtSides
            hold={t < throwAt ? {r: <GoldPouch x={0} y={72} s={0.6} t={t} />} : undefined} />
          <ThrownPouch t={t} at={throwAt} />
        </Cam>
      </Svg>
      <NightTag t={t} at={T.third} n={3} />
    </Wrap>
  );
};

/* ======================= S11 (→ T.jesus): "It was Nicholas. He begged: tell no one." ======================= */
export const S11: React.FC<ShotProps> = ({t}) => {
  const hood = smooth((t - (T.itwas - 0.05)) / 0.35);
  const quote = t >= T.tell - 0.02 && t <= T.jesus - 0.2;
  return (
    <Wrap t={t} seed="sa11" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.itwas - 0.1, x: 800, y: 1270, z: 1.9}, {t: T.begged, x: 790, y: 1262, z: 2.0, ease: 'sine'}, {t: T.jesus, x: 784, y: 1255, z: 2.1, ease: 'sine'}]}>
          <NightStreet t={t} open warm={1} />
          <CharacterRig look={hood > 0.5 ? NICK_NIGHT_BARE : NICK_NIGHT} x={860} y={1720} scale={0.96} t={t} seed={35} flip turn={-0.3} turnMode="threeQuarter" holy
            aim={[-0.35, 0.05]} acting={[[-1, 'plea', 0.5]] as Acting} light={LAMP} formLight bounce="#8A5A3A"
            hands={{l: [-130, -300], r: [130, -300]}} handShape={{l: 'palmUp', r: 'palmUp'} as Hands} elbowsAtSides
            speaking={quote} />
        </Cam>
        <Label x={540} y={330} text="IT WAS NICHOLAS" size={86} color="#FFD93B" t={t} at={T.nicholas2 - 0.1} until={T.tell - 0.1} />
        <Label x={540} y={330} text={'"TELL NO ONE."'} size={90} color="#FFFFFF" t={t} at={T.tell - 0.05} />
      </Svg>
    </Wrap>
  );
};

/* ======================= S12 (→ T.how): "Just like Jesus said: give in secret." — Matthew 6:3–4 on the page ======================= */
const VERSE: [string, boolean?][] = [['But'], ['when'], ['you'], ['give'], ['to'], ['the'], ['needy,'], ['do'], ['not'], ['let'], ['your'], ['left'], ['hand'], ['know'], ['what'], ['your'], ['right'], ['hand'], ['is'], ['doing,'],
  ['so'], ['that'], ['your'], ['giving'], ['may'], ['be'], ['in', true], ['secret.', true], ['And'], ['your'], ['Father'], ['who'], ['sees'], ['in', true], ['secret', true], ['will'], ['reward'], ['you.']];
export const S12: React.FC<ShotProps> = ({t}) => {
  const page = smooth((t - (T.jesus - 0.1)) / 0.3);
  const hi = smooth((t - (T.give - 0.05)) / 0.4);
  return (
    <Wrap t={t} seed="sa12" grade="covenant" light={LAMP} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.jesus - 0.1, x: 640, y: 1400, z: 1.4}, {t: T.how, x: 640, y: 1430, z: 1.5, ease: 'sine'}]}>
          <PoorRoom t={t} shutter={1} />
          <GoldPouch x={620} y={1640} s={1.3} slump={1} spill={1} t={t} seed={1} />
          <GoldPouch x={520} y={1700} s={1.2} slump={1} spill={1} t={t} seed={5} />
          <GoldPouch x={760} y={1690} s={1.2} slump={1} spill={1} t={t} seed={8} />
        </Cam>
      </Svg>
      <div style={{position: 'absolute', left: 90, top: 300, width: 900, transform: `translateY(${(1 - page) * 60}px) rotate(-1deg)`, opacity: page,
        background: 'linear-gradient(170deg, #F1E3BE 0%, #E2CC9A 100%)', borderRadius: 14, border: '3px solid #8A6E48', boxShadow: '0 22px 40px rgba(0,0,0,0.55)', padding: '34px 54px 40px'}}>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 50, letterSpacing: 6, color: '#7A2A1E'}}>MATTHEW 6:3–4</div>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, color: '#8A6E48', marginBottom: 18}}>Jesus · English Standard Version</div>
        <div style={{fontFamily: SERIF, fontSize: 44, lineHeight: '60px', color: '#33251A'}}>
          {VERSE.map(([w, key], i) => (
            <React.Fragment key={i}>
              <span style={key ? {fontWeight: 700, color: hi > 0.3 ? '#9A2A1A' : '#33251A', backgroundImage: 'linear-gradient(#F2C84A, #F2C84A)', backgroundRepeat: 'no-repeat',
                backgroundSize: `${hi * 100}% 40%`, backgroundPosition: '0 85%'} : undefined}>{w}</span>{' '}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Wrap>
  );
};

/* ======================= S13 (→ T.dutch): "How did he become Santa?" ======================= */
export const S13: React.FC<ShotProps> = ({t}) => {
  const q = smooth((t - (T.become - 0.1)) / 0.25);
  return (
    <Wrap t={t} seed="sa13" grade="revelation" light={APSE_L} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.how - 0.1, x: 470, y: 1210, z: 1.7}, {t: T.dutch, x: 476, y: 1200, z: 1.8, ease: 'sine'}]}>
          <Apse t={t} />
          <CharacterRig look={NICK} x={540} y={1760} scale={0.98} t={t} seed={31} turn={0.1} turnMode="threeQuarter" holy
            aim={[0, 0]} acting={[[-1, 'warm', 0.5]] as Acting} light={APSE_L} formLight bounce="#A8702A" />
        </Cam>
        {q > 0.01 && <text x={220} y={820} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={220 * (0.8 + 0.2 * q)} fill="#FFD93B" stroke={INK} strokeWidth={20} paintOrder="stroke" opacity={q}>?</text>}
      </Svg>
    </Wrap>
  );
};

/* ======================= S14 (→ T.gave): "The Dutch called him Sinterklaas. In America, Santa Claus." ======================= */
const NameChain: React.FC<{t: number}> = ({t}) => {
  const items: [string, string, number][] = [['SINT NIKOLAAS', 'SAINT NICHOLAS · DUTCH', T.dutch - 0.05], ['SINTERKLAAS', 'NETHERLANDS', T.sinter - 0.1], ['SANTA CLAUS', 'NEW YORK · 1773', T.santa2 - 0.1]];
  return (
    <Svg>
      {items.map(([name, sub, at], i) => {
        const k = smooth((t - at) / 0.2);
        const next = i < 2 ? smooth((t - items[i + 1][2]) / 0.25) : 0;
        if (k <= 0.01) return null;
        const y = 300 + i * 150 - next * 0;
        return (
          <g key={i} opacity={1 - next * 0.55} transform={`translate(540 ${y}) scale(${0.85 + 0.15 * k})`}>
            <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i === 2 ? 104 : 80} fill={i === 2 ? '#FFD93B' : '#FFFFFF'} stroke={INK} strokeWidth={16} paintOrder="stroke">{name}</text>
            <text y={44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={3} fill="#F2D890" stroke={INK} strokeWidth={8} paintOrder="stroke">{sub}</text>
          </g>
        );
      })}
    </Svg>
  );
};
const S14Bishop: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa14" grade="revelation" light={APSE_L} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.dutch - 0.1, x: 540, y: 1330, z: 1.35}, {t: T.gave, x: 540, y: 1300, z: 1.45, ease: 'sine'}]}>
        <Apse t={t} />
        <CharacterRig look={NICK} x={540} y={1800} scale={0.92} t={t} seed={31} turn={0.1} turnMode="threeQuarter" holy aim={[0, 0]} acting={[[-1, 'warm', 0.5]] as Acting} light={APSE_L} formLight bounce="#A8702A" />
      </Cam>
    </Svg>
  </Wrap>
);
const S14Santa: React.FC<{t: number}> = ({t}) => (
  <Wrap t={t} seed="sa14s" grade="covenant" light={FIRE} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.dutch - 0.1, x: 540, y: 1330, z: 1.35}, {t: T.gave, x: 540, y: 1300, z: 1.45, ease: 'sine'}]}>
        <LivingRoom t={t} view="village" />
        <CharacterRig look={SANTA} x={540} y={1800} scale={0.92} t={t} seed={31} turn={0.1} turnMode="threeQuarter" holy aim={[0, 0]} acting={[[-1, 'joy', 0.45]] as Acting} light={FIRE} formLight bounce="#A8502A" />
      </Cam>
    </Svg>
  </Wrap>
);
export const S14: React.FC<ShotProps> = ({t}) => (
  <AbsoluteFill>
    <Sweep t={t} at={T.america - 0.05} dur={0.6} dir={-1} A={<S14Bishop t={t} />} B={<S14Santa t={t} />} />
    <NameChain t={t} />
  </AbsoluteFill>
);

/* ======================= S15 (→ end): "He gave so no one would know. Now the whole world does." ======================= */
export const S15: React.FC<ShotProps> = ({t}) => {
  if (t < T.now - 0.1) {
    const walk = clamp((t - (T.gave - 0.1)) / 2.4);
    return (
      <Wrap t={t} seed="sa15" grade="covenant" light={LAMP} particles={null}>
        <Svg>
          <Cam t={t} keys={[{t: T.gave - 0.1, x: 600, y: 1140, z: 1.12}, {t: T.now, x: 780, y: 1060, z: 1.02, ease: 'sine'}]}>
            <NightStreet t={t} open warm={1} />
            <ellipse cx={560} cy={1640} rx={520} ry={150} fill="#FFB45A" opacity={0.3} style={{filter: 'blur(24px)', mixBlendMode: 'screen'}} />
            <CharacterRig look={NICK_NIGHT} x={lerp(640, 900, walk)} y={lerp(1740, 1660, walk)} scale={lerp(0.95, 0.78, walk)} t={t} seed={35} back walking walkSpeed={0.8} holy light={MOON} />
          </Cam>
        </Svg>
      </Wrap>
    );
  }
  const k = 0.4 + 0.6 * smooth((t - (T.now - 0.1)) / 1.3);   // a few windows already lit; the rest come on as he says it
  return (
    <Wrap t={t} seed="sa15b" grade="revelation" light={LAMP} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.now - 0.1, x: 540, y: 1300, z: 1.35}, {t: T.end, x: 540, y: 1220, z: 1.05, ease: 'cubic'}]}>
          <WorldWindows t={t} k={k} />
        </Cam>
      </Svg>
    </Wrap>
  );
};

export const S4: React.FC<ShotProps> = (p) => <S4Body {...p} />;
/** S4b: close on the bishop for "A bishop, seventeen hundred years ago." */
export const S4b: React.FC<ShotProps> = (p) => <S4Body {...p} keys={[{t: T.bishop - 0.1, x: 690, y: 1100, z: 1.85}, {t: T.but1, x: 684, y: 1095, z: 1.96, ease: 'sine'}]} />;

export const S6: React.FC<ShotProps> = (p) => <S6Body {...p} />;
/** S6b: the three daughters, closer, on "three daughters' weddings" */
export const S6b: React.FC<ShotProps> = (p) => <S6Body {...p} keys={[{t: T.three - 0.1, x: 760, y: 1050, z: 1.75}, {t: T.sell, x: 770, y: 1055, z: 1.85, ease: 'sine'}]} />;
