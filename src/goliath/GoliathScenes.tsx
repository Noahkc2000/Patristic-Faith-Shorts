/* David and Goliath — "the spot the armor missed" (docs/goliath/script.md; 1 Samuel 17).
   Opener family: flash-forward (frame 0 = Goliath in his bronze; the first cut = the same giant, closer, the proof; then a
   glimpse of the end — one stone flying at his helmet — and a rewind). Structure: ledger-count (the tale of the tape fills in;
   the viewer counts the five stones). Re-hook at 60 %: "But a sling is no stick." Answer at 73 %: "his forehead". Second
   turn: David never credited the sling. Payoff = the verse "The battle is the Lord's" (1 Sam 17:47).
   No gore anywhere: no wound, no beheading (17:51 is not narrated); the fall is told by the dust, the helmet and the spear. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam} from '../components/Cam';
import {CharacterRig} from '../engine/CharacterRig';
import {Look} from '../characters/Person';
import {FONT, Label, SERIF, Stamp, Wrap, clamp, lerp, smooth} from '../joseph/JosephScenes';
import {PovHand} from '../war/WarScenes';
import {BEARER, DAVID, DAVID_ARMED, GOLIATH, SAUL, SOLDIERS} from './GoliathCast';
import {BreadBundle, Elah, GiantSpear, HangingSling, HelmetProp, Lift, Ledger, RockLump, RoundShield, Sling, Staff, Stone, Terebinth, keyed, rnd} from './GoliathSets';
import {ShotProps, T} from './goliathTimes';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
type Acting = React.ComponentProps<typeof CharacterRig>['acting'];
type P2 = [number, number];

const SUN = {color: '#FFE2B0', angle: 135, strength: 0.75};   // late-morning sun from the upper left
const WARM = {color: '#FFC98A', angle: 130, strength: 0.8};
const easeIn = (u: number) => clamp(u) ** 3;
const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;
/** forehead of a rig standing at (x, y) with scale s (rig units: the bare strip under the bronze brim) */
const FORE_Y = -630;
const forehead = (x: number, y: number, s: number): P2 => [x, y + FORE_Y * s];
/** an impact shake 3–6 px decaying over 5 frames (as a Cam shake event) */
const hit = (at: number, px = 5): [number, number, number] => [at, px, 5];

/* ============================== S1 HOOK (0 → CUT1): Goliath in 125 lb of bronze, low angle, plants his spear on "hundred" ============================== */
export const CUT1 = 1.8;    // SNAP hook (variation: the last 3 videos used 'standard')
const PLANT = 1.0;
/** the spear hand: raised (carried) → driven down into the ground on PLANT (accelerating), a small rebound, rest */
const plantHand = (t: number): P2 => {
  const y = t < PLANT - 0.35 ? -420 : t < PLANT ? lerp(-420, -330, easeIn((t - (PLANT - 0.35)) / 0.35)) : -330 - 8 * Math.exp(-(t - PLANT) * 9) * Math.cos((t - PLANT) * 20);
  return [128, y];
};
const GOL_S1 = {x: 560, y: 1930, s: 1.3};
const DustBurst: React.FC<{t: number; at: number; x: number; y: number; s?: number; n?: number}> = ({t, at, x, y, s = 1, n = 9}) => {
  const u = t - at;
  if (u < 0 || u > 1.4) return null;
  const k = easeOut(u / 1.1);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = -Math.PI * (0.08 + 0.84 * (i / (n - 1)));
        const d = (40 + rnd(i) * 70) * k * s;
        return <ellipse key={i} cx={x + Math.cos(a) * d * 1.6} cy={y + Math.sin(a) * d * 0.55 - 10 * k * s} rx={(24 + 40 * k) * s} ry={(14 + 22 * k) * s} fill="#D8C8A4" opacity={0.6 * (1 - u / 1.4)} style={{filter: 'blur(5px)'}} />;
      })}
    </g>
  );
};
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const h = plantHand(t);
  const butt: P2 = [GOL_S1.x + (h[0] + 0) * GOL_S1.s, GOL_S1.y + (h[1] + 300) * GOL_S1.s];
  return (
    <Wrap t={t} seed="g1" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 0, x: 560, y: 1000, z: 1.3}, {t: CUT1, x: 556, y: 985, z: 1.42, ease: 'sine'}]} shake={[hit(PLANT, 5)]}><Lift dy={190}>
          <Elah t={t} view="floor" armies={0.85} />
          <CharacterRig look={GOLIATH} x={GOL_S1.x} y={GOL_S1.y} scale={GOL_S1.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: h}}
            hold={{r: <GiantSpear up={760} down={300} />}} aim={[0, 0.02]} acting={[[-1, 'contempt', 0.7]] as Acting} light={SUN} formLight bounce="#D8C49A" lightWrap="#CFE0EE" />
          <DustBurst t={t} at={PLANT} x={butt[0]} y={Math.min(butt[1], GOL_S1.y + 20)} s={1.6} />   {/* at the ground where the butt strikes */}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ============================== S1b (CUT1 → T.one1): the same giant, closer — the coat of bronze scales, its weight ============================== */
export const S1b: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="g1b" grade="neutral" light={SUN} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: CUT1, x: 560, y: 1440, z: 2.1}, {t: T.one1, x: 566, y: 1430, z: 2.22, ease: 'sine'}]}><Lift dy={200}>
        <Elah t={t} view="floor" armies={0.85} />
        <CharacterRig look={GOLIATH} x={GOL_S1.x} y={GOL_S1.y} scale={GOL_S1.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
          hold={{r: <GiantSpear up={760} down={300} />}} aim={[0.1, 0.04]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} formLight bounce="#D8C49A" />
      </Lift>
        </Cam>
      <Label x={540} y={400} text="5,000 SHEKELS" size={104} color="#FFD93B" t={t} at={T.bronze1 - 0.05} />
      <Label x={540} y={520} text="≈ 125 LB OF BRONZE" size={62} color="#FFFFFF" t={t} at={T.bronze1 + 0.2} />
      <Stamp text="1 SAMUEL 17:5" t={t} at={T.armor1} y={630} />
    </Svg>
  </Wrap>
);

/* ============================== S2 (T.one1 → T.helmet): flash-forward — one stone flies at his head … freeze … rewind ============================== */
const GOL_CU = {x: 540, y: 1960, s: 1.55};
/** the stone's path in the close-up: from off the right edge toward the bare forehead */
const stonePath = (u: number, to: P2): P2 => [lerp(-160, to[0] - 6, u), lerp(1250, to[1], u) - Math.sin(u * Math.PI) * 26];
export const S2: React.FC<ShotProps> = ({t}) => {
  const fh = forehead(GOL_CU.x, GOL_CU.y, GOL_CU.s);
  const t0 = T.one1 + 0.15, tf = T.spot1;          // fly, then freeze a hand's width away
  const rw = T.missed + 0.25;                       // rewind
  let u = t < t0 ? 0 : t < tf ? easeOut((t - t0) / (tf - t0)) * 0.55 : 0.55 + Math.sin((t - tf) * 18) * 0.003;
  if (t > rw) u = Math.max(0, 0.55 - easeIn((t - rw) / 0.22) * 0.55);
  const p = stonePath(u, fh);
  const flying = (t > t0 && t < tf) || t > rw;
  const freeze = t >= tf && t <= rw;
  return (
    <Wrap t={t} seed="g2" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.one1 - 0.1, x: 500, y: fh[1] + 90, z: 1.26}, {t: T.helmet, x: 488, y: fh[1] + 70, z: 1.33, ease: 'sine'}]}>
          <Elah t={freeze ? tf : t} view="floor" armies={0.85} />
          <CharacterRig look={GOLIATH} x={GOL_CU.x} y={GOL_CU.y} scale={GOL_CU.s} t={freeze ? tf : t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
            hold={{r: <GiantSpear up={760} down={300} />}} aim={[0.25, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} formLight />
          {(flying || freeze) && <path d={`M ${p[0]} ${p[1]} L ${p[0] - 230} ${p[1] + 30}`} stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" opacity={0.5} />}
          {t > t0 && u > 0.001 && <Stone x={p[0]} y={p[1]} s={2.3} rot={freeze ? tf * 900 : t * 900} />}
        </Cam>
        {freeze && <rect x={0} y={0} width={1080} height={1920} fill="#0A1420" opacity={0.18} />}
        {freeze && <Label x={540} y={430} text="1 STONE" size={110} color="#FFD93B" t={t} at={tf} />}
      </Svg>
      {t > rw && <AbsoluteFill style={{background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(2px)'}} />}
    </Wrap>
  );
};

/* ============================== S3 (T.helmet → T.forty): the tale of the tape fills in ============================== */
const GOL_S3 = {x: 430, y: 1830, s: 0.92};
export const S3: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="g3" grade="neutral" light={SUN} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.helmet - 0.1, x: 560, y: 1160, z: 1.04}, {t: T.forty, x: 540, y: 1180, z: 1.1, ease: 'sine'}]}>
        <Elah t={t} view="floor" armies={0.85} />
        <CharacterRig look={GOLIATH} x={GOL_S3.x} y={GOL_S3.y} scale={GOL_S3.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
          hold={{r: <GiantSpear up={760} down={300} glow={smooth((t - T.spear) / 0.2) * (1 - smooth((t - T.forty + 0.3) / 0.3))} />}}
          aim={[0.2, 0.02]} acting={[[-1, 'contempt', 0.55]] as Acting} light={SUN} formLight bounce="#D8C49A" />
        {/* helmet glints when it is named */}
        {(() => { const k = smooth((t - T.helmetW + 0.1) / 0.15) * (1 - smooth((t - T.iron) / 0.3)); const hy = GOL_S3.y - 690 * GOL_S3.s;
          return k > 0.01 ? <ellipse cx={GOL_S3.x} cy={hy} rx={150 * GOL_S3.s} ry={80 * GOL_S3.s} fill="none" stroke="#FFD93B" strokeWidth={10} opacity={k} /> : null; })()}
      </Cam>
      <Ledger t={t} x={70} y={250} w={940} title="GOLIATH'S GEAR" at={T.helmet - 0.12} source="1 Samuel 17:5–7"
        rows={[{label: 'COAT · BRONZE', value: '125 LB', at: T.helmet - 0.05, hot: true}, {label: 'HELMET', value: 'BRONZE', at: T.helmetW}, {label: 'SPEAR TIP · IRON', value: '15 LB', at: T.fifteen, hot: true}]} />
    </Svg>
  </Wrap>
);

/* ============================== S4 (T.forty → T.nobody): the valley — forty days he walks out and dares Israel ============================== */
export const S4: React.FC<ShotProps> = ({t}) => {
  const day = Math.max(1, Math.min(40, Math.round(1 + 39 * easeIn((t - T.forty) / (T.nobody - 0.4 - T.forty)))));
  const gx = lerp(860, 690, smooth((t - (T.forty - 0.1)) / 3.6));
  return (
    <Wrap t={t} seed="g4" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.forty - 0.1, x: 600, y: 1150, z: 1.02}, {t: T.nobody, x: 560, y: 1180, z: 1.12, ease: 'sine'}]}><Lift dy={430}>
          <Elah t={t} view="wide" />
          {/* the shield-bearer goes before him (17:7, 41) */}
          <CharacterRig look={BEARER} x={gx - 150} y={1640} scale={0.4} t={t} seed={52} flip walking walkSpeed={110} hands={{l: [60, -330], r: [90, -320]}}
            hold={{r: <g transform="translate(40 -10)"><RoundShield r={150} /></g>}} aim={[-0.3, 0]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
          <CharacterRig look={GOLIATH} x={gx} y={1660} scale={0.52} t={t} seed={41} flip walking walkSpeed={110} pose="spear"
            hold={{r: <GiantSpear up={760} down={300} />}} aim={[-0.4, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} />
        </Lift>
        </Cam>
        <Label x={540} y={420} text={`DAY ${day}`} size={120} color="#FFD93B" t={t} at={T.forty - 0.05} />
        <Label x={540} y={530} text="MORNING AND EVENING" size={50} color="#FFFFFF" t={t} at={T.days} />
        <Stamp text="1 SAMUEL 17:16" t={t} at={T.days + 0.3} y={620} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S5 (T.nobody → T.then): Israel's men step back ============================== */
export const S5: React.FC<ShotProps> = ({t}) => {
  const back = smooth((t - (T.nobody - 0.1)) / 0.7);
  return (
    <Wrap t={t} seed="g5" grade="exile" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.nobody - 0.1, x: 540, y: 1240, z: 1.45}, {t: T.then, x: 520, y: 1250, z: 1.52, ease: 'sine'}]}><Lift dy={200}>
          <Elah t={t} view="israel" armies={0.6} />
          {/* the giant, far across the valley: what they are looking at */}
          <CharacterRig look={GOLIATH} x={860} y={1330} scale={0.16} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}} aim={[-0.4, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} shadow={false} />
          {[2, 0, 3, 1].map((i) => {
            const l = SOLDIERS[i];
            const x = [250, 470, 690, 860][i] - back * (36 + i * 14);
            const y = [1520, 1640, 1545, 1690][i];
            const sc = [0.42, 0.56, 0.43, 0.6][i];
            return <CharacterRig key={i} look={l} x={x} y={y} scale={sc} t={t} seed={60 + i} turn={0.35} turnMode="threeQuarter" pose="spear"
              hold={{r: <GiantSpear up={330} down={200} />}} aim={[0.5, 0.12]} acting={[[-1, 'concern', 0.5], [T.went - 0.2 + i * 0.06, 'fear', 0.55]] as Acting} light={SUN} formLight />;
          })}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S6 (T.then → T.king): a young shepherd named David shows up ============================== */
export const S6: React.FC<ShotProps> = ({t}) => {
  const x = lerp(240, 560, smooth((t - (T.then - 0.1)) / 2.6));
  return (
    <Wrap t={t} seed="g6" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.then - 0.1, x: 480, y: 1260, z: 1.45}, {t: T.king, x: 600, y: 1250, z: 1.52, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.7} />
          <Terebinth x={880} y={1600} s={1.0} t={t} seed={4} />
          <CharacterRig look={DAVID} x={x} y={1680} scale={0.62} t={t} seed={71} holy walking={t < T.king - 0.5} walkSpeed={150} pose="staff"
            hold={{r: <Staff up={330} down={360} />, l: <g transform="translate(0 40)"><BreadBundle /></g>}} hands={{l: [-104, -250], r: [132, -330]}}
            aim={[0.4, -0.05]} acting={[[-1, 'curious', 0.5], [T.david1, 'conviction', 0.45]] as Acting} light={SUN} formLight bounce="#D8C49A" />
        </Cam>
        <Label x={540} y={420} text="DAVID" size={130} color="#FFD93B" t={t} at={T.david1 - 0.05} />
        <Label x={540} y={530} text="A SHEPHERD" size={56} color="#FFFFFF" t={t} at={T.david1 + 0.2} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S7 (T.king → T.took): King Saul — a head taller than anyone (1 Sam 9:2) — sets his own helmet on him ============================== */
/** rig units: the bronze helmet's brim centre above a head (Person coords → CharacterRig scale), and its half-width */
const HELM_Y = -700, HELM_W = 128;
export const S7: React.FC<ShotProps> = ({t}) => {
  const D = {x: 540, y: 1700, s: 0.82}, S = {x: 540, y: 1470, s: 1.05};
  const land = T.armorS + 0.2;
  const k = 1 - smooth((t - (T.king - 0.1)) / (land - T.king + 0.1));      // 1 = held up above his head, 0 = on
  const rel = smooth((t - land - 0.25) / 0.45);                              // Saul lets go and steps back a little
  const hw: P2 = [D.x, D.y + (HELM_Y - 220 * k) * D.s];
  const toS = (w: P2): P2 => [(w[0] - S.x) / S.s, (w[1] - S.y) / S.s];
  const L = toS([hw[0] - HELM_W * D.s, hw[1]]), R = toS([hw[0] + HELM_W * D.s, hw[1]]);
  const hands = {l: [lerp(L[0], -104, rel), lerp(L[1], -232, rel)] as P2, r: [lerp(R[0], 104, rel), lerp(R[1], -232, rel)] as P2};
  return (
    <Wrap t={t} seed="g7" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.king - 0.1, x: 540, y: 1150, z: 1.2}, {t: T.took, x: 548, y: 1170, z: 1.26, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.5} />
          <CharacterRig look={SAUL} x={S.x} y={S.y - rel * 10} scale={S.s} t={t} seed={81} hands={hands} handShape={{l: rel > 0.5 ? 'relaxed' : 'grip', r: rel > 0.5 ? 'relaxed' : 'grip'}}
            aim={[0, 0.4]} acting={[[-1, 'solemn', 0.5]] as Acting} light={SUN} formLight />
          <CharacterRig look={{...DAVID_ARMED, headLift: k} as Look} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy
            aim={[0.05, -0.15 + 0.2 * (1 - k)]} acting={[[-1, 'curious', 0.4], [land, 'confusion', 0.35]] as Acting} light={SUN} formLight />
        </Cam>
        <Label x={540} y={250} text="KING SAUL'S OWN" size={80} color="#FFD93B" t={t} at={T.king - 0.05} />
        <Stamp text="1 SAMUEL 17:38" t={t} at={T.armorS} y={1470} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S7b (T.took → T.chose): David lifts it off — "I cannot go with these" (17:39) ============================== */
export const S7b: React.FC<ShotProps> = ({t}) => {
  const D = {x: 540, y: 1840, s: 1.0};
  // 1) hands rise to the brim (the rig's short cartoon arms reach the brim with the elbows out); 2) a small lift;
  // 3) the helmet comes down and forward and he holds it in front of his chest, looking at it — "I cannot go with these" (17:39)
  const a0 = T.took - 0.1, a1 = T.took + 0.35, a2 = T.off + 0.05, a3 = T.off + 0.6;
  const reach = smooth((t - a0) / (a1 - a0));
  const lift = smooth((t - a1) / (a2 - a1));
  const down = smooth((t - a2) / (a3 - a2));
  const brimY = -598;                               // the helmet's brim (rig units) while it sits on his head
  const held = lift > 0.02;
  const hy = brimY - 18 * lift + (-330 - brimY + 18) * down;   // brim height of the carried helmet
  const hx = 0;
  const hw = HELM_W + 10 * down;
  const rest: P2 = [-104, -232];
  const hands = {l: [lerp(rest[0], hx - hw, reach), lerp(rest[1], hy + 8, reach)] as P2, r: [lerp(-rest[0], hx + hw, reach), lerp(rest[1], hy + 8, reach)] as P2};
  return (
    <Wrap t={t} seed="g7b" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.took - 0.1, x: 560, y: 1300, z: 1.5}, {t: T.chose, x: 552, y: 1280, z: 1.56, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.5} />
          <CharacterRig look={{...DAVID_ARMED, helm: held ? undefined : 'bronze'} as Look} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy pose="armsUp"
            hands={hands} handShape={{l: reach > 0.6 ? 'grip' : 'relaxed', r: reach > 0.6 ? 'grip' : 'relaxed'}} aim={[0.05, held ? 0.35 * down : -0.1]}
            acting={[[-1, 'confusion', 0.35], [T.off, 'conviction', 0.45]] as Acting} light={SUN} formLight />
          {held && <HelmetProp x={D.x + hx * D.s} y={D.y + (hy + 10) * D.s} s={D.s} sy={1.2} rot={-6 * down} />}
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S8 (T.chose → T.scoffed): five smooth stones from the brook — count along ============================== */
export const S8: React.FC<ShotProps> = ({t}) => {
  const drops = [T.chose + 0.1, T.sling1 + 0.15, T.five, T.five + 0.5, T.stones + 0.1];
  const bag: P2 = [330, 1520];
  // the hand cycles: water (pick) → over the bag (drop)
  let wrist: P2 = [720, 1750]; let curl = 0.7;
  for (let i = 0; i < drops.length; i++) {
    const d = drops[i], prev = i ? drops[i - 1] : T.chose - 0.5;
    if (t >= prev && t < d) {
      const u = (t - prev) / (d - prev);
      const pick: P2 = [600 + i * 55, 1800 - (i % 2) * 40];
      wrist = u < 0.45 ? [lerp(bag[0] - 30, pick[0], smooth(u / 0.45)), lerp(bag[1] - 40, pick[1], smooth(u / 0.45))]
        : [lerp(pick[0], bag[0] - 30, smooth((u - 0.45) / 0.55)), lerp(pick[1], bag[1] - 40, smooth((u - 0.45) / 0.55)) - Math.sin(smooth((u - 0.45) / 0.55) * Math.PI) * 80];
      curl = u < 0.4 ? 0.2 : 0.8;
    }
  }
  if (t >= drops[4]) { const u = smooth((t - drops[4]) / 0.5); wrist = [lerp(bag[0] - 30, 860, u), lerp(bag[1] - 40, 1900, u)]; curl = 0.3; }
  const count = drops.filter((d) => t >= d).length;
  return (
    <Wrap t={t} seed="g8" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.chose - 0.1, x: 540, y: 960, z: 1.0}, {t: T.scoffed, x: 540, y: 960, z: 1.03, ease: 'sine'}]}><Lift dy={470}>
          {/* looking down into the brook: clear shallow water over smooth stones */}
          <rect x={-400} y={-400} width={1880} height={3200} fill="#B8AE94" />
          <path d="M -200 1300 Q 540 1240 1280 1320 L 1280 2700 L -200 2700 Z" fill="#7FA8B4" opacity={0.85} />
          {Array.from({length: 80}).map((_, i) => {
            const x = -150 + (i % 10) * 150 + rnd(i) * 80, y = 1330 + Math.floor(i / 10) * 140 + rnd(i + 9) * 70;
            return <ellipse key={i} cx={x} cy={y} rx={34 + rnd(i + 2) * 26} ry={22 + rnd(i + 3) * 14} fill={rnd(i + 4) > 0.5 ? '#D8D0BE' : '#B4AC98'} stroke="#3A4A50" strokeWidth={2.5} opacity={0.9} />;
          })}
          {Array.from({length: 12}).map((_, i) => <path key={`w${i}`} d={`M ${-100 + (i % 8) * 170} ${1360 + (i % 6) * 170} q 40 -14 80 0 t 80 0`} stroke="#E8F4F8" strokeWidth={4} fill="none" opacity={0.6} transform={`translate(${((t * 50 + i * 37) % 200) - 100} 0)`} />)}
          {/* the bank: dry earth, pebbles, grass and reeds; the shepherd's leather bag lies open on it, the sling beside it */}
          {Array.from({length: 30}).map((_, i) => <ellipse key={`b${i}`} cx={-150 + (i % 10) * 150 + rnd(i + 30) * 70} cy={700 + Math.floor(i / 10) * 190 + rnd(i + 31) * 90} rx={22 + rnd(i + 32) * 22} ry={11 + rnd(i + 33) * 9} fill={rnd(i + 34) > 0.5 ? '#C8BCA2' : '#A89C7E'} stroke={INK_SOFT} strokeWidth={2} />)}
          {Array.from({length: 12}).map((_, i) => { const x = -120 + i * 120 + rnd(i + 50) * 50, y = 760 + rnd(i + 51) * 480;
            return <path key={`gr${i}`} d={`M ${x} ${y} q -8 -40 -20 -56 M ${x} ${y} q 2 -46 0 -64 M ${x} ${y} q 10 -38 22 -52`} stroke="#7A7A40" strokeWidth={5} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.3 + i) * 3} ${x} ${y})`} />; })}
          {[880, 950, 1010].map((x, i) => <path key={`rd${i}`} d={`M ${x} 1320 Q ${x - 10 + Math.sin(t + i) * 6} 1080 ${x + 8 + Math.sin(t * 1.2 + i) * 10} 880`} stroke="#6E7A3E" strokeWidth={9} fill="none" strokeLinecap="round" />)}
          <g transform={`translate(${bag[0]} ${bag[1]}) scale(1.25)`}>
            {/* a soft leather bag lying on its side: lumpy body, gathered mouth with a drawstring, a shoulder strap */}
            <ellipse cx={20} cy={70} rx={150} ry={22} fill="#2A2416" opacity={0.25} />
            <path d="M 60 -6 Q 160 -50 170 20 Q 176 74 100 82 Q 20 90 -40 70 Q -84 50 -80 10 Q -76 -30 -20 -34 Q 20 -36 60 -6 Z" fill="#7A5634" stroke="#16110C" strokeWidth={6} strokeLinejoin="round" />
            <path d="M 70 4 Q 140 -24 152 24 Q 152 60 96 68" stroke="#5E4026" strokeWidth={10} fill="none" opacity={0.6} />
            <path d="M -10 -20 Q 40 -24 80 6" stroke="#9A7650" strokeWidth={6} fill="none" opacity={0.7} />
            <ellipse cx={-62} cy={16} rx={46} ry={56} fill="#3A2614" stroke="#16110C" strokeWidth={5} />
            {[-30, -10, 10, 30].map((y, i) => <path key={i} d={`M -96 ${y} q -10 4 -16 0`} stroke="#5A3E22" strokeWidth={4} fill="none" />)}
            {Array.from({length: count}).map((_, i) => <Stone key={i} x={-64 + (i % 2) * 18 - 8} y={-14 + i * 14} s={1.25} rot={i * 40} />)}
            <path d="M -96 -20 Q -150 -40 -190 -10 Q -220 20 -200 60" stroke="#5A3E22" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M 160 0 Q 240 -40 300 10 Q 340 60 280 110" stroke="#16110C" strokeWidth={16} fill="none" strokeLinecap="round" />
            <path d="M 160 0 Q 240 -40 300 10 Q 340 60 280 110" stroke="#8A6234" strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
          <g transform="translate(110 1480) rotate(-12)"><Sling p={[200, 40]} stone={false} loose /></g>
          {/* David's own forearm from the bottom of frame (POV) */}
          <PovHand arm={{entry: [wrist[0] + 300, 2520], wrist}} side={1} palm="down" s={1.15} skin="#DDA47A" shade="#BE865C" sleeve="#DDA47A" sleeveShade="#BE865C" curl={curl} />
          {t < drops[4] && curl > 0.5 && <Stone x={wrist[0] - 40} y={wrist[1] - 130} s={1.4} />}
        </Lift>
        </Cam>
        <Label x={540} y={430} text={`${Math.max(1, count)}`} size={190} color="#FFD93B" t={t} at={drops[0]} />
        <Label x={540} y={560} text="SMOOTH STONES" size={54} color="#FFFFFF" t={t} at={T.five} />
        <Stamp text="1 SAMUEL 17:40" t={t} at={T.stones - 0.2} y={650} />
      </Svg>
    </Wrap>
  );
};
const INK_SOFT = '#4A4030';

/* ============================== S9 (T.scoffed → T.but1): "Am I a dog?" — over David's shoulder, up at the giant ============================== */
export const S9: React.FC<ShotProps> = ({t}) => {
  const speak = t >= T.dog - 0.05 && t <= T.sticks + 0.35;
  return (
    <Wrap t={t} seed="g9" grade="trial" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.scoffed - 0.1, x: 560, y: 1180, z: 1.12}, {t: T.but1, x: 600, y: 1150, z: 1.22, ease: 'sine'}]}><Lift dy={260}>
          <Elah t={t} view="floor" armies={0.8} />
          <CharacterRig look={BEARER} x={430} y={1560} scale={0.42} t={t} seed={52} flip hands={{l: [60, -330], r: [90, -320]}}
            hold={{r: <g transform="translate(40 -10)"><RoundShield r={150} /></g>}} aim={[-0.4, 0.1]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
          <CharacterRig look={GOLIATH} x={700} y={1600} scale={0.78} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}}
            aim={[-0.5, 0.45]} speaking={speak} acting={[[-1, 'contempt', 0.75]] as Acting} light={SUN} formLight />
          {/* David from behind, near the lens (low): only head and shoulders */}
          <CharacterRig look={DAVID} x={150} y={2170} scale={1.25} t={t} seed={71} back holy shadow={false} hands={{l: [-104, -240], r: [104, -240]}} aim={[0.4, -0.3]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
        </Lift>
        </Cam>
      </Svg>
      {(() => { const k = smooth((t - (T.dog - 0.1)) / 0.25); return k > 0.01 && (
        <div style={{position: 'absolute', left: 80, top: 250, width: 920, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: '92px', color: '#FFFFFF', WebkitTextStroke: '0px', textShadow: '0 0 0 #000, 0 5px 0 #16110C, 4px 0 0 #16110C, -4px 0 0 #16110C, 0 -4px 0 #16110C, 0 8px 14px rgba(0,0,0,0.5)'}}>
            “AM I A <span style={{color: '#FFD93B'}}>DOG</span>, THAT YOU COME AT ME WITH <span style={{color: '#FFD93B'}}>STICKS</span>?”</div>
          <div style={{marginTop: 18, fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#FFE9B0', textShadow: '0 3px 6px #000'}}>Goliath · 1 Samuel 17:43</div>
        </div>); })()}
    </Wrap>
  );
};

/* ============================== S10 (T.but1 → T.best): "But a sling is no stick." — the sling whirls ============================== */
export const S10: React.FC<ShotProps> = ({t}) => {
  const D = {x: 400, y: 1850, s: 0.95};
  const w0 = T.but1 - 0.1;
  const spin = Math.max(0, t - w0);
  const turns = spin * Math.min(2.4, 0.9 + spin * 1.6);                 // spins up to ~2.4 turns/s
  const th = Math.PI / 2 + turns * 2 * Math.PI;                          // a vertical circle beside him (side-arm sling)
  const R = 215;
  const hand: P2 = [205 + Math.cos(th) * 12, -430 + Math.sin(th) * 12];
  const pouch: P2 = [Math.cos(th) * R, Math.sin(th) * R];
  const blur = clamp(spin * 1.5);
  const hw: P2 = [D.x + hand[0] * D.s, D.y + hand[1] * D.s];
  return (
    <Wrap t={t} seed="g10" grade="revelation" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: w0, x: 520, y: 1300, z: 1.42}, {t: T.best, x: 540, y: 1270, z: 1.56, ease: 'sine'}]}>
          <Elah t={t} view="floor" armies={0.8} />
          <circle cx={hw[0]} cy={hw[1]} r={R * D.s} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.2 * blur} />
          <CharacterRig look={DAVID} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy pose="armsUp" hands={{l: [-120, -255], r: hand}}
            handShape={{r: 'fist'}} aim={[0.6, -0.05]} acting={[[-1, 'conviction', 0.55]] as Acting} light={SUN} formLight bounce="#D8C49A" />
          <g transform={`translate(${hw[0]} ${hw[1]}) scale(${D.s})`}>
            <g transform="translate(0 -40)"><Sling p={[pouch[0], pouch[1] + 40]} w={1.3} /></g>
            <path d={`M ${Math.cos(th - 1.1) * R} ${Math.sin(th - 1.1) * R} A ${R} ${R} 0 0 1 ${pouch[0]} ${pouch[1]}`} fill="none" stroke="#FFFFFF" strokeWidth={20} opacity={0.42 * blur} strokeLinecap="round" />
          </g>
        </Cam>
        <Label x={540} y={430} text="A WEAPON OF WAR" size={86} color="#FFD93B" t={t} at={T.nostick - 0.05} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S11 (T.best → T.all): Judges 20:16 — "at a hair and not miss" ============================== */
const VERSE_J: [string, boolean?][] = [['Every'], ['one'], ['could'], ['sling'], ['a'], ['stone'], ['at', true], ['a', true], ['hair', true], ['and', true], ['not', true], ['miss.', true]];
export const S11: React.FC<ShotProps> = ({t}) => {
  const page = smooth((t - (T.best - 0.1)) / 0.3);
  const hi = smooth((t - (T.hair - 0.1)) / 0.4);
  return (
    <Wrap t={t} seed="g11" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.best - 0.1, x: 540, y: 1300, z: 1.3}, {t: T.all, x: 540, y: 1280, z: 1.36, ease: 'sine'}]}>
          <Elah t={t} view="floor" armies={0} />
        </Cam>
        {/* a terebinth twig with one long hair hanging from it; the stone grazes it and the hair swings */}
        {(() => {
          const pass = T.hair - 0.05;
          const sw = t > pass ? Math.exp(-(t - pass) * 2.2) * Math.sin((t - pass) * 11) * 16 : Math.sin(t * 2.2) * 2;
          return (
            <g transform="translate(540 1110)">
              <path d="M -420 -40 Q -160 -70 60 -48 Q 200 -36 330 -70" stroke="#16110C" strokeWidth={26} fill="none" strokeLinecap="round" />
              <path d="M -420 -40 Q -160 -70 60 -48 Q 200 -36 330 -70" stroke="#6A5038" strokeWidth={16} fill="none" strokeLinecap="round" />
              <path d="M 140 -44 Q 190 -110 240 -130" stroke="#16110C" strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d="M 140 -44 Q 190 -110 240 -130" stroke="#6A5038" strokeWidth={7} fill="none" strokeLinecap="round" />
              {[[-300, -60, -30], [-200, -66, 20], [250, -132, -10], [300, -78, 30], [-60, -60, -40]].map(([x, y, r], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${r + Math.sin(t * 1.5 + i) * 4})`}>
                  <path d="M 0 0 Q 22 -26 0 -60 Q -22 -26 0 0 Z" fill="#5E7E3C" stroke="#16110C" strokeWidth={4} />
                </g>
              ))}
              <path d={`M 0 -48 Q ${sw * 0.4} 60 ${sw} 190`} stroke="#2A1C10" strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M -22 -48 Q -6 -40 0 -48" stroke="#2A1C10" strokeWidth={4} fill="none" />
            </g>
          );
        })()}
        <Label x={760} y={1330} text="1 HAIR" size={48} color="#FFFFFF" t={t} at={T.best + 0.2} />
        {t > T.hair - 0.3 && t < T.hair + 0.15 && <g><path d={`M ${lerp(1250, -250, clamp((t - (T.hair - 0.3)) / 0.4))} 1225 l 170 4`} stroke="#FFFFFF" strokeWidth={12} opacity={0.5} strokeLinecap="round" /><Stone x={lerp(1250, -250, clamp((t - (T.hair - 0.3)) / 0.4))} y={1225} s={1.8} rot={t * 900} /></g>}
      </Svg>
      <div style={{position: 'absolute', left: 90, top: 260, width: 900, transform: `translateY(${(1 - page) * 60}px) rotate(-1deg)`, opacity: page,
        background: 'linear-gradient(170deg, #F1E3BE 0%, #E2CC9A 100%)', borderRadius: 14, border: '3px solid #8A6E48', boxShadow: '0 22px 40px rgba(0,0,0,0.55)', padding: '30px 50px 36px'}}>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 50, letterSpacing: 6, color: '#7A2A1E'}}>JUDGES 20:16</div>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, color: '#8A6E48', marginBottom: 14}}>Israel's slingers · English Standard Version</div>
        <div style={{fontFamily: SERIF, fontSize: 50, lineHeight: '66px', color: '#33251A', textAlign: 'center'}}>
          {VERSE_J.map(([w, key], i) => (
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

/* ============================== S12 (T.all → T.sank): the answer — all that bronze, and one bare spot ============================== */
export const S12: React.FC<ShotProps> = ({t}) => {
  const G = {x: 540, y: 2050, s: 1.7};
  const fh = forehead(G.x, G.y, G.s);
  const scan = clamp((t - (T.all - 0.05)) / 1.4);                       // a gold scan line rises over the armour
  const scanY = lerp(G.y - 140 * G.s, G.y - 800 * G.s, scan);
  const ring = smooth((t - (T.bare - 0.1)) / 0.25);
  const dim = smooth((t - (T.bare - 0.05)) / 0.3) * 0.45;
  return (
    <Wrap t={t} seed="g12" grade="trial" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.all - 0.1, x: 540, y: fh[1] + 220, z: 1.45}, {t: T.foreheadW, x: 540, y: fh[1] + 80, z: 2.0, ease: 'cubic'}, {t: T.sank, x: 540, y: fh[1] + 70, z: 2.06, ease: 'sine'}]}><Lift dy={80}>
          <Elah t={t} view="floor" armies={0.8} />
          <CharacterRig look={GOLIATH} x={G.x} y={G.y} scale={G.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
            hold={{r: <GiantSpear up={760} down={300} />}} aim={[0.1, 0.08]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} formLight />
          {/* the scan: everything it passes over glows bronze-gold = covered */}
          {scan > 0 && scan < 1 && <rect x={G.x - 330 * G.s} y={scanY - 5} width={660 * G.s} height={10} fill="#FFD93B" opacity={0.85} />}
          {scan > 0 && <rect x={G.x - 330 * G.s} y={scanY} width={660 * G.s} height={G.y - 140 * G.s - scanY} fill="#FFD93B" opacity={0.12 * (1 - dim * 2)} />}
          {/* dim everything but the bare strip of forehead */}
          {dim > 0 && (
            <g>
              <defs><mask id="g12m"><rect x={-500} y={-500} width={2100} height={3000} fill="#fff" /><ellipse cx={fh[0]} cy={fh[1]} rx={120 * G.s * 0.6} ry={34 * G.s * 0.6} fill="#000" /></mask></defs>
              <rect x={-500} y={-500} width={2100} height={3000} fill="#05080C" opacity={dim} mask="url(#g12m)" />
            </g>
          )}
          {ring > 0.01 && <ellipse cx={fh[0]} cy={fh[1]} rx={(70 + 20 * (1 - ring)) * G.s * 0.6 * 1.6} ry={(26 + 8 * (1 - ring)) * G.s * 0.6 * 1.6} fill="none" stroke="#FF4D4D" strokeWidth={9} opacity={ring} />}
        </Lift>
        </Cam>
        <Label x={540} y={430} text="ALL BRONZE…" size={88} color="#FFFFFF" t={t} at={T.all + 0.1} until={T.bare - 0.1} />
        <Label x={540} y={430} text="EXCEPT HERE" size={104} color="#FFD93B" t={t} at={T.bare} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S13 (T.sank → T.giant): the hit (no wound shown) ============================== */
export const S13: React.FC<ShotProps> = ({t}) => {
  const fh = forehead(GOL_CU.x, GOL_CU.y, GOL_CU.s);
  const imp = T.sankW - 0.06;
  const t0 = imp - 0.32;
  const u = t < t0 ? 0 : easeIn((t - t0) / (imp - t0)) * 0.97 + 0.03 * clamp((t - t0) / (imp - t0));
  const p = stonePath(Math.min(1, u), fh);
  const after = t - imp;
  const recoil = after > 0 ? Math.sin(Math.min(1, after / 0.25) * Math.PI) * 18 : 0;
  return (
    <Wrap t={t} seed="g13" grade="trial" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.sank - 0.1, x: 500, y: fh[1] + 40, z: 2.05}, {t: T.giant, x: 510, y: fh[1] + 60, z: 2.15, ease: 'sine'}]} shake={[hit(imp, 6)]}><Lift dy={165}>
          <Elah t={t} view="floor" armies={0.85} />
          <g transform={`translate(${recoil * 0.5} ${-recoil * 0.3}) rotate(${recoil * 0.25} ${GOL_CU.x} ${GOL_CU.y})`}>
            <CharacterRig look={GOLIATH} x={GOL_CU.x} y={GOL_CU.y} scale={GOL_CU.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
              hold={{r: <GiantSpear up={760} down={300} />}} aim={[0.25, after > 0 ? -0.3 : 0]} acting={[[-1, 'contempt', 0.6], [imp, 'prayerful', 1]] as Acting} light={SUN} formLight />
          </g>
          {after < 0 && t > t0 && <path d={`M ${p[0]} ${p[1]} L ${p[0] - 150} ${p[1] + 22}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.5} />}
          {after < 0 && t > t0 && <Stone x={p[0]} y={p[1]} s={1.7} rot={t * 900} />}
          {after >= 0 && after < 0.2 && <Stone x={fh[0] - 40 - after * 1400} y={fh[1] - after * 200 + 0.5 * 4000 * after * after} s={1.7} rot={after * 900} />}   {/* glances off, out of frame left — never across the face */}
        </Lift>
        </Cam>
        {after >= 0 && after < 0.08 && <rect x={0} y={0} width={1080} height={1920} fill="#FFFFFF" opacity={0.55 * (1 - after / 0.08)} />}
      </Svg>
    </Wrap>
  );
};

/* ============================== S13b (T.giant → T.never): the giant topples forward … the helmet rolls free in the dust ============================== */
export const S13b: React.FC<ShotProps> = ({t}) => {
  // animation-physics 03 Part H: a knocked-out man is NOT a stiff plank. Stunned sway → the knees buckle (he drops onto
  // them) → the trunk tips forward from the knees, accelerating; the arms do not break the fall; the head lags and lands
  // last; dust; then stillness. 1 Sam 17:49 "he fell on his face to the ground". The dust hides the face at impact.
  const fallT = T.face - 0.1;
  const buckle = T.giant - 0.09;   // the knees go ON the cut (action cut): the rig's kneel robe appears with the drop, never as a snap mid-shot
  const tip0 = fallT - 0.55;
  const G = {x: 760, y: 1650, s: 0.8};
  const knee = smooth((t - buckle) / 0.35);
  const sway = t < tip0 ? Math.sin((t - (T.giant - 0.3)) * 7) * 2.5 * (1 - knee * 0.5) : 0;
  const u = clamp((t - tip0) / (fallT - tip0));
  const after = t - fallT;
  const ang = t < fallT ? -sway - 86 * u * u * u : -86 + 2 * Math.exp(-after * 9) * Math.sin(after * 30);
  const pivot: P2 = [G.x - 20, G.y - 40];                                   // the knees on the ground
  const headLag = t < fallT ? 7 * u * u : 7 * Math.exp(-after * 6);         // the head trails the trunk, then settles
  const roll = after > 0 ? 1 - Math.exp(-after * 3) : 0;
  const head: P2 = [pivot[0] - 640 * G.s, G.y - 30];
  const hx = head[0] - 40 - 230 * roll, hy = 1650;
  return (
    <Wrap t={t} seed="g13b" grade="trial" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.giant - 0.1, x: 560, y: 1150, z: 1.25}, {t: T.never, x: 520, y: 1150, z: 1.32, ease: 'sine'}]} shake={[hit(fallT, 6), hit(buckle + 0.35, 3)]}><Lift dy={400}>
          <Elah t={t} view="floor" armies={0.85} />
          <g transform={`rotate(${ang} ${pivot[0]} ${pivot[1]})`}>
            <CharacterRig look={{...GOLIATH, helm: after > 0 ? undefined : 'bronze'} as Look} x={G.x} y={G.y} scale={G.s} t={t} seed={41} flip shadow={false}
              pose="kneel" actionAt={buckle} hands={{l: [-92, -222], r: [92, -222]}} aim={[-0.3, 0.4 + headLag * 0.05]}
              acting={[[-1, 'prayerful', 1]] as Acting} light={SUN} blinks={false} breathe={false} />
          </g>
          {/* the spear drops from his hand: lands on its butt end, then slaps flat (long things: 03 Part H) */}
          {(() => {
            const k = clamp((t - (buckle + 0.1)) / 0.55);
            const a2 = -90 * k * k;
            return <g transform={`translate(${G.x + 120} ${G.y + 6}) rotate(${a2 + 8 * Math.exp(-Math.max(0, t - buckle - 0.65) * 8) * Math.sin(Math.max(0, t - buckle - 0.65) * 25)})`}>
              <rect x={-11} y={-640} width={22} height={640} rx={8} fill="#7A5634" stroke="#16110C" strokeWidth={5} />
              <path d="M 0 -800 Q 30 -720 12 -650 L -12 -650 Q -30 -720 0 -800 Z" fill="#5E6266" stroke="#16110C" strokeWidth={5} />
            </g>;
          })()}
          {after > 0 && <ellipse cx={pivot[0] - 300} cy={G.y + 8} rx={380} ry={26} fill="#2A2416" opacity={0.25} />}
          {/* soft dust puffs over the head and shoulders on impact (the face is never shown on the ground); they rise, spread, thin */}
          <defs><radialGradient id="g13dust"><stop offset="0" stopColor="#E2D4B0" stopOpacity={0.85} /><stop offset="0.6" stopColor="#D8C8A4" stopOpacity={0.45} /><stop offset="1" stopColor="#D8C8A4" stopOpacity={0} /></radialGradient></defs>
          {after > -0.03 && Array.from({length: 16}).map((_, i) => {
            const v = Math.max(0, after + 0.03);
            const k = 1 - Math.exp(-v * 3.5);
            const cx = head[0] + 60 + (rnd(i) - 0.35) * 360 * (0.5 + k), cy = G.y - 20 - rnd(i + 5) * 150 * k;
            const r = (50 + rnd(i + 2) * 50) * (0.7 + 1.1 * k);
            return <ellipse key={i} cx={cx} cy={cy} rx={r * 1.35} ry={r} fill="url(#g13dust)" opacity={1 - smooth((v - 1.0) / 1.4)} />;
          })}
          {after > 0 && <HelmetProp x={hx} y={hy} s={0.62} rot={-90 + roll * 260} />}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};
/* ============================== S14 (T.never → T.already): David lets the sling go ============================== */
export const S14: React.FC<ShotProps> = ({t}) => {
  const D = {x: 520, y: 1880, s: 1.08};
  const open = smooth((t - (T.thanked - 0.05)) / 0.2);
  const drop = Math.max(0, t - (T.thanked + 0.1));
  return (
    <Wrap t={t} seed="g14" grade="revelation" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.never - 0.1, x: 540, y: 1260, z: 1.55}, {t: T.already, x: 540, y: 1210, z: 1.68, ease: 'sine'}]}><Lift dy={170}>
          <Elah t={t} view="floor" armies={0.8} />
          <CharacterRig look={DAVID} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy hands={{l: [-104, -240], r: [lerp(125, 100, smooth((t - T.thanked - 0.15) / 0.5)), lerp(-390, -236, smooth((t - T.thanked - 0.15) / 0.5))]}} handShape={{r: open > 0.5 ? 'relaxed' : 'fist'}}
            aim={[0.1, -0.6 * smooth((t - T.thanked) / 0.5)]}
            acting={[[-1, 'conviction', 0.4], [T.thanked, 'solemn', 0.6]] as Acting} light={WARM} formLight bounce="#E0C08A" />
          {/* before: the sling hangs from his fist and swings (simulated); after: it drops free (gravity) */}
          {open < 0.5 && <HangingSling id="s14" t={t} t0={T.never - 0.1} s={D.s} anchor={() => [D.x + 128 * D.s, D.y - 384 * D.s]} />}
          {open >= 0.5 && drop < 0.7 && (
            <g transform={`translate(0 ${0.5 * 9.8 * 400 * D.s * drop * drop})`}>
              <HangingSling id="s14" t={T.thanked - 0.05} t0={T.never - 0.1} s={D.s} anchor={() => [D.x + 128 * D.s, D.y - 384 * D.s]} />
            </g>
          )}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S15 (T.already → end): before he threw, he shouted it — "The battle is the Lord's." ============================== */
export const S15: React.FC<ShotProps> = ({t}) => {
  const D = {x: 520, y: 1940, s: 1.15};
  const speak = t >= T.battle - 0.05 && t <= T.lastWord;
  const step = smooth((t - (T.already - 0.1)) / 1.2);
  return (
    <Wrap t={t} seed="g15" grade="revelation" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.already - 0.1, x: 540, y: 1180, z: 1.38}, {t: T.end, x: 560, y: 1120, z: 1.58, ease: 'sine'}]}><Lift dy={170}>
          <Elah t={t} view="floor" armies={0.85} />
          {/* the giant far off across the valley (this is BEFORE the throw) */}
          <CharacterRig look={GOLIATH} x={840} y={1440} scale={0.28} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}} aim={[-0.4, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={WARM} />
          <CharacterRig look={DAVID} x={D.x - 20 * step} y={D.y} scale={D.s} t={t} seed={71} holy pose="pointing" hands={{l: [-104, -250], r: [lerp(190, 150, step), lerp(-420, -575, step)]}} handShape={{r: 'point'}}
            speaking={speak} aim={[0.35, -0.4]} acting={[[-1, 'conviction', 0.55], [T.battle, 'righteousAnger', 0.5]] as Acting} light={WARM} formLight bounce="#E0C08A" />
          <HangingSling id="s15" t={t} t0={T.already - 0.1} s={D.s} stone anchor={(tt) => [D.x - 20 * smooth((tt - (T.already - 0.1)) / 1.2) - 104 * D.s, D.y - 244 * D.s]} />
        </Lift>
        </Cam>
        <Label x={540} y={230} text="THE BATTLE" size={112} color="#FFFFFF" t={t} at={T.battle - 0.05} />
        <Label x={540} y={350} text="IS THE LORD'S" size={112} color="#FFD93B" t={t} at={T.lords - 0.25} />
        <Stamp text="1 SAMUEL 17:47" t={t} at={T.lords} y={450} />
      </Svg>
    </Wrap>
  );
};
