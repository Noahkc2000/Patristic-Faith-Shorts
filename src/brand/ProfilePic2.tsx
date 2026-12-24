import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampTop} from './ProfilePic';

/* PROFILE PICTURE OPTIONS, round 3 (owner 2026-12-24: "the outline of christ head at a side angle or something better and
   simplistic that matches the colors or banner ... like a church, blank color with the words gospel animated ... like a top
   channel type of profile picture"). 800x800; YouTube shows it as a CIRCLE, down to about 36 px in the Shorts feed.
   All seven use the BANNER's colours (lamplit brown, the wordmark's gold, the table runner's deep red, parchment), never navy.
   One simple shape each, no fine detail: it has to read at 36 px.
   Frame n of the comp `ProfileOptions` = option n (one bundle, seven stills):
     0 christ     the head of Christ in profile, a dark shape against lamplight (no ring: a ring round a holy head reads as a halo)
     1 christGold the same profile in gold on the runner's deep red, like a struck coin
     2 lamp       the illustrated clay lamp we already have, moved from navy onto the banner's warm brown
     3 book       an open Bible with light rising from it
     4 church     a small domed stone church, plain cross (for every Christian)
     5 words      GOSPEL ANIMATED on a plain colour (the owner's own idea; the test shows what happens to words at 36 px)
     6 cross      a plain gold cross with light behind it (an arch round a cross was tried: it read as a gravestone) */

const GOLD_HI = '#FADB8A', GOLD = '#E8B652', GOLD_LO = '#B27A22', PARCH = '#F4E8CE';
const BROWN0 = '#3A2412', BROWN1 = '#1E1208', BROWN2 = '#0C0703';
const RED0 = '#8C1F18', RED1 = '#5A100C', RED2 = '#2A0605';

const Defs: React.FC<{id: string}> = ({id}) => (
  <defs>
    <radialGradient id={`${id}br`} cx={400} cy={360} r={560} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={BROWN0} /><stop offset="0.6" stopColor={BROWN1} /><stop offset="1" stopColor={BROWN2} />
    </radialGradient>
    <radialGradient id={`${id}rd`} cx={400} cy={360} r={560} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={RED0} /><stop offset="0.6" stopColor={RED1} /><stop offset="1" stopColor={RED2} />
    </radialGradient>
    <linearGradient id={`${id}gd`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF3C8" /><stop offset="0.35" stopColor={GOLD_HI} /><stop offset="0.7" stopColor={GOLD} /><stop offset="1" stopColor={GOLD_LO} />
    </linearGradient>
    <filter id={`${id}gr`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.045 0" /></filter>
    <filter id={`${id}b12`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={12} /></filter>
    <filter id={`${id}b40`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={40} /></filter>
  </defs>
);

/** A clean edge just inside YouTube's circle: a dark band and one gold line, as on the banner's runner. */
const Ring: React.FC<{dark?: string}> = ({dark = BROWN2}) => (
  <g>
    <circle cx={400} cy={400} r={389} fill="none" stroke={dark} strokeWidth={22} />
    <circle cx={400} cy={400} r={372} fill="none" stroke={GOLD} strokeWidth={7} />
    <circle cx={400} cy={400} r={362} fill="none" stroke={GOLD_HI} strokeWidth={1.5} opacity={0.5} />
  </g>
);

const Grain: React.FC<{id: string}> = ({id}) => <rect width={800} height={800} filter={`url(#${id}gr)`} />;

/* ---- the head of Christ in profile, facing right (the viewer's right), head and shoulders.
   As the icons show Him: long hair that lies close to the head and falls behind the shoulder, a moderate beard, a long
   straight nose. A calm, level head. One closed shape, so it reads as a black shape at any size. ---- */
/** The face's edge, hairline to the tip of the beard (used again as the lit edge in the dark version). */
const CHRIST_EDGE =
  'M 462 205 ' +
  'C 486 222 500 258 500 290 ' +                 // forehead
  'C 499 298 494 302 492 308 ' +                 // brow, into the bridge of the nose
  'C 500 326 520 352 530 370 ' +                 // the nose, long and straight
  'C 534 380 524 388 508 386 ' +                 // tip, under the nose
  'C 504 394 512 402 514 410 ' +                 // moustache over the upper lip
  'C 512 414 506 416 504 418 ' +                 // the mouth
  'C 508 422 511 425 510 428 ' +                 // lower lip
  'C 508 432 504 434 502 436 ' +
  'C 514 446 522 472 516 498 ' +                 // the beard's front
  'C 512 516 504 532 486 534 ';                  // the beard's soft point
const CHRIST =
  CHRIST_EDGE +
  'C 470 536 452 522 444 502 ' +                 // under the beard, back to the throat (a shallow tuck: the beard grows from the jaw)
  'C 440 520 438 538 440 554 ' +                 // front of the neck
  'C 456 588 504 602 560 640 ' +                 // the chest and the near shoulder
  'C 610 676 636 740 640 810 ' +
  'L 110 810 ' +
  'C 116 740 150 676 250 628 ' +                 // the far shoulder; the hair ends ON it with a small flick
  'C 236 620 224 612 222 600 ' +
  'C 232 584 244 566 238 548 ' +                 // long hair in soft waves behind the neck
  'C 226 516 246 490 236 456 ' +
  'C 228 420 232 380 236 340 ' +                 // the back of the head
  'C 240 250 300 170 380 170 ' +                 // the crown
  'C 414 170 444 184 462 205 Z';
/** The FACE alone (light): the profile edge down to under the lip, then back along the top of the beard and up the temple. */
const CHRIST_FACE =
  'M 462 205 C 486 222 500 258 500 290 C 499 298 494 302 492 308 C 500 326 520 352 530 370 C 534 380 524 388 508 386 ' +
  'C 504 394 512 402 514 410 C 512 414 506 416 504 418 C 508 422 511 425 510 428 C 508 432 504 434 502 436 ' +
  'C 478 442 452 426 440 398 C 430 380 424 360 422 338 C 416 288 430 232 462 205 Z';
const CHRIST_STACHE = 'M 508 386 C 504 394 512 402 514 410 C 500 414 484 410 474 400 C 484 394 496 388 508 386 Z';
/** Two long strands, so the hair reads as hair that falls in waves, never as a hood. */
const CHRIST_STRANDS = [
  'M 404 180 C 334 204 300 300 312 396 C 320 462 286 530 300 606',
  'M 438 196 C 388 236 372 320 380 400 C 386 470 356 548 368 626',
];

const Christ: React.FC<{gold?: boolean}> = ({gold = false}) => {
  const id = gold ? 'pcg' : 'pcd';
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      {gold ? (
        <g transform="translate(22 0)">
          <rect x={-22} width={800} height={800} fill={`url(#${id}rd)`} />
          <path d={CHRIST} transform="translate(8 14)" fill="#000" opacity={0.45} filter={`url(#${id}b12)`} />
          {/* hair, beard and robe in the deeper gold; the face in the light gold: three tones, one shape */}
          <path d={CHRIST} fill="#C08A30" stroke="#2A0605" strokeWidth={6} strokeLinejoin="round" />
          <path d={CHRIST_FACE} fill={`url(#${id}gd)`} />
          <path d={CHRIST_STACHE} fill="#C08A30" />
          {CHRIST_STRANDS.map((d) => <path key={d} d={d} fill="none" stroke="#8A5A18" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
          <path d="M 440 554 C 456 588 504 602 560 640" fill="none" stroke="#8A5A18" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        </g>
      ) : (
        <g>
          {/* lamplight in FRONT of the face (the viewer's right), never a disc behind the head */}
          <rect width={800} height={800} fill={BROWN2} />
          <radialGradient id={`${id}lt`} cx={640} cy={330} r={620} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFDC98" /><stop offset="0.3" stopColor="#E8A24C" /><stop offset="0.6" stopColor="#8A4A1A" /><stop offset="0.85" stopColor="#2E1708" /><stop offset="1" stopColor={BROWN2} />
          </radialGradient>
          <rect width={800} height={800} fill={`url(#${id}lt)`} />
          <g transform="translate(22 0)">
            <path d={CHRIST} fill="#120A05" />
            {/* the light catches the edge of the face and beard */}
            <path d={CHRIST_EDGE} fill="none" stroke="#FFD890" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
          </g>
        </g>
      )}
      <Grain id={id} />
    </svg>
  );
};

const Lamp: React.FC = () => {
  const id = 'plm';
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      <defs>
        <radialGradient id={`${id}a`} cx={598} cy={300} r={320} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFC870" stopOpacity={0.6} /><stop offset="0.4" stopColor="#FFA048" stopOpacity={0.2} /><stop offset="1" stopColor="#FF9030" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}p`} cx={520} cy={600} r={340} gradientUnits="userSpaceOnUse" gradientTransform="translate(0 420) scale(1 0.3)">
          <stop offset="0" stopColor="#FFB860" stopOpacity={0.6} /><stop offset="0.6" stopColor="#C87838" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1708" /><stop offset="1" stopColor="#0A0502" /></linearGradient>
        <clipPath id={`${id}c`}><circle cx={400} cy={400} r={372} /></clipPath>
      </defs>
      <rect width={800} height={800} fill={`url(#${id}br)`} />
      <g clipPath={`url(#${id}c)`}>
        <path d="M 0 560 Q 400 540 800 560 L 800 800 L 0 800 Z" fill={`url(#${id}s)`} />
        <path d="M 0 560 Q 400 540 800 560" fill="none" stroke="#5A3A1C" strokeWidth={2} opacity={0.7} />
        <rect width={800} height={800} fill={`url(#${id}p)`} style={{mixBlendMode: 'screen'}} />
        <circle cx={598} cy={300} r={320} fill={`url(#${id}a)`} style={{mixBlendMode: 'screen'}} />
      </g>
      <LampTop x={372} y={482} s={1.22} t={0.55} flame={1.75} />
      <Grain id={id} />
      <Ring />
    </svg>
  );
};

const Book: React.FC = () => {
  const id = 'pbk';
  const rays = [-62, -41, -20, 0, 20, 41, 62];
  const page = (sd: number) => `M 400 548 C ${400 + sd * 60} 506 ${400 + sd * 170} 500 ${400 + sd * 252} 524 L ${400 + sd * 252} 664 C ${400 + sd * 170} 640 ${400 + sd * 60} 646 400 690 Z`;
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      <defs>
        <linearGradient id={`${id}ry`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="0.6" stopColor={GOLD} stopOpacity={0.55} /><stop offset="1" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={800} height={800} fill={`url(#${id}br)`} />
      <ellipse cx={400} cy={470} rx={250} ry={210} fill="#FFB050" opacity={0.3} filter={`url(#${id}b40)`} />
      {rays.map((a) => (
        <path key={a} d="M -17 0 L -30 -400 L 30 -400 L 17 0 Z" fill={`url(#${id}ry)`} transform={`translate(400 540) rotate(${a})`} />
      ))}
      {/* the cover under the pages, then the two pages */}
      <path d="M 136 540 L 136 690 C 230 664 330 672 400 716 C 470 672 570 664 664 690 L 664 540 Z" fill="#5A100C" stroke={BROWN2} strokeWidth={7} strokeLinejoin="round" />
      <path d={page(-1)} fill={`url(#${id}gd)`} stroke={BROWN2} strokeWidth={7} strokeLinejoin="round" />
      <path d={page(1)} fill={`url(#${id}gd)`} stroke={BROWN2} strokeWidth={7} strokeLinejoin="round" />
      <path d={page(-1)} fill="#7A4A14" opacity={0.18} />
      <Grain id={id} />
      <Ring />
    </svg>
  );
};

const Church: React.FC = () => {
  const id = 'pch';
  const ink = BROWN2, sw = 7;
  const win = (x: number, y: number, w: number, h: number) => `M ${x - w / 2} ${y + h} L ${x - w / 2} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2} L ${x + w / 2} ${y + h} Z`;
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      <rect width={800} height={800} fill={`url(#${id}rd)`} />
      <ellipse cx={400} cy={430} rx={270} ry={230} fill="#FFB050" opacity={0.22} filter={`url(#${id}b40)`} />
      <g fill={`url(#${id}gd)`} stroke={ink} strokeWidth={sw} strokeLinejoin="round">
        {/* a plain cross, the dome, the drum */}
        <path d="M 389 118 L 411 118 L 411 150 L 440 150 L 440 172 L 411 172 L 411 226 L 389 226 L 389 172 L 360 172 L 360 150 L 389 150 Z" />
        <path d="M 296 330 C 296 252 344 218 400 218 C 456 218 504 252 504 330 Z" />
        <rect x={312} y={328} width={176} height={86} />
        {/* the two side aisles with their half-round roofs, then the nave with its low gable */}
        <path d="M 168 652 L 168 520 A 62 62 0 0 1 292 520 L 292 652 Z" />
        <path d="M 508 652 L 508 520 A 62 62 0 0 1 632 520 L 632 652 Z" />
        <path d="M 252 652 L 252 452 L 400 396 L 548 452 L 548 652 Z" />
        <rect x={140} y={650} width={520} height={26} rx={4} />
      </g>
      <g fill="#2A0605">
        <path d={win(400, 520, 96, 132)} />
        <path d={win(352, 346, 26, 56)} /><path d={win(400, 346, 26, 56)} /><path d={win(448, 346, 26, 56)} />
        <path d={win(230, 520, 30, 74)} /><path d={win(570, 520, 30, 74)} />
        <circle cx={400} cy={462} r={18} />
      </g>
      <Grain id={id} />
      <Ring dark={RED2} />
    </svg>
  );
};

const Words: React.FC = () => {
  const id = 'pwd';
  const f = "'Cinzel', serif";
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      <rect width={800} height={800} fill={`url(#${id}br)`} />
      <text x={400} y={392} textAnchor="middle" fontFamily={f} fontWeight={900} fontSize={136} letterSpacing={6} fill={`url(#${id}gd)`} stroke={BROWN2} strokeWidth={5} paintOrder="stroke">GOSPEL</text>
      <line x1={196} y1={428} x2={604} y2={428} stroke={GOLD} strokeWidth={5} />
      <text x={400} y={510} textAnchor="middle" fontFamily={f} fontWeight={700} fontSize={78} letterSpacing={8} fill={PARCH} stroke={BROWN2} strokeWidth={4} paintOrder="stroke">ANIMATED</text>
      <Grain id={id} />
      <Ring />
    </svg>
  );
};

const Cross: React.FC = () => {
  const id = 'pcr';
  const rays = Array.from({length: 16}).map((_, i) => i * 22.5);
  return (
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Defs id={id} />
      <defs>
        <linearGradient id={`${id}ry`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} /><stop offset="0.55" stopColor={GOLD} stopOpacity={0.4} /><stop offset="1" stopColor={GOLD} stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={800} height={800} fill={`url(#${id}rd)`} />
      <circle cx={400} cy={380} r={230} fill="#FFB050" opacity={0.3} filter={`url(#${id}b40)`} />
      {rays.map((a) => (
        <path key={a} d="M -12 0 L -34 -390 L 34 -390 L 12 0 Z" fill={`url(#${id}ry)`} transform={`translate(400 380) rotate(${a})`} />
      ))}
      <path d="M 366 150 L 434 150 L 434 314 L 560 314 L 560 382 L 434 382 L 434 650 L 366 650 L 366 382 L 240 382 L 240 314 L 366 314 Z"
        fill={`url(#${id}gd)`} stroke="#2A0605" strokeWidth={8} strokeLinejoin="round" />
      <Grain id={id} />
      <Ring dark={RED2} />
    </svg>
  );
};

export const PROFILE_OPTIONS = ['christ', 'christGold', 'lamp', 'book', 'church', 'words', 'cross'] as const;

export const ProfileOptions: React.FC = () => {
  const v = PROFILE_OPTIONS[Math.min(PROFILE_OPTIONS.length - 1, useCurrentFrame())];
  return (
    <AbsoluteFill style={{background: BROWN2}}>
      {v === 'christ' && <Christ />}
      {v === 'christGold' && <Christ gold />}
      {v === 'lamp' && <Lamp />}
      {v === 'book' && <Book />}
      {v === 'church' && <Church />}
      {v === 'words' && <Words />}
      {v === 'cross' && <Cross />}
    </AbsoluteFill>
  );
};
