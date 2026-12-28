import React from 'react';
import {Composition} from 'remotion';
import {FaithOpen} from './FaithOpen';
import {FaithThumb} from './FaithThumb';
import {FAITH_SHEET_PAGES, FaithSheets} from './FaithSheets';
import {CUT, fr, shotFrames} from './faithTimes';
/* The compositions of "faith" that belong to the shared pieces and the opening. Included once from src/Root.tsx. */
const F31 = shotFrames(31);
export const FaithCompsOpen: React.FC = () => (
  <>
    <Composition id="FaithOpen" component={FaithOpen} durationInFrames={fr(CUT[4]) + F31[1] - F31[0]} fps={30} width={1080} height={1920} defaultProps={{version: 1 as const}} />
    <Composition id="FaithThumb" component={FaithThumb} durationInFrames={2} fps={30} width={1080} height={1920} defaultProps={{v: 'a'}} />
    <Composition id="FaithSheets" component={FaithSheets} durationInFrames={FAITH_SHEET_PAGES} fps={30} width={1080} height={1920} />
  </>
);
