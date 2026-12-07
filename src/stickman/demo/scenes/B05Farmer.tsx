/* b05 "An American farmer" — a 1.1 s punch beat: WALT (as a farmer stand-in) holding an open scroll (holdScroll pose),
   CONFUSED on "farmer"; office plate with window light from the left. */
import React from 'react';
import {Stick} from '../../Stick';
import {WALT} from '../../cast';
import {CameraRig} from '../../engine/CameraRig';
import {DepthStage, RimLit} from '../../engine/DepthStage';
import {ContactShadow} from '../../engine/Shadows';
import type {BeatProps} from '../../timeline';
import {OFFICE, PlateImg, scaleAt, WINDOW} from './shared';

export const B05Farmer: React.FC<BeatProps> = ({t, beat, w}) => {
  const farmer = w('farmer', beat.start);
  const a = OFFICE.wide.mid;
  const s = scaleAt(WALT, a.pxPerM, 1.72);
  return (
    <CameraRig t={t} base={{x: a.x, y: a.y - 260, z: 1.6}} moves={[{kind: 'punch', t: farmer, to: [a.x, a.y - 340], z: 1.25}]}>
      <DepthStage t={t} id="b05" light={WINDOW} shadow="window"
        bg={<PlateImg src="stickman/office_wide.jpg" />}
        stage={
          <g>
            <ContactShadow x={a.x} y={a.y} width={150} tone="lamp" id="b05k" />
            <g transform={`translate(${a.x} ${a.y})`}>
              <RimLit light={WINDOW} id="b05r">
                <Stick look={WALT} x={0} y={0} scale={s} t={t} snap pose="holdScroll"
                  expressions={[[0, 'curious'], [farmer, 'confused']]} lookY={0.3} />
              </RimLit>
            </g>
          </g>
        }
        fg={<PlateImg src="stickman/office_wide_fg.png" />}
      />
    </CameraRig>
  );
};
