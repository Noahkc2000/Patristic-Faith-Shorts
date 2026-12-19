/* LocomotionTest (Ultra T13) — QA sheets for every way a person gets from A to B. One page per `page` prop:
   0 the same walk in four views · 1 one stride as a filmstrip · 2-3 moods as SILHOUETTES (the mood must read with the face
   hidden) · 4 ages · 5 start, stop, turn round, back away · 6 stairs, slope, rough ground · 7 loads · 8 leading someone +
   a street of walkers · 9 step length today / longer / real (the owner picks) · 10 sit, kneel, lie down, mount a donkey. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../Lampstand';
import {PETER_GOSPEL, FISHERMAN, GALILEAN_WOMAN} from '../../lore/loreCast';
import {castPerson, castRig} from '../../characters/Casting';
import {figureFit} from '../../characters/Proportions';
import {planRoute, routeAt, locoRig, stairs, slope, roughGround, followRoute, crowdFlow, type Route, type Ground, type RouteLeg} from './Locomotion';
import {FloorActor, DonkeyRide, FLOOR_ACTS, type FloorAct} from './Transitions';

const INK = '#1B1611';
const Label: React.FC<{x?: number; y: number; children: React.ReactNode; size?: number}> = ({x = 24, y, children, size = 26}) => (
  <text x={x} y={y} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={size} fill={INK}>{children}</text>
);
/** the ground of a row, drawn from the same height function the feet use */
const GroundArt: React.FC<{g?: Ground; gy: number; s: number; ox?: number; h?: number}> = ({g, gy, s, ox = 0, h = 46}) => {
  const pts: string[] = [];
  for (let px = 0; px <= 1080; px += 2) { const wx = (px - ox) / s; pts.push(`${px},${(gy - (g ? g.h(wx) : 0) * s).toFixed(1)}`); }
  return <g>
    <polygon points={`0,${gy + h} ${pts.join(' ')} 1080,${gy + h}`} fill="#A68B5E" />
    <polyline points={pts.join(' ')} fill="none" stroke="#5A4A38" strokeWidth={3} strokeLinejoin="round" />
  </g>;
};
type WP = {route: Route; t: number; look: any; s: number; gy: number; ox?: number; sideYaw?: number; front?: boolean; seed?: number; rig?: any; arm?: number};
const Walker: React.FC<WP> = ({route, t, look, s, gy, ox = 0, sideYaw = 68, front, seed = 3, rig = {}, arm = 1}) => {
  const f = routeAt(route, t, {sideYaw});
  const r = locoRig(f, {scale: s, groundY: gy, originX: ox, front, arm});
  return <LampRig look={look} t={t} seed={seed} pose="idle" autoPose={false} weight={false} {...r} {...rig} life={{...r.life, ...(rig.life ?? {})}} />;
};
const loopT = (t: number, len: number) => t % len;

/* simple carried things for the load page (drawn in the hand's own space: the hand is at 0,0) */
const Bucket = () => <g transform="scale(1.9)"><path d="M -4 0 Q 0 26 4 0" fill="none" stroke={INK} strokeWidth={4} /><path d="M -30 26 L -24 84 L 24 84 L 30 26 Z" fill="#8A6A44" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={26} rx={30} ry={8} fill="#5E7F92" stroke={INK} strokeWidth={4} /></g>;
const Beam = () => <rect x={-560} y={-26} width={1150} height={52} rx={8} fill="#7A5A38" stroke={INK} strokeWidth={7} transform="rotate(-7)" />;
const Basket = () => <g transform="scale(1.55)"><path d="M -62 -8 Q -58 58 -40 62 L 40 62 Q 58 58 62 -8 Z" fill="#B58D55" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-8} rx={62} ry={14} fill="#D9B77A" stroke={INK} strokeWidth={4} /><path d="M -50 20 H 50 M -46 40 H 46" stroke="#8A6A3C" strokeWidth={3} /></g>;
const Jar = () => <g transform="scale(1.25)"><path d="M -20 0 Q -58 -14 -52 -62 Q -46 -100 -18 -112 L -22 -132 L 22 -132 L 18 -112 Q 46 -100 52 -62 Q 58 -14 20 0 Z" fill="#B46A44" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -40 -70 Q 0 -60 40 -70" fill="none" stroke="#8A4A2C" strokeWidth={3} /><ellipse cx={0} cy={0} rx={30} ry={7} fill="#7A5A44" stroke={INK} strokeWidth={4} /></g>;
const Staff = () => <rect x={-7} y={-250} width={14} height={470} rx={7} fill="#7A5A38" stroke={INK} strokeWidth={5} />;

export const LocomotionTest: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const peter = lampLook(PETER_GOSPEL), fisher = lampLook(FISHERMAN), woman = lampLook(GALILEAN_WOMAN);
  const cast = (age: number, sex: 'm' | 'f', seed: number, role: any = 'any') => castRig(castPerson({era: 'herodianJudea', sex, age, seed, role}));
  const rows4 = [0, 1, 2, 3].map((i) => i * 478);
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <LampstandStyle>
          {/* ---------- 0: the same walk in four views ---------- */}
          {page === 0 && ([['side view (yaw 90)', 90, false], ['three-quarter (yaw 68)', 68, false], ['three-quarter (yaw 45)', 45, false], ['front-on body, as today', 0, true]] as const).map(([lab, yw, front], i) => {
            const S = 0.5, route = planRoute({t0: 0.4, x0: 140 / S, legs: [{to: 960 / S, maxStep: front ? 150 : 172}]});
            return <g key={i} transform={`translate(0 ${rows4[i]})`}><GroundArt gy={420} s={S} /><Label y={40}>{lab}</Label>
              <Walker route={route} t={loopT(t, 9)} look={peter} s={S} gy={420} sideYaw={yw} front={front} /></g>;
          })}
          {/* ---------- 1: one stride as six moments ---------- */}
          {page === 1 && [90, 68, 40].map((yw, r) => {
            const S = 0.5, route = planRoute({t0: 0, x0: 0, legs: [{to: 9000, maxStep: 172}]});
            const run = route.runs[0], T = 2 / run.steps[6].sps;
            return <g key={r} transform={`translate(0 ${r * 620})`}><rect x={0} y={560} width={1080} height={40} fill="#A68B5E" /><Label y={40}>{`yaw ${yw}: one full stride (left step, right step)`}</Label>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const tt = 6 + (i / 6) * T + t * 1e-4, f = routeAt(route, tt, {sideYaw: yw}), rg = locoRig(f, {scale: S, groundY: 560});
                return <LampRig key={i} look={peter} t={tt} seed={3} pose="idle" autoPose={false} weight={false} blinks={false} {...rg} x={95 + i * 178} life={{...rg.life, blink: 0}} />;
              })}</g>;
          })}
          {/* ---------- 2, 3: moods with the face hidden ---------- */}
          {(page === 2 || page === 3) && (page === 2 ? ['normal', 'joyful', 'proud', 'angry'] : ['sad', 'fearful', 'humble', 'hurried']).map((mood, i) => {
            const S = 0.5, route = planRoute({t0: 0.3, x0: -200, legs: [{to: 2500, style: mood as any, maxStep: 172}]});
            const len = route.tEnd + 0.3;
            return <g key={i} transform={`translate(0 ${rows4[i]})`}><GroundArt gy={420} s={S} /><Label y={40}>{mood}</Label>
              <g style={{filter: 'brightness(0)'}}><Walker route={route} t={loopT(t, len)} look={peter} s={S} gy={420} sideYaw={90} /></g>
              <g transform="translate(-430 0)" opacity={loopT(t, len) > 1.9 ? 1 : 0}><Walker route={route} t={loopT(t, len) - 1.9} look={peter} s={S} gy={420} sideYaw={68} /></g></g>;
          })}
          {/* ---------- 4: ages ---------- */}
          {page === 4 && ([['child of 4', 'child4', cast(4, 'm', 11)], ['child of 8', 'child8', cast(8, 'f', 23)], ['adult', 'normal', cast(32, 'f', 31)], ['aged 80, with a staff', 'withCane', cast(80, 'm', 52)]] as const).map(([lab, sty, rg], i) => {
            const S = 0.5, cane = sty === 'withCane';
            const fit = figureFit({age: rg.age, heightK: rg.heightK});                        // short people have short legs: shorter steps
            const route = planRoute({t0: 0.3, x0: -200, legs: [{to: 2500, style: sty as any, maxStep: 172 * fit, load: cane ? {kind: 'staff', side: 'r'} : undefined}], legU: 236 * fit});
            const len = route.tEnd + 0.3;
            return <g key={i} transform={`translate(0 ${rows4[i]})`}><GroundArt gy={420} s={S} /><Label y={40}>{lab}</Label>
              <Walker route={route} t={loopT(t, len)} look={rg.look} s={S} gy={420} sideYaw={72} seed={i * 7 + 2}
                rig={{build: rg.build, age: rg.age, heightK: rg.heightK, headW: rg.headW, ...(cane ? {hands: {l: [-104, -218], r: [150, -300]}, handShape: {r: 'grip'}, hold: {r: <Staff />}} : {})}} /></g>;
          })}
          {/* ---------- 5: start, stop, turn round, back away ---------- */}
          {page === 5 && (() => {
            const S = 0.56;
            const A = planRoute({t0: 0.5, x0: 300, legs: [{to: 1500, pause: 0.5, maxStep: 172}, {to: 300, maxStep: 172}]});
            const B = planRoute({t0: 0.5, x0: 300, legs: [{to: 1100, style: 'normal', pause: 0.7, maxStep: 172}, {to: 620, backward: true, style: 'fearful', pause: 0.4}, {to: 300, style: 'hurried', maxStep: 172, turnTime: 1.2}]});
            const C = planRoute({t0: 0.5, x0: 1500, legs: [{to: 500, style: 'aged', pause: 0.4, turnVia: 'back'}, {to: 1500, style: 'aged', turnTime: 2.6}]});
            return <>
              <g><GroundArt gy={560} s={S} /><Label y={40}>start (weight shifts first), walk, stop, turn round on the spot, walk back</Label><Walker route={A} t={t} look={peter} s={S} gy={560} /></g>
              <g transform="translate(0 640)"><GroundArt gy={560} s={S} /><Label y={40}>walk up, stop, BACK AWAY (toes first, short steps), turn and hurry off</Label><Walker route={B} t={t} look={fisher} s={S} gy={560} seed={5} /></g>
              <g transform="translate(0 1280)"><GroundArt gy={560} s={S} /><Label y={40}>an old man: slower turn, more small steps, turning away from us</Label><Walker route={C} t={t} look={{...cast(78, 'm', 61).look, head: 'none', hairStyle: 'short'}} s={S} gy={560} seed={9} rig={{age: 78}} /></g>
            </>;
          })()}
          {/* ---------- 6: the ground ---------- */}
          {page === 6 && (() => {
            const S = 0.36;
            const up = stairs({x0: 900, n: 5}), dn = stairs({x0: 900, n: 5, down: true, baseH: 330});
            const sl = slope({x0: 700, x1: 2100, deg: 11}), rg = roughGround({seed: 4, amp: 16, x0: 300, x1: 2700});
            const rows: [string, Ground, RouteLeg[], number][] = [
              ['stairs up: one tread per step, the foot rises first, the body leans in', up, [{to: 2850}], 0],
              ['stairs down: the foot travels, then lowers; eyes down', dn, [{to: 2850}], 0],
              ['uphill and back down (11 degrees): shorter steps, lean into the hill', sl, [{to: 2600, pause: 0.3}, {to: 150}], 0],
              ['rough ground: uneven steps, higher feet, eyes on the path', rg, [{to: 2900}], 0],
            ];
            return rows.map(([lab, g, legs], i) => {
              const gy = 430, route = planRoute({t0: 0.3, x0: 150, legs: legs.map((l) => ({...l, maxStep: 172})), ground: g, seed: 6});
              return <g key={i} transform={`translate(0 ${rows4[i]})`}><GroundArt g={g} gy={gy} s={S} /><Label y={40} size={23}>{lab}</Label>
                <Walker route={route} t={loopT(t, Math.max(route.tEnd + 0.4, 6))} look={i % 2 ? woman : peter} s={S} gy={gy} sideYaw={74} seed={i + 2} /></g>;
            });
          })()}
          {/* ---------- 7: loads ---------- */}
          {page === 7 && (() => {
            const S = 0.42;
            const rows: [string, any, any, any][] = [
              ['water jar on the head: the head glides, the body stays upright', {kind: 'head', mass: 0.25}, woman, {extra: () => <g transform="translate(8 -700)"><Jar /></g>}],
              ['a beam on the shoulder: bent under it, leaning away, short steps', {kind: 'beam', mass: 0.45, side: 'r'}, peter, {hands: {l: [-108, -226], r: [118, -452]}, handShape: {r: 'grip'}, extra: () => <g transform="translate(70 -440)"><Beam /></g>}],
              ['a full bucket in one hand: that arm still, lean away, free arm wide', {kind: 'oneHand', mass: 0.22, side: 'r'}, peter, {hands: {l: [-104, -218], r: [112, -212]}, handShape: {r: 'grip'}, hold: {r: <Bucket />}}],
              ['a basket in both arms: leaning back against it, no arm swing', {kind: 'front', mass: 0.25}, woman, {hands: {l: [-62, -286], r: [62, -286]}, handShape: {l: 'grip', r: 'grip'}, extra: () => <g transform="translate(96 -306)"><Basket /></g>}],
            ];
            return rows.map(([lab, load, look, rig], i) => {
              const route = planRoute({t0: 0.3, x0: -200, legs: [{to: 2500, style: i === 1 ? 'burdened' : 'normal', load, maxStep: 172}]});
              const f = routeAt(route, loopT(t, route.tEnd + 0.3), {sideYaw: 70});
              // a hand that carries does not swing: the free hand still does (the rig swings only free, idle hands, so the free
              // hand's swing is added to its target here)
              const freeL = rig.hands && load.kind !== 'front' ? {hands: {l: [rig.hands.l[0], rig.hands.l[1]], r: rig.hands.r}} : {};
              return <g key={i} transform={`translate(0 ${rows4[i]})`}><GroundArt gy={440} s={S} /><Label y={30} size={22}>{lab}</Label>
                <Walker route={route} t={loopT(t, route.tEnd + 0.3)} look={look} s={S} gy={440} sideYaw={70} seed={i + 4} rig={{...rig, ...freeL}} />
                <text x={1056} y={62} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={20} fill="#5A4A38">{`${Math.round((route.runs[0].gait.speed / (172 * 110 / 60)) * 100)} % of a normal walk's speed`}</text></g>;
            });
          })()}
          {/* ---------- 8: leading someone, and a street ---------- */}
          {page === 8 && (() => {
            const S = 0.5;
            const leaderSpec = {t0: 0.4, x0: 250, legs: [{to: 2300, style: 'stroll' as const, maxStep: 172}]};
            const lead = planRoute(leaderSpec), foll = followRoute(leaderSpec, {gap: 285, lag: 0.3, style: 'aged'});
            const len = Math.max(lead.tEnd, foll.tEnd) + 0.4, tt = loopT(t, len);
            const kid = cast(6, 'm', 19);
            const kl = {t0: 0.4, x0: 250, legs: [{to: 2300, style: 'stroll' as const, maxStep: 172}]};
            const mum = planRoute(kl), child = followRoute(kl, {gap: -190, lag: 0.12, style: 'child8', legU: 236 * figureFit({age: 6})});
            const flow = crowdFlow({n: 11, x0: -300, x1: 2500, seed: 7, lanes: 3, twoWay: true, density: 0.35, prefill: 0.8});
            const fl = routeAt(lead, tt, {sideYaw: 72}), ff = routeAt(foll, tt, {sideYaw: 72});
            return <>
              <g><GroundArt gy={420} s={S} /><Label y={40} size={22}>leading a blind man: his hand on the guide's arm, half a step behind</Label>
                <Walker route={foll} t={tt} look={cast(70, 'm', 71).look} s={S} gy={420} front seed={8} rig={{age: 70, hands: {l: [-104, -218], r: [Math.max(150, Math.min(218, fl.x - ff.x - 96)), -330]}, handShape: {r: 'grip'}}} />
                <Walker route={lead} t={tt} look={peter} s={S} gy={420} front seed={3} /></g>
              <g transform="translate(0 478)"><GroundArt gy={420} s={S} /><Label y={40} size={22}>a mother and a child of six: one speed, he takes three steps to her two</Label>
                <Walker route={mum} t={tt} look={woman} s={S} gy={420} sideYaw={72} seed={12} />
                <Walker route={child} t={tt} look={kid.look} s={S} gy={420} sideYaw={72} seed={14} rig={{age: kid.age, build: kid.build, heightK: kid.heightK, headW: kid.headW}} /></g>
              <g transform="translate(0 956)"><rect x={0} y={520} width={1080} height={440} fill="#A68B5E" /><rect x={0} y={0} width={1080} height={520} fill="#E6D6B4" />
                <Label y={40} size={22}>a street: everyone has their own pace; nobody walks through anyone</Label>
                {flow.map((w, i) => {
                  const p = castRig(castPerson({era: 'herodianJudea', sex: i % 3 === 1 ? 'f' : 'm', age: 18 + ((i * 17) % 50), seed: 100 + i * 13}));
                  const sc = 0.5 * w.scale, gy = 900 - w.depth * 300;
                  const span = w.route.tEnd + 0.2;
                  return <Walker key={i} route={w.route} t={Math.min(t, span)} look={p.look} s={sc} gy={gy} ox={0} sideYaw={72} seed={w.seed} rig={{build: p.build, age: p.age, heightK: p.heightK, headW: p.headW}} />;
                })}</g>
            </>;
          })()}
          {/* ---------- 9: the step length (the owner picks) ---------- */}
          {page === 9 && ([['A. as today: step 150 (0.64 of the leg), 110 steps a minute', 150], ['B. longer: step 172 (0.73 of the leg)', 172], ['C. full real step: 186 (0.79 of the leg, what people really take)', 186]] as const).map(([lab, ms], i) => {
            const S = 0.56, route = planRoute({t0: 0.4, x0: -150, legs: [{to: 2200, maxStep: ms}]});
            const len = route.tEnd + 0.3;
            return <g key={i} transform={`translate(0 ${i * 640})`}><GroundArt gy={560} s={S} /><Label y={40}>{lab}</Label>
              <Walker route={route} t={loopT(t, len)} look={peter} s={S} gy={560} sideYaw={78} />
              <text x={1056} y={84} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={22} fill="#5A4A38">{`${(route.runs[0].gait.speed / 400).toFixed(2)} m/s on our small figure`}</text></g>;
          })}
          {/* ---------- 10, 11: down to the ground and up again; the donkey ---------- */}
          {page === 10 && (['sitDown', 'kneelDown', 'lieDown'] as FloorAct[]).map((act, i) => (
            <g key={i} transform={`translate(0 ${i * 640})`}><GroundArt gy={560} s={0.56} /><Label y={40}>{FLOOR_ACTS[act].label}</Label>
              <FloorActor act={act} t={loopT(t, 12)} t0={0.6} up={6.4} look={i === 1 ? woman : peter} x={i === 2 ? 640 : 540} y={560} scale={0.56} seed={i + 3} /></g>
          ))}
          {page === 11 && (
            <g><GroundArt gy={900} s={0.6} /><Label y={40}>hands on its back, a hop and swing on; ride sitting well back; slide down</Label>
              <DonkeyRide t={loopT(t, 12)} look={peter} x={230} y={900} scale={0.5} /></g>
          )}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
