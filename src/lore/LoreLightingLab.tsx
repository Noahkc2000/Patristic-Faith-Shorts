/* LORE LIGHTING LAB — test sheet for the lighting engine + historical palettes.
   Composition `LoreLightingLab` (1080×1920, 150 frames): five 30-frame chunks, one per light preset
   (dawn → harshNoon → goldenHour → torchlight → moonlight). Stills: frames 15, 45, 75, 105, 135.
   npx remotion still LoreLightingLab out/lore_lab/noon.png --frame=45 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Person} from '../characters/Person';
import {LoreStyle, PETER_ICON} from './loreCast';
import {Column} from '../fx/Architecture';
import {OliveTree} from '../props/Scenery';
import {ContactShadow, CastShadow, DustMotes, GodRays, LightGrade, LightRig, LightPresetName, torchFlicker} from '../components/environment/AtmosphericLighting';
import {PALETTES, PaletteName} from './historicalPalettes';

const CHUNKS: {preset: LightPresetName; pal: PaletteName; label: string}[] = [
  {preset: 'dawn', pal: 'galileanGoldenHour', label: 'DAWN'},
  {preset: 'harshNoon', pal: 'judeanLimestone', label: 'HARSH NOON'},
  {preset: 'goldenHour', pal: 'galileanGoldenHour', label: 'GOLDEN HOUR'},
  {preset: 'torchlight', pal: 'catacombTorchlight', label: 'TORCHLIGHT'},
  {preset: 'moonlight', pal: 'desertTwilight', label: 'MOONLIGHT'},
];

const GROUND = 1180;

export const LoreLightingLab: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const c = CHUNKS[Math.min(CHUNKS.length - 1, Math.floor(f / 30))];
  const P = PALETTES[c.pal];
  const torch = c.preset === 'torchlight';
  const lampX = 770, lampY = 1560;
  const fl = torchFlicker(t);
  const person = <Person look={PETER_ICON} x={430} y={1600} scale={0.95} t={t} seed={11} expression="neutral" />;
  const column = <Column x={830} yBase={1500} h={520} d={70} order="ionic" col={P.stone.lit} light={torch ? 'left' : c.preset === 'goldenHour' ? 'left' : 'right'} />;
  const tree = <OliveTree x={200} y={1420} s={1.1} t={t} seed={3} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* the channel's signature storybook faces (without this wrapper Person falls back to the old big-eyed 'classic' face) */}
      <LoreStyle>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <LightRig preset={c.preset} t={t} lightX={lampX} lightY={lampY} lightHeight={90} foreshorten={0.36}>
          <defs>
            <linearGradient id="llsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={P.sky.zenith} /><stop offset="0.6" stopColor={P.sky.mid} /><stop offset="1" stopColor={P.sky.horizon} />
            </linearGradient>
            <linearGradient id="llground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={P.haze} /><stop offset="0.25" stopColor={P.ground.soil} /><stop offset="1" stopColor={P.stone.shade} />
            </linearGradient>
          </defs>
          <rect width={1080} height={GROUND} fill="url(#llsky)" />
          <path d={`M 0 ${GROUND} Q 300 ${GROUND - 70} 560 ${GROUND - 30} T 1080 ${GROUND - 60} L 1080 ${GROUND + 10} L 0 ${GROUND + 10} Z`} fill={P.haze} opacity={0.9} />
          <rect y={GROUND} width={1080} height={1920 - GROUND} fill="url(#llground)" />
          {!torch && <GodRays x={c.preset === 'goldenHour' ? 60 : c.preset === 'dawn' ? 1040 : 640} y={c.preset === 'harshNoon' ? 60 : GROUND - 120} angle={c.preset === 'goldenHour' ? 20 : c.preset === 'dawn' ? 160 : 100} spread={50} length={1500} />}

          {/* shadows first (under everything), then the objects */}
          <CastShadow x={200} y={1420} h={360} w={160}>{tree}</CastShadow>
          <ContactShadow x={200} y={1420} w={110} />
          <CastShadow x={830} y={1500} h={560}>{column}</CastShadow>
          <ContactShadow x={830} y={1500} w={150} />
          <CastShadow x={430} y={1600} h={520}>{person}</CastShadow>
          <ContactShadow x={430} y={1600} w={170} />
          {tree}{column}{person}

          {torch && (
            <g>
              <defs><radialGradient id="lltorch"><stop offset="0" stopColor={P.light.key} stopOpacity={0.45} /><stop offset="0.4" stopColor={P.light.key} stopOpacity={0.14} /><stop offset="1" stopColor={P.light.key} stopOpacity={0} /></radialGradient></defs>
              <circle cx={lampX} cy={lampY - 60} r={420 * fl} fill="url(#lltorch)" style={{mixBlendMode: 'screen'}} />
              <ellipse cx={lampX} cy={lampY} rx={34} ry={10} fill="#000" opacity={0.6} />
              <path d={`M ${lampX - 30} ${lampY - 8} Q ${lampX} ${lampY - 34} ${lampX + 36} ${lampY - 16} L ${lampX + 30} ${lampY - 6} Q ${lampX} ${lampY + 4} ${lampX - 30} ${lampY - 8} Z`} fill="#8A5A34" stroke="#1B1611" strokeWidth={4} />
              <path d={`M ${lampX + 34} ${lampY - 18} q ${-6 * fl} -30 0 ${-52 * fl} q 8 22 0 ${52 * fl} Z`} fill="#FFD27A" />
            </g>
          )}
          <DustMotes region={{x: 0, y: 500, w: 1080, h: 1200}} kind={c.preset === 'goldenHour' ? 'pollen' : 'dust'} />
          <LightGrade vignette={P.vignette} />
          <text x={540} y={300} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={70} fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">{c.label}</text>
          <text x={540} y={370} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={34} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{P.name}</text>
        </LightRig>
      </svg>
      </LoreStyle>
    </AbsoluteFill>
  );
};
