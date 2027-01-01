// Audio for the 3D explainer channel: the voice, the tension bed (baked −26 LUFS; ducks −4.4 dB under speech,
// never digital silence) and every cue from build.json (whoosh / pop / tick / sub drop / riser / hand cues).
import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {dbToGain} from './motion';
import type {Build} from './types';

export const SoundLayer: React.FC<{b: Build}> = ({b}) => {
  const {fps, durationInFrames: D} = useVideoConfig();
  const speaking = React.useCallback((f: number) => {
    const t = f / fps;
    return b.words.some((w) => t >= w.start - 0.06 && t <= w.end + 0.12) ? 1 : 0;
  }, [b.words, fps]);
  // smoothed speech envelope (±4 frames) so the bed glides down/up instead of jumping
  const env = React.useMemo(() => {
    const raw = Array.from({length: D}, (_, f) => speaking(f));
    return raw.map((_, f) => {
      let s = 0;
      for (let k = -4; k <= 4; k++) s += raw[Math.max(0, Math.min(D - 1, f + k))];
      return s / 9;
    });
  }, [D, speaking]);
  return (
    <>
      {b.voice && <Audio src={staticFile(b.voice)} />}
      {b.bed && (
        <Audio src={staticFile(b.bed)} loop
          volume={(f) => (1 - 0.4 * (env[f] ?? 0)) * Math.min(1, (D - f) / 6)} />
      )}
      {b.cues.map((c, i) => (
        <Sequence key={i} from={c.at} durationInFrames={c.dur ?? Infinity} name={c.why} layout="none">
          <Audio src={staticFile(c.src)}
            volume={c.dur ? (f) => dbToGain(c.db) * Math.max(0, Math.min(1, (c.dur! - f) / 5)) : dbToGain(c.db)} />
        </Sequence>
      ))}
    </>
  );
};
