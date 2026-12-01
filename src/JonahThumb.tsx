import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/* Jonah thumbnail: Jonah before the whale (top) / Christ on the shattered gates of Hades (bottom). */
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 0, right: 0};
export const JonahThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1010, overflow: 'hidden'}}>
      <Img src={staticFile('jonah/thumb_whale.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0) 28%)'}} />
    </div>
    <div style={{position: 'absolute', left: 0, top: 1010, width: 1080, height: 910, overflow: 'hidden'}}>
      <Img src={staticFile('jonah/thumb_christ.png')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%'}} />
    </div>
    {/* gold seam with the question */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 952, height: 120, background: '#140D07', borderTop: '8px solid #E0BE4A', borderBottom: '8px solid #E0BE4A'}} />
    <div style={{...T, top: 968, fontSize: 64, color: '#FFD93B', WebkitTextStroke: '10px #000', letterSpacing: 1}}>WHAT IT REALLY MEANT</div>
    <div style={{...T, top: 70, fontSize: 104, lineHeight: 1.0, color: '#FFFFFF', WebkitTextStroke: '16px #000'}}>JONAH'S<br /><span style={{color: '#FFD93B', fontSize: 150}}>3 DAYS</span></div>
  </AbsoluteFill>
);
