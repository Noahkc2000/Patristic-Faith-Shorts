/* BAKE PHYSICS (Ultra T16) - run a rigid-body scene ONCE and save every body's pose at every frame.

     npx tsx tools/bake_physics.ts --all            bake every scene in src/engine/physics/scenes.ts
     npx tsx tools/bake_physics.ts jarDrop          bake one
     npx tsx tools/bake_physics.ts --check          re-bake everything in memory and compare with the saved files
                                                    (PASS = the saved files are current AND the engine is repeatable)

   Engine: planck (Box2D for JavaScript, MIT). It is needed ONLY here: the render reads the JSON, never the engine.
   Install once on a new machine:  npm i --no-save planck@1.5.1
   Output: src/engine/physics/baked/<name>.json (small; committed).

   The simulation runs in "sim metres" = real metres x 4 with gravity x 4, so small things (coins, sherds) are far above
   the engine's 5 mm contact tolerance. Times are unchanged. Guide: docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md. */
import * as planck from 'planck';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import {Bake, BakeEvent, BakeTrack, BakedBody, BodySpec, MATS, PhysScene, Shape, UNITS_PER_M, h01, shapeArea, shapePts} from '../src/engine/physics/Bake';
import {SCENES} from '../src/engine/physics/scenes';

const BAKER_VERSION = 3;
const S = 4;                                 // sim length scale
const U = UNITS_PER_M / S;                   // rig units per sim metre (100)
const OUT = path.join(__dirname, '..', 'src', 'engine', 'physics', 'baked');
const V = (x: number, y: number) => new planck.Vec2(x / U, -y / U);
const RAD = Math.PI / 180;

type Live = {spec: BodySpec; body: any; track: BakeTrack; meta: BakedBody; driven: boolean; area: number; prev: {vx: number; vy: number; w: number}};

function convexParts(sh: Shape): {x: number; y: number}[][] {
  const pts = shapePts(sh, 14).map(([x, y]) => ({x: x / U, y: -y / U}));
  if (pts.length <= 8) return [pts];
  const c = pts.reduce((a, p) => ({x: a.x + p.x / pts.length, y: a.y + p.y / pts.length}), {x: 0, y: 0});
  const out: {x: number; y: number}[][] = [];
  for (let i = 0; i < pts.length; i += 6) { const seg = [c]; for (let k = i; k <= Math.min(pts.length, i + 6); k++) seg.push(pts[k % pts.length]); out.push(seg); }
  return out;
}

export function bake(scene: PhysScene): Bake {
  const fps = scene.fps ?? 30, hz = scene.hz ?? 240, sub = Math.round(hz / fps), dt = 1 / (fps * sub);
  const g = (scene.gravity ?? 9.8) * S;
  const world = new planck.World({gravity: new planck.Vec2(0, -g), allowSleep: true});
  const frames = Math.round(scene.dur * fps);
  const live = new Map<string, Live>();
  const all: Live[] = [];
  const events: BakeEvent[] = [];
  const waiting: BodySpec[] = [...scene.bodies];
  let frame = 0, step = 0;

  const spawn = (spec: BodySpec, f: number) => {
    const m = MATS[spec.mat];
    const driven = !!spec.drive;
    const type = spec.fixed ? 'static' : driven ? 'kinematic' : 'dynamic';
    const p0 = spec.drive ? spec.drive(Math.max(0, f / fps)) : {x: spec.x, y: spec.y, a: spec.a ?? 0};
    const body = world.createBody({type: type as any, position: V(p0.x, p0.y), angle: -((p0.a ?? 0) * RAD), bullet: !!spec.bullet,
      linearDamping: spec.linDamp ?? 0.02, angularDamping: spec.angDamp ?? 0.05});
    let area = 0;
    for (const sh of spec.shapes) area += shapeArea(sh) / (UNITS_PER_M * UNITS_PER_M);          // real m2
    const mass = spec.mass ?? Math.max(0.002, area * m.depth * m.density);
    const dens = mass / Math.max(1e-9, area * S * S);
    const lane = spec.lane;
    const bit = lane === undefined ? 0 : 1 << (lane + 1);
    const filter = spec.mainGround ? {filterCategoryBits: 0x8000, filterMaskBits: 0xffff}
      : lane === undefined ? {filterCategoryBits: 1, filterMaskBits: 0xffff}
      : spec.fixed ? {filterCategoryBits: bit, filterMaskBits: bit}
      : {filterCategoryBits: bit, filterMaskBits: bit | 1};
    for (const sh of spec.shapes) {
      const fx = {density: dens, friction: m.friction, restitution: m.restitution, filterGroupIndex: spec.group ?? 0, ...filter};
      if (sh.kind === 'circle') body.createFixture(new planck.Circle(new planck.Vec2((sh.at?.[0] ?? 0) / U, -(sh.at?.[1] ?? 0) / U), sh.r / U), fx);
      else for (const part of convexParts(sh)) { try { body.createFixture(new planck.Polygon(part.map((q) => new planck.Vec2(q.x, q.y))), fx); } catch (e) { /* a sliver: skip */ } }
    }
    if (!spec.fixed && !driven) {
      body.setLinearVelocity(new planck.Vec2((spec.v?.[0] ?? 0) / U, -(spec.v?.[1] ?? 0) / U));
      body.setAngularVelocity(-((spec.w ?? 0) * RAD));
    }
    const L: Live = {spec, body, driven, area, prev: {vx: 0, vy: 0, w: 0},
      track: {from: f, x: [], y: [], a: []}, meta: {id: spec.id, shapes: spec.shapes, mat: spec.mat, mass: +mass.toFixed(4), tag: spec.tag, fill: spec.fill, lane: spec.lane, outline: spec.outline?.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)] as [number, number])}};
    body.setUserData(L);
    live.set(spec.id, L); all.push(L);
    return L;
  };
  const record = (L: Live) => {
    const p = L.body.getPosition();
    L.track.x.push(Math.round(p.x * U * 10)); L.track.y.push(Math.round(-p.y * U * 10)); L.track.a.push(Math.round((-L.body.getAngle() / RAD) * 10));
  };

  // contacts: how fast the two bodies were closing at the touching point, BEFORE the solver changes it
  const lastEv = new Map<string, number>();
  const toBreak = new Map<string, {x: number; y: number; speed: number; nx: number; ny: number}>();
  world.on('pre-solve', (c: any) => {
    const wm = c.getWorldManifold(null);
    if (!wm || !wm.points || !wm.points.length || c.getManifold().pointCount === 0) return;
    const A: Live = c.getFixtureA().getBody().getUserData(), B: Live = c.getFixtureB().getBody().getUserData();
    if (!A || !B) return;
    const p = wm.points[0], n = wm.normal;
    const va = A.body.getLinearVelocityFromWorldPoint(p), vb = B.body.getLinearVelocityFromWorldPoint(p);
    const vn = -((vb.x - va.x) * n.x + (vb.y - va.y) * n.y) / S;                       // real m/s, positive = closing
    if (vn < 0.25) return;
    for (const [me, other, sgn] of [[A, B, 1], [B, A, -1]] as [Live, Live, number][]) {
      const br = me.spec.breakable;
      if (br && vn >= br.minSpeed && step * dt >= (br.after ?? 0) && !toBreak.has(me.spec.id)) {
        toBreak.set(me.spec.id, {x: p.x * U, y: -p.y * U, speed: vn, nx: n.x * sgn, ny: -n.y * sgn});
        c.setEnabled(false);
      }
      void other;
    }
    const key = A.spec.id < B.spec.id ? A.spec.id + '|' + B.spec.id : B.spec.id + '|' + A.spec.id;
    const last = lastEv.get(key);
    if (last !== undefined && step - last < sub * 2) return;
    lastEv.set(key, step);
    const ma = A.body.getMass(), mb = B.body.getMass();
    const red = ma > 0 && mb > 0 ? (ma * mb) / (ma + mb) : Math.max(ma, mb);
    events.push({f: +((step + 1) / sub).toFixed(2), a: A.spec.id, b: B.spec.id, x: Math.round(p.x * U), y: Math.round(-p.y * U), j: +(red * vn).toFixed(3), v: +vn.toFixed(2)});
  });

  for (frame = 0; frame <= frames; frame++) {
    // things that appear on this frame
    for (let i = waiting.length - 1; i >= 0; i--) if ((waiting[i].from ?? 0) * fps <= frame + 1e-6) { spawn(waiting[i], frame); waiting.splice(i, 1); }
    for (const L of all) if (L.meta.to === undefined) record(L);
    if (frame === frames) break;
    for (let s = 0; s < sub; s++, step++) {
      const t = (step + 1) * dt;
      for (const L of all) {
        if (L.meta.to !== undefined) continue;
        const sp = L.spec, b = L.body;
        if (L.driven) {
          if (sp.release !== undefined && t > sp.release) {
            if (sp.vanish) { world.destroyBody(b); L.meta.to = frame + 1; continue; }
            b.setType('dynamic'); L.driven = false;
          } else {
            const d = sp.drive!(t), p = b.getPosition(), tx = d.x / U, ty = -d.y / U, ta = -((d.a ?? 0) * RAD);
            b.setLinearVelocity(new planck.Vec2((tx - p.x) / dt, (ty - p.y) / dt)); b.setAngularVelocity((ta - b.getAngle()) / dt);
          }
        }
        if (!L.driven && !sp.fixed) {
          const v = b.getLinearVelocity(); L.prev = {vx: v.x, vy: v.y, w: b.getAngularVelocity()};
          if (sp.crr && b.getContactList()) {
            let touching = false;
            for (let ce = b.getContactList(); ce; ce = ce.next) if (ce.contact.isTouching()) { touching = true; break; }
            if (touching) {
              const R = Math.sqrt((L.area * S * S) / Math.PI), tq = sp.crr * b.getMass() * g * R, w = b.getAngularVelocity(), I = b.getInertia();
              const dw = (tq / Math.max(1e-9, I)) * dt;
              if (Math.abs(w) <= dw) { if (Math.abs(w) > 0 && v.length() < 0.02 * S) b.setAngularVelocity(0); } else b.applyTorque(-Math.sign(w) * tq, true);
            }
          }
        }
      }
      for (const F of scene.forces ?? []) {
        if (t < F.from || t > F.to) continue;
        const L = live.get(F.id); if (!L || L.meta.to !== undefined) continue;
        const p = L.body.getPosition(), v = L.body.getLinearVelocity();
        const st = {x: p.x * U, y: -p.y * U, a: -L.body.getAngle() / RAD, vx: v.x * U, vy: -v.y * U, w: -L.body.getAngularVelocity() / RAD};
        const [fx, fy] = F.f(t, st);
        const at = L.body.getWorldPoint(new planck.Vec2((F.at?.[0] ?? 0) / U, -(F.at?.[1] ?? 0) / U));
        L.body.applyForce(new planck.Vec2(fx * S, -fy * S), at, true);
      }
      world.step(dt, 10, 4);
      // breakage: the whole body is swapped for its pieces on the contact step
      for (const [id, hit] of toBreak) {
        const L = live.get(id)!; const br = L.spec.breakable!;
        const p = L.body.getPosition(), ang = L.body.getAngle(), pv = L.prev;
        const c = Math.cos(-ang), sn = Math.sin(-ang);                                         // screen rotation (deg clockwise = -planck)
        const lx = hit.x - p.x * U, ly = hit.y + p.y * U;                                        // hit relative to the body origin (screen units)
        const local = {x: lx * c + ly * sn, y: -lx * sn + ly * c, speed: hit.speed, nx: hit.nx, ny: hit.ny};
        const pieces = br.pieces(local);
        world.destroyBody(L.body); L.meta.to = frame + 1;
        events.push({f: +((step + 1) / sub).toFixed(2), a: id, b: 'break', x: Math.round(hit.x), y: Math.round(hit.y), j: 0, v: +hit.speed.toFixed(2), kind: 'break'});
        pieces.forEach((pc, i) => {
          const wx = p.x * U + pc.x * c - pc.y * sn, wy = -p.y * U + pc.x * sn + pc.y * c;
          const rx = (wx - p.x * U) / U, ry = -(wy + p.y * U) / U;                               // sim offset from the parent's origin
          let vx = pv.vx - pv.w * ry, vy = pv.vy + pv.w * rx;                                    // the parent's speed at this piece
          const dx = wx - hit.x, dy = wy - hit.y, d = Math.hypot(dx, dy) + 1e-6;
          const k = (br.burst ?? 0.35) * hit.speed * S * (0.55 + 0.9 * h01(i * 7.13 + 1.7)) * Math.min(1, 26 / (d + 14) + 0.35);
          vx += (dx / d) * k; vy += (-dy / d) * k * 0.6;
          const L2 = spawn({...pc, x: wx, y: wy, a: (pc.a ?? 0) + -ang / RAD, v: [vx * U, -vy * U], w: (pc.w ?? 0) + -pv.w / RAD + (h01(i * 3.31 + 9) - 0.5) * 2 * 420 * Math.min(1, hit.speed / 4)}, frame + 1);
          L2.meta.home = {of: id, x: +pc.x.toFixed(2), y: +pc.y.toFixed(2), a: pc.a ?? 0};
        });
      }
      toBreak.clear();
    }
  }

  // bodies that came to rest: drop the repeated tail so files stay small
  const tracks: Record<string, BakeTrack> = {};
  for (const L of all) {
    const tr = L.track; let n = tr.x.length;
    while (n > 1 && tr.x[n - 1] === tr.x[n - 2] && tr.y[n - 1] === tr.y[n - 2] && tr.a[n - 1] === tr.a[n - 2]) n--;
    tracks[L.spec.id] = {from: tr.from, x: tr.x.slice(0, n), y: tr.y.slice(0, n), a: tr.a.slice(0, n)};
  }
  events.sort((p, q) => p.f - q.f);
  return {v: 1, name: scene.name, hash: sceneHash(scene), fps, frames, hz, bodies: all.map((L) => L.meta), tracks, events, notes: scene.notes};
}

export function sceneHash(scene: PhysScene) {
  const txt = JSON.stringify(scene, (_k, v) => (typeof v === 'function' ? v.toString() : v));
  return crypto.createHash('sha1').update(`${BAKER_VERSION}|${S}|${txt}`).digest('hex').slice(0, 16);
}

const fileOf = (name: string) => path.join(OUT, `${name}.json`);

if (require.main === module) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const names = args.filter((a) => !a.startsWith('--'));
  const list = names.length ? SCENES.filter((s) => names.includes(s.name)) : SCENES;
  if (!list.length) { console.log('no such scene. Scenes: ' + SCENES.map((s) => s.name).join(', ')); process.exit(1); }
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, {recursive: true});
  let bad = 0;
  for (const sc of list) {
    const t0 = Date.now();
    const b = bake(sc), txt = JSON.stringify(b);
    const ms = Date.now() - t0;
    if (check) {
      const f = fileOf(sc.name);
      if (!fs.existsSync(f)) { console.log(`FAIL  ${sc.name}: no baked file (run: npx tsx tools/bake_physics.ts ${sc.name})`); bad++; continue; }
      const old = fs.readFileSync(f, 'utf8');
      const again = JSON.stringify(bake(sc));
      if (again !== txt) { console.log(`FAIL  ${sc.name}: two bakes in a row differ (the engine is not repeatable here)`); bad++; }
      else if (old !== txt) { console.log(`FAIL  ${sc.name}: the saved file is STALE (the scene changed): bake it again`); bad++; }
      else console.log(`PASS  ${sc.name}: saved file is current and the bake repeats exactly (${b.bodies.length} bodies, ${b.events.length} contacts, ${(txt.length / 1024).toFixed(0)} KB)`);
    } else {
      fs.writeFileSync(fileOf(sc.name), txt);
      const rest = Object.values(b.tracks).filter((tr) => tr.from + tr.x.length - 1 < b.frames).length;
      console.log(`baked ${sc.name}: ${b.bodies.length} bodies, ${b.frames} frames, ${b.events.length} contacts, ${rest} came to rest early, ${(txt.length / 1024).toFixed(0)} KB, ${ms} ms`);
    }
  }
  if (check) console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS');
  process.exit(bad ? 1 : 0);
}
