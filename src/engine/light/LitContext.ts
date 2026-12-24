/* LitContext — the light settings a <Lit> wrapper hands to every CharacterRig / LampRig inside it (Ultra T21).
   Kept in its own small file so the rig can read it without importing the planner. Null = no plan: the rig behaves
   exactly as it always has. A prop written on the rig itself always wins over the plan. */
import React from 'react';

export type LitRig = {light: {color: string; angle: number; strength: number}; formLight: false | 'soft' | 'cel'; formDepth: number; rim: boolean; rimWidth: number; bounce?: string; lightWrap?: string; shadowOpacity: number; /** opt-in (2026-12-21): soften the stepped edge of the shadow side (see CharacterRig `formEdge`) */ formEdge?: number};
export const LitContext = React.createContext<LitRig | null>(null);
/** Top-tier worlds (2026-12-24): how much of a plan's dimming the people of a lamp-lit place take when the scene does not
    say (`dim` on <Lit>). A hero set with its room shade on gives the place's own strength here, so that walls and people
    are dimmed alike without anyone remembering a number. Undefined = no room shade: <Lit> keeps its own default (all of it). */
export const RoomDimContext = React.createContext<number | undefined>(undefined);
