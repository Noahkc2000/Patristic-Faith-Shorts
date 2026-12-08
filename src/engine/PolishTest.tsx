/* QA composition for the viral-polish kit (composition `PolishTest`, 7 s): the stylized porch shot with the war video's
   first 7 s of voice, SoundEngine foley (cut whoosh, label pop, impact thud, riser into a "twist", fire bed), the ducked
   MusicBed, the focus vignette, captions in the locked 62–72 % band, and the loop whip back into frame 1. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PorchShot} from './Stylized3DDemo';
import {SoundEngine, MusicBed, Word} from './SoundEngine';
import {FocusVignette, CAPTION_LOCK, FOCAL} from './ViewerFocus';
import {LoopWhip} from './LoopBack';
import words from '../data/war_words.json';

const W = (words as Word[]).filter((w) => w.end < 7);
export const PolishTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const word = W.find((w) => t >= w.start && t < w.end + 0.15);
  const labelOn = frame >= 75;
  return (
    <AbsoluteFill>
      <LoopWhip firstFrame={<PorchShot t={0} />}>
        <PorchShot t={t} />
      </LoopWhip>
      <FocusVignette />
      {labelOn && <div style={{position: 'absolute', top: 420, width: 1080, textAlign: 'center', fontFamily: 'Cinzel', fontSize: 64, color: FOCAL.gold, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', transform: `scale(${Math.min(1, 0.9 + (frame - 75) * 0.035)})`}}>JOHN 10:23</div>}
      {word && <div style={{position: 'absolute', top: CAPTION_LOCK.top, width: 1080, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: CAPTION_LOCK.size, color: '#FFD93B', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', textShadow: '0 8px 14px rgba(0,0,0,0.6)'}}>{word.word.toUpperCase()}</div>}
      <Sequence durationInFrames={210} layout="none"><Audio src={staticFile('war/voice.mp3')} /></Sequence>
      <SoundEngine cues={{cuts: [96], pops: [75], impacts: [150], twists: [186], ambience: [{from: 0, to: 210, sfx: 'ambient-fire'}]}} />
      <MusicBed src={staticFile('sfx_lib/pro/music/prayer_score_piano_strings_54s.mp3')} words={W} />
    </AbsoluteFill>
  );
};
