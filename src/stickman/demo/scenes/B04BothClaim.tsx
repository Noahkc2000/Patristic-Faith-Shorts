/* b04 "island Britain and America both claim." — WHIP-PAN between the two opposing sides: Britain (HAL, left) on
   "Britain", whip to America (MURK, right) on "America", both snap to DETERMINED on "claim". */
import React from 'react';
import {TimeSky, Ridges} from '../../../fx/Sky';
import {GrassField} from '../../engine/Terrain';
import {Stick} from '../../Stick';
import {HAL, MURK} from '../../cast';
import {CameraRig} from '../../engine/CameraRig';
import {DepthStage, RimLit} from '../../engine/DepthStage';
import {CastShadow, ContactShadow} from '../../engine/Shadows';
import type {BeatProps} from '../../timeline';

const L = {angleDeg: 60, color: '#FFF4D8', elevDeg: 55, tone: 'day' as const};

export const B04BothClaim: React.FC<BeatProps> = ({t, beat, w}) => {
  const br = w('britain', beat.start), am = w('america', beat.start), cl = w('claim', beat.start);
  const ground = 1720, top = 1200;
  const surf = `M -200 ${top} H 1300 V 2200 H -200 Z`;
  const who = (look: typeof HAL, x: number, flip: boolean, seed: number) => (
    <Stick look={look} x={0} y={0} scale={0.98} t={t} seed={seed} flip={flip} snap
      expressions={[[0, 'neutral'], [cl, 'determined']]} poses={[[0, 'idle'], [cl, 'point']]} lookX={0.5} />
  );
  return (
    <CameraRig t={t} base={{x: 300, y: 1240, z: 1.5}} moves={[{kind: 'set', t: 0, x: 300, y: 1240, z: 1.5}, {kind: 'whip', t: am - 0.12, from: [300, 1240], to: [780, 1240]}, {kind: 'pull', t0: cl, t1: beat.end, z0: 1.5, z1: 1.3, to: [540, 1240]}]}>
      <DepthStage t={t} id="b04" light={L} shadow="diagonal" surfaces={surf}
        bg={<g><TimeSky tod="day" t={t} horizon={1200} sunX={880} sunY={300} /><Ridges y={top} near="#4F6A3A" haze="#CFE0E8" sunX={880} /></g>}
        stage={
          <g>
            <GrassField t={t} top={top} seed={5} wind={4} lightFrom="right" />
            {([[HAL, 300, false, 3], [MURK, 780, true, 5]] as const).map(([look, x, f, sd]) => (
              <g key={x}>
                <CastShadow feet={[x, ground]} sunElevDeg={L.elevDeg} azimuthDeg={L.angleDeg} tone="day" id={`b04c${x}`} clip={surf}>{who(look, x, f, sd)}</CastShadow>
                <ContactShadow x={x} y={ground} width={170} id={`b04k${x}`} />
                <g transform={`translate(${x} ${ground})`}><RimLit light={L} id={`b04r${x}`}>{who(look, x, f, sd)}</RimLit></g>
              </g>
            ))}
            {t >= br && <text x={300} y={880} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={64} fill="#FFFFFF" stroke="#241A28" strokeWidth={10} paintOrder="stroke">BRITAIN</text>}
            {t >= am && <text x={780} y={880} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={64} fill="#FFFFFF" stroke="#241A28" strokeWidth={10} paintOrder="stroke">AMERICA</text>}
          </g>
        }
      />
    </CameraRig>
  );
};
