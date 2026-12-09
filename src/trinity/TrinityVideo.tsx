import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './TrinityScenes';
import {TRINITY_TOTAL, ShotProps, T, tlT} from './trinityTimes';
import wordsJson from '../data/trinity_words.json';

/* "What is the Trinity, in one scene?" — Matthew 3:16–17 · Mark 12:29 · Matthew 28:19.
   Hook H8 sceptic's question ("If Jesus is God… who's talking to Him from the sky?") · S7 argument as a journey ·
   E3 quiet revelation + E1 line/visual loop as a HIDDEN ENDING ("…the three are one God." → "If Jesus is God…"). */
export const trinityDuration = Math.round(TRINITY_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // Hook Master: the frame-65 angle change (whip up into the sky)
export const SHOTS_TRINITY: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: Christ already rising out of the Jordan (low angle), the sky splits gold at frame 30'},
  {s: CUT2, C: S.S2, name: 'S2 POV up into the opened sky; the dove comes down toward the lens'},
  {s: T.this1, C: S.S3, name: 'S3 WIDE: the Jordan, John baptising, the crowd on the far bank'},
  {s: T.he1, C: S.S4, name: "S4 OTS past John's back: Christ rises from the water"},
  {s: T.spirit1, C: S.S5, name: 'S5 low angle: the heavens open, the dove descends onto Him'},
  {s: T.voice1, C: S.S6, name: 'S6 "This is my beloved Son": rays pulse, the crowd reacts'},
  {s: T.count, C: S.S7, name: 'S7 COUNT THEM: 1 the Son · 2 the Spirit · 3 the Father · ALL AT ONCE'},
  {s: T.so1, C: S.S8, name: 'S8 from above: the Father → to His Son'},
  {s: T.thats, C: S.S9, name: "S9 water / ice / steam: one thing taking turns ✕ doesn't fit"},
  {s: T.here, C: S.S10, name: 'S10 back in the river: all three at the same moment'},
  {s: T.but, C: S.S11, name: 'S11 the Temple: "The Lord our God, the Lord is one" (Mark 12:29)'},
  {s: T.so2, C: S.S12, name: 'S12 the frame splits into three: 3 GODS?'},
  {s: T.later, C: S.S13, name: 'S13 a mountain in Galilee: "in the name of the Father and of the Son and of the Holy Spirit"'},
  {s: T.not - 0.3, C: S.S14, name: 'S14 NAMES → the S falls off → NAME'},
  {s: T.because, C: S.S15, name: 'S15 the river again: one God — the camera returns to frame 1 (loop)'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['once.', 'one', 'God.'], emphasisAt: [T.once, T.one2, T.godLast],
  keep: ['If Jesus', 'is God', "who's talking", 'from the sky', 'a dove', 'landing on him', "Jesus' baptism", 'Jordan River', 'from the water',
    'The Spirit of God', 'like a dove', 'a voice says', 'This is', 'my beloved Son', 'Count them', 'The Son', 'in the water', 'the Spirit,', 'the dove',
    'the Father,', 'the voice', 'all three', 'at once', "So who's", 'talking?', 'The Father', 'to his Son', "That's why", 'water, ice,', 'and steam', "doesn't fit",
    'Here,', 'nobody takes turns', 'But Jesus', 'himself taught', 'that God', 'is one', 'So are these', 'three gods', 'Later,', 'he tells', 'his followers',
    'to baptize', 'in the name', 'of the Father', 'and of the Son', 'and of the Holy Spirit', 'Not names,', 'one name,', 'because', 'the three', 'are one God'],
  hide: [] as [string, string][],
};
const HOOK_CAP_END = 3.7;   // hook caption sits at 38–45 % (Hook Master) until line 1 ends, then the locked band (62–72 %);
// the last shot (Christ rising, looping into frame 1) uses the hook height again so the caption never crosses His rising face

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_TRINITY.length; i++) if (t >= SHOTS_TRINITY[i].s) idx = i;
  const Cur = SHOTS_TRINITY[idx].C;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cur t={t} T={T} />
    </AbsoluteFill>
  );
};

export const TrinityVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_TRINITY.map((s) => s.s), FPS).filter((c) => c !== f(CUT2));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_CAP_END || t >= T.because - 0.05
          ? <Captions tl={tlT} options={CAPTIONS} top={t < HOOK_CAP_END ? 770 : 600} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />
          : <Captions tl={tlT} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('trinity/voice.mp3')} />
        {/* foley: whoosh before every cut, the frame-65 whip, pops on labels/badges, sub hits on the two reveals, a riser into
            "Later", the Silence Rule before "Not names", the river bed */}
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [f(CUT2)],
          pops: [T.jordan, T.baptism, T.quote, T.son2, T.spirit2, T.father1, T.three1, T.father2, T.son3, T.water2, T.ice, T.steam, T.taught,
            T.three2, T.baptize, T.fatherQ, T.sonQ, T.holy, T.not, T.one3].map(f),
          impacts: [f(T.one2 + 0.31)],
          reveals: [f(T.quote), f(T.one2)],
          twists: [f(T.later)],
          gestures: [f(T.taught - 0.15), f(T.later + 0.3), f(T.baptize - 0.1)],
          extra: [{frame: f(T.fit), sfx: 'thud', db: -20}],
          ambience: [{from: 0, to: f(T.but), sfx: 'ambient-wind', db: -32}, {from: f(T.so2), to: trinityDuration, sfx: 'ambient-wind', db: -32}],
          silences: [f(T.not)],
        }} />
        {/* water: the rise on frame 0 and again in S4, water streaming off, the river bed, the dove's wings */}
        <Audio src={staticFile('sfx_lib/trinity/rise_splash.wav')} volume={0.45} />
        <Sequence from={f(T.rises - 0.05)}><Audio src={staticFile('sfx_lib/trinity/rise_splash.wav')} volume={0.32} /></Sequence>
        <Sequence from={f(0.3)} durationInFrames={f(2)}><Audio src={staticFile('sfx_lib/trinity/stream_off.wav')} volume={0.22} /></Sequence>
        <Sequence from={f(T.rises + 0.3)} durationInFrames={f(2)}><Audio src={staticFile('sfx_lib/trinity/stream_off.wav')} volume={0.18} /></Sequence>
        {[3.6, 4.5, T.spirit1 + 0.4, T.comes + 0.3].map((s, i) => (
          <Sequence key={i} from={f(s)} durationInFrames={f(0.8)}><Audio src={staticFile('sfx_lib/trinity/wing_flap.wav')} volume={0.2} /></Sequence>
        ))}
        {/* river bed under the river shots (file stored −20 dB; ×0.4 ≈ −28 dB) — silent in the Temple and on the mountain */}
        <Sequence from={0} durationInFrames={f(T.but)}><Audio src={staticFile('sfx_lib/trinity/river_bed.wav')} volume={0.4} /></Sequence>
        <Sequence from={f(T.because)}><Audio src={staticFile('sfx_lib/trinity/river_bed.wav')} volume={0.4} startFrom={f(T.because)} /></Sequence>
        {/* the story score composed to this voiceover (ElevenLabs Music, unresolved ending), −20 dB copy, ducks under the voice */}
        <MusicBed src={staticFile('sfx/music_trinity.mp3')} fileDb={-20} words={wordsJson} silences={[f(T.not)]} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
