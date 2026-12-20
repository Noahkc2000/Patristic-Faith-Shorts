/* LitContext — the light settings a <Lit> wrapper hands to every CharacterRig / LampRig inside it (Ultra T21).
   Kept in its own small file so the rig can read it without importing the planner. Null = no plan: the rig behaves
   exactly as it always has. A prop written on the rig itself always wins over the plan. */
import React from 'react';

export type LitRig = {light: {color: string; angle: number; strength: number}; formLight: false | 'soft' | 'cel'; formDepth: number; rim: boolean; rimWidth: number; bounce?: string; lightWrap?: string; shadowOpacity: number};
export const LitContext = React.createContext<LitRig | null>(null);
