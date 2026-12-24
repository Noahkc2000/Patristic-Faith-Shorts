/* WORLD SWITCHES (top-tier worlds, second pass, 2026-12-24): the new looks of the 3D sets, switched on in ONE place for
   everything inside. All of them are OFF unless said, so a video with no <WorldSwitches> renders exactly as before.

     <WorldSwitches shapeShadows>...the whole video or one shot...</WorldSwitches>
     <WorldSwitches air={{subject: 4.2, deepest: 16}}>...one shot...</WorldSwitches>      // metres from the camera

   Both stages read it: <Stylized3DEnvironment> (and so <HeroSetShot>) and <World3DStage>.
   A prop on the shot itself (`<Stylized3DEnvironment shapeShadows={false}>`, `<HeroSetShot air={...}>`) wins over this.

   `air` thrown from out here only FADES THE FAR PEOPLE: it cannot know whether the set inside is painted, so it never moves
   a fog (say `moveFog` for a plain set that is yours). To move the fog of a short set, give the shot its own `air`.
   These looks wait for the owner's yes (docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md). */
import React from 'react';

export type WorldSwitchValue = {
  /** people throw a shadow in their own shape, by the set's key light (./ShapedShadow.ts) */
  shapeShadows?: boolean;
  /** deeper air for the shot (./DepthAir.ts): metres from the camera to the main person and to the deepest wall.
      `amt` = the painted hour's fog strength when the set is painted (its `fogAmt`, 0.35 to 0.92; default 1). */
  air?: {subject: number; deepest: number; haze?: string; strength?: number; amt?: number; moveFog?: boolean};
};
export const WorldSwitchContext = React.createContext<WorldSwitchValue>({});
export const WorldSwitches: React.FC<WorldSwitchValue & {children: React.ReactNode}> = ({children, shapeShadows, air}) => (
  <WorldSwitchContext.Provider value={{shapeShadows, air}}>{children}</WorldSwitchContext.Provider>
);
