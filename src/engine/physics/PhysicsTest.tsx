/* QA sheet (Ultra T16, 2026-12-19): PHYSICS THAT OBEYS THE WORLD. props: {page: 0..5, slow?: 1, from?: 0, notes?: true}
   page 0  a clay jar falls 1 m and shatters            (baked rigid bodies + fracture)
   page 1  a table is turned over with things on it     (baked; the man's hands are solved onto the table)
   page 2  the stone is rolled from the doorway         (baked; the stone-rolling man follows the baked stone)
   page 3  water poured from a jar into a basin         (closed-form stream + basin surface)
   page 4  a net hauled over the side of a boat         (simulated net; the boat heels with the load)
   page 5  a boat on the lake                           (closed-form float: quick heave and pitch, tied to the water's wind;
                                                         the far boat keeps the OLD slow bob for comparison)
   (fire, smoke, dust, sand and rain already have recipes: see the guide 16b_PHYSICS_BUILD.md, section 6)
   `slow` = 4 plays at quarter speed (frame-by-frame review); `from` = start time in seconds.
   Bake first: npx tsx tools/bake_physics.ts --all     Check: npx tsx tools/qa_physics.ts */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Look} from '../../characters/Person';
import {LampstandStyle, lampLook} from '../Lampstand';
import {ANDREW, ZEALOT, GALILEAN_WOMAN, FISHERMAN} from '../../lore/loreCast';
import {JarShape, TouchScene} from '../contact/TouchStage';
import {pour} from '../contact/Touch';
import {Bake, bakeAt, bakeEvents, bakeShake, bakeT} from './Bake';
import {BakeDust, Crumbs, FloorShadow, INK, JarSherds, JarWhole, StoneBaked, TableFlipArt, TombBack, TombFront} from './PhysArt';
import {NET, STONE_BAKE, TABLE_BAKE, flipTable, haulOverSide, netHauled, rollStoneBaked} from './PhysTouch';
import {BasinArt, BasinWater, PourStreamArt, pourHit, pourStream} from './Fluids';
import {netAt, sagBetween} from './Net';
import {NET_PLAN, POUR_BASIN, POUR_JAR_K, POUR_STOP, pourFill, pourOpts, pourSrc} from './demos';
import {floatAt, FloatLoad} from './Float';
import {ground2D, toScreen} from '../world/Ground2D';
import {PremiumWater, WATER_PALETTES} from '../world/PremiumWater';
import {GalileeBoat} from '../world/BackgroundLife';
import {BoatSection, LakeBack, LakeFront, NetBand, NetDrips, NetPile} from './NetArt';
import {JAR_H} from './scenes';
import jarJson from './baked/jarDrop.json';

const JAR_BAKE = jarJson as unknown as Bake;
const FLIPPER: Look = lampLook(ANDREW), ROLLER: Look = lampLook(ZEALOT), POURER: Look = lampLook(GALILEAN_WOMAN), FISHER: Look = lampLook(FISHERMAN);

const Label: React.FC<{title: string; sub: string; t: number; fps: number; slow: number; lines?: string[]}> = ({title, sub, t, fps, slow, lines}) => (
  <g fontFamily="Montserrat, sans-serif" fill={INK}>
    <text x={40} y={84} fontWeight={800} fontSize={44}>{title}</text>
    <text x={40} y={126} fontWeight={600} fontSize={25} opacity={0.75}>{sub}</text>
    <text x={1040} y={84} textAnchor="end" fontWeight={800} fontSize={30}>{t.toFixed(2)} s · frame {Math.floor(t * fps + 1e-6)}{slow !== 1 ? ` · ${slow}× slow` : ''}</text>
    {(lines ?? []).map((l, i) => <text key={i} x={40} y={1790 + i * 34} fontWeight={600} fontSize={24} opacity={0.8}>{l}</text>)}
  </g>
);
const Room: React.FC<{floorY: number; wall?: string; floor?: string}> = ({floorY, wall = '#E4D5B8', floor = '#B9A789'}) => (
  <g>
    <rect width={1080} height={1920} fill={wall} />
    <rect y={floorY} width={1080} height={1920 - floorY} fill={floor} />
    <rect y={floorY} width={1080} height={5} fill="#7C6D55" />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-200 + i * 250} ${floorY} L${-420 + i * 320} 1920`} stroke="#8F8068" strokeWidth={3} opacity={0.5} />)}
    {[70, 190, 380].map((d) => <rect key={d} y={floorY + d} width={1080} height={3} fill="#8F8068" opacity={0.4} />)}
  </g>
);

const JarPage: React.FC<{t: number}> = ({t}) => {
  const k = 2.0, ox = 500, gy = 1480, s = bakeAt(JAR_BAKE, 'jar', t), sh = bakeShake(JAR_BAKE, t);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <Room floorY={gy} />
      <g transform={`translate(${ox} ${gy}) scale(${k})`}>
        {/* the stone shelf it slipped from */}
        <path d="M-260 -400 H-104 V-372 H-236 V0 H-260 Z" fill="#BFB29A" stroke={INK} strokeWidth={3} />
        <path d="M-260 -372 H-236" stroke={INK} strokeWidth={2} />
        {s.live && <FloorShadow x={s.x} y={s.y + JAR_H / 2} w={96} />}
        {s.live && <g transform={bakeT(s)}><JarWhole /></g>}
        <JarSherds bake={JAR_BAKE} t={t} />
        <Crumbs bake={JAR_BAKE} t={t} />
        <BakeDust bake={JAR_BAKE} t={t} minV={2} />
      </g>
    </g>
  );
};

const TablePage: React.FC<{t: number}> = ({t}) => {
  const k = 0.86, ox = 360, gy = 1440, wall = gy - 150, sh = bakeShake(TABLE_BAKE, t, {minV: 2.2, px: 1.4});
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <Room floorY={wall} wall="#E9DCC0" floor="#C5B598" />
      {/* a colonnade far behind, so the floor reads as a court */}
      {[150, 520, 890].map((x) => <g key={x} opacity={0.55}><rect x={x - 34} y={300} width={68} height={wall - 300} fill="#D8CAAC" /><rect x={x - 46} y={wall - 26} width={92} height={26} fill="#CDBE9F" /><rect x={x - 46} y={280} width={92} height={26} fill="#CDBE9F" /></g>)}
      <LampstandStyle>
        <TouchScene touch={flipTable} t={t} x={ox} groundY={gy} k={k} looks={{flipper: FLIPPER}}
          renderThings={(layer) => (layer === 'mid' ? <g><TableFlipArt bake={TABLE_BAKE} t={t} /><BakeDust bake={TABLE_BAKE} t={t} minV={2.4} k={0.8} only={(e) => e.a === 'table' || e.b === 'table' || e.a === 'moneybox' || e.b === 'moneybox'} /></g> : null)} />
      </LampstandStyle>
    </g>
  );
};

const StonePage: React.FC<{t: number}> = ({t}) => {
  const k = 0.9, ox = 400, gy = 1420;
  return (
    <g>
      <rect width={1080} height={1920} fill="#CFE0E6" />
      <LampstandStyle>
        <TouchScene touch={rollStoneBaked} t={t} x={ox} groundY={gy} k={k} looks={{roller: ROLLER}}
          renderThings={(layer) => (layer === 'back' ? <TombBack /> : layer === 'mid' ? <g><StoneBaked bake={STONE_BAKE} t={t} /><TombFront /></g> : null)} />
      </LampstandStyle>
    </g>
  );
};

/* ---- water poured into a basin: the jar and the hands come from the touch plan `pour`; the water is Fluids.tsx ---- */
const PourPage: React.FC<{t: number}> = ({t}) => {
  const k = 1.25, ox = 500, gy = 1400;
  const fill = pourFill(t), stream = pourStream(pourSrc, t, pourOpts);
  return (
    <g>
      <Room floorY={gy - 130} wall="#E6D9BF" floor="#BFAE90" />
      <LampstandStyle>
        <TouchScene touch={pour} t={t} x={ox} groundY={gy} k={k} looks={{pourer: POURER}}
          renderThings={(layer, shot) => { const th = shot.things as any; return layer === 'back' ? <BasinArt b={POUR_BASIN} part="back" /> : layer === 'mid' ? (
            <g>
              <BasinWater b={POUR_BASIN} fill={fill} t={t} hitAt={(tt) => pourHit(pourSrc, tt, pourOpts)} stopAt={POUR_STOP + 0.25} />
              <PourStreamArt stream={stream} t={t} />
              <BasinArt b={POUR_BASIN} part="front" />
              <g transform={`translate(${th.jar[0]} ${th.jar[1]}) scale(${POUR_JAR_K}) translate(${-th.jar[0]} ${-th.jar[1]})`}><JarShape c={th.jar} tilt={th.jarTilt} /></g>
            </g>) : (
            // the jar's mouth again, over the sleeve: the neck comes out from under the wrist, so the water is seen to leave the JAR
            <g transform={`translate(${th.jar[0]} ${th.jar[1]}) scale(${POUR_JAR_K}) translate(${-th.jar[0]} ${-th.jar[1]})`}>
              <clipPath id="jarMouth"><rect x={th.jar[0] - 40} y={th.jar[1] - 90} width={80} height={36} transform={`rotate(${th.jarTilt} ${th.jar[0]} ${th.jar[1]})`} /></clipPath>
              <g clipPath="url(#jarMouth)"><JarShape c={th.jar} tilt={th.jarTilt} /></g>
            </g>); }} />
      </LampstandStyle>
    </g>
  );
};

/* ---- a net hauled over the side: hands from the touch plan `haulOverSide`, the hanging net and the boat's lean from Net.ts ---- */
const NetPage: React.FC<{t: number}> = ({t}) => {
  const k = 0.8, ox = 608, gy = 1080;
  const now = netAt(NET_PLAN, t), hauled = netHauled(t);
  const boatT = `translate(0 ${now.heave.toFixed(2)}) rotate(${now.heel.toFixed(3)} ${NET.pivot[0]} ${NET.pivot[1]})`;
  const screenT = `translate(0 ${(now.heave * k).toFixed(2)}) rotate(${now.heel.toFixed(3)} ${ox + NET.pivot[0] * k} ${gy + NET.pivot[1] * k})`;
  // where the hanging net cuts the surface: rings run out from there, more while it is being pulled
  const cut = now.pts.find((p) => p[1] > NET.water) ?? now.pts[now.pts.length - 1];
  const rings = [0, 1, 2].map((i) => ({x: cut[0], age: ((t * 0.9 + i / 3) % 1) * 1.3, r: 20}));
  return (
    <g>
      <g transform={`translate(${ox} ${gy}) scale(${k})`}><LakeBack wl={NET.water} /></g>
      <g transform={screenT}>
        <LampstandStyle>
          <TouchScene touch={haulOverSide} t={t} x={ox} groundY={gy} k={k} looks={{fisher: FISHER}}
            renderThings={(layer, shot) => { const th = shot.things as any; if (layer === 'back') return <BoatSection />; if (layer !== 'mid') return null;
              const r = th.ropeR as [number, number], l = th.ropeL as [number, number], span = Math.hypot(r[0] - l[0], r[1] - l[1]);
              const pile: [number, number] = [NET.pile[0] + 30, NET.pile[1] - 30 - 0.07 * hauled];
              const inboard = [NET.rail, ...sagBetween(r, l, Math.max(0, 250 - span) * 0.16, 8), ...sagBetween(l, pile, 46, 8).slice(1)] as [number, number][];
              return <g><NetPile at={NET.pile} hauled={hauled} /><NetBand pts={inboard} m0={hauled} dir={-1} w={38} wet={0.6} /></g>; }} />
        </LampstandStyle>
      </g>
      <g transform={`translate(${ox} ${gy}) scale(${k})`}>
        <NetBand pts={now.pts} m0={hauled} dir={1} w={42} wet={1} />
        <NetDrips plan={NET_PLAN} t={t} now={now} />
        <LakeFront wl={NET.water} t={t} hullTransform={boatT} rings={rings} />
      </g>
    </g>
  );
};

/* page 5: a boat on the lake. The near boat floats by `floatAt` with the SAME wind number the water is drawn with; two men
   step into the bow at 3 s and go back amidships at 6.5 s. The far boat keeps the old bob, for comparison. */
export const FLOAT_WIND = 0.55;
export const FLOAT_LOADS: FloatLoad[] = [{at: 3, until: 6.5, kg: 160, where: 'bow'}];
const FloatPage: React.FC<{t: number}> = ({t}) => {
  const HOR = 700, g = ground2D({horizon: HOR, f: 1250, camH: 1.6, camX: 0});
  const near = toScreen(g, -1.6, 16), far = toScreen(g, 12, 40);
  const m = floatAt({t, boat: {length: 8.3, beam: 2.3}, wind: FLOAT_WIND, seed: 4, X: -1.6, loads: FLOAT_LOADS});
  const hills = (
    <g>
      <path d={`M -20 ${HOR + 1} L -20 ${HOR - 60} Q 160 ${HOR - 120} 330 ${HOR - 84} Q 520 ${HOR - 40} 700 ${HOR - 96} Q 880 ${HOR - 150} 1100 ${HOR - 70} L 1100 ${HOR + 1} Z`} fill="#9CAEB8" />
      <path d={`M -20 ${HOR + 1} L -20 ${HOR - 22} Q 300 ${HOR - 46} 560 ${HOR - 20} Q 820 ${HOR - 4} 1100 ${HOR - 30} L 1100 ${HOR + 1} Z`} fill="#7F9482" />
    </g>
  );
  const tag = (x: number, y: number, a: string, b: string) => (
    <g fontFamily="Montserrat, Arial, sans-serif" textAnchor="middle" paintOrder="stroke" stroke="#F4ECD8" strokeWidth={7} strokeLinejoin="round">
      <text x={x} y={y} fontSize={30} fontWeight={800} fill={INK}>{a}</text>
      <text x={x} y={y + 36} fontSize={25} fontWeight={600} fill="#4A4032">{b}</text>
    </g>
  );
  return (
    <g>
      <defs><linearGradient id="flSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#86AECB" /><stop offset="0.7" stopColor="#C6D8E0" /><stop offset="1" stopColor="#EEE6D4" /></linearGradient></defs>
      <rect x={0} y={0} width={1080} height={HOR + 2} fill="url(#flSky)" />
      {hills}
      <PremiumWater g={g} t={t} yTop={HOR + 1} palette={WATER_PALETTES.galileeMorning} sunX={760} wind={FLOAT_WIND} reflect={hills} seed={4} />
      <GalileeBoat x={far.x} y={far.y} ppm={far.ppm} t={t} X={12} Z={40} sail="furled" seed={2} haze={0.2} />
      <GalileeBoat x={near.x} y={near.y} ppm={near.ppm} t={t} X={-1.6} Z={16} sail="furled" seed={1} motion={m} />
      {tag(far.x - 10, far.y + 78, 'OLD', 'a slow bob every 5 s')}
      {tag(near.x, near.y + 130, 'NEW', `heave ${(m.heave * 100).toFixed(1)} cm · bow ${m.pitch >= 0 ? 'down' : 'up'} ${Math.abs(m.pitch).toFixed(1)}°`)}
      {t > 3 && t < 6.5 && tag(near.x + 250, near.y - 190, '160 kg moves', 'into the bow')}
    </g>
  );
};

export const PhysicsTest: React.FC<{page?: number; slow?: number; from?: number; notes?: boolean}> = ({page = 0, slow = 1, from = 0, notes = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const t = from + frame / fps / slow;
  const pages: {title: string; sub: string; el: React.ReactNode; lines: string[]}[] = [
    {title: 'A jar falls and shatters', sub: 'clay, 2.4 kg, from 1 m · baked once, played back', el: <JarPage t={t} />,
      lines: ['whole on the last frame before contact, broken on the next: cracks are never animated', `hit the floor at ${(bakeEvents(JAR_BAKE, 99, {kind: 'break'})[0]?.v ?? 0).toFixed(1)} m/s after ${((bakeEvents(JAR_BAKE, 99, {kind: 'break'})[0]?.f ?? 0) / 30).toFixed(2)} s; the pieces land, slide and STAY`]},
    {title: 'A table is turned over', sub: 'John 2:15 · 14 kg table, a box, a cup, 19 coins', el: <TablePage t={t} />,
      lines: ['hands on before it moves; they leave at 25°, its own turning carries it past 26°', 'things leave the top in their own time; coins spread in depth, ring, and lie still']},
    {title: 'The stone is rolled away', sub: 'Mark 16:3-4 · 880 kg, 1.25 m across, rolling resistance 5 %', el: <StonePage t={t} />,
      lines: ['two pushes only rock it; the third takes it out at 0.25 m/s', 'it does not coast: pushed over a low rise into its seat, it rocks once and rests']},
    {title: 'Water poured into a basin', sub: 'John 13:5 · a thumb-thick stream, about 0.4 litres a second', el: <PourPage t={t} />,
      lines: ['every bit of water falls from where the lip WAS when it left: the stream bends when the jar moves', 'it narrows as it falls, stays in one piece, lands a quarter of a second late; the basin rocks and stills']},
    {title: 'A net hauled over the side', sub: 'Luke 5:6 · the boat cut across, seen from astern', el: <NetPage t={t} />,
      lines: [`the net moves only while a closed hand moves; the boat leans ${netAt(NET_PLAN, t).heel.toFixed(1)}° now`, 'heavy and dripping in the air, almost weightless under water; it goes tight with each pull, then sags']},
    {title: 'A boat on the lake', sub: 'an 8.3 m Galilee boat · the same wind number as the water it floats on', el: <FloatPage t={t} />,
      lines: ['a small boat is QUICK: it heaves every 1.1 s and bridges waves shorter than itself', 'a weight moving aboard tips it: it swings once past, then settles']},
  ];
  const P = pages[Math.min(pages.length - 1, page)];
  return (
    <AbsoluteFill style={{background: '#E4D5B8'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {P.el}
        {notes && <Label title={P.title} sub={P.sub} t={t} fps={fps} slow={slow} lines={P.lines} />}
      </svg>
    </AbsoluteFill>
  );
};
