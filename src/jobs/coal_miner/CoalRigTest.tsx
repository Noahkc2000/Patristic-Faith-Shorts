// QA sheet for the coal-miner video: the new motions frozen at chosen times (frame number = time offset, so rendering
// frames 0..N shows them moving). Not part of the video.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Human} from '../rig/Human';
import {INK} from '../rig/style';
import {DAI, WEIGHER, crawlHandsKnees, holing, shovelLoad, pushTram, sooty} from './miner';
import {Act, upperToLocal} from '../engine/commands';
import {MinerPick, SafetyLamp, Shovel, Tram, CoalHeap} from './Props';

const Cell: React.FC<{x: number; y: number; label: string; children: React.ReactNode}> = ({x, y, label, children}) => (
  <g>
    <line x1={x - 170} x2={x + 170} y1={y} y2={y} stroke={INK} strokeWidth={2} opacity={0.4} />
    {children}
    <text x={x} y={y + 40} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={INK}>{label}</text>
  </g>
);

export const CoalRigTest: React.FC = () => {
  const f = useCurrentFrame(), dt = f / 30;
  const SC = 0.5;
  const crawl = crawlHandsKnees(1 + dt, DAI, {t0: 0});
  const hole = holing(1 + dt, DAI, {hits: [1.4, 2.1, 2.8, 3.5]});
  const shovA = shovelLoad(0.3 + dt, DAI, {t0: 0, tramTop: 150, pileZ: 170, tramZ: 300});
  const shovB = shovelLoad(1.14 + dt, DAI, {t0: 0, tramTop: 150, pileZ: 170, tramZ: 300});
  const push = pushTram(1 + dt, DAI, {t0: 0, tramBackY: 150});
  const fig = (act: Act, x: number, y: number, th: number, L = DAI, id = 'a') => (
    <Human look={L} id={id} x={x + (act.root?.fwd ?? 0) * SC * Math.sin(th * Math.PI / 180)} y={y} scale={SC} theta={th} pose={act.pose} expr={(act.expr as any) ?? 'content'} blink={act.blink ?? 0} />
  );
  return (
    <AbsoluteFill style={{background: '#EFE5D0'}}>
      <svg width={1080} height={1920}>
        <Cell x={180} y={480} label="Dai front">{fig({pose: {armR: {out: 0.05, down: 0.78, fwd: 0.25}, handR: 'grip'}, cues: []}, 180, 480, 0)}<SafetyLamp x={180 - 70} y={330} s={SC * 1.0} t={dt} blue={0.8} /></Cell>
        <Cell x={540} y={480} label="Dai 3/4 sooty">{fig({pose: {}, cues: []}, 540, 480, 40, sooty(DAI, 1), 'b')}</Cell>
        <Cell x={900} y={480} label="weigher">{fig({pose: {}, cues: []}, 900, 480, -30, WEIGHER, 'c')}</Cell>
        <Cell x={180} y={900} label="crawl">{fig(crawl, 100, 900, 90, DAI, 'd')}</Cell>
        <Cell x={600} y={900} label="holing (rotated)">
          <g transform={`rotate(-90 600 900)`}>
            {(() => { const pr = hole.prop!; const b = upperToLocal(DAI, hole.pose, [pr.bx, pr.by, pr.bz], 155), e = upperToLocal(DAI, hole.pose, [pr.ex, pr.ey, pr.ez], 155);
              return <Human look={DAI} id="e" x={600 - 60} y={900} scale={SC} theta={155} pose={hole.pose} expr="determined" shadow={false}
                hold={{r: () => <MinerPick butt={b} eye={e} />}} />; })()}
          </g>
        </Cell>
        {([[shovA, 90, 'f'], [shovB, 420, 'g']] as [Act, number, string][]).map(([a, x0, id]) => { const p = a.prop!;
          return <g key={id}><Tram x={x0 + 280 * SC} y={1350} s={SC} chalk="37" heap={0.6} />
            <CoalHeap x={x0 + 250 * SC} y={1350} w={150} h={40} seed="pile" />
            <Cell x={x0 + 90} y={1350} label={id === 'f' ? 'shovel scoop' : 'shovel throw'}>{fig(a, x0, 1350, 90, DAI, id)}</Cell>
            <Shovel grip={[x0 + p.gripZ * SC, 1350 + p.gripY * SC]} tip={[x0 + p.bladeZ * SC, 1350 + p.bladeY * SC]} s={SC} load={p.scoopFull} turn={p.tip} /></g>; })}
        <Tram x={830 + (push.prop!.tramZ - (push.root?.fwd ?? 0)) * 0 + 0} y={1350} s={SC} chalk="37" roll={dt * 40} />
        <Cell x={900} y={1350} label="push">{fig(push, 820, 1350, 90, DAI, 'h')}</Cell>
        <Cell x={540} y={1800} label="back + side">{fig({pose: {}, cues: []}, 380, 1800, 180, DAI, 'i')}{fig({pose: {}, cues: []}, 700, 1800, 90, DAI, 'j')}</Cell>
      </svg>
    </AbsoluteFill>
  );
};
