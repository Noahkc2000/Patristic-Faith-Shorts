/* QA sheet for the hero sets (Ultra T18): any place, from any of its five saved angles, at any of its hours, with or without
   people standing where the angle says they stand. Props: {set, angle (0-4), hour?, people?, card?}.
   Render: npx remotion still HeroSetSheet out.png --props='{"set":"nazarethHouse","angle":0}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Char3} from '../Stylized3DEnvironment';
import {paintedCharLight} from '../PaintedLight';
import type {PaintedPresetName} from '../PaintedLight';
import {LampRig, LampstandStyle, lampLook} from '../Lampstand';
import {FISHERMAN, GALILEAN_WOMAN} from '../../lore/loreCast';
import {HeroSetShot, angleOf, hourFor, presetFor} from './HeroSet';
import {heroSet} from './index';

export const HeroSetSheet: React.FC<{set?: string; angle?: number; hour?: string; people?: boolean; card?: boolean}> = ({set = 'nazarethHouse', angle = 0, hour, people = true, card = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const def = heroSet(set), a = angleOf(def, angle), h = hourFor(def, a, hour as PaintedPresetName | undefined), P = presetFor(def, h, a);
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle={angle} hour={h} t={t} characters={(cam) => {
        if (!people || a.size === 'INSERT') return [];
        const cl = paintedCharLight(P, cam), out: Char3[] = [];
        const face = (from: [number, number, number], to?: [number, number, number]) => (to ? to[0] < from[0] : cam.pos[0] < from[0]);
        out.push({id: 'a', pos: a.subject, render: (p) => <LampstandStyle><LampRig {...p} look={lampLook(FISHERMAN)} t={t} seed={11} flip={face(a.subject, a.second)} light={cl} formLight bounce="#C8B494" /></LampstandStyle>});
        if (a.second) out.push({id: 'b', pos: a.second, render: (p) => <LampstandStyle><LampRig {...p} look={lampLook(GALILEAN_WOMAN)} t={t} seed={23} flip={face(a.second!, a.subject)} light={cl} formLight bounce="#C8B494" /></LampstandStyle>});
        return out;
      }} />
      {card && <div style={{position: 'absolute', left: 40, top: 150, right: 180, fontFamily: 'Montserrat, sans-serif', color: '#FFFFFF', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>
        <div style={{fontSize: 34, fontWeight: 800}}>{def.name}</div>
        <div style={{fontSize: 26, fontWeight: 700}}>{`${angle + 1}. ${a.name} · ${a.size}, ${a.angle} · ${h}`}</div>
      </div>}
    </AbsoluteFill>
  );
};
