/* QA comp for NatureKit v2 (src/engine/NatureKit.tsx): a Jerusalem garden-tomb hillside. Left half = the OLD pieces (Tree,
   Wildflowers, flat box wall), right half = the NEW pieces (CanopyTree, FlowerMeadow, LimestoneCliff with a cut door), so a
   still shows the difference side by side. Composition: NatureKitTest (frame 0 = both, frame 60 = new only, close). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {InkBox, Stylized3DEnvironment, V3, camAt} from './Stylized3DEnvironment';
import {CanopyTree, FarRange, FlowerMeadow, LimestoneCliff} from './NatureKit';
import {C, GrassTufts, HFn, Terrain, Tree, Wildflowers, fbm, mix, sstep} from '../trinity/TrinityNature';

const ground: HFn = (x, z) => (fbm(x * 0.15, z * 0.15, 3, 3) - 0.5) * 0.4 + sstep(-4, -7, z) * 0.6;
const groundCol = (x: number, z: number, y: number, slope: number) =>
  mix(mix(C('#8C8458'), C('#A89C70'), fbm(x * 0.6, z * 0.6, 5, 3)), C('#7A7A4A'), slope * 0.6);

const Set: React.FC<{t: number}> = ({t}) => (
  <group>
    <Terrain id="nk-ground" x0={-16} x1={16} z0={-12} z1={8} res={0.2} h={ground} col={groundCol} />
    {/* OLD (left): flat box wall + sphere-lump olive + ball flowers */}
    <InkBox pos={[-5, 1.6, -6.5]} size={[8, 3.2, 1]} color="#C9BEA0" kind="painted" tex="stone" />
    <InkBox pos={[-5, 0.8, -5.99]} size={[1.0, 1.4, 0.02]} color="#0E0B08" edge={2} shadow={false} />
    <Tree pos={[-3.2, ground(-3.2, -3), -3]} s={1.3} seed={7} kind="olive" t={t} />
    <Wildflowers id="nk-old-fl" x0={-8} x1={-0.3} z0={-2} z1={4} n={260} h={ground} />
    {/* NEW (right): limestone cliff with a hewn facade + cut door, canopy olive and fig, real flowers */}
    <LimestoneCliff x0={0.2} x1={12} y0={-0.3} h={3.6} z={-6.6} seed={4} cuts={[{x: 5, w: 1.0, h: 1.4, y: 0.25, facade: 0.5}]} />
    <CanopyTree pos={[3.0, ground(3.0, -3), -3]} s={1.3} seed={7} kind="olive" t={t} />
    <CanopyTree pos={[9.0, ground(9.0, -4), -4]} s={1.1} seed={3} kind="fig" t={t} />
    <CanopyTree pos={[11.5, ground(11.5, -8.5), -8.5]} s={1.2} seed={5} kind="cypress" t={t} />
    <FlowerMeadow id="nk-new-fl" x0={0.3} x1={8} z0={-2} z1={4} n={260} h={ground} mix={{anemone: 0.55, chamomile: 0.35, mustard: 0.1}} t={t} />
    <GrassTufts id="nk-grass" x0={-8} x1={8} z0={-2} z1={4} n={220} h={ground} size={0.26} dry={0.35} />
    <FarRange z={-40} amp={7} seed={2} color="#8C8B6E" haze="#D8C9A8" hazeK={0.45} />
    <FarRange z={-60} amp={9} seed={5} color="#8C8B78" haze="#D8C9A8" hazeK={0.7} flatTop />
  </group>
);

const KEYS = [
  {t: 0, pos: [0, 2.2, 9.5] as V3, target: [0, 1.1, -3] as V3, fov: 52},
  {t: 1.6, pos: [0, 2.2, 9.5] as V3, target: [0, 1.1, -3] as V3, fov: 52},
  {t: 2.0, pos: [4.6, 1.6, 4.2] as V3, target: [4.6, 1.0, -4] as V3, fov: 44},
  {t: 4, pos: [4.2, 1.5, 3.4] as V3, target: [4.6, 1.0, -4] as V3, fov: 44},
];

export const NatureKitTest: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: '#D8C9A8'}}>
      <Stylized3DEnvironment t={t} camera={camAt(t, KEYS)} light={{keyDir: [-0.6, 0.6, 0.5], fog: ['#D8C9A8', 14, 60], bg: '#D8C9A8'}}
        set={<Set t={t} />} />
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54, color: '#fff', WebkitTextStroke: '3px #000', opacity: t < 1.8 ? 1 : 0}}>
        <span>OLD</span><span>NEW</span>
      </div>
    </AbsoluteFill>
  );
};
