/* SIGNATURE LOOK test (research pass 5, 2026-12-11 — the owner's proposal): simple geometric silhouettes (arches, dressed
   stone blocks, soft low-poly hills, a far mountain range), painted sandstone / plaster / wood textures, ONE warm low
   golden key with rim light, colour fog, a matching painted sky, a 2D character lit INTO the set, and a sideways camera
   truck with a column passing the lens — so near, middle and far layers slide at different speeds (true parallax, no
   hand-tuned layer speeds: one camera, real depth). Uses only the existing kit; nothing else changes.
   Render (cloud): GL=swangle npx remotion render SignatureLookTest out/signature_look_test.mp4 --gl=swangle --concurrency=2 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arch, Column, Hills, InkBox, Steps, Stylized3DEnvironment, V3, camPath} from './Stylized3DEnvironment';
import {ContactAO, PaintedSky, PaintedWorld, paintedCharLight, paintedRig} from './PaintedLight';
import {CanopyTree, FarRange} from './NatureKit';
import {GLTFProp} from './GLTFProp';
import {CharacterRig} from './CharacterRig';
import {PETER_ICON} from '../lore/loreCast';

const SAND = '#D9C49A', SAND_D = '#BFA67C', PLASTER = '#CDB490', FLOOR = '#C9B48A', WOOD = '#6A4A2E';
const PRESET = 'golden' as const;

const Arcade: React.FC = () => {
  const bays = [-3.2, -1.1, 1.0, 3.1];
  return (
    <group>
      {/* flagstone court */}
      <InkBox pos={[0, -0.1, -6]} size={[40, 0.2, 40]} color={FLOOR} edge={2} shadow={false} kind="painted" tex="stone" />
      {/* open arcade: dressed sandstone piers carrying round arches — you look THROUGH it to the olives, hills and range */}
      {bays.map((x, i) => i < bays.length - 1 && (
        <Arch key={x} pos={[(x + bays[i + 1]) / 2, 2.35, -5.4]} span={1.75} depth={0.5} band={0.32} color={SAND_D} kind="painted" tex="stone" />
      ))}
      {bays.map((x) => <InkBox key={'p' + x} pos={[x, 1.2, -5.4]} size={[0.42, 2.4, 0.55]} color={SAND} kind="painted" tex="stone" />)}
      <InkBox pos={[0, 3.55, -5.4]} size={[7.2, 0.45, 0.62]} color={SAND} kind="painted" tex="stone" />
      <InkBox pos={[0, 3.86, -5.4]} size={[7.5, 0.16, 0.72]} color={SAND_D} kind="painted" tex="stone" />
      {/* steps and a low stone bench */}
      <Steps pos={[0, 0, -4.6]} n={2} width={6.6} color={SAND_D} kind="painted" tex="stone" />
      <InkBox pos={[-3.4, 0.22, -2.6]} size={[1.6, 0.44, 0.5]} color={SAND} kind="painted" tex="stone" />
      <ContactAO pos={[-3.4, 0, -2.6]} size={[1.8, 0.7]} />
      {/* period props with contact shadows */}
      <GLTFProp src="props/jug_01.glb" pos={[2.4, 0, -3.6]} height={0.62} color="#B57A52" />
      <ContactAO pos={[2.4, 0, -3.6]} size={[0.42, 0.42]} />
      <GLTFProp src="props/wicker_basket_01.glb" pos={[2.95, 0, -3.3]} height={0.4} color="#9A7A4A" />
      <ContactAO pos={[2.95, 0, -3.3]} size={[0.55, 0.5]} />
      <InkBox pos={[-3.0, 0.52, -2.6]} size={[0.5, 0.06, 0.32]} color={WOOD} edge={2} kind="painted" tex="wood" />
      {/* olives beside the arcade, hills, far range in the haze */}
      <CanopyTree pos={[-5.6, 0, -7.4]} s={1.15} seed={11} kind="olive" t={0} />
      <CanopyTree pos={[5.4, 0, -8.2]} s={1.3} seed={23} kind="olive" t={0} />
      <CanopyTree pos={[7.6, 0, -11]} s={1.0} seed={7} kind="cypress" t={0} />
      <Hills pos={[0, 0, -24]} w={80} d={16} amp={3.2} color="#9A9460" seed={8} kind="painted" tex="grass" />
      <FarRange z={-40} amp={5} base={1} seed={3} color="#A49674" haze="#EDCFA8" hazeK={0.45} />
      <FarRange z={-60} amp={9} base={2} seed={9} color="#B9A888" haze="#F2D8B2" hazeK={0.6} />
      <CanopyTree pos={[-2.4, 0, -10.5]} s={1.1} seed={31} kind="olive" t={0} />
      <CanopyTree pos={[1.6, 0, -12.5]} s={1.2} seed={41} kind="olive" t={0} />
      <CanopyTree pos={[3.6, 0, -9.6]} s={0.9} seed={53} kind="olive" t={0} />
    </group>
  );
};

/* sideways truck (crab) with a slight push-in: near column fast, arcade medium, hills slow, range barely moves */
const KEYS = [
  {t: 0, pos: [-2.0, 1.55, 5.6] as V3, target: [-0.2, 1.75, -5] as V3, fov: 46},
  {t: 5, pos: [2.0, 1.45, 4.9] as V3, target: [0.7, 1.75, -5] as V3, fov: 43},
];

export const SignatureLookTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = camPath(t, KEYS, 'inOut');
  const PL = paintedRig(PRESET);
  return (
    <AbsoluteFill style={{background: PL.preset.bg}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><PaintedSky preset={PRESET} t={t} horizon={900} /></svg>
      <Stylized3DEnvironment t={t} camera={cam} transparent light={PL.light}
        set={<PaintedWorld preset={PRESET} t={t}><Arcade /></PaintedWorld>}
        foreground={<PaintedWorld preset={PRESET} t={t}><Column pos={[2.3, 0, 2.6]} h={4.2} r={0.22} color={SAND} kind="painted" tex="stone" /></PaintedWorld>}
        characters={[{id: 'peter', pos: [0.5, 0, -1.6], render: (p) => (
          <CharacterRig {...p} look={PETER_ICON} t={t} seed={204} emotion="resolve" flip
            light={paintedCharLight(PRESET, cam)} formLight bounce="#E8C890" />
        )}]} />
    </AbsoluteFill>
  );
};
