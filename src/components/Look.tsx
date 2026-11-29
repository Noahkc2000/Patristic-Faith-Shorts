import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/** Paper grain + soft vignette laid over every scene so nothing looks flat or computer-made. */
export const PaperAndVignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Img src={staticFile('textures/paper.png')} style={{width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.55}} />
    <Img src={staticFile('textures/paper.png')} style={{width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.12, position: 'absolute', inset: 0}} />
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 75% 62% at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,12,6,0.28) 82%, rgba(15,8,4,0.55) 100%)',
      }}
    />
  </AbsoluteFill>
);

/** Slow camera: gentle zoom + pan over a scene, eased so it never jerks. */
export const Camera: React.FC<{
  p: number; // progress 0..1 through the move
  zoom?: [number, number];
  x?: [number, number];
  y?: [number, number];
  shake?: number;
  t?: number;
  children: React.ReactNode;
}> = ({p, zoom = [1, 1.06], x = [0, 0], y = [0, 0], shake = 0, t = 0, children}) => {
  const e = 0.5 - Math.cos(Math.PI * Math.min(Math.max(p, 0), 1)) / 2;
  const z = zoom[0] + (zoom[1] - zoom[0]) * e;
  const sx = shake ? Math.sin(t * 37) * shake + Math.sin(t * 23) * shake * 0.6 : 0;
  const sy = shake ? Math.cos(t * 31) * shake : 0;
  const tx = x[0] + (x[1] - x[0]) * e + sx;
  const ty = y[0] + (y[1] - y[0]) * e + sy;
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '50% 45%'}}>
      {children}
    </AbsoluteFill>
  );
};

/** Full-frame SVG canvas (1080×1920 units). */
export const Stage: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, ...style}}>
    {children}
  </svg>
);
