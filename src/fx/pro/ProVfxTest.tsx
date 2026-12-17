/* ProVfxTest — QA composition for the PRO VFX kit (src/fx/pro). 15 sections × 2 s; each shows one family of effects on a
   small set so it can be judged at full size. Stills: node tools/stills.mjs ProVfxTest out/<dir> 40,100,160,… 1
   (section i's test frame = i·60 + 40; transitions are timed so frame i·60+40 sits inside them). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext} from '../../characters/Person';
import {CHRIST} from '../../characters/cast';
import {GALILEAN_WOMAN, PETER_ICON} from '../../lore/loreCast';
import {CharacterRig} from '../../engine/CharacterRig';
import {TimeSky, Ridges, SKY} from '../Sky';
import {GodRays, DivineBloom, LightWrapG, Halation, LightPool} from './Light';
import {EmberField, SnowFall, GraceMotes, BokehField} from './Particles';
import {SmokeColumn, Flame} from './Elements';
import {InkWipe, LightLeakCut, MatchCut} from './Transitions';
import {Shake, SmearEcho, Shockwave, ImpactFlash, SpeedLines, ChromaticPulse} from './Impact';
import {GradeArc, Grade, LOOKS, skinCheck} from './Grade';
import {DepthHaze, HeatHaze, ForegroundFrame} from './Depth';
import {KineticSlam, SheenText, ScrollUnroll} from './Text';
import {envelope, easeInOutSine, clamp01} from './core';

export const PRO_VFX_SECTION = 60;
export const PRO_VFX_SECTIONS = 15;
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number]};

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const Label: React.FC<{n: number; text: string}> = ({n, text}) => (
  <div style={{position: 'absolute', left: 30, top: 24, right: 30, fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 30, color: '#fff',
    textShadow: '0 2px 4px #000', letterSpacing: 0.5}}>{`${n}. ${text}`}</div>
);

/* ── a little landscape used by several sections ── */
const Land: React.FC<{t: number; tod: 'sunset' | 'golden' | 'dawn' | 'night' | 'day'; haze?: boolean; sunX?: number; sunY?: number}> = ({t, tod, haze = true, sunX = 760, sunY = 820}) => {
  const P = SKY[tod];
  return (
    <g>
      <TimeSky tod={tod} t={t} horizon={1060} sunX={sunX} sunY={sunY} />
      <Ridges y={1000} layers={2} near={P.ground} haze={P.haze} sunX={sunX} seed="pvA" kind="mountains" />
      {haze && <DepthHaze t={t} y={1100} h={240} color={P.haze} o={0.55} seed="h1" />}
      <Ridges y={1180} layers={2} near={P.ground} haze={P.haze} sunX={sunX} seed="pvB" kind="hills" />
      {haze && <DepthHaze t={t} y={1300} h={200} color={P.haze} o={0.35} seed="h2" />}
      <rect x={-50} y={1320} width={1180} height={700} fill={P.ground} />
    </g>
  );
};

/* ── sections ── */
const S0: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Svg>
      <Land t={t} tod="golden" sunX={300} sunY={560} />
      <GodRays t={t} source={[300, 420]} angle={78} spread={60} length={1700} count={11} opacity={0.42} seed="s0" reveal={clamp01(t / 0.8)} />
      <GraceMotes t={t} cx={480} cy={1000} rx={300} ry={420} n={34} k={1.6} seed="s0m" />
    </Svg>
    <Label n={0} text="GodRays + GraceMotes + DepthHaze (golden hour)" />
  </AbsoluteFill>
);
const S1: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Svg>
      <Land t={t} tod="dawn" sunX={540} sunY={980} />
      <GodRays t={t} source={[560, -200]} angle={92} spread={40} length={2100} count={9} opacity={0.22} holyHead={[560, 980]} seed="s1" />
      <DivineBloom t={t} x={560} feetY={1700} height={900} k={envelope(t, 0.4, 0.5, 5, 0.3)} seed="s1b" />
      <LightWrapG color="#FFE6B8" width={8} strength={0.5} from={170} holy seed="s1w">
        <CharacterRig look={CHRIST} holy x={560} y={1700} scale={0.72} t={t} seed={61} acting={[[-1, 'calm']]} />
      </LightWrapG>
    </Svg>
    <Label n={1} text="DivineBloom behind the WHOLE figure + LightWrap + rays from above (no halo)" />
  </AbsoluteFill>
);
const S2: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#0E0B12'}}>
    <Svg>
      <HeatHaze t={t} x={430} y={880} w={220} h={480} amount={5}>
        <rect width={1080} height={1920} fill="#1C1620" />
        {Array.from({length: 9}, (_, i) => <rect key={i} x={0} y={300 + i * 150} width={1080} height={6} fill="#2A2230" />)}
        {Array.from({length: 8}, (_, i) => <rect key={`v${i}`} x={60 + i * 135 + (i % 2) * 60} y={300} width={6} height={1500} fill="#2A2230" />)}
      </HeatHaze>
      <LightPool t={t} x={540} y={1400} rx={620} ry={420} o={0.4} seed="s2p" />
      <CharacterRig look={PETER_ICON} x={280} y={1660} scale={0.6} t={t} seed={204} light={{color: '#FF9A3C', angle: 0, strength: 1}} acting={[[-1, 'neutral']]} />
      <CharacterRig look={GALILEAN_WOMAN} flip x={810} y={1660} scale={0.56} t={t} seed={7} light={{color: '#FF9A3C', angle: 180, strength: 1}} acting={[[-1, 'neutral']]} />
      {/* brazier: bowl on a tripod, fire IN the bowl */}
      <path d="M 520 1640 L 540 1380 L 560 1640 M 470 1700 L 540 1400 M 610 1700 L 540 1400" stroke="#3A2A1A" strokeWidth={10} fill="none" />
      <Flame t={t} x={540} y={1370} w={150} h={300} tongues={5} seed="s2f" />
      <path d="M 440 1360 Q 540 1440 640 1360 Z" fill="#4A3424" stroke="#1B1611" strokeWidth={6} />
      <EmberField t={t} x0={480} x1={600} y={1300} height={900} count={14} wind={12} seed="s2e" />
    </Svg>
    <Label n={2} text="Flame (on twos) + embers + heat haze + light pool + fire rim on people" />
  </AbsoluteFill>
);
const S3: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Svg>
      <Land t={t} tod="day" sunX={820} sunY={420} />
      {/* the bush: dark green mass, burning yet not consumed (holy palette, no embers, gentle) */}
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={420 + (i % 5) * 50 + (i % 3) * 8} cy={1500 - Math.floor(i / 5) * 55} r={52} fill={i % 2 ? '#3F5A2A' : '#4C6A32'} stroke="#1B1611" strokeWidth={5} />)}
      <Flame t={t} x={530} y={1480} w={280} h={460} tongues={7} palette="holy" onTwos seed="s3f" />
      <SmokeColumn t={t} x={840} y={1600} height={900} spread={300} wind={-140} lit="#E8E2D6" shade="#8A8278" lightFrom={60} o={0.55} seed="s3s" />
      <path d="M 820 1640 L 860 1640 L 870 1600 L 810 1600 Z" fill="#7A5A3A" stroke="#1B1611" strokeWidth={5} />
    </Svg>
    <Label n={3} text="Flame 'holy' (burning bush) + SmokeColumn (incense / altar)" />
  </AbsoluteFill>
);
const S4: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Halation threshold={0.62} halation={0.7} bloom={0.26} seed="s4">
      <AbsoluteFill>
        <Svg>
          <Land t={t} tod="night" sunX={760} sunY={300} />
          {/* a village window and lamps for the bokeh to belong to */}
          <rect x={380} y={1240} width={320} height={260} fill="#2A2030" stroke="#0A0810" strokeWidth={6} />
          <rect x={500} y={1320} width={80} height={110} fill="#FFC46B" />
          <SnowFall t={t} amount={1.6} wind={25} seed="s4s" />
          <BokehField t={t} n={8} seed="s4b" region={[0, 300, 1080, 1700]} />
        </Svg>
      </AbsoluteFill>
    </Halation>
    <Label n={4} text="SnowFall (3 depths) + Bokeh + Halation on the lit window" />
  </AbsoluteFill>
);
const S5: React.FC<{t: number}> = ({t}) => {
  const scene = <AbsoluteFill><Svg><Land t={t} tod="sunset" sunX={540} sunY={860} /><GodRays t={t} source={[540, 860]} angle={-90} spread={300} length={1300} count={14} opacity={0.16} seed="s5" /></Svg></AbsoluteFill>;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 540px 0 0)'}}>{scene}</div>
      <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 0 0 540px)'}}><Halation threshold={0.6} halation={0.85} bloom={0.35} seed="s5h">{scene}</Halation></div>
      <div style={{position: 'absolute', left: 538, top: 0, width: 4, height: 1920, background: '#fff'}} />
      <Label n={5} text="Halation + bloom: OFF (left) | ON (right)" />
    </AbsoluteFill>
  );
};
const S6: React.FC<{t: number}> = ({t}) => {
  const scene = (
    <AbsoluteFill><Svg>
      <Land t={t} tod="golden" sunX={760} sunY={760} haze />
      <CharacterRig look={GALILEAN_WOMAN} x={540} y={1700} scale={0.7} t={t} seed={7} acting={[[-1, 'neutral']]} />
    </Svg></AbsoluteFill>
  );
  const looks = ['coldDoubt', 'neutral', 'dawnGold'] as const;
  return (
    <AbsoluteFill>
      {looks.map((lk, i) => (
        <div key={lk} style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${1080 - (i + 1) * 360}px 0 ${i * 360}px)`}}><Grade look={lk} seed={`s6${lk}`}>{scene}</Grade></div>
      ))}
      {looks.map((lk, i) => {
        const c = skinCheck(LOOKS[lk]);
        return <div key={`t${lk}`} style={{position: 'absolute', left: i * 360 + 14, top: 1780, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 22, color: c.ok ? '#B6FFB0' : '#FF8A8A', textShadow: '0 2px 3px #000'}}>
          {lk}<br />skin Δhue {c.hueShift.toFixed(1)}° Δsat {(c.satChange * 100).toFixed(0)}%
        </div>;
      })}
      <Label n={6} text="Grade (ASC CDL LUT): coldDoubt | neutral | dawnGold + skin check" />
    </AbsoluteFill>
  );
};
const night = (t: number) => <AbsoluteFill><Svg><Land t={t} tod="night" sunX={300} sunY={340} /></Svg></AbsoluteFill>;
const dawn = (t: number) => <AbsoluteFill><Svg><Land t={t} tod="dawn" sunX={540} sunY={1000} /><GodRays t={t} source={[540, 960]} angle={-90} spread={280} length={1200} opacity={0.18} seed="dwn" /></Svg></AbsoluteFill>;
const S7: React.FC<{t: number}> = ({t}) => {
  const base = useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION);
  return <AbsoluteFill><InkWipe a={night(t)} b={dawn(t)} at={base + 40} frames={22} origin={[540, 900]} seed="s7" /><Label n={7} text="InkWipe (night → dawn)" /></AbsoluteFill>;
};
const S8: React.FC<{t: number}> = ({t}) => {
  const base = useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION);
  return <AbsoluteFill><LightLeakCut a={night(t)} b={dawn(t)} at={base + 42} frames={16} palette="holy" seed="s8" /><Label n={8} text="LightLeakCut 'holy' (peak hides the cut)" /></AbsoluteFill>;
};
const Loaf: React.FC = () => (
  <AbsoluteFill style={{background: '#3A2A1E'}}><Svg>
    <rect y={1100} width={1080} height={820} fill="#6A4A30" />
    <ellipse cx={540} cy={900} rx={190} ry={170} fill="#C98A48" stroke="#1B1611" strokeWidth={8} />
    <path d="M 420 860 Q 540 820 660 860" stroke="#8A5A2A" strokeWidth={10} fill="none" />
  </Svg></AbsoluteFill>
);
const Moon: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill><Svg>
    <Land t={t} tod="night" sunX={-400} sunY={-400} />
    <circle cx={700} cy={520} r={150} fill="#F2EEDC" />
    <circle cx={660} cy={490} r={30} fill="#DDD6BE" /><circle cx={760} cy={570} r={22} fill="#DDD6BE" />
  </Svg></AbsoluteFill>
);
const S9: React.FC<{t: number}> = ({t}) => {
  const base = useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION);
  return <AbsoluteFill><MatchCut a={<Loaf />} b={<Moon t={t} />} at={base + 36} anchorA={[540, 900]} anchorB={[700, 520]} pre={12} post={16} zoomA={1.35} zoomB={1.35} /><Label n={9} text="MatchCut (round loaf → Passover full moon)" /></AbsoluteFill>;
};
const S10: React.FC<{t: number}> = ({t}) => {
  const base = useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION);
  const hitF = base + 30, hitT = hitF / 30;
  const fall = clamp01((t - (hitT - 0.5)) / 0.5);
  const y = 300 + 1200 * fall * fall;
  return (
    <AbsoluteFill>
      <Shake t={t} hits={[{at: hitT, trauma: 0.9}]} preset="heavy">
        <Shockwave at={hitF} cx={540} cy={1500} maxR={1100} frames={16}>
          <AbsoluteFill><Svg>
            <Land t={t} tod="day" sunX={820} sunY={420} haze={false} />
            <rect x={400} y={y - 150} width={280} height={150} fill="#B8A88A" stroke="#1B1611" strokeWidth={7} />
          </Svg></AbsoluteFill>
        </Shockwave>
      </Shake>
      <ImpactFlash at={hitF} frames={3} />
      <Label n={10} text="Shockwave + heavy trauma shake + impact flash (block lands)" />
    </AbsoluteFill>
  );
};
const S11: React.FC<{t: number}> = ({t}) => {
  const base = useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION);
  const t0 = (base + 30) / 30;
  const stone = (tt: number) => {
    const p = clamp01((tt - t0) / 0.35);
    const x = 140 + 800 * p, yy = 1400 - 900 * p + 1100 * p * p;
    return <g transform={`rotate(${p * 540} ${x} ${yy})`}><path d={`M ${x - 34} ${yy} Q ${x - 30} ${yy - 30} ${x} ${yy - 32} Q ${x + 36} ${yy - 26} ${x + 34} ${yy + 4} Q ${x + 20} ${yy + 30} ${x - 6} ${yy + 28} Q ${x - 34} ${yy + 22} ${x - 34} ${yy} Z`} fill="#8C8478" stroke="#1B1611" strokeWidth={6} /></g>;
  };
  const fast = t > t0 && t < t0 + 0.35;
  return (
    <AbsoluteFill>
      <ChromaticPulse at={base + 40} frames={6} px={5} dir={0}>
        <AbsoluteFill><Svg><Land t={t} tod="golden" sunX={820} sunY={600} haze={false} /><SmearEcho t={t} render={stone} active={fast} copies={3} /></Svg></AbsoluteFill>
      </ChromaticPulse>
      <Label n={11} text="SmearEcho (stepped echo on a thrown stone) + ChromaticPulse" />
    </AbsoluteFill>
  );
};
const S12: React.FC<{t: number}> = ({t}) => {
  const base = (useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION)) / 30;
  const k = envelope(t, base + 0.6, 0.25, 0.6, 0.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${1 + 0.12 * easeInOutSine(k)})`}}><Svg>
        <rect width={1080} height={1920} fill="#2A2018" />
        <ScrollUnroll k={1} cx={540} cy={900} w={760} h={520}>
          <text x={540} y={880} textAnchor="middle" fontFamily="EB Garamond, serif" fontSize={64} fill="#3A2A1A">THE TEMPLE OF</text>
          <text x={540} y={960} textAnchor="middle" fontFamily="EB Garamond, serif" fontSize={64} fill="#3A2A1A">HIS BODY</text>
        </ScrollUnroll>
      </Svg></AbsoluteFill>
      <SpeedLines t={t} cx={540} cy={900} k={k * 0.8} clear={480} />
      <KineticSlam text="HIS BODY" t={t} at={base + 0.6} y={1320} size={120} />
      <Label n={12} text="SpeedLines (revelation push) + KineticSlam" />
    </AbsoluteFill>
  );
};
const S13: React.FC<{t: number}> = ({t}) => {
  const base = (useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION)) / 30;
  const k = clamp01((t - base - 0.2) / 0.8);
  return (
    <AbsoluteFill style={{background: '#241A12'}}>
      <Svg>
        <ScrollUnroll k={k} cx={540} cy={980} w={820} h={600} seed="s13">
          <text x={540} y={930} textAnchor="middle" fontFamily="EB Garamond, serif" fontStyle="italic" fontSize={56} fill="#3A2A1A">"Unto you is born this day</text>
          <text x={540} y={1010} textAnchor="middle" fontFamily="EB Garamond, serif" fontStyle="italic" fontSize={56} fill="#3A2A1A">a Saviour"</text>
        </ScrollUnroll>
        <SheenText t={t} x={540} y={560} text="LUKE 2:11" size={88} at={base + 0.6} seed="s13s" />
      </Svg>
      <Label n={13} text="ScrollUnroll + SheenText (Scripture card)" />
    </AbsoluteFill>
  );
};
const S14: React.FC<{t: number}> = ({t}) => {
  const base = (useCurrentFrame() - (useCurrentFrame() % PRO_VFX_SECTION)) / 30;
  const p = easeInOutSine((t - base) / 2);
  return (
    <AbsoluteFill>
      <Svg>
        <g transform={`translate(${-30 * p} 0)`}><Land t={t} tod="golden" sunX={760} sunY={700} /></g>
        <CharacterRig look={GALILEAN_WOMAN} x={600 - 60 * p} y={1700} scale={0.62} t={t} seed={7} acting={[[-1, 'neutral']]} />
        <ForegroundFrame t={t} kind="olive" side="left" parallax={-140 * p} color="#1E1A10" blur={7} seed="s14o" />
        <ForegroundFrame t={t} kind="grass" side="bottom" parallax={0} color="#100E08" blur={9} o={0.95} seed="s14g" />
      </Svg>
      <Label n={14} text="ForegroundFrame (olive branch + grass) parallax + DepthHaze" />
    </AbsoluteFill>
  );
};

const SECTIONS: React.FC<{t: number}>[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14];

export const ProVfxTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = Math.min(SECTIONS.length - 1, Math.floor(frame / PRO_VFX_SECTION));
  const C = SECTIONS[i];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <C t={t} />
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

/* unused-import guard for GradeArc (documented in the skill; demo lives in S6 via <Grade>) */
export const _arcDemo = GradeArc;
