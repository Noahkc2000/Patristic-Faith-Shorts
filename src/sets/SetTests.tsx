import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {MONK} from '../characters/cast';
import {SetShot} from './SetShot';

/* Test (a): a 6 s dolly down the church nave toward the iconostasis; the monk stands BEHIND a foreground candle stand.
   Blender renders the room (bg) and the near candle stand (fg); the monk is placed at a 3D floor point with the same camera. */
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number]};

/** Hue-neutral darkening so a character sits in a dim room without changing skin colour (CLAUDE.md skin-hue protection). */
export const Dim: React.FC<{id: string; k: number; children: React.ReactNode}> = ({id, k, children}) => (
  <g>
    <defs><filter id={id}><feComponentTransfer><feFuncR type="linear" slope={k} /><feFuncG type="linear" slope={k} /><feFuncB type="linear" slope={k} /></feComponentTransfer></filter></defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);

export const Vignette: React.FC<{k?: number}> = ({k = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 60% at 50% 52%, rgba(0,0,0,0) 50%, rgba(0,0,0,${k}) 100%)`, pointerEvents: 'none'}} />
);

export const ChurchDollyTest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <CharacterStyleContext.Provider value={STYLE}>
      <AbsoluteFill style={{background: '#000'}}>
        <SetShot dir="church_dolly">
          {(cam) => {
            const p = cam.placePerson([-0.8, 10.2]);
            return p.visible ? (
              <Dim id="dimMonk" k={0.86}>
                <Person look={MONK} x={p.x} y={p.y} scale={p.scale} t={t + 2} seed={21} expression="serene" pose="idle" turn={0.35} lookX={0.5} lookY={-0.05} />
              </Dim>
            ) : null;
          }}
        </SetShot>
        <Vignette />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

/* Test (b): 4 s in the monastery cell — candle + lampada flicker (Blender keyframes), cool moonlight through the deep-set
   window; dust motes drift ONLY inside the light shaft, whose outline is projected from 3D with the same camera. */
import {random} from 'remotion';
export const CellTest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <SetShot dir="cell_corner" fg={false}>
        {(cam) => {
          const q = [[0.69, 3.05, 1.71], [1.31, 3.05, 1.71], [1.43, 1.15, 0.0], [0.57, 1.15, 0.0]].map((p) => cam.project(p as [number, number, number]));
          if (q.some((p) => !p.visible)) return null;
          const d = 'M ' + q.map((p) => `${p.x} ${p.y}`).join(' L ') + ' Z';
          return (
            <g>
              <defs><clipPath id="shaftClip"><path d={d} /></clipPath></defs>
              <g clipPath="url(#shaftClip)">
                {Array.from({length: 46}).map((_, i) => {
                  const u = random(`dx${i}`), v = (random(`dy${i}`) + t * (0.02 + random(`ds${i}`) * 0.03)) % 1;
                  const a = q[0], b = q[1], c = q[2], e = q[3];
                  const lx = a.x + (e.x - a.x) * v, ly = a.y + (e.y - a.y) * v, rx = b.x + (c.x - b.x) * v, ry = b.y + (c.y - b.y) * v;
                  const x = lx + (rx - lx) * u + Math.sin(t * 0.7 + i) * 6, y = ly + (ry - ly) * u;
                  return <circle key={i} cx={x} cy={y} r={1.6 + random(`dr${i}`) * 2.2} fill="#EAF2FF" opacity={0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1))} />;
                })}
              </g>
            </g>
          );
        }}
      </SetShot>
      <Vignette k={0.6} />
    </AbsoluteFill>
  );
};
