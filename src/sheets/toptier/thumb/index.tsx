/* Stand-alone entry for the thumbnail lab's proof picture (src/Root.tsx is not touched):
   npx remotion still src/sheets/toptier/thumb/index.tsx ThumbProof out/thumb/nicholas/proof/nicholas_proof.png --scale=2 --gl=angle */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '../../../fonts';
import {ThumbProof} from './ThumbProof';

const R: React.FC = () => <Composition id="ThumbProof" component={ThumbProof} durationInFrames={1} fps={30} width={1080} height={1920} />;
registerRoot(R);
