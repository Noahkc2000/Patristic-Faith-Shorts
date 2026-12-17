import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext} from '../characters/Person';
import {S1Bishop, S1Santa} from './SantaScenes';

/* Thumbnail (THUMBNAILS.md): ONE face, split down the middle — Santa on the left, the same man as the 4th-century bishop on
   the right, a gold seam between; 3 words that ADD to the title ("Santa Was a Real Man"): THE REAL SANTA. */
export const SantaThumb: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{clipPath: 'inset(0 540px 0 0)'}}><S1Santa t={0.4} /></AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 540px)'}}><S1Bishop t={0.4} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 536, top: 0, width: 8, height: 1920, background: '#FFF4D0', boxShadow: '0 0 40px 14px rgba(255,214,120,0.85)'}} />
      <div style={{position: 'absolute', left: 0, top: 180, width: 1080, textAlign: 'center', fontFamily: "'Montserrat', 'Arial Black', sans-serif", fontWeight: 900,
        lineHeight: 1.0, WebkitTextStroke: '14px #1B1611', paintOrder: 'stroke fill', textShadow: '0 8px 16px rgba(0,0,0,0.6)'}}>
        <div style={{fontSize: 120, color: '#FFFFFF'}}>THE <span style={{color: '#FFD93B', fontSize: 170}}>REAL</span></div>
        <div style={{fontSize: 150, color: '#FFFFFF'}}>SANTA</div>
      </div>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
