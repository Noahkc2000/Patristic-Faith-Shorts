/* Demo of the stylized crisp-edged 3D environment (src/engine/Stylized3DEnvironment.tsx): Solomon's Porch, the temple's
   colonnade where Jesus walked (John 10:23) — matte limestone columns with ink edges, an architrave, an inner arcade, steps,
   flat-roofed houses and low hills fading into the fog; Christ and Peter (2D ActingPerson rigs) stand on the 3D floor with
   floor shadows; the camera orbits and pushes in; a near column passes in front of them. Composition: Stylized3DDemo. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ActingPerson} from './FacialActingController';
import {CHRIST} from '../characters/cast';
import {PETER_ICON} from '../lore/loreCast';
import {Arch, Column, Hills, InkBox, Steps, Stylized3DEnvironment, V3, camAt, orbit} from './Stylized3DEnvironment';

const STONE = '#D8C8A2', STONE_D = '#BFAF8A', FLOOR = '#C2B08A', HOUSE = '#C9B48C';
const FOCUS: V3 = [0, 1.25, -1.2];
const KEYS = [
  {t: 0, pos: orbit(FOCUS, 9.5, 24, 1.5), target: [0, 1.6, -2.2] as V3, fov: 42},
  {t: 3.2, pos: orbit(FOCUS, 7.6, 6, 1.0), target: [0.1, 1.45, -1.8] as V3, fov: 40},
  {t: 6, pos: orbit(FOCUS, 5.4, -10, 0.5), target: [-0.15, 1.45, -1.2] as V3, fov: 40},
];

export const PorchSet: React.FC = () => (
  <group>
    {/* paved court */}
    <InkBox pos={[0, -0.1, -6]} size={[40, 0.2, 40]} color={FLOOR} edge={2} shadow={false} />
    {[-6, -3, 0, 3, 6].map((x) => <InkBox key={x} pos={[x, 0.005, -4]} size={[0.04, 0.01, 18]} color="#A8966E" edge={1} shadow={false} />)}
    {/* the colonnade: two rows of columns carrying an architrave and a roof slab */}
    {[-3.6, -6.6].map((z) => [-7.5, -5, -2.5, 0, 2.5, 5, 7.5].map((x) => <Column key={`${x}${z}`} pos={[x, 0, z]} h={4.2} color={STONE} />))}
    {[-3.6, -6.6].map((z) => <InkBox key={z} pos={[0, 4.42, z]} size={[17, 0.44, 0.8]} color={STONE_D} />)}
    {[-7.5, -5, -2.5, 0, 2.5, 5, 7.5].map((x) => <InkBox key={x} pos={[x, 4.74, -5.1]} size={[0.3, 0.2, 3.8]} color={STONE} />)}
    {/* the inner wall with an arcade */}
    <InkBox pos={[0, 2.6, -8.2]} size={[18, 5.2, 0.6]} color="#C7B48E" />
    {[-5, 0, 5].map((x) => <Arch key={x} pos={[x, 2.6, -7.85]} span={2.6} depth={0.2} band={0.32} color={STONE} />)}
    {[-5, 0, 5].map((x) => <InkBox key={x} pos={[x, 1.3, -7.88]} size={[2.6, 2.6, 0.06]} color="#5E4C38" edge={2} shadow={false} />)}
    {/* steps up to the court on the left */}
    <Steps pos={[-6.5, 0, 1.2]} n={4} width={4} color={STONE_D} />
    {/* the city beyond: flat-roofed houses with parapets */}
    {[[-9, -14, 3, 3.2], [-4.5, -16, 3.6, 4.4], [1.5, -15, 3.2, 3.4], [6.5, -17, 4, 5], [11, -14.5, 3, 3]].map(([x, z, w, h], i) => (
      <group key={i}>
        <InkBox pos={[x, h / 2, z]} size={[w, h, 3]} color={HOUSE} edge={2} />
        <InkBox pos={[x, h + 0.12, z]} size={[w + 0.15, 0.24, 3.15]} color={STONE_D} edge={2} />
        <InkBox pos={[x - w * 0.2, h * 0.45, z + 1.52]} size={[0.5, 0.9, 0.02]} color="#4A3A2A" edge={1} shadow={false} />
      </group>
    ))}
    <Hills pos={[0, 0, -28]} w={80} d={16} amp={3.8} color="#8A8660" seed={3} />
  </group>
);

/** The porch shot at time t (exported so the loop-back can draw its exact frame-1 picture). */
export const PorchShot: React.FC<{t: number}> = ({t}) => {
  return (
    <AbsoluteFill style={{background: '#D8C4A2'}}>
      <Stylized3DEnvironment t={t} camera={camAt(t, KEYS)}
        light={{keyDir: [-0.6, 0.55, 0.5], fog: ['#D8C4A2', 12, 35], bg: '#D8C4A2'}}
        set={<PorchSet />}
        foreground={<Column pos={[0.15, 0, 2.0]} h={4.2} color={STONE} />}
        characters={[
          {id: 'peter', pos: [-0.9, 0, -0.7], render: (p) => <ActingPerson {...p} look={PETER_ICON} t={t} seed={204} acting={[[-1, 'neutral'], [2.2, 'awe', 0.6]]} aim={[0.5, -0.1]} />},
          {id: 'christ', pos: [0.7, 0, -1.4], render: (p) => <ActingPerson {...p} look={CHRIST} t={t} seed={61} holy flip acting={[[-1, 'calm']]} aim={[0.5, 0]} />},
        ]} />
    </AbsoluteFill>
  );
};

export const Stylized3DDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <PorchShot t={frame / fps} />;
};
