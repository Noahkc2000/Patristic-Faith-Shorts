import React from 'react';
import {Composition} from 'remotion';
import {SIN_CAST_PAGES, SIN_SET_PAGES, SinCastSheet, SinSetTest} from './SinSheets';
import {SinOpenA, SinOpenB, SinOpenC, SinOpenD} from './SinOpen';
import {SinThumb} from './SinThumb';
import {SinVideo} from './SinVideo';
import {CUT, SIN_FRAMES, fr} from './sinTimes';
/* The compositions of the sin video that belong to the MAIN build (cast sheet, set test, opening versions, the video).
   One file per builder so two builders never edit the same registration file. Included once from src/Root.tsx. */
const OPEN_FRAMES = fr(CUT[4]);
export const SinCompsMain: React.FC = () => (
  <>
    <Composition id="Sin" component={SinVideo} durationInFrames={SIN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SinCastSheet" component={SinCastSheet} durationInFrames={SIN_CAST_PAGES} fps={30} width={1080} height={1920} />
    <Composition id="SinSetTest" component={SinSetTest} durationInFrames={SIN_SET_PAGES} fps={30} width={1080} height={1920} />
    <Composition id="SinOpenB" component={SinOpenB} durationInFrames={OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SinOpenA" component={SinOpenA} durationInFrames={OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SinOpenD" component={SinOpenD} durationInFrames={OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SinThumb" component={SinThumb} durationInFrames={2} fps={30} width={1080} height={1920} defaultProps={{v: 'a'}} />
    <Composition id="SinOpenC" component={SinOpenC} durationInFrames={OPEN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
