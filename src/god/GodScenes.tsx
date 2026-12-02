import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey} from '../components/Cam';
import {LightRays, uidOf} from '../props/Nature';
import {DustMotes} from '../props/Scenery';
import {Person} from '../characters/Person';
import {CHRIST, ISRAELITE_MAN} from '../characters/cast';
import {Lamplit} from '../ark/Signature';
import {MonkCell} from '../moral/MoralScenes';
import {crowdLook, Globe} from '../moral/MoralProps';
import {ADAM, BrokenDoors, ChainBit, EVE, Key, Lock, SarcophagusBack, SarcophagusFront} from '../jonah/JonahProps';
import {ANGEL_C, ANGEL_L, ANGEL_R, Axe, CandleStand, Chalice, CHRIST_CROSS, DivineLight, Forge, Galaxy, GOLD_LIGHT, Golgotha, Iconostasis, JOHN_APOSTLE, JOHN_DAMASCENE, Maw, OrthodoxCross, PreparedThrone, PRIEST, SunBeam, THEOTOKOS, Tree, Wings, WrappedBody} from './GodProps';

const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times; talk: boolean};
export const CHRIST_RISEN = {...CHRIST, robe: '#F7F2E4', robeShade: '#E2D8C0', sleeveColor: '#F7F2E4', himation: '#EADBA8'};

/* ======================= 1. The Divine Liturgy today ======================= */
export const G1: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: 0, x: 540, y: 700, z: 3.4}, {t: 0.25, z: 3.2, ease: 'sine'}, {t: 1.1, x: 540, y: 1150, z: 1.06, ease: 'expo'}, {t: T.sing, z: 1.12, ease: 'sine'}];
  const people = [{x: 110, y: 1860, s: 0.82}, {x: 330, y: 1800, s: 0.74}, {x: 760, y: 1810, s: 0.76}, {x: 980, y: 1870, s: 0.84}, {x: 560, y: 1940, s: 0.9}];
  return (
    <Cam t={t} keys={keys}>
      <Iconostasis t={t} />
      {/* the priest at the royal doors, facing the altar */}
      <g>
        <Person look={PRIEST} back x={540} y={1600} scale={0.7} t={t} seed={81} pose="orans" />
        <g transform="translate(540 1600) scale(0.7)"><rect x={-14} y={-400} width={28} height={250} fill="#9E2B22" /><rect x={-70} y={-340} width={140} height={26} fill="#9E2B22" /></g>
      </g>
      <CandleStand x={860} y={1640} s={1.0} t={t} />
      {people.map((p, i) => <Person key={i} look={crowdLook(i + 2)} back x={p.x} y={p.y} scale={p.s} t={t} seed={90 + i} pose="idle" />)}
      <Lamplit lights={[{x: 540, y: 900, r: 900}, {x: 860, y: 1300, r: 420}]} darkness={0.35} warmth={0.35} />
    </Cam>
  );
};
/* the choir on the kliros, singing */
export const Choir: React.FC<{t: number; keys: CamKey[]; seed?: number}> = ({t, keys, seed = 0}) => {
  const id = uidOf();
  const singers = [{x: 180, y: 1880, s: 1.0}, {x: 470, y: 1840, s: 0.95}, {x: 740, y: 1860, s: 0.98}, {x: 1000, y: 1900, s: 1.02}];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A321C" /><stop offset="1" stopColor="#2A1C10" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}w)`} />
      {[0, 1].map((k) => <path key={k} d={`M ${k * 600 - 120} 1500 L ${k * 600 - 120} 700 Q ${k * 600 - 120} 460 ${k * 600 + 160} 460 Q ${k * 600 + 440} 460 ${k * 600 + 440} 700 L ${k * 600 + 440} 1500`} fill="#3A2614" stroke="#22160C" strokeWidth={14} />)}
      {[180, 760].map((ix, i) => <g key={ix} transform={`translate(${ix + 100} 900)`}><rect x={-80} y={-110} width={160} height={220} fill="#C99A3A" stroke="#7A5A2A" strokeWidth={6} /><circle cx={0} cy={-40} r={30} fill="#E8BC90" /><path d="M -50 110 Q -46 10 0 0 Q 46 10 50 110 Z" fill={i ? '#8C2A24' : '#1F3A5F'} /></g>)}
      {singers.map((p, i) => (
        <g key={i}>
          <Person look={crowdLook(i + seed)} x={p.x} y={p.y} scale={p.s} t={t} seed={100 + i} talking turn={0.25} lookX={0.3} lookY={0.2} pose="book"
            extra={({l, r}) => <g><rect x={(l[0] + r[0]) / 2 - 70} y={(l[1] + r[1]) / 2 - 60} width={140} height={100} rx={6} fill="#F4EAD0" stroke={INK} strokeWidth={6} /><line x1={(l[0] + r[0]) / 2} y1={(l[1] + r[1]) / 2 - 60} x2={(l[0] + r[0]) / 2} y2={(l[1] + r[1]) / 2 + 40} stroke="#C9B890" strokeWidth={4} /></g>} />
        </g>
      ))}
      {/* the sung notes rising, so it reads as singing */}
      {Array.from({length: 8}).map((_, i) => {
        const life = (t * 0.5 + random(`nt${i}`)) % 1;
        return <text key={i} x={180 + random(`nx${i}`) * 760 + Math.sin(t * 2 + i) * 20} y={1200 - life * 500} fontSize={60} fill="#FFE7A8" opacity={0.5 * Math.sin(life * Math.PI)}>{i % 2 ? '♪' : '♫'}</text>;
      })}
      <Lamplit lights={[{x: 540, y: 700, r: 900}]} darkness={0.3} warmth={0.35} />
    </Cam>
  );
};
export const G1b: React.FC<ShotProps> = ({t, T}) => (
  <Choir t={t} keys={[{t: T.sing, x: 540, y: 1300, z: 1.15}, {t: T.shocking - 0.1, z: 1.2, ease: 'sine'}, {t: T.shocking + 0.2, x: 560, y: 1330, z: 1.34, ease: 'expo'}, {t: T.that, z: 1.36, ease: 'sine'}]} />
);

/* ======================= 2. One of the Holy Trinity (three angels, after Rublev; no halos) ======================= */
export const G2: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const unity = ramp(t, T.holy - 0.2, T.trinity + 0.4);
  const keys: CamKey[] = [{t: T.that, x: 540, y: 1200, z: 1.0}, {t: T.holy, x: 540, y: 1180, z: 1.08, ease: 'sine'}, {t: T.crucified, x: 540, y: 1150, z: 1.16, ease: 'sine'}];
  const angels = [{look: ANGEL_L, x: 230, y: 1830, turn: 0.4, lookX: 0.5}, {look: ANGEL_C, x: 540, y: 1760, turn: 0, lookX: -0.2}, {look: ANGEL_R, x: 850, y: 1830, turn: -0.4, lookX: -0.5}];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9B04A" /><stop offset="1" stopColor="#C49A3A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} />
      {/* Abraham's house (left), the oak of Mamre (centre), the mountain (right) */}
      <path d="M 20 1080 L 20 700 L 120 640 L 220 700 L 220 1080 Z" fill="#E8D8B0" stroke="#7A5A2A" strokeWidth={6} />
      <rect x={70} y={780} width={100} height={130} fill="#8A6A3A" />
      <path d="M 530 1060 Q 520 900 540 760 Q 560 900 550 1060 Z" fill="#6A4A2A" />
      <circle cx={540} cy={720} r={120} fill="#6E8A4A" stroke="#4A5A2A" strokeWidth={6} />
      <path d="M 860 1080 L 960 700 L 1060 760 L 1120 1080 Z" fill="#B89A62" stroke="#7A5A2A" strokeWidth={6} />
      <circle cx={540} cy={1200} r={600} fill="#FFF4CC" opacity={0.25 * unity} style={{mixBlendMode: 'screen'}} />
      {angels.map((a, i) => (
        <g key={i}>
          <Wings x={a.x} y={a.y} s={1.02} col={['#C9A24A', '#B8862E', '#C9A24A'][i]} />
          <Person look={a.look} x={a.x} y={a.y} scale={1.02} t={t} seed={110 + i} hideBelow turn={a.turn} lookX={a.lookX} lookY={0.2} expression="peaceful" pose={i === 1 ? 'blessing' : 'hold'} />
        </g>
      ))}
      {/* the table with the chalice */}
      <rect x={60} y={1560} width={960} height={60} fill="#F2EAD8" stroke={INK} strokeWidth={8} />
      <rect x={100} y={1620} width={880} height={320} fill="#E0D2B0" stroke={INK} strokeWidth={8} />
      <rect x={480} y={1680} width={120} height={90} fill="#C9B890" stroke={INK} strokeWidth={6} />
      <Chalice x={540} y={1540} s={1.0} />
      <Lamplit lights={[{x: 540, y: 1000, r: 1000}]} darkness={0.2} warmth={0.25} />
    </Cam>
  );
};

/* ======================= Crucifixion (icon composition) ======================= */
const CRUX = {x: 540, base: 1820, cy: 1590, sc: 1.29};
export const Crucifixion: React.FC<{t: number; light?: number; beam?: number; descend?: number; sun?: boolean; noBg?: boolean}> = ({t, light = 1, beam = 0, descend = 0, sun = false, noBg = false}) => {
  const {x, base, cy, sc} = CRUX;
  return (
    <g>
      {!noBg && <Golgotha t={t} sun={sun} />}
      {beam > 0 && <SunBeam x0={1060} y0={-120} x1={x + 30} y1={base - 300} w={150} o={beam} />}
      {/* the divinity (gold light) never leaves: on the body, and going down into the earth with the soul */}
      {descend > 0 && (
        <g style={{mixBlendMode: 'screen'}}>
          <path d={`M ${x - 40} ${base - 280} L ${x + 40} ${base - 280} L ${x + 120} 2400 L ${x - 120} 2400 Z`} fill={GOLD_LIGHT} opacity={0.45 * descend} />
          <ellipse cx={x} cy={1560} rx={120 * descend} ry={50 * descend} fill="#FFF4CC" opacity={0.8 * descend} />
        </g>
      )}
      <DivineLight x={x} y={cy - 520} s={1.1} o={light} t={t} />
      <OrthodoxCross x={x} y={base} s={1} />
      <Person look={CHRIST_CROSS} x={x} y={cy} scale={sc} t={t} seed={61} pose="cross" eyesClosed={1} tilt={14} expression="repose"
        extra={({l, r}) => <g>{[l, r].map((h, i) => <circle key={i} cx={h[0]} cy={h[1] + 4} r={6} fill="#3A2A20" />)}</g>} />
      {[-1, 1].map((sd) => <circle key={sd} cx={x + sd * 52 * sc} cy={cy - 8 * sc} r={7} fill="#3A2A20" />)}
      {/* the Theotokos and St. John at the foot of the cross */}
      <Person look={THEOTOKOS} x={200} y={1930} scale={0.8} t={t} seed={62} turn={0.45} lookX={0.6} lookY={-0.6} expression="concern" pose="reach" />
      {[[0, -700], [-118, -440], [118, -440]].map(([sx, sy], i) => (
        <path key={i} transform={`translate(${200 + sx * 0.8} ${1930 + sy * 0.8}) scale(0.9)`} d="M 0 -12 L 3 -3 L 12 0 L 3 3 L 0 12 L -3 3 L -12 0 L -3 -3 Z" fill="#F2D27A" />
      ))}
      <Person look={JOHN_APOSTLE} x={880} y={1930} scale={0.8} t={t} seed={63} turn={-0.45} lookX={-0.6} lookY={-0.6} expression="concern" pose="grief" />
      <Lamplit lights={[{x, y: cy - 520, r: 900}]} darkness={sun ? 0.15 : 0.38} warmth={0.3} />
    </g>
  );
};
export const G3: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.crucified, x: 540, y: 1100, z: 1.12, r: 0}, {t: T.so1, x: 540, y: 1080, z: 1.04, ease: 'sine'}]} shake={[[T.crucified, 12, 0.35]]}>
    <Crucifixion t={t} />
  </Cam>
);

/* ======================= 4. The storyteller asks ======================= */
export const G4: React.FC<ShotProps> = ({t, T, talk}) => (
  <Cam t={t} keys={[{t: T.so1, x: 480, y: 1150, z: 1.4}, {t: T.die1 - 0.1, x: 470, y: 1120, z: 1.5, ease: 'sine'}, {t: T.die1 + 0.2, x: 465, y: 1105, z: 1.72, ease: 'expo'}, {t: T.if1, z: 1.75, ease: 'sine'}]}>
    <MonkCell t={t} lit={1} bookOpen={1} lookY={0} talk={talk} turn={0.15} expressions={[[-1, 'solemn'], [T.die1 - 0.3, 'concern']]} />
  </Cam>
);

/* ======================= 5. Who held the universe together? ======================= */
export const G5: React.FC<ShotProps> = ({t, T}) => {
  const hold = ramp(t, T.held - 0.1, T.together + 0.3);
  const days = t >= T.three - 0.15;
  if (!days) {
    return (
      <Cam t={t} keys={[{t: T.if1, x: 540, y: 1100, z: 1.0, r: -4}, {t: T.three, z: 1.12, r: 2, ease: 'sine'}]}>
        <rect x={-200} y={-200} width={1480} height={2400} fill="#04060E" />
        {Array.from({length: 120}).map((_, i) => <circle key={i} cx={random(`us${i}`) * 1280 - 100} cy={random(`ut${i}`) * 2100 - 100} r={1 + random(`uu${i}`) * 2.5} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
        <ellipse cx={300} cy={700} rx={400} ry={200} fill="#3A2A6A" opacity={0.25} />
        <ellipse cx={800} cy={1500} rx={420} ry={220} fill="#2A4A6A" opacity={0.25} />
        <Galaxy x={540} y={1100} s={1.4} t={t} hold={hold} />
      </Cam>
    );
  }
  // three days pass: day and night sweep three times across the earth
  const k = Math.max(0, (t - T.three) / (T.but1 - T.three));
  return (
    <Cam t={t} keys={[{t: T.three - 0.15, x: 540, y: 1120, z: 1.0}, {t: T.but1, z: 1.08, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#04060E" />
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`ds${i}`) * 1080} cy={random(`dt${i}`) * 1920} r={1.5 + random(`du${i}`) * 2} fill="#fff" opacity={0.5} />)}
      <Globe x={540} y={1120} r={360} t={t * 3} />
      <g transform={`translate(540 1120)`}>
        <clipPath id="ddClip"><circle cx={0} cy={0} r={360} /></clipPath>
        <g clipPath="url(#ddClip)"><rect x={-360 + ((k * 3) % 1) * 1440 - 720} y={-400} width={720} height={800} fill="#000" opacity={0.55} /></g>
      </g>
      {[0, 1, 2].map((d) => (
        <g key={d} opacity={k * 3 > d ? 1 : 0.2}>
          <circle cx={380 + d * 160} cy={1640} r={34} fill={k * 3 > d ? '#FFE08A' : '#3A3A4A'} stroke={INK} strokeWidth={5} />
        </g>
      ))}
    </Cam>
  );
};

/* ======================= 6. Only a man? One small man and the whole world ======================= */
export const G6: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const keys: CamKey[] = [{t: T.but1, x: 540, y: 1250, z: 2.4, r: 0}, {t: T.how - 0.1, x: 540, y: 1250, z: 2.1, ease: 'sine'}, {t: T.save + 0.4, x: 540, y: 1150, z: 1.0, ease: 'cubic'}, {t: T.christ2, z: 0.98, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><radialGradient id={`${id}e`} cx="0.5" cy="0.2"><stop offset="0" stopColor="#6AA0D0" /><stop offset="1" stopColor="#1F4F86" /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#070A14" />
      {Array.from({length: 80}).map((_, i) => <circle key={i} cx={random(`es${i}`) * 1080} cy={random(`et${i}`) * 1200} r={1.5 + random(`eu${i}`) * 2} fill="#fff" opacity={0.6} />)}
      {/* the curve of the whole earth */}
      <circle cx={540} cy={2800} r={1560} fill={`url(#${id}e)`} stroke="#8AC4F0" strokeWidth={12} />
      {[[-300, 1340, 260, 60], [200, 1300, 200, 50], [420, 1420, 240, 70]].map(([dx, cy, rx, ry], i) => <ellipse key={i} cx={540 + dx} cy={cy + 40} rx={rx} ry={ry} fill="#6A9A5A" opacity={0.85} />)}
      <circle cx={540} cy={2800} r={1600} fill="none" stroke="#8AC4F0" strokeWidth={40} opacity={0.15} />
      {/* one man, alone and small */}
      <Person look={ISRAELITE_MAN} x={540} y={1250} scale={0.14} t={t} seed={121} pose="idle" lookY={-0.4} expression="concern" />
      <ellipse cx={540} cy={1252} rx={30} ry={6} fill="#000" opacity={0.3} />
    </Cam>
  );
};

/* ======================= 7. One person, two natures ======================= */
const ChristStanding: React.FC<{t: number; glow: number; stars: number}> = ({t, glow, stars}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A3A" /><stop offset="1" stopColor="#2A1E2A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}a)`} />
      {/* eternity: stars in a Byzantine apse */}
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`cs${i}`) * 1080} cy={random(`ct${i}`) * 1500} r={1.5 + random(`cu${i}`) * 3} fill="#FFF4CC" opacity={stars * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)))} />)}
      <path d="M 40 1800 L 40 820 Q 40 360 540 360 Q 1040 360 1040 820 L 1040 1800" fill="none" stroke="#C9A24A" strokeWidth={16} opacity={0.5} />
      <rect x={-200} y={1680} width={1480} height={600} fill="#3A2A22" />
      <DivineLight x={540} y={1150} s={1.0} o={glow} t={t} />
      <Person look={CHRIST} x={540} y={1880} scale={1.22} t={t} seed={61} lookY={0.15} expression="peaceful" pose="blessing"
        extra={({l, r}) => <g><rect x={l[0] - 40} y={l[1] - 55} width={90} height={116} rx={8} fill="#7A1F1A" stroke={INK} strokeWidth={6} /><rect x={l[0] - 30} y={l[1] - 45} width={70} height={96} rx={4} fill={C.gold} />{[-9, 9].map((fx) => <rect key={fx} x={r[0] + fx - 8} y={r[1] - 58} width={16} height={42} rx={8} fill={CHRIST.skin} stroke={INK} strokeWidth={5} />)}</g>} />
      <Lamplit lights={[{x: 540, y: 1150, r: 900}]} darkness={0.3} warmth={0.3} />
    </g>
  );
};
export const G7: React.FC<ShotProps> = ({t, T}) => {
  const forge = t >= T.united - 0.05;
  if (forge) {
    return (
      <Cam t={t} keys={[{t: T.united - 0.05, x: 540, y: 1300, z: 1.25, r: -3}, {t: T.so2, x: 560, y: 1320, z: 1.4, r: 0, ease: 'sine'}]}>
        <Forge t={t} heat={ramp(t, T.united, T.never1)} />
      </Cam>
    );
  }
  const glow = 0.8 + 0.6 * ramp(t, T.fullyGod - 0.1, T.fullyGod + 0.4) - 0.4 * ramp(t, T.fullyMan - 0.1, T.fullyMan + 0.4);
  const keys: CamKey[] = [
    {t: T.christ2, x: 540, y: 1300, z: 1.0}, {t: T.eternal - 0.1, z: 1.05, ease: 'sine'}, {t: T.eternal + 0.6, x: 540, y: 1150, z: 1.12},
    {t: T.two - 0.05, z: 1.16, ease: 'sine'}, {t: T.two + 0.4, x: 540, y: 1010, z: 1.85, ease: 'expo'},
    {t: T.fullyGod + 0.2, x: 540, y: 1000, z: 1.95, ease: 'sine'}, {t: T.fullyMan + 0.25, x: 540, y: 1020, z: 2.2, ease: 'expo'}, {t: T.united, z: 2.25, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys}>
      <ChristStanding t={t} glow={Math.min(1.4, glow)} stars={ramp(t, T.eternal - 0.2, T.eternal + 0.6)} />
    </Cam>
  );
};

/* ======================= 8–9. Who died? What died? ======================= */
export const G8: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.so2, x: 540, y: 1050, z: 1.3, r: 0}, {t: T.truly - 0.1, x: 540, y: 1000, z: 1.4, ease: 'sine'}, {t: T.truly + 0.2, x: 540, y: 900, z: 1.6, ease: 'expo'}, {t: T.but2, z: 1.62, ease: 'sine'}]}>
    <Crucifixion t={t} />
  </Cam>
);
export const G9: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [
    {t: T.but2, x: 540, y: 860, z: 2.3}, {t: T.not - 0.05, z: 2.4, ease: 'sine'},
    {t: T.not + 0.5, x: 540, y: 720, z: 1.7}, {t: T.god3 - 0.05, z: 1.75, ease: 'sine'},
    {t: T.god3 + 0.6, x: 540, y: 600, z: 1.5}, {t: T.he - 0.05, z: 1.52, ease: 'sine'},
    {t: T.he + 0.5, x: 540, y: 860, z: 2.4}, {t: T.stJohn, z: 2.5, ease: 'sine'},
  ];
  const light = 1 + 0.4 * ramp(t, T.not, T.god3 + 0.6);
  return (
    <Cam t={t} keys={keys}>
      <Crucifixion t={t} light={Math.min(1.4, light)} />
    </Cam>
  );
};

/* ======================= 10. St. John of Damascus: the sun and the tree ======================= */
export const G10: React.FC<ShotProps> = ({t, T, talk}) => {
  const id = uidOf();
  const quote = t >= T.chop - 0.05 && t <= T.cut + 0.5;
  const chops = [T.chop + 0.1, T.chop + 0.75, T.sun - 0.05, T.sun + 0.6];
  // axe: raise (-30°) then strike (-90°) for each chop; it pulls away before the fall
  let a = -30, away = 0;
  for (const c of chops) {
    if (t >= c - 0.32 && t < c + 0.3) a = t < c ? lin(-30, -92, ((t - (c - 0.32)) / 0.32) ** 2) : lin(-92, -30, (t - c) / 0.3);
  }
  away = ramp(t, T.falls - 0.6, T.falls - 0.2);
  const fallStart = T.falls - 0.25;
  const fk = Math.max(0, (t - fallStart) / 0.9);
  const fall = fk <= 0 ? (t > fallStart - 0.4 ? Math.sin((t - fallStart) * 40) * 0.01 : 0) : Math.min(1, fk * fk) + (fk >= 1 ? Math.sin((fk - 1) * 12) * 0.02 * Math.max(0, 1.6 - fk) : 0);
  const beamUp = ramp(t, T.sunlight - 0.2, T.sunlight + 0.4);
  const tf = fallStart + 0.9;
  const keys: CamKey[] = [
    {t: T.stJohn, x: 420, y: 1220, z: 1.25}, {t: T.chop - 0.05, x: 430, y: 1210, z: 1.3, ease: 'sine'},
    {t: T.chop + 0.4, x: 640, y: 1180, z: 1.05}, {t: T.falls - 0.1, z: 1.08, ease: 'sine'},
    {t: T.sunlight, x: 620, y: 1100, z: 1.0}, {t: T.and3, x: 640, y: 1080, z: 1.04, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys} shake={[...chops.map((c) => [c, 4, 0.15] as [number, number, number]), [tf, 14, 0.4]]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7EB0D8" /><stop offset="0.6" stopColor="#D8E6EC" /><stop offset="1" stopColor="#E8DCC0" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      <circle cx={1010} cy={250} r={70} fill="#FFFBE6" />
      <circle cx={1010} cy={250} r={180} fill="#FFF1B8" opacity={0.35} />
      <path d="M -200 1300 Q 200 1180 600 1260 Q 900 1200 1280 1280 L 1280 1500 L -200 1500 Z" fill="#9AB07A" />
      <rect x={-200} y={1480} width={1480} height={800} fill="#8AA066" />
      <SunBeam x0={1010} y0={250} x1={720} y1={1500} w={150 + 40 * beamUp} o={0.7 + 0.3 * beamUp} />
      <Tree x={720} y={1500} s={1.0} fall={fall} t={t} />
      {fk >= 1 && fk < 2 && Array.from({length: 10}).map((_, i) => <circle key={i} cx={1000 + (i - 5) * 50 * fk} cy={1480 - (fk - 1) * 80 - (i % 3) * 20} r={30} fill="#D9C9A0" opacity={0.6 * (2 - fk)} />)}
      <g transform={`translate(${1180 + away * 300} 1430) rotate(${a})`}>
        <Axe x={0} y={0} a={0} />
        {/* the woodcutter's hands and sleeves (he stands just out of frame) */}
        <path d="M -40 -120 L 40 -120 L 120 300 L 0 330 Z" fill="#6A5A3A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={0} cy={-150} rx={34} ry={30} fill="#C99A6E" stroke={INK} strokeWidth={6} />
        <ellipse cx={4} cy={-40} rx={32} ry={28} fill="#C99A6E" stroke={INK} strokeWidth={6} />
      </g>
      {/* St. John of Damascus tells it */}
      <Person look={JOHN_DAMASCENE} x={250} y={1880} scale={1.0} t={t} seed={131} talking={quote && talk} turn={0.5} lookX={0.7} lookY={-0.1}
        expressions={[[-1, 'peaceful'], [T.sunlight, 'gentle']]} poses={[[-1, 'talking'], [T.sunlight - 0.3, 'pointing']]} />
    </Cam>
  );
};

/* ======================= 11. The echo: the same unbroken light on the cross ======================= */
export const G11: React.FC<ShotProps> = ({t, T}) => {
  const descend = ramp(t, T.soul - 0.1, T.left + 0.8);
  const keys: CamKey[] = [{t: T.and3, x: 620, y: 1000, z: 1.0}, {t: T.divinity2 - 0.1, x: 560, y: 1100, z: 1.06, ease: 'sine'}, {t: T.divinity2 + 0.5, x: 540, y: 1200, z: 1.12}, {t: T.as1, z: 1.15, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Crucifixion t={t} beam={1} descend={descend} light={1.2} />
    </Cam>
  );
};
export const G12: React.FC<ShotProps> = ({t, T}) => (
  <Choir t={t} seed={2} keys={[{t: T.as1, x: 520, y: 1500, z: 1.6, r: -3}, {t: T.inThe, x: 600, y: 1480, z: 1.7, r: -3, ease: 'sine'}]} />
);

/* ======================= 13. In the tomb, in Hades, on the throne — all at once ======================= */
const PanelTomb: React.FC<{t: number; pulse: number}> = ({t, pulse}) => (
  <g>
    <rect x={0} y={0} width={360} height={1920} fill="#2A2018" />
    <path d="M 0 1500 L 0 820 Q 180 640 360 820 L 360 1500 Z" fill="#1A140E" stroke="#4A3A2A" strokeWidth={10} />
    <rect x={20} y={1180} width={320} height={60} fill="#7A6A54" stroke={INK} strokeWidth={6} />
    <DivineLight x={180} y={1140} s={0.42} o={0.8 + 0.6 * pulse} t={t} rays={false} />
    <WrappedBody x={192} y={1150} s={0.57} />
    <rect x={0} y={1240} width={360} height={700} fill="#3A2E22" />
  </g>
);
const PanelHades: React.FC<{t: number; pulse: number; k: number}> = ({t, pulse, k}) => (
  <g>
    <rect x={0} y={0} width={360} height={1920} fill="#0E0A10" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M ${i % 2 ? 0 : 360} ${200 + i * 140 - k * 200} l ${i % 2 ? 60 : -60} 40 l ${i % 2 ? -20 : 20} 60`} stroke="#2A1E26" strokeWidth={30} fill="none" />)}
    {[0, 1, 2].map((i) => <ChainBit key={i} x={60 + i * 120} y={1500 + i * 60 + k * 100} r={i * 50 + k * 90} s={0.8} />)}
    <DivineLight x={180} y={960 + k * 60} s={0.6} o={0.8 + 0.6 * pulse} t={t} rays={false} />
    <Person look={CHRIST} x={180} y={1360 + k * 60} scale={0.68} t={t} seed={61} expression="solemn" pose="outstretch" />
  </g>
);
const PanelThrone: React.FC<{t: number; pulse: number}> = ({t, pulse}) => (
  <g>
    <rect x={0} y={0} width={360} height={1920} fill="#C99A3A" />
    <rect x={0} y={0} width={360} height={1920} fill="#FFF4CC" opacity={0.15 + 0.2 * pulse} />
    <PreparedThrone x={180} y={1440} s={0.64} t={t} glow={0.8 + 0.6 * pulse} />
  </g>
);
export const G13: React.FC<ShotProps> = ({t, T}) => {
  const pulse = Math.max(0, 1 - Math.abs(t - T.all - 0.3) / 0.6);
  const ins = [T.tomb - 0.25, T.hades - 0.2, T.throne - 0.2].map((s) => ramp(t, s, s + 0.25, (x) => 1 - Math.pow(1 - x, 3)));
  const k = Math.max(0, t - T.hades);
  const drift = (i: number) => Math.sin(t * 0.6 + i) * 10;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#0A0806" />
      {[<PanelTomb key="a" t={t} pulse={pulse} />, <PanelHades key="b" t={t} pulse={pulse} k={k} />, <PanelThrone key="c" t={t} pulse={pulse} />].map((p, i) => (
        <g key={i}>
          <defs><clipPath id={`pan${i}`}><rect x={i * 360 + 6} y={0} width={348} height={1920} /></clipPath></defs>
          <g clipPath={`url(#pan${i})`}>
            <g transform={`translate(${i * 360} ${(1 - ins[i]) * -1920 + drift(i)})`}>{p}</g>
          </g>
        </g>
      ))}
      {[360, 720].map((dx) => <rect key={dx} x={dx - 6} y={0} width={12} height={1920} fill="#E0BE4A" opacity={ins[1] > 0 && dx === 360 ? 1 : ins[2] > 0 ? 1 : 0} />)}
      {pulse > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFE7A8" opacity={0.18 * pulse} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};

/* ======================= 14. Death swallowed a body… and found God inside ======================= */
export const G14: React.FC<ShotProps> = ({t, T}) => {
  const close = ramp(t, T.swallowed - 0.1, T.body - 0.0, (x) => x * x);
  const crack = ramp(t, T.found + 0.05, T.inside + 0.4, (x) => x * x);
  const drop = ramp(t, T.death1, T.swallowed + 0.3, (x) => x * x);
  const flash = t > T.inside && t < T.inside + 0.15 ? 1 - (t - T.inside) / 0.15 : 0;
  return (
    <g>
      <Cam t={t} keys={[{t: T.death1, x: 540, y: 960, z: 1.05}, {t: T.found, z: 1.15, ease: 'sine'}, {t: T.inside + 0.3, z: 1.3, ease: 'expo'}, {t: T.thats, z: 1.34, ease: 'sine'}]}
        shake={[[T.body - 0.05, 12, 0.4], [T.found + 0.1, 6, 0.3], [T.inside, 18, 0.5]]}>
        <Maw t={t} close={close} crack={crack} seep={ramp(t, T.body + 0.1, T.found + 0.05)} />
        {close < 0.98 && (
          <g>
            <DivineLight x={540} y={lin(300, 960, drop)} s={0.5} o={0.5} t={t} rays={false} />
            <WrappedBody x={540} y={lin(300, 960, drop)} s={0.7} />
          </g>
        )}
        {crack > 0 && <DivineLight x={540} y={960} s={1.6} o={crack} t={t} />}
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF8E0" opacity={flash} />}
    </g>
  );
};

/* ======================= 15. He trampled down death by death (the Anastasis) ======================= */
export const G15: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const lift = ramp(t, T.trampled - 0.3, T.death2 + 0.2, (x) => 1 - Math.pow(1 - x, 2));
  const stomp = t > T.trampled && t < T.trampled + 0.4 ? Math.sin((t - T.trampled) * 50) * 8 * (1 - (t - T.trampled) / 0.4) : 0;
  const CX = 540, CY = 1560, SC = 0.95;
  const SA = 0.74;
  // Adam (left) and Eve (right) rise from their tombs; Christ grips each by the wrist
  const adam = {x: 250, y: lin(1830, 1590, lift)};
  const eve = {x: 830, y: lin(1830, 1590, lift)};
  const adamHand: [number, number] = [adam.x + 232 * SA, adam.y - 500 * SA];
  const eveHand: [number, number] = [eve.x - 232 * SA, eve.y - 500 * SA];
  const toLocal = (p: [number, number], dx: number): [number, number] => [(p[0] + dx - CX) / SC, (p[1] + 14 - CY) / SC];
  const keys: CamKey[] = [{t: T.thats, x: 540, y: 1060, z: 1.2}, {t: T.trampled - 0.1, x: 540, y: 1070, z: 1.12, ease: 'sine'}, {t: T.trampled + 0.2, z: 1.2, ease: 'expo'}, {t: T.death2, x: 540, y: 1080, z: 1.04}, {t: T.end, z: 1.02, ease: 'sine'}];
  const items = Array.from({length: 10}).map((_, i) => ({kind: i % 3, x: 540 + (random(`ax${i}`) - 0.5) * 760, y: 1660 + random(`ay${i}`) * 160, r: random(`ar${i}`) * 360}));
  return (
    <Cam t={t} keys={keys} shake={[[T.trampled, 10, 0.35]]}>
      <defs><linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C99A3A" /><stop offset="0.45" stopColor="#E8C46E" /><stop offset="0.75" stopColor="#F6E2AE" /><stop offset="1" stopColor="#F2D898" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}sky)`} />
      <LightRays x={540} y={1150} opacity={0.5} t={t} color="#FFF6D8" spread={1.4} />
      {[-1, 1].map((sd) => (
        <g key={sd} transform={sd > 0 ? 'translate(1080 0) scale(-1 1)' : ''}>
          {[[-200, 70, 640, 200], [-200, 150, 770, 210], [-200, 210, 910, 220], [-200, 250, 1060, 240]].map(([x0, x1, y0, h], k) => (
            <g key={k}>
              <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 46} ${y0 + h} L ${x0} ${y0 + h} Z`} fill={k % 2 ? '#A88C62' : '#B09468'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 6} ${y0 + 18} L ${x0} ${y0 + 18} Z`} fill="#F2E2B0" />
            </g>
          ))}
        </g>
      ))}
      {/* the dark mouth of Hades below, broken open */}
      <path d="M -200 1300 Q 200 1180 540 1200 Q 880 1180 1280 1300 L 1280 2400 L -200 2400 Z" fill="#6E5A44" stroke={INK} strokeWidth={8} />
      <path d="M 60 2400 L 90 1480 Q 200 1300 540 1290 Q 880 1300 990 1480 L 1020 2400 Z" fill="#120C0A" />
      <DivineLight x={CX} y={CY - 470} s={1.15} o={1.2} t={t} />
      <SarcophagusBack x={250} y={1640} s={0.85} lidSide={-1} />
      <SarcophagusBack x={830} y={1640} s={0.85} lidSide={1} />
      <defs><clipPath id={`${id}tc`}><rect x={-200} y={-400} width={1480} height={2040} /></clipPath></defs>
      <g clipPath={`url(#${id}tc)`}>
        <Person look={ADAM} x={adam.x} y={adam.y} scale={SA} t={t} seed={141} lookX={0.6} lookY={-0.4} expressions={[[-1, 'awe'], [T.death2, 'relief']]} pose="reach" />
        <Person look={EVE} flip x={eve.x} y={eve.y} scale={SA} t={t} seed={142} lookX={-0.6} lookY={-0.4} expressions={[[-1, 'awe'], [T.death2, 'relief']]} pose="reach" />
      </g>
      <SarcophagusFront x={250} y={1630} s={0.85} />
      <SarcophagusFront x={830} y={1630} s={0.85} />
      <BrokenDoors x={540} y={1650 + stomp} s={0.85} />
      {items.map((it, i) => (it.kind === 0 ? <Key key={i} x={it.x} y={it.y} r={it.r} /> : it.kind === 1 ? <Lock key={i} x={it.x} y={it.y} r={it.r} /> : <ChainBit key={i} x={it.x} y={it.y} r={it.r} />))}
      <Person look={CHRIST_RISEN} x={CX} y={CY + stomp * 0.5} scale={SC} t={t} seed={61} lookY={0.1} expressions={[[-1, 'solemn'], [T.death2, 'gentle']]}
        hands={{l: toLocal(adamHand, -18), r: toLocal(eveHand, 18)}} />
      <DustMotes t={t} x0={200} x1={880} y0={700} y1={1500} n={24} o={0.6} />
    </Cam>
  );
};
