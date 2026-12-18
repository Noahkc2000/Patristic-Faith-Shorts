/* Stand-alone preview entry for the T1 QA comp (no change to src/Root.tsx needed):
   npx remotion still src/engine/motion/_preview/index.tsx MotionUpgradeTest out/mut.png --frame=210
   npx remotion render src/engine/motion/_preview/index.tsx MotionUpgradeTest out/mut.mp4 */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MotionUpgradeTest} from '../MotionUpgradeTest';
const R: React.FC = () => <Composition id="MotionUpgradeTest" component={MotionUpgradeTest} durationInFrames={360} fps={30} width={1080} height={1920} />;
registerRoot(R);
