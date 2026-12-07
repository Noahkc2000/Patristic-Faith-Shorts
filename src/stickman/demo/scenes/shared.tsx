/* shared bits for the engine demo beats (template for real videos: copy the demo folder, replace scenes) */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {stickMetrics, type Look} from '../../Stick';
import officeCams from '../../../../public/stickman/office_cams.json';

export const OFFICE = officeCams as Record<string, Record<string, {x: number; y: number; pxPerM: number}>>;
/** rig scale so a character of `m` metres stands correctly at a plate anchor's pxPerM (never size people by eye) */
export const scaleAt = (L: Look, pxPerM: number, m = 1.75) => (m * pxPerM) / -stickMetrics(L).top;
export const PlateImg: React.FC<{src: string}> = ({src}) => (
  <foreignObject x={0} y={0} width={1080} height={1920}>
    <Img src={staticFile(src)} style={{width: 1080, height: 1920, display: 'block'}} />
  </foreignObject>
);
export const SUN = {angleDeg: 35, color: '#FFE2A8', elevDeg: 32, tone: 'golden' as const};
export const WINDOW = {angleDeg: 150, color: '#FFE9C2', elevDeg: 40, tone: 'lamp' as const};

/** world y of a character's face (to aim a punch-in AT the face, and keep faces out of the caption band 1190–1382) */
export const faceY = (L: Look, feetY: number, scale: number) => feetY + stickMetrics(L).headY * scale;
/** screen y of a world y for a camera centred at cy with zoom z */
export const screenY = (wy: number, cy: number, z: number) => 960 + (wy - cy) * z;
