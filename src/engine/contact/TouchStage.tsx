/* TOUCH STAGE (Ultra T15, 2026-12-19; opt-in): draws an interaction from Touch.ts.
     <TouchScene touch={giveCup} t={seconds} x={…} groundY={…} k={scale} looks={{giver: LOOK, receiver: LOOK}} />
   The scene asks the interaction where everything is at time t, draws the things, and gives every hand its point on screen
   (<BodyActor handsAt>): the rig solves each arm to that point through the body's own lean, bend, sink and breath.
   LAYERS: things at the back → people → things held in front of a body → the arms again on top (so fingers lie over a jar,
   a rope, an oar, a pole). In probe mode every promised contact also reports its screen position (tools/qa_contact.ts). */
import React from 'react';
import {BodyActor, type KneelSoft} from '../BodyActions';
import {Look} from '../../characters/Person';
import {Plan} from '../MotionLibrary';
import {RigProbeMarks, probeOn} from '../qa/RigProbe';
import {ReedPenHeld} from '../../props/Period1st';
import {Touch, Shot, Actor, Pt, STONE_R, jarPoint} from './Touch';

const INK = '#1B1611';
const IDLE: Plan = [{at: -9, do: 'idle'}];
export type Stage = {ox: number; gy: number; k: number};
const scr = (S: Stage, p: Pt): Pt => [S.ox + p[0] * S.k, S.gy + p[1] * S.k];

/** when each actor's face changes (found by sampling the interaction), so faces blend instead of switching */
const useCues = (touch: Touch, who: string, holy?: boolean) => React.useMemo(() => {
  const cues: [number, string][] = [[-1, holy ? 'peaceful' : 'neutral']];
  const base = holy ? 'peaceful' : 'neutral', first = touch.at(0).actors[who]?.expr ?? base;
  if (first !== base) cues[0] = [-1, first];
  let last = first;
  for (let t = 0.1; t <= touch.dur; t += 0.1) {
    const e = touch.at(t).actors[who]?.expr ?? base;
    if (e !== last) { cues.push([Math.max(0, t - 0.15), e]); last = e; }
  }
  return cues;
}, [touch, who, holy]);

export const TouchActor: React.FC<{touch: Touch; who: string; a: Actor; t: number; S: Stage; look: Look; holy?: boolean; armsOnly?: boolean; kneelSoft?: KneelSoft}> = ({touch, who, a, t, S, look, holy, armsOnly, kneelSoft}) => {
  const cues = useCues(touch, who, holy);
  const b = a.body;
  const hold = a.holds?.r === 'reedPen' ? {r: <ReedPenHeld s={1} />} : undefined;
  return (
    <BodyActor look={look} plan={IDLE} t={t} seed={b.seed} x={S.ox + b.x * S.k} y={S.gy} scale={S.k} flip={b.face < 0} turn={b.turn ?? 0.7} view="side" seat={false}
      shadow={!armsOnly} armsOnly={armsOnly} holy={holy} poseAdd={() => b.st}
      handsAt={() => ({l: a.hand.l ? scr(S, a.hand.l) : undefined, r: a.hand.r ? scr(S, a.hand.r) : undefined})}
      handShape={a.shape} palmOut={a.palmOut} armsBehind={a.behind} hold={hold}
      life={{poseBlend: 'inertial', ...(b.feet ? {feet: b.feet, robeStride: true} : {})}}
      roundShoulders armSolve="natural" turnMode="threeQuarter" weight={false} darts={false} rim={false}
      acting={cues as never} {...(kneelSoft ? {kneelSoft} : {})} />
  );
};

/* ------------------------------------------------ the things ------------------------------------------------ */
const P = (v: unknown) => v as Pt;
const N = (v: unknown) => v as number;
const CLAY = '#B9764A', CLAY_D = '#8E5432', WOOD = '#8A6238', WOOD_D = '#62421F', STONE = '#B8AC96', STONE_D = '#8F8470', WATER = '#5E93A8', ROPE = '#C9B07A';

const Cup: React.FC<{c: Pt; tilt?: number}> = ({c, tilt = 0}) => (
  <g transform={`translate(${c[0]} ${c[1]}) rotate(${tilt}) translate(0 -14) scale(1.5)`}>
    <path d="M -15 -18 L 15 -18 L 11 16 Q 0 21 -11 16 Z" fill={CLAY} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-18} rx={15} ry={4.5} fill={CLAY_D} stroke={INK} strokeWidth={4} />
  </g>
);
export const JarShape: React.FC<{c: Pt; tilt?: number}> = ({c, tilt = 0}) => (
  <g transform={`translate(${c[0]} ${c[1]}) rotate(${tilt})`}>
    <path d="M -20 -70 L 20 -70 L 17 -54 Q 52 -40 50 0 Q 48 44 22 62 L -22 62 Q -48 44 -50 0 Q -52 -40 -17 -54 Z" fill={CLAY} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 22 -44 Q 44 -28 42 4 Q 40 38 22 54" fill="none" stroke={CLAY_D} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
    <ellipse cx={0} cy={-70} rx={21} ry={5.5} fill={CLAY_D} stroke={INK} strokeWidth={4.5} />
    <path d="M -38 -22 Q 0 -12 38 -22" fill="none" stroke={CLAY_D} strokeWidth={3.5} opacity={0.8} />
  </g>
);
const Ground: React.FC<{x0: number; x1: number; col?: string}> = ({x0, x1, col = '#A89068'}) => <rect x={x0} y={0} width={x1 - x0} height={46} fill={col} />;
const rope = (a: Pt, b: Pt, sag = 0) => `M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag} ${b[0]} ${b[1]}`;
const RopeLine: React.FC<{d: string; shift?: number}> = ({d, shift = 0}) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d={d} fill="none" stroke={ROPE} strokeWidth={8} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#8E7440" strokeWidth={8} strokeDasharray="3 11" strokeDashoffset={shift} opacity={0.75} />
  </g>
);

/** the things of one interaction, one layer at a time. Drawn in STAGE units inside a <g> that maps the stage to the screen. */
export const TouchThings: React.FC<{touch: Touch; shot: Shot; t: number; layer: 'back' | 'mid' | 'front'}> = ({touch, shot, t, layer}) => {
  const th = shot.things, id = touch.id, [vx0, vx1] = touch.view;
  if (layer === 'back') {
    return (
      <g>
        <Ground x0={vx0 - 400} x1={vx1 + 400} />
        {id === 'pushBlock' && (() => { const x = P(th.block)[0]; return (
          <g>
            {[60, 190, 320].map((rx) => <circle key={rx} cx={x + rx} cy={-13} r={13} fill={WOOD} stroke={INK} strokeWidth={5} />)}
            <rect x={x} y={-420} width={400} height={394} rx={10} fill={STONE} stroke={INK} strokeWidth={7} />
            <path d={`M ${x + 30} -330 L ${x + 370} -338 M ${x + 20} -180 L ${x + 380} -172`} stroke={STONE_D} strokeWidth={5} opacity={0.6} />
            <rect x={x + 250} y={-420} width={150} height={394} rx={10} fill="#000" opacity={0.1} />
          </g>); })()}
        {id === 'pullRope' && (() => { const s = P(th.sled); return (
          <g>
            <path d={`M ${s[0] - 20} -10 Q ${s[0] - 46} -12 ${s[0] - 52} -44 L ${s[0] - 34} -44 Q ${s[0] - 30} -30 ${s[0]} -30 L ${s[0] + 330} -30 L ${s[0] + 330} -10 Z`} fill={WOOD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={s[0] + 30} y={-250} width={270} height={220} rx={8} fill={STONE} stroke={INK} strokeWidth={7} />
            <path d={`M ${s[0] + 50} -150 L ${s[0] + 280} -156`} stroke={STONE_D} strokeWidth={5} opacity={0.6} />
            <rect x={s[0] + 200} y={-250} width={100} height={220} rx={8} fill="#000" opacity={0.1} />
          </g>); })()}
        {id === 'pour' && (() => { const b = P(th.basin), lv = N(th.level); return (
          <g>
            <path d={`M ${b[0] - 26} 0 L ${b[0] - 14} ${b[1] + 8} L ${b[0] + 14} ${b[1] + 8} L ${b[0] + 26} 0 Z`} fill={WOOD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${b[0] - 88} ${b[1] - 44} Q ${b[0] - 80} ${b[1] + 10} ${b[0]} ${b[1] + 10} Q ${b[0] + 80} ${b[1] + 10} ${b[0] + 88} ${b[1] - 44} Z`} fill={CLAY} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={b[0]} cy={b[1] - 44} rx={88} ry={13} fill={CLAY_D} stroke={INK} strokeWidth={5} />
            <ellipse cx={b[0]} cy={b[1] - 42 + 6 * (1 - lv)} rx={78 * (0.72 + 0.28 * lv)} ry={9 * (0.6 + 0.4 * lv)} fill={WATER} opacity={0.35 + 0.6 * lv} />
          </g>); })()}
        {id === 'eatDrink' && (() => { const tb = P(th.table); return (
          <g>
            <rect x={-200} y={-150} width={230} height={30} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
            <path d="M -180 -120 L -186 0 M 10 -120 L 16 0" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d="M -180 -120 L -186 0 M 10 -120 L 16 0" stroke={WOOD_D} strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${tb[0] + 10} ${tb[1] + 22} L ${tb[0] + 4} 0 M ${tb[0] + 250} ${tb[1] + 22} L ${tb[0] + 256} 0`} stroke={INK} strokeWidth={17} strokeLinecap="round" />
            <path d={`M ${tb[0] + 10} ${tb[1] + 22} L ${tb[0] + 4} 0 M ${tb[0] + 250} ${tb[1] + 22} L ${tb[0] + 256} 0`} stroke={WOOD_D} strokeWidth={10} strokeLinecap="round" />
            <rect x={tb[0] - 30} y={tb[1]} width={320} height={24} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
            <path d={`M ${tb[0] + 150} ${tb[1] - 2} q 46 -40 92 0 Z`} fill="#C99A5C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>); })()}
        {id === 'write' && (
          <g>
            <rect x={-40} y={-150} width={220} height={30} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
            <path d="M -20 -120 L -28 0 M 160 -120 L 168 0" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d="M -20 -120 L -28 0 M 160 -120 L 168 0" stroke={WOOD_D} strokeWidth={8} strokeLinecap="round" />
          </g>)}
        {id === 'openDoor' && (() => { const h = P(th.hinge)[0], w = N(th.doorW), open = N(th.open), lw = (w - 6) * Math.cos((open * Math.PI) / 180); return (
          <g>
            <rect x={vx0 - 400} y={-1000} width={vx1 - vx0 + 800} height={1000} fill="#D9C7A2" />
            {[-760, -610, -460, -310, -160].map((y, i) => <path key={y} d={`M ${vx0 - 400} ${y} L ${vx1 + 400} ${y}`} stroke="#B9A47C" strokeWidth={4} opacity={0.55} strokeDasharray={`${150 + i * 20} 14`} />)}
            <rect x={h - w} y={-730} width={w} height={730} fill="#2A2018" />
            <rect x={h - w - 18} y={-754} width={w + 36} height={26} fill={WOOD_D} stroke={INK} strokeWidth={6} />
            <rect x={h - w - 18} y={-730} width={18} height={730} fill={STONE_D} stroke={INK} strokeWidth={5} /><rect x={h} y={-730} width={18} height={730} fill={STONE_D} stroke={INK} strokeWidth={5} />
            <rect x={h - w - 30} y={-10} width={w + 60} height={12} fill={STONE_D} stroke={INK} strokeWidth={5} />
            {/* the leaf: it turns on pivots at the right jamb and swings inward, so we see it narrower and darker */}
            <g>
              <rect x={h - lw} y={-722} width={lw} height={716} fill={WOOD} stroke={INK} strokeWidth={6} />
              {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M ${h - lw * f} -722 L ${h - lw * f} -6`} stroke={WOOD_D} strokeWidth={4} opacity={0.7} />)}
              <rect x={h - lw + 4} y={-580} width={Math.max(0, lw - 8)} height={22} fill={WOOD_D} opacity={0.8} /><rect x={h - lw + 4} y={-150} width={Math.max(0, lw - 8)} height={22} fill={WOOD_D} opacity={0.8} />
              <rect x={h - lw} y={-722} width={lw} height={716} fill="#000" opacity={0.34 * Math.sin((open * Math.PI) / 180)} />
              {open > 12 && <rect x={h - lw - 9} y={-722} width={9} height={716} fill={WOOD_D} stroke={INK} strokeWidth={4} />}
            </g>
          </g>); })()}
        {id === 'rollStone' && (() => { const c = P(th.stone), turn = N(th.turn); return (
          <g>
            <path d={`M ${vx0 - 400} -1000 L ${vx1 + 400} -1000 L ${vx1 + 400} 0 L ${vx0 - 400} 0 Z`} fill="#CDBE9E" />
            <path d={`M ${vx0 - 400} -520 Q -200 -560 60 -540 Q 300 -520 ${vx1 + 400} -560`} fill="none" stroke="#B3A280" strokeWidth={6} opacity={0.6} />
            <path d="M -70 0 L -70 -210 Q -70 -262 -18 -262 L 98 -262 Q 150 -262 150 -210 L 150 0 Z" fill="#231A12" stroke={INK} strokeWidth={7} />
            <rect x={vx0 - 400} y={-16} width={vx1 - vx0 + 800} height={18} fill={STONE_D} stroke={INK} strokeWidth={5} />
            <g transform={`translate(${c[0]} ${c[1]}) rotate(${turn})`}>
              <circle r={STONE_R} fill={STONE} stroke={INK} strokeWidth={8} />
              <circle r={STONE_R - 22} fill="none" stroke={STONE_D} strokeWidth={5} opacity={0.5} />
              <path d="M -150 -60 q 40 -30 90 -10 M 40 110 q 50 20 110 -20 M -40 60 l 26 30 M 90 -130 q 20 30 10 60 M -190 80 q 30 10 50 40" fill="none" stroke={STONE_D} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
              <path d={`M 0 ${-STONE_R + 40} A ${STONE_R - 40} ${STONE_R - 40} 0 0 1 ${STONE_R - 40} 0`} fill="none" stroke="#fff" strokeWidth={10} opacity={0.14} strokeLinecap="round" />
            </g>
          </g>); })()}
        {id === 'haulNet' && (() => { const net = P(th.net); return (
          <g>
            <rect x={250} y={-18} width={vx1 + 400 - 250} height={66} fill={WATER} />
            {[0, 1, 2].map((i) => <path key={i} d={`M ${300 + i * 110 + 14 * Math.sin(t * 1.3 + i)} ${-6 + i * 12} q 30 -8 60 0`} fill="none" stroke="#DCEFF2" strokeWidth={4} opacity={0.7} />)}
            <path d="M 190 0 Q 240 -14 300 -6 L 300 46 L 190 46 Z" fill="#B8A078" />
            <g transform={`translate(${net[0]} ${net[1]})`}>
              <path d="M -10 -6 Q 40 -70 120 -44 Q 170 -24 176 8 L -6 8 Z" fill="#8C7A56" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
              <path d="M 6 -8 L 150 4 M 30 -40 L 60 6 M 70 -54 L 100 6 M 112 -46 L 140 6 M 20 -22 L 160 -22" stroke={INK} strokeWidth={2.5} opacity={0.6} />
              {[[60, -26], [104, -18], [84, -38]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y + 2 * Math.sin(t * 9 + i * 2)} rx={15} ry={6} fill="#C9D3D6" stroke={INK} strokeWidth={3} transform={`rotate(${-20 + i * 24} ${x} ${y})`} />)}
            </g>
          </g>); })()}
        {id === 'row' && (() => { const bx = N(th.boatX); return (
          <g>
            <rect x={vx0 - 400} y={-52} width={vx1 - vx0 + 800} height={100} fill={WATER} />
            <path d={`M ${bx - 330} -214 Q ${bx - 350} -150 ${bx - 300} -30 L ${bx + 300} -30 Q ${bx + 372} -150 ${bx + 392} -252 L ${bx + 356} -246 Q ${bx + 330} -208 ${bx + 280} -206 Z`} fill={WOOD_D} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <rect x={bx + 4} y={-166} width={124} height={16} fill={WOOD} stroke={INK} strokeWidth={5} />
          </g>); })()}
      </g>
    );
  }
  if (layer === 'mid') {
    return (
      <g>
        {(id === 'giveCup' || id === 'eatDrink') && <Cup c={P(th.cup)} tilt={N(th.cupTilt)} />}
        {id === 'giveJar' && <JarShape c={P(th.jar)} />}
        {id === 'eatDrink' && (() => { const b = P(th.bread); return <path d={`M ${b[0] - 20} ${b[1] + 10} Q ${b[0] - 24} ${b[1] - 16} ${b[0] + 2} ${b[1] - 18} ${th.bitten ? `q 4 9 14 6 q -2 10 8 14` : `Q ${b[0] + 26} ${b[1] - 14} ${b[0] + 24} ${b[1] + 8}`} Q ${b[0] + 4} ${b[1] + 18} ${b[0] - 20} ${b[1] + 10} Z`} fill="#C99A5C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })()}
        {id === 'carryTwo' && (() => { const pa = P(th.poleA), pb = P(th.poleB), a = P(th.matA), b = P(th.matB), x0 = a[0] + 44, x1 = b[0] - 44, L = x1 - x0, yAt = (x: number) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]), y0 = yAt(x0), y1 = yAt(x1), ym = (y0 + y1) / 2; return (
          <g>
            {/* the far pole, a little higher (further from us) */}
            <path d={`M ${pa[0] - 70} ${pa[1] - 9} L ${pb[0] + 70} ${pb[1] - 9}`} stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={`M ${pa[0] - 70} ${pa[1] - 9} L ${pb[0] + 70} ${pb[1] - 9}`} stroke={WOOD_D} strokeWidth={8} strokeLinecap="round" />
            {/* the mat sags between the poles under the man's weight */}
            <path d={`M ${x0} ${y0} Q ${x0 + L / 2} ${ym + 64} ${x1} ${y1} L ${x1} ${y1 - 8} L ${x0} ${y0 - 8} Z`} fill="#B9A37A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${x0 + L * 0.2} ${y0 + 2} L ${x0 + L * 0.2} ${ym + 30} M ${x0 + L * 0.5} ${ym} L ${x0 + L * 0.5} ${ym + 36} M ${x0 + L * 0.8} ${y1 + 2} L ${x0 + L * 0.8} ${ym + 30}`} stroke="#8E7A52" strokeWidth={5} opacity={0.7} />
            {/* the sick man: a blanket over his body, his head on the roll at the back end */}
            <path d={`M ${x0 + 150} ${ym + 4} Q ${x0 + 200} ${ym - 92} ${x0 + 330} ${ym - 74} Q ${x0 + 470} ${ym - 58} ${x1 - 22} ${y1 - 2} Q ${x0 + L / 2} ${ym + 44} ${x0 + 150} ${ym + 4} Z`} fill="#D8CDB4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${x0 + 250} ${ym - 70} Q ${x0 + 270} ${ym - 20} ${x0 + 250} ${ym + 16} M ${x0 + 390} ${ym - 62} Q ${x0 + 404} ${ym - 20} ${x0 + 388} ${ym + 14}`} fill="none" stroke="#B5A88A" strokeWidth={5} opacity={0.8} />
            <ellipse cx={x0 + 62} cy={ym - 2} rx={66} ry={20} fill="#9C6B4A" stroke={INK} strokeWidth={5} />
            <ellipse cx={x0 + 96} cy={ym - 70} rx={78} ry={70} fill="#D2A47C" stroke={INK} strokeWidth={7} />
            <path d={`M ${x0 + 22} ${ym - 58} Q ${x0 + 30} ${ym - 150} ${x0 + 118} ${ym - 142} Q ${x0 + 60} ${ym - 120} ${x0 + 46} ${ym - 50} Z`} fill="#3A2A1C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${x0 + 112} ${ym - 84} q 14 -8 28 0 M ${x0 + 108} ${ym - 104} q 16 -10 34 -2`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${x0 + 128} ${ym - 40} q 14 6 26 -2`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            <path d={`M ${x0 + 100} ${ym - 26} Q ${x0 + 140} ${ym + 10} ${x0 + 172} ${ym - 34} Q ${x0 + 150} ${ym - 8} ${x0 + 100} ${ym - 26} Z`} fill="#3A2A1C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {/* the near pole */}
            <path d={`M ${pa[0] - 70} ${pa[1]} L ${pb[0] + 70} ${pb[1]}`} stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d={`M ${pa[0] - 70} ${pa[1]} L ${pb[0] + 70} ${pb[1]}`} stroke={WOOD} strokeWidth={11} strokeLinecap="round" />
          </g>); })()}
        {id === 'pullRope' && (() => { const s = P(th.sled), a = P(th.ropeA), b = P(th.ropeB), taut = N(th.taut), on = !!th.onRope; return on
          ? <g><RopeLine d={rope([s[0] - 40, s[1]], a, 46 * (1 - taut))} /><RopeLine d={rope(a, b, 2)} /><RopeLine d={rope(b, [b[0] - 34, b[1] + 60], 0)} /></g>
          : <RopeLine d={`M ${s[0] - 40} ${s[1]} Q ${s[0] - 130} 2 ${s[0] - 230} -6 Q ${s[0] - 300} -12 ${s[0] - 330} -4`} />; })()}
        {id === 'pour' && (() => { const c = P(th.jar), tilt = N(th.jarTilt), lip = P(th.lip), flow = N(th.flow), b = P(th.basin); return (
          <g>
            {flow > 0.02 && <path d={`M ${lip[0]} ${lip[1]} Q ${lip[0] + 26} ${lip[1] + 10} ${lip[0] + 30 + (b[0] - lip[0] - 30) * 0.6} ${b[1] - 44}`} fill="none" stroke={WATER} strokeWidth={4 + 8 * flow} strokeLinecap="round" opacity={0.9} />}
            {flow > 0.02 && <path d={`M ${lip[0]} ${lip[1]} Q ${lip[0] + 26} ${lip[1] + 10} ${lip[0] + 30 + (b[0] - lip[0] - 30) * 0.6} ${b[1] - 44}`} fill="none" stroke="#DCEFF2" strokeWidth={2.5} strokeDasharray="14 22" strokeDashoffset={-t * 260} opacity={0.9} />}
            <JarShape c={c} tilt={tilt} />
          </g>); })()}
        {id === 'write' && (() => { const b0 = P(th.b0), b1 = P(th.b1), dx = b1[0] - b0[0], dy = b1[1] - b0[1], L = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI, wrote = N(th.wrote), ink = P(th.ink); return (
          <g>
            <path d={`M ${ink[0] - 16} ${ink[1] + 2} Q ${ink[0] - 22} ${ink[1] + 34} ${ink[0]} ${ink[1] + 36} Q ${ink[0] + 22} ${ink[1] + 34} ${ink[0] + 16} ${ink[1] + 2} Z`} fill="#4A3A2A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <ellipse cx={ink[0]} cy={ink[1] + 2} rx={16} ry={5} fill="#120E0A" stroke={INK} strokeWidth={4} />
            <path d={`M ${ink[0]} ${ink[1] + 36} L ${ink[0]} 0`} stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d={`M ${ink[0]} ${ink[1] + 36} L ${ink[0]} 0`} stroke={WOOD_D} strokeWidth={6} strokeLinecap="round" />
            <g transform={`translate(${b0[0]} ${b0[1]}) rotate(${ang})`}>
              <rect x={-8} y={-2} width={L + 16} height={13} rx={4} fill={WOOD} stroke={INK} strokeWidth={5} />
              <path d={`M 0 -3 L ${L} -3 L ${L - 6} -50 L 8 -50 Z`} fill="#EDE2C4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {[-12, -22, -32].map((y, i) => <path key={y} d={`M ${L * 0.9} ${y} L ${L * (0.9 - (i === 0 ? 0.5 : i === 1 ? Math.min(0.5, wrote * 0.62) : 0) - (i === 0 ? 0 : 0))} ${y}`} stroke={INK} strokeWidth={3} strokeDasharray="7 4 3 4 9 5" opacity={i === 2 ? 0 : 0.75} />)}
              <path d={`M ${L * 0.9} -40 L ${L * (0.9 - wrote * 0.5)} -40`} stroke={INK} strokeWidth={3} strokeDasharray="7 4 3 4 9 5" opacity={0.8} />
            </g>
          </g>); })()}
        {id === 'haulNet' && (() => { const net = P(th.net), r = P(th.ropeR), l = P(th.ropeL), sh = -N(th.hauled); return (
          <g><RopeLine d={rope([net[0] + 4, net[1] - 8], r, th.heldR ? 3 : 12)} shift={sh} /><RopeLine d={rope(r, l, th.heldL ? 2 : 8)} shift={sh} /><RopeLine d={`M ${l[0]} ${l[1]} Q ${l[0] - 70} ${l[1] + 60} ${l[0] - 96} -10 q -26 -24 -58 0 q 40 20 84 4`} shift={sh} /></g>); })()}
        {id === 'row' && (() => { const bx = N(th.boatX), loom = P(th.loom), pin = P(th.pin), k = 3.2, blade: Pt = [pin[0] + (pin[0] - loom[0]) * k, pin[1] + (pin[1] - loom[1]) * k], ax = blade[0] - pin[0], ay = blade[1] - pin[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al, tip: Pt = [blade[0] + ux * 70, blade[1] + uy * 70]; return (
          <g>
            {/* the near side of the hull hides the rower's legs; the oar lies over its gunwale, outside it */}
            <path d={`M ${bx - 330} -214 L ${bx + 300} -206 Q ${bx + 340} -206 ${bx + 372} -246 Q ${bx + 356} -130 ${bx + 300} -30 L ${bx - 300} -30 Q ${bx - 350} -130 ${bx - 330} -214 Z`} fill={WOOD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M ${bx - 318} -150 Q ${bx} -128 ${bx + 346} -160 M ${bx - 306} -90 Q ${bx} -70 ${bx + 322} -100`} fill="none" stroke={WOOD_D} strokeWidth={5} opacity={0.75} />
            <path d={`M ${loom[0] - ux * 26} ${loom[1] - uy * 26} L ${blade[0]} ${blade[1]}`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
            <path d={`M ${loom[0] - ux * 26} ${loom[1] - uy * 26} L ${blade[0]} ${blade[1]}`} stroke={WOOD} strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${blade[0] - uy * 9} ${blade[1] + ux * 9} L ${tip[0] - uy * 17} ${tip[1] + ux * 17} L ${tip[0] + uy * 17} ${tip[1] - ux * 17} L ${blade[0] + uy * 9} ${blade[1] - ux * 9} Z`} fill={WOOD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={pin[0] - 5} y={pin[1] - 28} width={10} height={30} rx={3} fill={WOOD_D} stroke={INK} strokeWidth={4} />
            <rect x={touch.view[0] - 400} y={-52} width={touch.view[1] - touch.view[0] + 800} height={100} fill={WATER} opacity={0.82} />
            {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 260 - bx * 2.2 - t * 20) % 1300 + 1300) % 1300 + touch.view[0] - 100; return <path key={i} d={`M ${x} ${-36 + (i % 3) * 14} q 34 -9 68 0`} fill="none" stroke="#DCEFF2" strokeWidth={4} opacity={0.7} />; })}
            {th.drive && <path d={`M ${blade[0] - 40} -50 q 20 -16 40 -2 q 22 -18 44 0`} fill="none" stroke="#EAF6F8" strokeWidth={5} strokeLinecap="round" opacity={0.9} />}
          </g>); })()}
      </g>
    );
  }
  // front: what stands between the people and the camera
  return (
    <g>
      {id === 'openDoor' && (() => { const h = P(th.hinge)[0]; return (
        <g opacity={N(th.inside) > 0 ? 1 : 0}>
          <rect x={h + 18} y={-1000} width={touch.view[1] + 400 - h - 18} height={1000} fill="#D9C7A2" />
          {[-760, -610, -460, -310, -160].map((y, i) => <path key={y} d={`M ${h + 18} ${y} L ${touch.view[1] + 400} ${y}`} stroke="#B9A47C" strokeWidth={4} opacity={0.55} strokeDasharray={`${150 + i * 20} 14`} />)}
          <rect x={h} y={-730} width={18} height={730} fill={STONE_D} stroke={INK} strokeWidth={5} />
          <Ground x0={h} x1={touch.view[1] + 400} />
        </g>); })()}
    </g>
  );
};

/* ------------------------------------------------ one whole interaction ------------------------------------------------ */
/** which people are drawn first (further from the camera), and whose arms are drawn again over the things in front */
const ORDER: Record<string, {order: string[]; armsOver?: string[]}> = {
  giveCup: {order: ['giver', 'receiver'], armsOver: ['giver', 'receiver']},
  giveJar: {order: ['giver', 'receiver'], armsOver: ['giver', 'receiver']},
  support: {order: ['weak', 'helper'], armsOver: ['weak']},
  embrace: {order: ['father', 'son'], armsOver: ['father']},
  leadBlind: {order: ['guide', 'blind']},
  liftUp: {order: ['lame', 'helper'], armsOver: ['lame', 'helper']},
  carryTwo: {order: ['back', 'front'], armsOver: ['back', 'front']},
  pullRope: {order: ['puller'], armsOver: ['puller']},
  pour: {order: ['pourer'], armsOver: ['pourer']},
  eatDrink: {order: ['eater'], armsOver: ['eater']},
  write: {order: ['scribe'], armsOver: ['scribe']},
  haulNet: {order: ['fisher'], armsOver: ['fisher']},
  row: {order: ['rower'], armsOver: ['rower']},
};

/** `renderThings` (optional): draw the things yourself (a baked physics run, a simulated net...). It is called for the
 *  three layers 'back' | 'mid' | 'front' inside the stage's own frame (rig units, feet line y = 0); return `undefined`
 *  for a layer to keep the stage's own drawing of it. */
export const TouchScene: React.FC<{touch: Touch; t: number; x: number; groundY: number; k: number; looks: Record<string, Look>; holy?: Record<string, boolean>; probeKey?: string;
  /** opt-in (2026-12-24): the drawn lap for anyone in the touch who kneels in a long robe (BodyActor `kneelSoft`) */ kneelSoft?: KneelSoft;
  renderThings?: (layer: 'back' | 'mid' | 'front', shot: ReturnType<Touch['at']>, t: number) => React.ReactNode | undefined}> = ({touch, t, x, groundY, k, looks, holy, probeKey, kneelSoft, renderThings}) => {
  const tt = Math.max(0, Math.min(touch.dur, t));
  const shot = touch.at(tt);
  const S: Stage = {ox: x, gy: groundY, k};
  const o = ORDER[touch.id] ?? {order: touch.cast, armsOver: touch.armsOver};
  const things = (layer: 'back' | 'mid' | 'front') => { const own = renderThings?.(layer, shot, tt); return own !== undefined ? own : <TouchThings touch={touch} shot={shot} t={tt} layer={layer} />; };
  const stage = `translate(${x} ${groundY}) scale(${k})`;
  const act = (who: string, armsOnly?: boolean) => shot.actors[who] && (
    <TouchActor key={who + (armsOnly ? 'a' : '')} touch={touch} who={who} a={shot.actors[who]} t={tt} S={S} look={looks[who]} holy={holy?.[who]} armsOnly={armsOnly} kneelSoft={kneelSoft} />);
  return (
    <g>
      <g transform={stage}>{things('back')}</g>
      {o.order.map((who) => act(who))}
      <g transform={stage}>{things('mid')}</g>
      {(o.armsOver ?? []).map((who) => act(who, true))}
      <g transform={stage}>{things('front')}</g>
      {probeOn() && shot.marks.map((m, i) => (
        <RigProbeMarks key={i} rid={`${probeKey ?? touch.id}.${m.who}.${m.side}`} part="contact"
          info={{touch: touch.id, who: m.who, side: m.side, name: m.name, held: m.held, seed: shot.actors[m.who].body.seed, k}} pts={{c: scr(S, m.at)}} />
      ))}
    </g>
  );
};
export {jarPoint};
