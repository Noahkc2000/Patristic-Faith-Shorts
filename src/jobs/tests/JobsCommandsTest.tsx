// JOBS CHANNEL — animation-commands test (skill: animation-commands). Four work beats built ONLY from commands, so every
// command is proven in motion: /swing-heavy-tool + /cam-macro-hands → /cam-whip-cut → /climb-ladder + /cam-dolly-tension
// → /walk-heavy (crate, heavy) → /operate-lever-valve + /flinch-hazard (steam). Plus JobsCommandSheet: a still of the
// other commands' key poses. Stand-in sets only (flat blocks): this tests bodies, tools and cameras, not backgrounds.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Human, Look} from '../rig/Human';
import {TOMO} from '../rig/cast';
import {INK} from '../rig/style';
import {blink as blinkAt, microIdle} from '../../utils/organicPhysics';
import {
  Act, combine, swingHeavyTool, haftPoints, climbLadder, walkHeavy, operateLeverValve, flinchHazard, exhaustedSlump,
  precisionCraft, crawlTight, braceImpact, pourMolten, haulLoad, coughingFit, camMacroHands, camWhipCut, camDollyTension,
  camTransform, Cam, withShift, shiftProgression, handheld, LADDER_HALF,
} from '../engine/commands';
import {HaftTool, Ladder, ValveWheel, Crate, ImpactBurst, SteamJet} from '../engine/WorkProps';
import {humanSkeleton} from '../rig/Human';

const FPS = 30;
export const JOBS_COMMANDS_FRAMES = 360;
const SC = 1.3, GROUND = 1500;

const idleOf = (t: number, seed: string): Act => { const i = microIdle(t, seed); return {pose: {breath: i.breath * 0.5 + 0.5, headTilt: i.headTiltDeg * 0.5}, cues: []}; };
const Figure: React.FC<{L: Look; act: Act; x: number; y: number; theta: number; t: number; id: string; hold?: React.ComponentProps<typeof Human>['hold']}> = ({L, act, x, y, theta, t, id, hold}) => (
  <Human look={L} id={id} x={x} y={y} scale={SC} theta={theta} pose={act.pose} expr={(act.expr as any) ?? 'content'}
    blink={Math.max(act.blink ?? 0, blinkAt(t, id))} hold={hold} />
);

/* ---------------- shot 1: quarry — sledge on a stone block ---------------- */
const HITS = [1.15, 2.35];
const swingAct = (t: number) => combine(idleOf(t, 'q'), swingHeavyTool(t, TOMO, {hits: HITS, tool: 'sledge'}));
const TH1 = 72, X1 = 400;
const headAt = (t: number) => { const a = swingAct(t); const {head} = haftPoints(TOMO, a, TH1); return [X1 + head[0] * SC, GROUND + head[1] * SC] as [number, number]; };
const IMPACT = headAt(HITS[0]);
const Quarry: React.FC<{t: number}> = ({t}) => {
  const act = swingAct(t), {butt, head} = haftPoints(TOMO, act, TH1);
  const S = humanSkeleton(TOMO);
  const blockTop = IMPACT[1] + 22, bx = IMPACT[0] - 40;
  return (
    <g>
      <rect x={-400} y={300} width={1900} height={1300} fill="#C9B79A" />
      <path d="M-400 900 L120 760 L420 840 L760 700 L1500 820 L1500 1300 L-400 1300Z" fill="#B7A385" stroke={INK} strokeWidth={4} />
      <rect x={-400} y={GROUND - 6} width={1900} height={600} fill="#A3906F" />
      <ellipse cx={bx + 150} cy={GROUND + 4} rx={190} ry={18} fill="#1A120C" opacity={0.2} />
      <rect x={bx} y={blockTop} width={300} height={GROUND - blockTop} rx={10} fill="#BDB2A0" stroke={INK} strokeWidth={5} />
      <path d={`M${bx + 30} ${blockTop + 40}h120M${bx + 170} ${blockTop + 90}h100`} stroke="#9C9282" strokeWidth={4} />
      <Figure L={TOMO} act={act} x={X1} y={GROUND} theta={TH1} t={t} id="q" hold={{r: () => <HaftTool butt={butt} head={head} kind="sledge" hand={S.handLen} />}} />
      {HITS.map((h) => <ImpactBurst key={h} t={t} at={h} x={IMPACT[0] + 30} y={blockTop} seed={`c${h}`} />)}
    </g>
  );
};

/* ---------------- shot 2: building site — ladder climb, seen from behind ---------------- */
const CL0 = 3.25;
const Ladderside: React.FC<{t: number}> = ({t}) => {
  const act = combine(idleOf(t, 'l'), climbLadder(t, TOMO, {t0: CL0, rate: 0.95}));
  const S = humanSkeleton(TOMO), up = act.root?.up ?? 0;
  return (
    <g>
      <rect x={-400} y={-900} width={1900} height={2500} fill="#B9705A" />
      {Array.from({length: 46}, (_, r) => <path key={r} d={`M-400 ${GROUND - r * 52}H1500`} stroke="#9A5846" strokeWidth={3} />)}
      {Array.from({length: 46}, (_, r) => Array.from({length: 9}, (_, c) => <path key={`${r}-${c}`} d={`M${-400 + c * 240 + (r % 2) * 120} ${GROUND - r * 52}v-52`} stroke="#9A5846" strokeWidth={3} />))}
      <rect x={-400} y={GROUND - 6} width={1900} height={600} fill="#8E8A80" />
      <Ladder x={540} groundY={GROUND} half={S.sw * LADDER_HALF} gap={act.prop!.rungGap} rungs={22} scale={SC} />
      <Figure L={TOMO} act={act} x={540} y={GROUND - up * SC} theta={180} t={t} id="l" />
    </g>
  );
};

/* ---------------- shot 3: warehouse — carrying a heavy crate ---------------- */
const W0 = 6.0, WSTOP = 8.35;
const Warehouse: React.FC<{t: number; L: Look}> = ({t, L}) => {
  const act = combine(idleOf(t, 'w'), walkHeavy(t, L, {t0: W0, tStop: WSTOP, load: 'heavy', carry: 'twoHands', speed: 140}));
  const x = 170 + (act.root?.fwd ?? 0) * SC * Math.sin(72 * Math.PI / 180);
  const S = humanSkeleton(L);
  return (
    <g>
      <rect x={-400} y={300} width={1900} height={1300} fill="#C9B796" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 380} y={620} width={300} height={880} fill="#B09C7B" stroke={INK} strokeWidth={4} opacity={0.55} />)}
      <rect x={-400} y={GROUND - 6} width={1900} height={600} fill="#A99677" />
      <Figure L={L} act={act} x={x} y={GROUND} theta={72} t={t} id="w" hold={{r: (h) => <Crate x={h.x + S.handLen * 0.6} y={h.y - S.handLen * 0.85} w={S.handLen * 2.5} h={S.handLen * 1.9} />}} />
    </g>
  );
};

/* ---------------- shot 4: boiler room — stuck valve, then a steam leak ---------------- */
const V0 = 9.15, STEAM = 11.0;
const TH4 = 62, X4 = 380;
const Boiler: React.FC<{t: number}> = ({t}) => {
  const valve = operateLeverValve(t, TOMO, {kind: 'wheel', t0: V0, pulls: 3, period: 0.6});
  const act = combine(idleOf(t, 'b'), valve, flinchHazard(t, TOMO, {at: STEAM, side: 'l'}));
  const p = valve.prop!;
  // the valve is REAL plumbing: wheel → stem → valve body on a vertical riser pipe (flanged), all fixed in the world
  const sinT = Math.sin(TH4 * Math.PI / 180);
  const wx = X4 + p.cz * sinT * SC, wy = GROUND + p.cy * SC;
  const bx = wx + p.r * 1.1 * sinT * SC, pw = 44;
  const flY = wy - 250;
  return (
    <g>
      <rect x={-400} y={300} width={1900} height={1300} fill="#6F7A78" />
      <rect x={-400} y={560} width={1900} height={50} fill="#5E6866" stroke={INK} strokeWidth={3.5} />
      <rect x={-400} y={GROUND - 6} width={1900} height={600} fill="#555B5A" />
      <rect x={bx - pw / 2} y={300} width={pw} height={GROUND - 300} fill="#8B6F55" stroke={INK} strokeWidth={3.5} />
      {[flY, wy + 170].map((fy) => <rect key={fy} x={bx - pw * 0.85} y={fy - 12} width={pw * 1.7} height={24} rx={4} fill="#7A6049" stroke={INK} strokeWidth={3.5} />)}
      <rect x={bx - pw * 0.95} y={wy - 46} width={pw * 1.9} height={92} rx={22} fill="#6D747B" stroke={INK} strokeWidth={3.5} />
      <Figure L={TOMO} act={act} x={X4} y={GROUND} theta={TH4} t={t} id="b" hold={{l: () => <ValveWheel cy={p.cy} cz={p.cz} r={p.r} theta={TH4} angle={p.wheelAngle} />}} />
      <SteamJet t={t} from={STEAM} x={bx - pw * 0.85} y={flY} dir={[-1, -0.42]} scale={1.3} id="leak" />
    </g>
  );
};

export const JobsCommandsTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const wide: Cam = {x: 540, y: 1150, zoom: 1};
  let body: React.ReactNode, cam: Cam = wide, blur = 0;
  if (t < 3.15) {
    const c1 = t < 2.05 ? {...wide, ...(() => { const h = handheld(t, 'q', 1); return {x: 540 + h.dx, y: 1150 + h.dy}; })()} : camMacroHands(t, {t0: 2.05, from: wide, target: [IMPACT[0] - 60, IMPACT[1] - 120], zoom: 1.75});
    const w = camWhipCut(t, {at: 3.0, a: c1, b: {x: 540, y: 1300, zoom: 1.15}});
    cam = w.cam; blur = Math.max(w.blur, (w.shot === 'a' ? c1.blur : 0) ?? 0);
    body = w.shot === 'a' ? <Quarry t={t} /> : <Ladderside t={t} />;
  } else if (t < 6) {
    cam = camDollyTension(t, {t0: 3.15, dur: 2.85, from: {x: 540, y: 1300, zoom: 1.15}, to: {x: 540, y: 760, zoom: 1.3}});
    body = <Ladderside t={t} />;
  } else if (t < 9) {
    const L = withShift(TOMO, 0.8);
    const act = walkHeavy(t, L, {t0: W0, tStop: WSTOP, load: 'heavy', carry: 'twoHands', speed: 140});
    const x = 170 + (act.root?.fwd ?? 0) * SC * Math.sin(72 * Math.PI / 180);
    const h = handheld(t, 'w', 1.2);
    cam = {x: Math.min(700, Math.max(420, x + 120)) + h.dx, y: 1180 + h.dy, zoom: 1.05 + 0.02 * (t - 6), rot: h.dr};
    body = <Warehouse t={t} L={L} />;
  } else {
    cam = camDollyTension(t, {t0: 9, dur: 2.2, from: {x: 540, y: 1180, zoom: 1.05}, to: {x: 540, y: 1000, zoom: 1.22}});
    body = <Boiler t={t} />;
  }
  return (
    <AbsoluteFill style={{background: '#E8DCC4'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs><filter id="whip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${blur / 3} 0`} /></filter></defs>
        <g transform={camTransform(cam)} filter={blur > 1 ? 'url(#whip)' : undefined}>{body}</g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- still sheet: the other commands' key poses (props: none) ---------------- */
export const JobsCommandSheet: React.FC = () => {
  const L = TOMO;
  const cells: [string, Act, number][] = [
    ['/exhausted-slump (knees)', exhaustedSlump(3, L, {at: 0, variant: 'handsOnKnees'}), 60],
    ['/exhausted-slump', exhaustedSlump(3, L, {at: 0}), 20],
    ['/crawl-tight', crawlTight(1.3, L, {t0: 0}), -75],
    ['/precision-craft', precisionCraft(1.1, L, {t0: 0, kind: 'sew'}), 40],
    ['/brace-impact', braceImpact(1.0, L, {at: 1.0}), 60],
    ['/pour-molten-liquid', pourMolten(2.2, L, {t0: 0}), 55],
    ['/haul-load pull', haulLoad(1.0, L, {mode: 'pull', t0: 0}), 72],
    ['/haul-load push', haulLoad(1.0, L, {mode: 'push', t0: 0}), 72],
    ['coughingFit', coughingFit(0.06, {at: 0}), 30],
  ];
  return (
    <AbsoluteFill style={{background: '#EFE5D0'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {cells.map(([name, act, th], i) => {
          const cx = 180 + (i % 3) * 360, gy = 560 + Math.floor(i / 3) * 600;
          return (
            <g key={name}>
              <Human look={withShift(L, (i % 3) / 2)} id={`s${i}`} x={cx} y={gy} scale={0.68} theta={th} pose={act.pose} expr={(act.expr as any) ?? 'content'} blink={act.blink ?? 0} />
              <text x={cx} y={gy + 50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK}>{name}</text>
            </g>
          );
        })}
        <text x={540} y={1880} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK} opacity={0.5}>clothes grime: /shift-progression 0 · 0.5 · 1 (columns) — {JSON.stringify(shiftProgression(1).tempo)} tempo at k = 1</text>
      </svg>
    </AbsoluteFill>
  );
};
