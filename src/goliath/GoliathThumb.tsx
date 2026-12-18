import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext} from '../characters/Person';
import {S13} from './GoliathScenes';
import {T} from './goliathTimes';

/* Thumbnail (THUMBNAILS.md): the giant's bronze helmet close, the stone a hand's width from the bare forehead strip;
   2 words that ADD to the title ("Goliath's Armor Missed One Spot"): ONE SPOT? — the picture shows which. */
export const GoliathThumb: React.FC<{dt?: number}> = ({dt = 0.1}) => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical', hands: 'defined'}}>
    <AbsoluteFill style={{background: '#000'}}>
      <S13 t={T.sankW - 0.06 - dt} T={T} lift={0} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        {/* the stone a hand's width from the bare strip of forehead, a motion streak behind it */}
        <ellipse cx={590} cy={850} rx={150} ry={46} fill="none" stroke="#E0302A" strokeWidth={12} />
        <path d="M -20 930 L 330 866" stroke="#FFFFFF" strokeWidth={40} strokeLinecap="round" opacity={0.45} />
        <path d="M 80 914 L 330 868" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.8} />
        <ellipse cx={362} cy={862} rx={46} ry={37} fill="#A49C8C" stroke="#16110C" strokeWidth={8} />
        <path d="M 336 848 Q 356 834 382 840" stroke="#D8D0C0" strokeWidth={7} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 150, width: 1080, textAlign: 'center', fontFamily: "'Montserrat', 'Arial Black', sans-serif", fontWeight: 900,
        lineHeight: 1.0, WebkitTextStroke: '14px #1B1611', paintOrder: 'stroke fill', textShadow: '0 8px 16px rgba(0,0,0,0.6)'}}>
        <div style={{fontSize: 130, color: '#FFFFFF'}}>ONE</div>
        <div style={{fontSize: 200, color: '#FFD93B'}}>SPOT</div>
      </div>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
