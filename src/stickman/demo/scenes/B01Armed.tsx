/* b01 "2,600 armed men" — outdoors at golden hour: MURK snaps to SHOCKED as the punch-in lands on "armed".
   Shows: sun cast shadows (long, golden hour), contact shadows, rim light, DepthStage, snap spring, punch-in. */
import React from 'react';
import {TimeSky, Ridges} from '../../../fx/Sky';
import {GrassField} from '../../engine/Terrain';
import {Stick} from '../../Stick';
import {MURK, PIP} from '../../cast';
import {CameraRig} from '../../engine/CameraRig';
import {DepthStage, RimLit, FgFrame} from '../../engine/DepthStage';
import {CastShadow, ContactShadow} from '../../engine/Shadows';
import type {BeatProps} from '../../timeline';
import {SUN, faceY} from './shared';

export const B01Armed: React.FC<BeatProps> = ({t, beat, w}) => {
  const armed = w('armed');
  const ground = 1720, top = 1180;
  const surf = `M -200 ${top} H 1300 V 2200 H -200 Z`;
  const man = (x: number, s: number, flip = false, k = 0) => (
    <Stick look={k ? PIP : MURK} x={0} y={0} scale={s} t={t} seed={x} flip={flip} snap
      expressions={[[0, 'neutral'], [armed + 0.05 + k * 0.08, 'shocked']]} poses={[[0, 'idle'], [armed + 0.05, 'recoil']]} lookX={flip ? -0.4 : 0.4} />
  );
  return (
    <CameraRig t={t} base={{x: 540, y: 1180, z: 1.04}} moves={[{kind: 'push', t0: beat.start, t1: beat.end}, {kind: 'punch', t: armed, to: [430, faceY(MURK, ground, 0.95) + 60]}]}>
      <DepthStage t={t} id="b01" light={SUN} shadow="foliage" surfaces={surf}
        bg={<g><TimeSky tod="golden" t={t} horizon={1180} sunX={900} sunY={980} /><Ridges y={top} near="#5E6B3C" haze="#E8C9A0" sunX={900} /></g>}
        stage={
          <g>
            <GrassField t={t} top={top} seed={3} wind={5} lightFrom="right" base="#7A8A3A" light="#D9C86E" dark="#4A5A26" far="#B8B07A" />
            {[[430, 0.95, false, 0], [760, 0.8, true, 1]].map(([x, s, f, k]) => (
              <g key={String(x)}>
                <CastShadow feet={[x as number, ground]} sunElevDeg={SUN.elevDeg} azimuthDeg={SUN.angleDeg} tone="golden" id={`b01c${x}`} clip={surf}>{man(x as number, s as number, f as boolean, k as number)}</CastShadow>
                <ContactShadow x={x as number} y={ground} width={150 * (s as number) / 0.6} id={`b01k${x}`} />
                <g transform={`translate(${x} ${ground})`}><RimLit light={SUN} id={`b01r${x}`}>{man(x as number, s as number, f as boolean, k as number)}</RimLit></g>
              </g>
            ))}
          </g>
        }
        fg={<FgFrame side="right" kind="plant" />}
      />
    </CameraRig>
  );
};
