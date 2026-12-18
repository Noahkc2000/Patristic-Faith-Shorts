/* QA composition for the opt-in body-motion toolkit (src/engine/motion, T1 upgrade 2026-12-18).
   Four panels, 12 s:
     A  POP vs SMOOTH — the same 5 hand keys 0.35 s apart: left = how Person's built-in `poses`/trackAt blends today (each
        blend restarts from the previous KEY → visible pops), right = `poseTrack` (inertialized: starts from where the hand IS).
        The graph under them plots the right hand's x for both; the red curve has the corners.
     B  GESTURES ON WORDS — `gesturePlan/gestureAt`: prep → stroke (apex on the stressed word) → hold → retract, chained when
        close; the stressed word lights up when the apex lands. Green cross = centre of mass (`rigCOM`) over the feet.
     C  DISTANCE-MATCHED WALK — `planWalk/walkAt` + `legToFoot`: a side-view leg skeleton that accelerates, walks and stops with
        its feet together; footprints are drawn where each foot planted — they never slide.
     D  CROWD — `crowdAt`: 5 listeners with their own breathing/sway/glances; a startle at 7.0 s spreads from the left.
   Register (one line in src/Root.tsx, not done here because Root.tsx is shared):
     <Composition id="MotionUpgradeTest" component={MotionUpgradeTest} durationInFrames={360} fps={30} width={1080} height={1920} />
   Then: npx remotion render MotionUpgradeTest out/mut.mp4 && python3 tools/qa_motion.py out/mut.mp4 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person} from '../../characters/Person';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE} from '../../lore/loreCast';
import {poseTrack} from './Inertialize';
import {gesturePlan, gestureAt, type GestureCue} from './Gesture';
import {planWalk, walkAt, legToFoot} from './Gait';
import {crowdAt} from './Crowd';
import {rigCOM} from './Balance';

type V = [number, number];
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as V, eyeTurn: 'physical' as const};
const MONO = 'Montserrat, Arial';
const FPS = 30;

// ---------- A: pop vs smooth ----------
const KEYS: [number, V][] = [[0, [104, -218]], [1.0, [176, -300]], [1.35, [168, -262]], [1.7, [190, -330]], [2.05, [176, -276]], [3.2, [104, -218]]];
const loopA = (t: number) => t % 4.5;
/** today's Person behaviour (trackAt): each blend starts from the previous KEY's value, not from where the hand is */
function naive(t: number): V {
  let i = 0;
  while (i + 1 < KEYS.length && KEYS[i + 1][0] <= t) i++;
  if (i === 0) return KEYS[0][1];
  const [at, to] = KEYS[i], from = KEYS[i - 1][1];
  const u = Math.min(1, (t - at) / 0.6), e = u * u * (3 - 2 * u);
  return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
}
const smoothA = (t: number): V => poseTrack(KEYS, t, {blend: 0.6});

// ---------- B: gestures on words ----------
const WORDS = [
  {w: 'Who', s: 0.6}, {w: 'is', s: 0.8}, {w: 'my', s: 0.95}, {w: 'NEIGHBOUR?', s: 1.15},
  {w: 'Not', s: 3.0}, {w: 'the', s: 3.2}, {w: 'PRIEST.', s: 3.4}, {w: 'Not', s: 4.4}, {w: 'the', s: 4.55}, {w: 'LEVITE.', s: 4.75},
  {w: 'THIS', s: 6.6}, {w: 'man.', s: 6.95}, {w: 'Go', s: 9.0}, {w: 'and', s: 9.2}, {w: 'DO', s: 9.4}, {w: 'likewise.', s: 9.6},
];
const CUES: GestureCue[] = [
  {kind: 'shrug', at: 1.15}, {kind: 'count', at: 3.4}, {kind: 'cut', at: 4.75},
  {kind: 'point', at: 6.6, target: [215, -360]}, {kind: 'offer', at: 9.4},
];
const PLAN_B = gesturePlan(CUES);

// ---------- C: walk ----------
const WALK = planWalk({t0: 0.6, x0: 0, x1: 1100, style: 'normal'});

const Panel: React.FC<{x: number; y: number; title: string; sub: string; children: React.ReactNode}> = ({x, y, title, sub, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={6} y={6} width={528} height={948} rx={18} fill="#EFE6D2" stroke="#1B1611" strokeWidth={3} />
    <text x={24} y={52} fontFamily={MONO} fontWeight={800} fontSize={30} fill="#1B1611">{title}</text>
    <text x={24} y={84} fontFamily={MONO} fontSize={20} fill="#5A4A38">{sub}</text>
    {children}
  </g>
);

export const MotionUpgradeTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  // A
  const ta = loopA(t), hn = naive(ta), hs = smoothA(ta);
  const graph = (fn: (t: number) => V, col: string) => {
    let d = '';
    for (let k = 0; k <= 135; k++) { const tt = k / 30, v = fn(tt); d += `${k ? 'L' : 'M'} ${30 + k * 3.55} ${870 - (v[0] - 100) * 1.4}`; }
    return <path d={d} fill="none" stroke={col} strokeWidth={4} />;
  };
  // B
  const g = gestureAt(PLAN_B, t);
  const com = rigCOM({hands: g.hands, roundShoulders: true}).com;
  // C
  const tw = t % 7.5, wf = walkAt(WALK, tw), wsx = 0.55, wx0 = 90;
  const hipY = 760 - (236 - wf.hipBob) * wsx * 1.0;
  const leg = (foot: typeof wf.l, side: number) => {
    const hip: V = [0, 0];
    const ankle: V = [(foot.fwd) , 236 - 10 - foot.lift];
    const L = legToFoot(hip, ankle, {footPitch: foot.pitch});
    return {L, side};
  };
  const legs = [leg(wf.l, -1), leg(wf.r, 1)];
  // footprints: every planted position up to now
  const prints: {x: number; side: number}[] = [];
  for (let k = 0; k <= Math.floor(tw * FPS); k += 3) {
    const w = walkAt(WALK, k / FPS);
    for (const [ft, side] of [[w.l, -1], [w.r, 1]] as const) if (ft.planted && !prints.some((p) => Math.abs(p.x - ft.world) < 6 && p.side === side)) prints.push({x: ft.world, side});
  }
  const camX = Math.max(0, wf.x * wsx - 220);

  return (
    <AbsoluteFill style={{background: '#D9CDB3'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {/* A */}
          <Panel x={0} y={0} title="A · POP vs SMOOTH" sub="keys 0.35 s apart · left today · right poseTrack">
            <Person look={SCRIBE} t={t} x={140} y={650} scale={0.5} seed={3} expression="peaceful" hands={{l: [-104, -218], r: hn}} elbowsAtSides roundShoulders handShape={{r: 'open'}} />
            <Person look={SCRIBE} t={t} x={400} y={650} scale={0.5} seed={4} expression="peaceful" hands={{l: [-104, -218], r: hs}} elbowsAtSides roundShoulders handShape={{r: 'open'}} />
            <text x={90} y={690} fontFamily={MONO} fontSize={22} fill="#9E2B22" fontWeight={800}>TODAY</text>
            <text x={330} y={690} fontFamily={MONO} fontSize={22} fill="#1F6B3A" fontWeight={800}>INERTIALIZED</text>
            <rect x={24} y={720} width={492} height={200} fill="#F7F1E3" stroke="#B9A98C" />
            {graph(naive, '#9E2B22')}
            {graph(smoothA, '#1F6B3A')}
            <line x1={30 + ta * 30 * 3.55} x2={30 + ta * 30 * 3.55} y1={725} y2={915} stroke="#1B1611" strokeWidth={2} />
            <text x={30} y={944} fontFamily={MONO} fontSize={18} fill="#5A4A38">right-hand x over 4.5 s (corners = pops)</text>
          </Panel>
          {/* B */}
          <Panel x={540} y={0} title="B · GESTURES ON WORDS" sub="apex on the stressed word · chained">
            <g transform={`rotate(${g.lean} 270 700)`}>
              <Person look={FISHERMAN} t={t} x={270} y={700} scale={0.62} seed={7} expression="peaceful" talking={WORDS.some((w) => t >= w.s && t < w.s + 0.3)}
                hands={g.hands} handShape={g.handShape} palmOut={g.palmOut} headOffset={g.headOffset} elbowsAtSides roundShoulders />
            </g>
            <line x1={270 - 60} x2={270 + 60} y1={712} y2={712} stroke="#5A4A38" strokeWidth={6} />
            <path d={`M ${270 + com[0] * 0.62 - 10} 712 l 20 0 M ${270 + com[0] * 0.62} 702 l 0 20`} stroke="#1F6B3A" strokeWidth={4} />
            <text x={270} y={790} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={34} fill="#1B1611">
              {WORDS.filter((w) => t >= w.s - 0.05 && t < w.s + 0.9).slice(-3).map((w, i) => (
                <tspan key={i} fill={/[A-Z]{2,}/.test(w.w) && t >= w.s + 0.06 ? '#C9A227' : '#1B1611'}>{w.w + ' '}</tspan>))}
            </text>
            <text x={270} y={850} textAnchor="middle" fontFamily={MONO} fontSize={24} fill="#5A4A38">{g.active ?? 'rest'}</text>
          </Panel>
          {/* C */}
          <Panel x={0} y={960} title="C · DISTANCE-MATCHED WALK" sub="start → walk → stop, feet together; prints never slide">
            <clipPath id="mutC"><rect x={8} y={100} width={524} height={850} /></clipPath>
            <g clipPath="url(#mutC)"><g transform={`translate(${wx0 - camX} 0)`}>
              <line x1={-200} x2={1200} y1={760} y2={760} stroke="#5A4A38" strokeWidth={4} />
              {prints.map((p, i) => <ellipse key={i} cx={p.x * wsx + 10} cy={762} rx={12} ry={4} fill={p.side < 0 ? '#1F3A93' : '#9E2B22'} opacity={0.55} />)}
              <g transform={`translate(${wf.x * wsx} ${hipY}) scale(${wsx})`}>
                {legs.map(({L, side}, i) => (
                  <g key={i} opacity={side < 0 ? 0.55 : 1}>
                    <path d={`M 0 0 L ${L.knee[0]} ${L.knee[1]} L ${L.ankle[0]} ${L.ankle[1]}`} stroke={side < 0 ? '#1F3A93' : '#9E2B22'} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={`M ${L.heel[0]} ${L.heel[1]} L ${L.toe[0]} ${L.toe[1]}`} stroke="#1B1611" strokeWidth={16} strokeLinecap="round" />
                  </g>
                ))}
                <g transform={`rotate(${wf.lean})`}>
                  <line x1={0} y1={0} x2={0} y2={-300} stroke="#1B1611" strokeWidth={26} strokeLinecap="round" />
                  <circle cx={8} cy={-370} r={60} fill="#C99A6E" stroke="#1B1611" strokeWidth={8} />
                  <line x1={0} y1={-270} x2={wf.armR * 3} y2={-110} stroke="#9E2B22" strokeWidth={16} strokeLinecap="round" />
                  <line x1={0} y1={-270} x2={wf.armL * 3} y2={-110} stroke="#1F3A93" strokeWidth={16} strokeLinecap="round" opacity={0.55} />
                </g>
              </g>
            </g></g>
            <text x={24} y={860} fontFamily={MONO} fontSize={22} fill="#1B1611">{`speed k ${wf.k.toFixed(2)}  ·  ${wf.walking ? 'walking' : 'standing'}`}</text>
          </Panel>
          {/* D */}
          <Panel x={540} y={960} title="D · CROWD" sub="own rhythms · glances · startle spreads at 7 s">
            {[0, 1, 2, 3, 4].map((i) => {
              const px = 75 + i * 92, py = 640 + (i % 2) * 70;
              const c = crowdAt(i, t, {seed: 5, pos: [px, py], speakerLook: 0.6, reactions: [{at: 7, origin: [-200, 640], kind: 'startle'}]});
              const look = [GALILEAN_WOMAN, FISHERMAN, SCRIBE, GALILEAN_WOMAN, FISHERMAN][i];
              return (
                <g key={i} transform={`rotate(${c.lean} ${px + c.dx * 0.4} ${py})`}>
                  <Person look={look} t={t} x={px + c.dx * 0.4} y={py + c.dy * 0.4} scale={0.36} seed={20 + i} expression={c.reacting > 0.3 ? 'surprised' : 'peaceful'}
                    lookX={c.lookX} lookY={c.lookY} tilt={c.tilt} headOffset={c.headOffset} turn={c.lookX * 0.5} turnMode="threeQuarter" roundShoulders />
                </g>
              );
            })}
            <text x={24} y={900} fontFamily={MONO} fontSize={22} fill="#1B1611">{t >= 7 && t < 9 ? 'STARTLE (spreads ~0.15–0.6 s)' : ''}</text>
          </Panel>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
