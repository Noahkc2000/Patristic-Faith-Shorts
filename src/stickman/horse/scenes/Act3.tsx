/* b19–b35: the test (two men whisper numbers, nobody knows the total) → Hans taps and taps → 31 tries, 3 right → the hinge
   "Hans can't count" → the mechanism (he watches the asker; they lean in; their head lifts on the right number; he stops)
   → nobody knows they do it, even Pfungst → the experts couldn't find the trick because it was on their own faces. */
import React from 'react';
import {CameraRig} from '../../engine/CameraRig';
import {Motes} from '../../engine/DepthStage';
import {INK, Mitten, stickMetrics} from '../../Stick';
import type {BeatProps} from '../../timeline';
import {OSTEN, PFUNGST, PROF, OFFICER, ZOO, LADY, CIRCUS} from '../cast';
import {Whisper, ScoreGrid, LiftMark, AimArrow, Magnifier, Easel} from '../Props';
import {SEG, T} from '../HorseHUD';
import {hansEye} from '../Hans';
import {H, S, Yard, Vig, clamp, easeOut, glassGrip} from './common';
import {Notebook} from './Act2';

/** b19 — "Two men each whisper Hans a number." von Osten at his near ear, Pfungst at the far side; two hidden numbers */
export const B19Whisper: React.FC<BeatProps> = ({t, beat}) => {
  const wt = T.whisper;
  return (
    <>
      <CameraRig t={t} cine base={{x: 520, y: 980, z: 1.04}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.04, z1: 1.12, to: [420, 900]}]}>
        <Yard t={t} wallBase={1000} />
        {/* Pfungst stands on the far side of Hans's head (drawn first, partly behind the neck) */}
        <S look={PFUNGST} x={470} y={1450} scale={0.66} t={t} lean={-8} expression="neutral" turn={-0.5} lookX={-0.6} />
        <H x={800} y={1610} pm={260} t={t} id="b19" ears={0.9} nod={6} lookX={-0.2} noTaps />
        <S look={OSTEN} x={150} y={1660} scale={0.8} t={t} lean={10} expression="neutral" turn={0.8} lookX={1} />
        <Whisper x={310} y={1020} t={t} t0={wt - 0.05} flip />
        <Whisper x={600} y={900} t={t} t0={wt + 0.15} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b20 — "Neither knows the total." The two men look at each other and shrug; TOTAL = ? */
export const B20Total: React.FC<BeatProps> = ({t, beat}) => {
  const tt = T.total;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'punch', t: tt - 0.05, z: 1.1, to: [540, 900], hold: 0.6}]}>
        <Yard t={t} wallBase={1080} crowd={false} />
        <S look={OSTEN} x={260} y={1680} scale={0.95} t={t} pose="idle" poses={[[tt - 0.15, 'shrug']]} expression="neutral" expressions={[[tt - 0.1, 'confused']]} turn={0.7} lookX={1} />
        <S look={PFUNGST} x={820} y={1680} scale={0.98} t={t} pose="holdFront" poses={[[tt - 0.1, 'shrug']]} expression="neutral" expressions={[[tt - 0.05, 'confused']]} turn={-0.7} lookX={-1} />
        {t >= tt - 0.05 && (
          <g transform={`translate(540 760) scale(${Math.min(1, 0.7 + (t - tt + 0.05) * 5)})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={120} fill="#FFF8EC" stroke="#241A28" strokeWidth={18} paintOrder="stroke">TOTAL = ?</text>
          </g>
        )}
      </CameraRig>
      <Vig />
    </>
  );
};

/** b21 — "Hans taps." ECU on the hoof striking the cobbles */
export const B21Hoof: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 480, y: 1100, z: 1.0}} moves={SEG.test.taps.filter((c) => c < beat.end + 0.1).map((c) => ({kind: 'impact' as const, t: c, amp: 6, frames: 3, flash: 0}))}>
      <Yard t={t} wallBase={700} crowd={false} />
      <H x={900} y={1650} pm={420} t={t} id="b21" ears={1} lookX={-0.5} lookY={0.5} />
    </CameraRig>
    <Vig />
  </>
);

/** b22 — "and taps" — medium: the two men watching, Hans tapping on */
export const B22Taps2: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.08, to: [560, 1000]}]}>
      <Yard t={t} wallBase={1000} />
      <S look={PFUNGST} x={190} y={1660} scale={0.72} t={t} pose="holdFront" hold={{r: <Notebook />}} expression="curious" turn={0.6} lookX={0.8} lookY={0.5} />
      <S look={OSTEN} x={380} y={1700} scale={0.7} t={t} expression="neutral" turn={0.7} lookX={0.9} lookY={0.5} />
      <H x={790} y={1600} pm={250} t={t} id="b22" ears={1} lookX={-0.9} lookY={0.2} />
    </CameraRig>
    <Vig />
  </>
);

/** b23 — "and keeps tapping." WIDE, Dutch tilt: the counter runs on, the men worried, the crowd leaning in */
export const B23Keeps: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'roll', t0: beat.start, t1: beat.start + 0.5, deg: 7}, {kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.06, to: [560, 980]}]}>
      <g transform="translate(540 960) scale(0.8) translate(-540 -960)">
        <Yard t={t} wallBase={950} react={0.5} />
        <S look={PFUNGST} x={160} y={1520} scale={0.6} t={t} expression="worried" turn={0.6} lookX={0.8} lookY={0.4} />
        <S look={OSTEN} x={330} y={1560} scale={0.6} t={t} expression="worried" turn={0.7} lookX={0.9} lookY={0.4} />
        <H x={720} y={1500} pm={215} t={t} id="b23" ears={0.3} lookX={-0.4} lookY={0.3} />
      </g>
    </CameraRig>
    <Vig s={0.24} />
  </>
);

/** b24 — "Thirty-one tries," the 31 tries fill a grid · b25 — "three right." only three go green */
const GridBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={2600} fill="#2E3A34" />
    <rect x={-300} y={-300} width={1700} height={2600} fill="#FFFFFF" opacity={0.03} />
    {Array.from({length: 18}, (_, i) => <path key={i} d={`M ${-300 + i * 110} -300 l 60 2600`} stroke="#3A4840" strokeWidth={3} />)}
  </g>
);
export const B24Tries: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.05, to: [540, 980]}]}>
      <GridBg t={t} />
      <text x={540} y={560} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={96} fill="#FFF8EC" stroke="#241A28" strokeWidth={14} paintOrder="stroke">31 TRIES</text>
      <ScoreGrid x={540} y={700} t={t} t0={beat.start} t1={beat.end - 0.15} tMark={99} />
    </CameraRig>
    <Vig s={0.26} />
  </>
);
export const B25Three: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.05}} moves={[{kind: 'punch', t: T.three - 0.03, z: 1.1, to: [540, 1060]}, {kind: 'still', t0: T.three + 0.55, t1: beat.end}]}>
      <GridBg t={t} />
      <text x={540} y={560} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={96} fill="#FFF8EC" stroke="#241A28" strokeWidth={14} paintOrder="stroke">3 RIGHT</text>
      <ScoreGrid x={540} y={700} t={t} t0={beat.start - 2} t1={beat.start - 0.5} tMark={T.three - 0.02} />
    </CameraRig>
    <Vig s={0.3} />
  </>
);

/** b26 — "Hans can't count." The hinge: near-monochrome close-up, Hans blinks slowly at us */
export const B26Cant: React.FC<BeatProps> = ({t, beat}) => {
  const c = T.count;
  return (
    <>
      <CameraRig t={t} cine base={{x: 560, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.1, to: [440, 820]}, {kind: 'punch', t: c - 0.04, z: 1.06, to: [420, 800]}]}>
        <g style={{filter: 'saturate(0.12)'}}>
          <Yard t={t} wallBase={1300} crowd={false} />
          <H x={1240} y={2150} pm={600} t={t} id="b26" ears={0.2} lookX={-0.1} lookY={0} nod={-8} lid={t > c ? 0.35 : 0.12} noTaps shadow={false} />
        </g>
      </CameraRig>
      <Vig s={0.34} />
    </>
  );
};

/** b27 — "He's watching the person asking." ECU on Hans's eye; a dotted sight-line to von Osten's face */
export const B27Watching: React.FC<BeatProps> = ({t, beat}) => {
  const k = easeOut((t - T.watching) / 0.4);
  const pm = 620;
  const [ex, ey] = hansEye(pm);
  const hx = 1300, hy = 2000;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'pull', t0: beat.start, t1: beat.end, z0: 1.12, z1: 1.0, to: [540, 960]}]}>
        <Yard t={t} wallBase={1200} crowd={false} />
        <S look={OSTEN} x={200} y={1700} scale={0.9} t={t} expression="curious" turn={0.8} lookX={1} lookY={0.4} />
        <H x={hx} y={hy} pm={pm} t={t} id="b27" ears={1} lookX={-1} lookY={-0.2} nod={-4} noTaps shadow={false} />
        {k > 0 && <path d={`M ${hx + ex - 40} ${hy + ey} L ${hx + ex - 40 - (hx + ex - 40 - 260) * k} ${hy + ey + (1180 - hy - ey) * k}`} stroke="#FFD93B" strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" />}
      </CameraRig>
      <Vig />
    </>
  );
};

/** the asker (side view, facing right) + Hans facing him: shared by b28 and b29/b30.
 *  lean 0–1 = von Osten bends toward Hans (the body rotates 12° about his feet); lift 0–1 = his head JERKS UP (rises 30, tips back 12°) */
const ASK = {x: 250, y: 1640, sc: 0.8, hx: 790, hy: 1610, pm: 250};
const askHead = (lean: number, lift: number): [number, number] => {
  const h = -stickMetrics(OSTEN).headY * ASK.sc, th = (lean * 12 * Math.PI) / 180;
  return [ASK.x + h * Math.sin(th), ASK.y - h * Math.cos(th) - lift * 30];
};
const AskScene: React.FC<{t: number; lean: number; lift: number; id: string}> = ({t, lean, lift, id}) => (
  <g>
    <Yard t={t} wallBase={1000} />
    <Easel x={240} y={600} s={0.6} t={t} lines={['4 + 2 = ?']} fs={92} />
    <g transform={`translate(0 ${-lift * 30})`}>
      <S look={OSTEN} x={ASK.x} y={ASK.y + lift * 30} scale={ASK.sc} t={t} lean={lean * 12} expression={lift > 0.2 ? 'content' : 'curious'} turn={0.8} lookX={1} lookY={0.5 - lean * 0.4 - lift * 0.5} tilt={-lift * 12} />
    </g>
    <H x={ASK.hx} y={ASK.hy} pm={ASK.pm} t={t} id={id} ears={1} lookX={-1} lookY={-0.1} />
  </g>
);

/** b28 — "As the hoof gets close, they lean in." Hans keeps tapping; von Osten bends in — an arrow at his head says LEANS IN */
export const B28Lean: React.FC<BeatProps> = ({t, beat}) => {
  const lean = easeOut((t - T.lean + 0.2) / 0.5);
  const [hx, hy] = askHead(lean, 0);
  return (
    <>
      <CameraRig t={t} cine base={{x: 520, y: 1020, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.1, to: [420, 1020]}]}>
        <AskScene t={t} lean={lean} lift={0} id="b28" />
        <AimArrow x={hx} y={hy} t={t} t0={T.lean} gap={stickMetrics(OSTEN).R * ASK.sc * 1.25} deg={-120} len={120} w={0.8} label="LEANS IN" fs={40} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b29 — "On the right number, their head lifts." Close on von Osten: on the 6th tap his head jerks up — circle on his face,
 *  arrow aimed at it, HEAD UP */
export const B29Lift: React.FC<BeatProps> = ({t, beat}) => {
  const l = T.lifts;
  const lift = t >= l ? easeOut((t - l) / 0.12) : 0;
  const [hx, hy] = askHead(1 - lift, lift);
  const R = stickMetrics(OSTEN).R * ASK.sc;
  return (
    <>
      <CameraRig t={t} cine base={{x: 380, y: 1330, z: 1.4}} moves={[{kind: 'punch', t: l - 0.03, z: 1.1, to: [360, 1300], hold: 0.7}]}>
        <AskScene t={t} lean={1 - lift} lift={lift} id="b29" />
        <LiftMark x={hx} y={hy} r={R * 1.18} t={t} t0={l + 0.03} deg={-60} len={110} w={0.75} label="HEAD UP" fs={38} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b30 — "Hans stops." Wider: Hans SEES the head go up (dotted sight-line from his eye to von Osten's face) and stops on 6 */
export const B30Stops: React.FC<BeatProps> = ({t, beat}) => {
  const [hx, hy] = askHead(0, 1);
  const [ex, ey] = hansEye(ASK.pm);
  const R = stickMetrics(OSTEN).R * ASK.sc;
  const k = easeOut((t - beat.start) / 0.35);
  const x0 = ASK.hx + ex - 10, y0 = ASK.hy + ey, x1 = hx + R * 1.05, y1 = hy;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 1420, z: 1.1}} moves={[{kind: 'impact', t: T.stops, amp: 5, flash: 0}, {kind: 'pull', t0: T.stops, t1: beat.end, z0: 1.1, z1: 1.02, to: [540, 1400]}]}>
        <AskScene t={t} lean={0} lift={1} id="b30" />
        <circle cx={hx} cy={hy} r={R * 1.18} fill="none" stroke="#FFD93B" strokeWidth={8} strokeDasharray="18 11" />
        <path d={`M ${x0} ${y0} L ${x0 + (x1 - x0) * k} ${y0 + (y1 - y0) * k}`} stroke="#FFD93B" strokeWidth={9} strokeDasharray="3 20" strokeLinecap="round" />
        {k > 0.9 && <text x={(x0 + x1) / 2} y={Math.min(y0, y1) - 34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">HE SEES IT</text>}
        {t > T.stops && (
          <g transform={`translate(${ASK.hx + 40} ${ASK.hy - 330}) scale(${Math.min(1, 0.7 + (t - T.stops) * 5)})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={96} fill="#FFD93B" stroke="#241A28" strokeWidth={16} paintOrder="stroke">STOP · 6</text>
          </g>
        )}
      </CameraRig>
      <Vig />
    </>
  );
};

/** b31 — "Nobody knows they're doing it." Four askers in a row; one tiny head-lift each pops in, in turn */
export const B31Nobody: React.FC<BeatProps> = ({t, beat}) => {
  const people = [PROF, LADY, OFFICER, CIRCUS];
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 980, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.06, to: [540, 960]}]}>
        <Yard t={t} wallBase={1100} crowd={false} />
        {people.map((L, i) => {
          const tl = beat.start + 0.25 + i * 0.3;
          const lift = t > tl ? Math.min(1, (t - tl) / 0.1) : 0;
          const x = 160 + i * 254;
          return (
            <g key={i}>
              <g transform={`translate(0 ${-lift * 20})`}><S look={L} x={x} y={1350 + lift * 20} scale={0.62} t={t} expression="neutral" tilt={-lift * 8} lookY={0.3 - lift * 0.5} seed={i + 20} /></g>
              {/* circle CENTRED on this person's face (it rises with the head), arrow aimed at it */}
              <LiftMark x={x} y={1350 + stickMetrics(L).headY * 0.62 - lift * 20} r={stickMetrics(L).R * 0.62 * 1.15} t={t} t0={tl} deg={-60} len={70} w={0.55} />
            </g>
          );
        })}
      </CameraRig>
      <Vig />
    </>
  );
};

/** b32 — "Even Pfungst does it," he asks Hans 3 + 2 himself, trying to stay still — his head lifts anyway on the 5th tap */
export const B32Self: React.FC<BeatProps> = ({t, beat}) => {
  const last = SEG.self.taps[4];
  const lift = t >= last ? easeOut((t - last) / 0.12) : 0;
  return (
    <>
      <CameraRig t={t} cine base={{x: 520, y: 1020, z: 1.0}} moves={[{kind: 'punch', t: last - 0.02, z: 1.14, to: [300, 1000]}]}>
        <Yard t={t} wallBase={1000} />
        <Easel x={240} y={600} s={0.6} t={t} lines={['3 + 2 = ?']} fs={92} />
        <g transform={`translate(0 ${-lift * 30})`}>
          <S look={PFUNGST} x={260} y={1640 + lift * 30} scale={0.8} t={t} lean={(1 - lift) * 10} expression="determined" turn={0.8} lookX={1} lookY={0.4 - lift * 0.4} tilt={-lift * 12} />
        </g>
        <H x={790} y={1610} pm={250} t={t} id="b32" ears={1} lookX={-1} lookY={-0.1} />
        {(() => {
          const h = -stickMetrics(PFUNGST).headY * 0.8, th = ((1 - lift) * 10 * Math.PI) / 180;
          return <LiftMark x={260 + h * Math.sin(th)} y={1640 - h * Math.cos(th) - lift * 30} r={stickMetrics(PFUNGST).R * 0.8 * 1.18} t={t} t0={last + 0.03} deg={-60} len={110} w={0.75} label="HIS HEAD TOO" fs={38} />;
        })()}
      </CameraRig>
      <Vig />
    </>
  );
};

/** b33 — "and he knows the secret." Pfungst facepalms; his notebook says HEAD LIFT = STOP */
export const B33Secret: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'punch', t: T.secret - 0.04, z: 1.1, to: [540, 860], hold: 0.6}]}>
      <Yard t={t} wallBase={1150} crowd={false} />
      <S look={PFUNGST} x={360} y={1720} scale={1.1} t={t} pose="idle" poses={[[T.secret - 0.15, 'facepalm']]} expression="thinking" expressions={[[T.secret - 0.1, 'tired']]} turn={0.3} />
      {/* his open notebook on a crate */}
      <g transform="translate(800 1260) rotate(6)">
        <rect x={-190} y={-120} width={380} height={240} rx={8} fill="#F2EEE0" stroke={INK} strokeWidth={6} />
        <path d="M 0 -120 V 120" stroke="#9A9AA6" strokeWidth={4} />
        <text x={-170} y={-50} fontFamily="Caveat" fontWeight={700} fontSize={50} fill="#2A2E4A">head lifts</text>
        <text x={-170} y={20} fontFamily="Caveat" fontWeight={700} fontSize={50} fill="#2A2E4A">= Hans</text>
        <text x={-170} y={86} fontFamily="Caveat" fontWeight={700} fontSize={56} fill="#C8352B">stops!</text>
        <text x={20} y={-30} fontFamily="Caveat" fontWeight={700} fontSize={40} fill="#2A2E4A">(me too)</text>
      </g>
    </CameraRig>
    <Vig />
  </>
);

/** b34 — "The experts couldn't find the trick" — high angle: the commission swarming Hans with magnifiers again */
export const B34Experts: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.08, to: [540, 1040]}]}>
      <g transform="translate(540 960) scale(0.85) translate(-540 -960)">
        <Yard t={t} wallBase={900} />
        <H x={600} y={1460} pm={240} t={t} id="b34" ears={0.6} lookX={0.4} noTaps />
        <S look={ZOO} x={220} y={1500} scale={0.6} t={t} pose="reach" expression="thinking" turn={0.6} lookX={0.8} lookY={-0.5} />
        <S look={PROF} x={380} y={1640} scale={0.64} t={t} lean={-14} pose="point" expression="skeptical" turn={0.4} lookY={0.8} {...glassGrip('r', 'b34m', 35)} hands={{r: [165, -250]}} />
        <S look={OFFICER} x={760} y={1660} scale={0.64} t={t} expression="curious" turn={-0.3} lookY={-0.4} />
        <S look={CIRCUS} x={980} y={1640} scale={0.66} t={t} pose="pointL" expression="skeptical" turn={-0.6} lookX={-0.7} />
      </g>
    </CameraRig>
    <Vig />
  </>
);

/** the professor's magnifier for b35, drawn in the GRIP frame (fist at 0,0, handle up the −y axis): in the lens, his own face
 *  (the punchline image "on their own faces"); a labelled arrow points straight at that face */
const FaceGlass: React.FC<{t: number; lift: number}> = ({t, lift}) => {
  const s = 0.8, cy = -(90 + 70) * s, k = 0.85, m = stickMetrics(PROF);
  return (
    <g>
      <Magnifier x={0} y={cy} s={s} r={0} id="b35m" zoom={1} cx={0} cy={cy}>
        <rect x={-120} y={cy - 120} width={240} height={240} fill="#E7D7B4" />
        <S look={PROF} x={0} y={cy - m.headY * k - lift * 10} scale={k} t={t} expression="skeptical" expressions={[[T.faces - 0.05, 'shocked']]} lookX={-0.2} tilt={-lift * 7} seed={41} />
      </Magnifier>
    </g>
  );
};

/** where the b35 lens centre lands on screen-world (measured from a still; keep in step with the hand target above) */
const GLASS35: [number, number] = [640, 860];
/** "THE TRICK" — a labelled arrow from the upper right whose head stops at the lens rim, aimed at the face inside */
const TrickArrow: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
  const ar = easeOut((t - T.faces - 0.02) / 0.15);
  if (ar <= 0) return null;
  const a = (-40 * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  const r0 = 104, r1 = r0 + 70 + 90 * ar;           // head at the rim (+ gap), tail slides out
  const P = (r: number) => `${x + c * r} ${y + sn * r}`;
  const head = (dx: number) => `${x + c * (r0 + 34) + -sn * dx} ${y + sn * (r0 + 34) + c * dx}`;
  const d = `M ${P(r1)} L ${P(r0)} M ${head(-26)} L ${P(r0)} L ${head(26)}`;
  return (
    <g opacity={Math.min(1, ar * 1.5)}>
      <path d={d} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#FFD93B" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={x + c * (r1 + 20)} y={y + sn * (r1 + 20) - 24} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={52} fill="#FFFFFF" stroke={INK} strokeWidth={11} paintOrder="stroke">THE TRICK</text>
    </g>
  );
};

/** b35 — "because it was on their own faces." The professor turns the magnifier round: in the glass, his own eyebrow lifts */
export const B35Faces: React.FC<BeatProps> = ({t, beat}) => {
  const turnK = easeOut((t - beat.start) / 0.3);
  const lift = t >= T.faces ? easeOut((t - T.faces) / 0.12) : 0;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.4, z0: 1.0, z1: 1.18, to: [600, 820]}]}>
        <Yard t={t} wallBase={1200} crowd={false} />
        {/* he holds the magnifier up beside his face, elbow down, forearm rising: the lens at eye height, clear of the captions */}
        <S look={PROF} x={380} y={1400} scale={1.25} t={t} expression="skeptical" expressions={[[T.faces - 0.05, 'shocked']]} lookX={0.9} lookY={-0.1} tilt={-lift * 6}
          hands={{r: [172, -290]}} handShape={{r: 'hold'}} holdGrip={{r: 12}} hold={{r: <FaceGlass t={t} lift={lift} />}} />
        <TrickArrow t={t} x={GLASS35[0]} y={GLASS35[1]} />
      </CameraRig>
      <Vig />
    </>
  );
};

export const Act3 = {B19Whisper, B20Total, B21Hoof, B22Taps2, B23Keeps, B24Tries, B25Three, B26Cant, B27Watching, B28Lean, B29Lift, B30Stops, B31Nobody, B32Self, B33Secret, B34Experts, B35Faces};
export {Mitten, Motes, OSTEN, ZOO};
