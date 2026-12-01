import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/* Single-scene Jonah thumbnails: one strong image + a short, honest hook (top) + a small kicker line. */
type Props = {img: string; pos: string; top: string[]; gold: number; kicker?: string; kickerTop?: number; dark?: number; shift?: number; goldSize?: number};
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 30, right: 30};
export const JonahSingle: React.FC<Props> = ({img, pos, top, gold, kicker, kickerTop = 1340, dark = 0.55, shift = 0, goldSize = 150}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile(`jonah/${img}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `translateY(${shift}px)`}} />
    <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${dark}), rgba(0,0,0,0) 34%)`}} />
    <div style={{...T, top: 90, lineHeight: 1.02}}>
      {top.map((l, i) => (
        <div key={i} style={{fontSize: i === gold ? goldSize : 104, color: i === gold ? '#FFD93B' : '#FFFFFF', WebkitTextStroke: `${i === gold ? 18 : 14}px #000`}}>{l}</div>
      ))}
    </div>
    {kicker && (
      <div style={{position: 'absolute', left: 90, right: 90, top: kickerTop, background: '#140D07', border: '6px solid #E0BE4A', borderRadius: 18, padding: '18px 10px'}}>
        <div style={{...T, position: 'static', fontSize: 60, color: '#FFD93B', WebkitTextStroke: '8px #000'}}>{kicker}</div>
      </div>
    )}
  </AbsoluteFill>
);

export const JonahT1: React.FC = () => <JonahSingle img="thumb_whale.png" pos="50% 60%" top={["JONAH'S", '3 DAYS']} gold={1} kicker="WHAT THEY MEANT" kickerTop={1700} />;
export const JonahT2: React.FC = () => <JonahSingle img="thumb_christ.png" pos="50% 30%" shift={300} dark={0.85} top={['JESUS SAID', 'JONAH', 'WAS ABOUT HIM']} gold={1} kicker="MATTHEW 12:40" kickerTop={1720} />;
export const JonahT3: React.FC = () => <JonahSingle img="thumb_pray.png" pos="50% 35%" top={['OUT OF THE', 'BELLY', 'OF HADES']} gold={1} kicker="JONAH 2:2" kickerTop={1500} />;
export const JonahT4: React.FC = () => <JonahSingle img="thumb_descend.png" pos="50% 45%" top={['HE WENT DOWN', 'LIKE JONAH']} gold={1} kicker="NOT AS A PRISONER" kickerTop={1500} />;
export const JonahT5: React.FC = () => <JonahSingle img="thumb_tomb.png" pos="35% 50%" top={['LIKE JONAH', 'FROM THE WHALE']} gold={1} goldSize={96} kicker="CHRIST IS RISEN" kickerTop={1500} dark={0.45} />;
