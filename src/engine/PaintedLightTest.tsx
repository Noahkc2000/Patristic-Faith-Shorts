/* QA comp for the Painted Light kit (painted-light skill, 2026-12-09): ONE courtyard set (1st-century Judean house court:
   limestone ashlar wall with an arch, mud-plaster house with a flat roof, two columns, steps, Blender-baked props, hills
   beyond) shown in 4 lights — dawn, noon, golden hour, night — each BEFORE (the plain matte/toon look we had) and AFTER
   (painted material + gradient fog + matching 2D sky + character form light). 8 segments of 20 frames:
     0 dawn before · 1 dawn after · 2 noon before · 3 noon after · 4 golden before · 5 golden after · 6 night before · 7 night after
   Stills: GL=swangle node tools/stills.mjs PaintedLightTest out/<dir> 10,30,50,70,90,110,130,150 1 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arch, Column, Hills, InkBox, Steps, Stylized3DEnvironment, SurfaceKind, V3, camAt, orbit} from './Stylized3DEnvironment';
import {ContactAO, PaintedPresetName, PaintedSky, PaintedWorld, paintedCharLight, paintedRig} from './PaintedLight';
import {GLTFProp} from './GLTFProp';
import {CharacterRig} from './CharacterRig';
import {PETER_ICON} from '../lore/loreCast';
import type {BrushKind} from './paintedTextures';

const STONE = '#D6C49C', STONE_D = '#BBA780', MUD = '#C4A57E', FLOOR = '#C8B48C', WOOD = '#6A4A2E', GRASS = '#8E8C5A';
const FOCUS: V3 = [0, 1.2, -1.2];

const CourtSet: React.FC<{kind: SurfaceKind}> = ({kind}) => {
  const painted = kind === 'painted';
  const tx = (k: BrushKind) => (painted ? k : undefined);
  return (
    <group>
      {/* flagstone court */}
      <InkBox pos={[0, -0.1, -6]} size={[34, 0.2, 34]} color={FLOOR} edge={2} shadow={false} kind={kind} tex={tx('stone')} />
      {/* back wall of dressed limestone with an arch and a dark doorway */}
      <InkBox pos={[0.6, 2.1, -5.4]} size={[11, 4.2, 0.7]} color={STONE} kind={kind} tex={tx('stone')} />
      <Arch pos={[1.4, 2.2, -5.0]} span={1.9} depth={0.2} band={0.3} color={STONE_D} kind={kind} tex={tx('stone')} />
      <InkBox pos={[1.4, 1.1, -5.03]} size={[1.9, 2.2, 0.06]} color="#3E2E22" edge={2} shadow={false} />
      <InkBox pos={[0.6, 4.3, -5.4]} size={[11.3, 0.22, 0.9]} color={STONE_D} kind={kind} tex={tx('stone')} />
      {/* mud-plaster house on the left with a flat roof on beams */}
      <InkBox pos={[-4.6, 1.6, -2.4]} size={[0.6, 3.2, 6.6]} color={MUD} kind={kind} tex={tx('mud')} />
      <InkBox pos={[-4.1, 3.28, -2.4]} size={[1.7, 0.16, 6.9]} color="#A68A64" kind={kind} tex={tx('mud')} />
      {[-4.8, -3.6, -2.4, -1.2, 0].map((z) => <InkBox key={z} pos={[-3.25, 3.16, z]} size={[0.5, 0.12, 0.14]} color={WOOD} edge={2} kind={kind} tex={tx('wood')} />)}
      <InkBox pos={[-4.27, 1.0, -0.6]} size={[0.06, 1.9, 0.9]} color="#4A3626" edge={2} shadow={false} kind={kind} tex={tx('wood')} />
      {/* columns of the court */}
      <Column pos={[3.2, 0, -3.0]} h={3.6} r={0.24} color={STONE} kind={kind} tex={tx('stone')} />
      <Column pos={[4.6, 0, -4.4]} h={3.6} r={0.24} color={STONE} kind={kind} tex={tx('stone')} />
      {/* steps up to the right */}
      <Steps pos={[4.2, 0, 0.6]} n={3} width={2.6} color={STONE_D} kind={kind} tex={tx('stone')} />
      {/* props (Blender-baked hero props in the painted version; simple blocks in the old version) */}
      {painted ? (
        <>
          <GLTFProp src="props/small_wooden_table_01.glb" pos={[-2.2, 0, -2.0]} rotY={0.3} height={0.72} tex="wood" />
          <ContactAO pos={[-2.2, 0, -2.0]} size={[1.0, 0.7]} rotY={0.3} />
          <GLTFProp src="props/ceramic_pot.glb" pos={[-2.2, 0.72, -2.0]} height={0.3} color="#A8714A" vivid />
          <GLTFProp src="props/jug_01.glb" pos={[2.1, 0, -4.4]} height={0.62} color="#B57A52" />
          <ContactAO pos={[2.1, 0, -4.4]} size={[0.42, 0.42]} />
          <GLTFProp src="props/wooden_bucket_01.glb" pos={[2.65, 0, -4.1]} height={0.4} />
          <ContactAO pos={[2.65, 0, -4.1]} size={[0.38, 0.38]} />
          <GLTFProp src="props/wicker_basket_01.glb" pos={[-3.4, 0, -4.6]} height={0.42} color="#9A7A4A" />
          <ContactAO pos={[-3.4, 0, -4.6]} size={[0.6, 0.5]} />
          <GLTFProp src="props/rock_09.glb" pos={[5.6, 0, -1.6]} height={0.5} color="#A89C84" tex="rock" />
          <GLTFProp src="props/stone_01.glb" pos={[-1.0, 0, 1.4]} height={0.18} color="#B0A488" />
        </>
      ) : (
        <>
          <InkBox pos={[-2.2, 0.36, -2.0]} size={[1.0, 0.72, 0.7]} color={WOOD} kind={kind} />
          <InkBox pos={[2.1, 0.31, -4.4]} size={[0.4, 0.62, 0.4]} color="#B57A52" kind={kind} />
          <InkBox pos={[-3.4, 0.21, -4.6]} size={[0.6, 0.42, 0.5]} color="#9A7A4A" kind={kind} />
        </>
      )}
      {/* the village and hills beyond */}
      {[[-6, -13, 3, 3], [-1.5, -15, 3.4, 4], [4, -14, 3, 3.2], [9, -16, 3.6, 4.4]].map(([x, z, w, h], i) => (
        <group key={i}>
          <InkBox pos={[x, h / 2, z]} size={[w, h, 3]} color={MUD} edge={2} kind={kind} tex={tx('mud')} />
          <InkBox pos={[x, h + 0.1, z]} size={[w + 0.15, 0.2, 3.15]} color="#A68A64" edge={2} kind={kind} tex={tx('mud')} />
        </group>
      ))}
      <Hills pos={[0, 0, -30]} w={90} d={18} amp={4.2} color={GRASS} seed={5} kind={painted ? 'painted' : 'toon'} tex={tx('grass')} />
    </group>
  );
};

const KEYS = [
  {t: 0, pos: orbit(FOCUS, 9.4, 24, 0.9), target: [0.3, 1.9, -3.2] as V3, fov: 50},
  {t: 0.7, pos: orbit(FOCUS, 9.0, 21, 0.85), target: [0.3, 1.85, -3.1] as V3, fov: 49},
];
const SEGMENTS: PaintedPresetName[] = ['dawn', 'noon', 'golden', 'night'];

export const PaintedLightTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seg = Math.floor(frame / 20);
  const preset = SEGMENTS[Math.floor(seg / 2) % 4];
  const after = seg % 2 === 1;
  const t = (frame % 20) / fps;
  const cam = camAt(t, KEYS);
  const PL = paintedRig(preset);
  const charLight = paintedCharLight(preset, cam);
  return (
    <AbsoluteFill style={{background: PL.preset.bg}}>
      {after && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><PaintedSky preset={preset} t={t} horizon={980} /></svg>}
      <Stylized3DEnvironment t={t} camera={cam} transparent={after}
        light={PL.light}
        set={after ? <PaintedWorld preset={preset} t={t}><CourtSet kind="painted" /></PaintedWorld> : <CourtSet kind="matte" />}
        characters={[{id: 'peter', pos: [0.3, 0, -1.4], render: (p) => (
          <CharacterRig {...p} look={PETER_ICON} t={t} seed={204} emotion="resolve" flip
            {...(after ? {light: charLight, formLight: true, bounce: preset === 'night' ? '#6A78A8' : '#E8C890', lightWrap: undefined} : {})} />
        )}]} />
      <div style={{position: 'absolute', left: 40, top: 60, fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 54,
        color: '#fff', WebkitTextStroke: '3px #000', paintOrder: 'stroke'}}>{preset.toUpperCase()} · {after ? 'PAINTED LIGHT' : 'BEFORE'}</div>
    </AbsoluteFill>
  );
};
