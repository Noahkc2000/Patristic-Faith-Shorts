import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {CharacterSheet} from './CharacterSheet';
import {FathersSheet} from './FathersSheet';
import {ClipsEdit, clipsEditDuration} from './ClipsEdit';
import {MonkStudy} from './experiments/MonkStudy';
import {Episode1, episode1Duration} from './Episode1';
import {FPS, H, W} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episode1" component={Episode1} durationInFrames={episode1Duration} fps={FPS} width={W} height={H} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FathersSheet" component={FathersSheet} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="ClipsEdit" component={ClipsEdit} durationInFrames={clipsEditDuration} fps={FPS} width={W} height={H} />
    <Composition id="MonkStudy" component={MonkStudy} durationInFrames={300} fps={FPS} width={W} height={H} />
  </>
);
