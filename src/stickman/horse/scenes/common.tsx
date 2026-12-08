import React from 'react';
import {Stick, type StickProps} from '../../Stick';
import {Hans, HoofDust, hoofPoint, type HansProps} from '../Hans';
import {Courtyard, Cobbles, RopeCrowd} from '../Props';
import {ALL_TAPS} from '../HorseHUD';
import {Vignette} from '../../engine/CameraRig';

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const easeInOut = (k: number) => {
  const x = clamp(k, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const RIM = '#FFE9B8'; // the sun's rim light (upper right)
export const SUN = {angleDeg: -35, color: RIM};

/** the yard: wall + cobbles (+ rope crowd at the wall) */
export const Yard: React.FC<{t: number; wallBase: number; crowd?: boolean; react?: number; grey?: number; arch?: number | null; pipe?: number | null; heads?: boolean; crowdS?: number}> = ({t, wallBase, crowd = true, react = 0, grey = 0, arch, pipe, heads, crowdS = 1}) => (
  <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
    <Courtyard t={t} wallBase={wallBase} arch={arch} pipe={pipe} heads={heads} x0={-1200} x1={2300} />
    <Cobbles wallBase={wallBase} bottom={3400} x0={-1200} x1={2300} />
    {crowd && <RopeCrowd t={t} y={wallBase + 40 * crowdS} x0={-300} x1={1400} s={crowdS} react={react} />}
  </g>
);

/** Hans with every tap of the video wired in (so his leg, the counter, the dust and the SFX agree) */
export const H: React.FC<Omit<HansProps, 'taps'> & {dust?: boolean; noTaps?: boolean}> = ({dust = true, noTaps, ...p}) => {
  const taps = noTaps ? [] : ALL_TAPS;
  const [hx] = hoofPoint(p.pm);
  return (
    <g>
      <Hans {...p} taps={taps} rim={p.rim ?? RIM} />
      {dust && !noTaps && <HoofDust t={p.t} taps={taps} x={p.x + hx - 0.04 * p.pm} y={p.y} pm={p.pm} />}
    </g>
  );
};

/** a Stick that always uses the SNAP spring (timeline videos) */
export const S: React.FC<StickProps & {lean?: number}> = ({lean = 0, ...p}) =>
  lean ? <g transform={`rotate(${lean} ${p.x} ${p.y})`}><Stick snap {...p} /></g> : <Stick snap {...p} />;

export const Vig: React.FC<{s?: number}> = ({s = 0.2}) => <Vignette strength={s} />;

/** a magnifier HELD in a Stick hand (body units): lens forward-up, handle into the mitten */
import {Magnifier} from '../Props';
export const HeldGlass: React.FC<{id: string; dir?: 1 | -1; up?: boolean}> = ({id, dir = 1, up = false}) =>
  up ? <Magnifier x={0} y={-172} s={0.75} r={0} id={id} /> : <Magnifier x={149 * dir} y={-86} s={0.75} r={60 * dir} id={id} />;
