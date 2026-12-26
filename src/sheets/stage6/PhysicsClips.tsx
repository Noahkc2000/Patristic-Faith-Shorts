/* OBJECT PHYSICS, OLD ON TOP AND NEW BELOW (stage 6, 2026-12-26). Three short test clips, used by no video:

     fire     top: the flame the Furnace video uses (fx/pro/Elements `Flame`, two of them, as in its mouthFire)
              below: `RisingFire` + `SmokeArt` (the tongues are born at the foot, rise, and break off)
     pour     top: the stream the Cana video uses (cana/CanaArt `Stream`): it is there all at once, the level never changes
              below: `pourAt` + `SplashArt` + `fillAt`: a head that travels down, drops, a ring, a level that rises to the brim
     weight   top: WITHOUT the new functions: a jar moved at one speed that stops dead on a shadow that never changes, a bag
              that stays straight under the hand that carried it (our own plain version, not taken from a video)
              below: `setDownAt` + `ContactShade` (slow at the end, the shadow closes, the jar rocks once) and `swingAt`

   The same drawings, sizes and places in both halves: only the motion differs. Objects only; the hand is out of the picture. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Flame} from '../../fx/pro/Elements';
import {Stream} from '../../cana/CanaArt';
import {KitProp} from '../../props/kit/PropKit';
import {ART} from '../../props/kit/PropArt';
import {propSize} from '../../props/kit/PropCards';
import {fillAt, pourAt, setDownAt, smokeAt, swingAt} from '../../engine/physics/WorldMotion';
import {ContactShade, Hang, LiquidTop, PourArt, RisingFire, SmokeArt, SplashArt} from '../../engine/world/WorldFx';

export type Stage6Phys = 'fire' | 'pour' | 'weight';
export const STAGE6_PHYS_FRAMES: Record<Stage6Phys, number> = {fire: 180, pour: 180, weight: 180};
const HALF = 960, K = 1.5;
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const Tag: React.FC<{y: number; word: string; line: string}> = ({y, word, line}) => (
  <g fontFamily="Arial, Helvetica, sans-serif" fill="#FFFFFF" stroke="#1B1611" strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
    <text x={96} y={y + 118} fontSize={62} fontWeight={800}>{word}</text>
    <text x={96} y={y + 170} fontSize={32} fontWeight={600}>{line}</text>
  </g>
);

/* ------------------------------------------------------------------------------------------------ fire */
const Kiln: React.FC<{y: number; children: React.ReactNode; id: string}> = ({y, children, id}) => {
  const base = y + 800, w = 420, h = 470, x0 = 540 - w / 2;
  const mouth = `M ${x0} ${base} L ${x0} ${base - h + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x0 + w} ${base - h + w / 2} L ${x0 + w} ${base} Z`;
  return (
    <g>
      <rect x={0} y={y} width={1080} height={HALF} fill="#8E5E40" />
      {Array.from({length: 22}).map((_, i) => <line key={i} x1={0} x2={1080} y1={y + i * 40 + 12} y2={y + i * 40 + 12} stroke="#5E3A24" strokeWidth={3} opacity={0.5} />)}
      <rect x={0} y={base} width={1080} height={y + HALF - base} fill="#B59470" /><line x1={0} x2={1080} y1={base} y2={base} stroke="#1B1611" strokeWidth={5} />
      <path d={mouth} fill="#2A0E06" stroke="#1B1611" strokeWidth={8} />
      <clipPath id={id}><rect x={0} y={y} width={1080} height={base - y} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};
const FireClip: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920}>
    <Kiln y={0} id="s6k0">
      <Flame t={t} x={540 - 84} y={800 + 28} w={378} h={520} tongues={5} glow={false} seed="s6old1" />
      <Flame t={t + 3.1} x={540 + 92} y={800 + 36} w={336} h={470} tongues={4} glow={false} seed="s6old2" />
    </Kiln>
    <Kiln y={HALF} id="s6k1">
      <SmokeArt x={540} y={HALF + 800 - 470} k={1} puffs={smokeAt(t + 4, {rise: 250, wind: 30, w0: 60, rate: 4, life: 3.2, seed: 6})} color="#8E8378" shade="#6A6058" o={0.9} />
      <RisingFire id="s6new" x={540} y={HALF + 800} k={1} t={t} w={400} h={520} n={5} seed={7} hold={3} heat={1.1} sparks={8} glow={false} fuel="logs" />
    </Kiln>
    <rect x={0} y={HALF - 5} width={1080} height={10} fill="#1B1611" />
    <Tag y={0} word="OLD" line="sways in place; the shapes do not travel up" />
    <Tag y={HALF} word="NEW" line="born at the foot, rises, breaks off; smoke" />
  </svg>
);

/* ------------------------------------------------------------------------------------------------ pour */
const POUR = {t0: 0.6, t1: 4.4}, JAR_X = 610, JUG = {x: 388, yUp: 330, tilt: 104};
const jugLip = (y: number): [number, number] => { const {W, H} = propSize('jug'), a = (JUG.tilt * Math.PI) / 180, r = W * 0.26; return [JUG.x + (r * Math.cos(a) + (H / 2) * Math.sin(a)) * K, y + JUG.yUp + (r * Math.sin(a) - (H / 2) * Math.cos(a)) * K]; };
const PourHalf: React.FC<{y: number; t: number; fresh: boolean}> = ({y, t, fresh}) => {
  const ground = y + 880, mouthY = ground - 288 * K, lip = jugLip(y), {W, H} = propSize('jug');
  const lev = fresh ? fillAt(t, {...POUR, delay: 0.3, flow: 0.5, radius: 17, level0: 62, brim: 64}).level : 62, topY = mouthY + (4 + (64 - lev) * 4) * K;
  const now = pourAt(t, {lip, toY: topY, ...POUR, speed: 150 * K, angle: 14, w0: 19 * K, seed: 4, unitsPerM: 400 * K});
  const on = ease((t - POUR.t0) / 0.15) * (1 - ease((t - POUR.t1) / 0.15));
  return (
    <g>
      <rect x={0} y={y} width={1080} height={HALF} fill="#E2D6BC" /><rect x={0} y={ground - 14} width={1080} height={y + HALF - ground + 14} fill="#CBBD9A" /><line x1={0} x2={1080} y1={ground - 14} y2={ground - 14} stroke="#1B1611" strokeWidth={4} opacity={0.6} />
      <KitProp id="stoneJar" x={JAR_X} groundY={ground} k={K} exact />
      <clipPath id={`s6pm${fresh ? 1 : 0}`}><ellipse cx={JAR_X} cy={mouthY} rx={80 * K} ry={17 * K} /></clipPath>
      <g clipPath={`url(#s6pm${fresh ? 1 : 0})`}><LiquidTop cx={JAR_X} y={topY} rx={75} ry={15} k={K} kind="water" /></g>
      {fresh
        ? <><SplashArt x={now.landX} y={topY} k={K} since={t - now.tLand} running={now.landing} stopped={t > now.tDry ? now.tDry - now.tLand : undefined} size={13} rx={Math.max(14, 72 - Math.abs(now.landX - JAR_X) / K)} ry={9} kind="water" seed={3} /><PourArt now={now} kind="water" /></>
        : <Stream t={t} x0={lip[0]} y0={lip[1]} x1={now.landX} y1={topY} w={19 * K} on={on} seed={3} />}
      <g transform={`translate(${JUG.x} ${y + JUG.yUp}) rotate(${JUG.tilt}) scale(${K}) translate(0 ${H / 2})`}>{ART.jug(W, H, {t: 0, seed: 1})}</g>
    </g>
  );
};
const PourClip: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920}>
    <PourHalf y={0} t={t} fresh={false} /><PourHalf y={HALF} t={t} fresh />
    <rect x={0} y={HALF - 5} width={1080} height={10} fill="#1B1611" />
    <Tag y={0} word="OLD" line="the stream is there at once; the level stays" />
    <Tag y={HALF} word="NEW" line="it falls, lands in a ring; the level rises" />
  </svg>
);

/* ------------------------------------------------------------------------------------------------ weight */
const WeightHalf: React.FC<{y: number; t: number; fresh: boolean}> = ({y, t, fresh}) => {
  const top = y + 720, jx = 330, drop = 150 * K, T0 = 0.5;
  // the jar: 14 kg of water, lowered 150 units onto a table
  const sd = setDownAt(t, {from: [0, -150], to: [0, 0], mass: 14, t0: T0, round: true});
  const lin = Math.max(0, Math.min(1, (t - T0) / 0.42));
  const gap = fresh ? sd.gap * K : (1 - lin) * drop, rock = fresh ? sd.rock : 0;
  // the bag: carried in on ONE cord 397 units long (1 m) that hangs from the top edge; the hand stops at 1.2 s
  const carry = ease(t / 1.2), px = 590 + 250 * carry, L = 230 + 250 / K, A = -15;
  const sw = swingAt(t, {length: L * K, from: A, t0: 1.2, swings: 6, unitsPerM: 400 * K});
  const lag = t < 1.2 ? A * Math.sin(Math.PI * Math.min(1, t / 1.2) * 0.5) : sw.angle;
  const now = fresh ? {...sw, angle: lag, x: Math.sin((lag * Math.PI) / 180) * L, y: Math.cos((lag * Math.PI) / 180) * L} : {...sw, angle: 0, x: 0, y: L};
  const {W: pw, H: ph} = propSize('purse');
  return (
    <g>
      <rect x={0} y={y} width={1080} height={HALF} fill="#D9CDB2" />
      <rect x={90} y={top} width={520} height={34} fill="#8A6A48" stroke="#1B1611" strokeWidth={5} /><rect x={130} y={top + 34} width={34} height={y + HALF - top - 34} fill="#6E5238" stroke="#1B1611" strokeWidth={5} /><rect x={536} y={top + 34} width={34} height={y + HALF - top - 34} fill="#6E5238" stroke="#1B1611" strokeWidth={5} />
      <ContactShade x={jx} y={top + 4} w={62} now={fresh ? sd : {shadow: 1, shadowW: 1}} k={K} />
      <g transform={`rotate(${rock.toFixed(2)} ${jx} ${top - gap})`}><KitProp id="waterJar" x={jx} groundY={top - gap + 2} k={K} exact shadow={false} /></g>
      {/* the hand that carries the cord is out of the picture: the cord comes down from the top edge */}
      <Hang pivot={[px, y]} now={now} k={K} cord={{w: 3}}><g transform={`translate(0 ${ph})`}>{ART.purse(pw * 1.6, ph * 1.6, {t: 0, seed: 1})}</g></Hang>
    </g>
  );
};
const WeightClip: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920}>
    <WeightHalf y={0} t={t} fresh={false} /><WeightHalf y={HALF} t={t} fresh />
    <rect x={0} y={HALF - 5} width={1080} height={10} fill="#1B1611" />
    <Tag y={0} word="WITHOUT" line="one speed, a dead stop; the bag never swings" />
    <Tag y={HALF} word="NEW" line="slow at the end, shadow closes; the bag swings" />
  </svg>
);

export const PhysicsStage6: React.FC<{clip: Stage6Phys}> = ({clip}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  return <AbsoluteFill style={{background: '#15110D'}}>{clip === 'fire' ? <FireClip t={t} /> : clip === 'pour' ? <PourClip t={t} /> : <WeightClip t={t} />}</AbsoluteFill>;
};
