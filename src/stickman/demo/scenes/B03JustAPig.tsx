/* b03 "That June, it is just a pig" — office plate, blinds shadow across ≥ 20 % of the frame, PIP walks in (arm swing
   opposite to the legs, gait speed matched so feet don't skate) and snaps to SKEPTICAL on "just". */
import React from 'react';
import {Stick, noSkateSpeed} from '../../Stick';
import {PIP} from '../../cast';
import {CameraRig} from '../../engine/CameraRig';
import {DepthStage, RimLit} from '../../engine/DepthStage';
import {ContactShadow} from '../../engine/Shadows';
import type {BeatProps} from '../../timeline';
import {OFFICE, PlateImg, scaleAt, WINDOW} from './shared';

export const B03JustAPig: React.FC<BeatProps> = ({t, lt, beat, w}) => {
  const just = w('just', beat.start);
  const a = OFFICE.wide.front;
  const s = scaleAt(PIP, a.pxPerM * 0.8);
  // a real walk: 0.95 strides/s, stride 36 units → the body travels exactly as fast as the planted foot slides back (no skating)
  const WALK = 0.95, STRIDE = 36;
  const stopT = just - beat.start - 0.15;
  const walking = lt < stopT;
  const x = 260 + Math.min(lt, stopT) * noSkateSpeed(WALK, STRIDE, s);
  return (
    <CameraRig t={t} base={{x: 540, y: 1100, z: 1.05}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, to: [560, 1150]}]}>
      <DepthStage t={t} id="b03" light={WINDOW} shadow="blinds"
        bg={<PlateImg src="stickman/office_wide.jpg" />}
        stage={
          <g>
            <ContactShadow x={x} y={a.y} width={190} tone="lamp" id="b03k" />
            <g transform={`translate(${x} ${a.y})`}>
              <RimLit light={WINDOW} id="b03r">
                <Stick look={PIP} x={0} y={0} scale={s} t={t} snap walk={walking ? WALK : 0} stride={STRIDE}
                  expressions={[[0, 'neutral'], [just, 'skeptical']]} poses={[[0, 'idle'], [just, 'hips']]} lookX={0.3} />
              </RimLit>
            </g>
          </g>
        }
      />
    </CameraRig>
  );
};
