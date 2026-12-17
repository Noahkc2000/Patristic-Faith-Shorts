// Separate Remotion entry for the Hard to Fathom brand art (does not touch the main project's Root).
// Render: npx remotion still projects/_brand/src/htf_mascot/index.tsx HtfBanner out.png --frame=0
//         npx remotion render projects/_brand/src/htf_mascot/index.tsx HtfBanner out.mp4
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Banner, LOOP} from './Banner';
import {Pfp} from './Pfp';

const Root: React.FC = () => (
  <>
    <Composition id="HtfBanner" component={Banner} width={2560} height={1440} fps={30} durationInFrames={LOOP} />
    <Composition id="HtfPfp" component={Pfp} width={800} height={800} fps={30} durationInFrames={LOOP} defaultProps={{v: 'mascot'}} />
  </>
);
registerRoot(Root);
