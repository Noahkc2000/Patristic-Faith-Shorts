/* "Why did Jesus have to die?" — the sets (stylized toon 3D, painted textures, ink edges; units = metres, floor y = 0).
   CountingRoom: a 1st-century lender's room in a Judean town house (lore 02: plastered rubble walls, a beamed ceiling, a
   low counting table, a balance, silver coins in stacks and a bag, wax tablets, storage jars on a plank shelf, a strongbox,
   a heavy plank door with real thickness opening onto a sunlit street).
   ThroneHall: the king of the parable (Matthew 18:23–27) — a hall of columns, a raised dais with steps, a throne with a
   footstool, hanging lamps, a woven hanging behind; the SILVER HEAP (10,000 talents) piled beside the dais, taller than a man.
   Walls have thickness; nothing floats; stacked details ≥ 2 cm apart (no z-fighting). */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Column, InkBox, InkCylinder, SurfaceMat, V3} from '../engine/Stylized3DEnvironment';
import {Boulder} from '../trinity/TrinityNature';

export const PLASTER = '#C8B492', PLASTER_D = '#B09C7A', WOOD = '#6E5238', WOOD_D = '#54402C', WOOD_L = '#8A6A48', SILVER = '#C9CCCF', SILVER_D = '#9EA2A6';

/* ======================= COUNTING ROOM ======================= */
export const ROOM = {
  backZ: -2.8, sideL: -3.2, sideR: 3.2, wallH: 2.9,
  doorX: 1.55, doorW: 0.95, doorH: 1.95,
  table: [-1.15, 0, -0.55] as V3, tableTop: 0.62,
  lender: [-1.05, 0, 0.75] as V3, debtor: [0.45, 0, -1.25] as V3,
};
/** pseudo-random but deterministic */
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** a stack of silver denarii (coin ≈ 19 mm, so a stack is a thin cylinder); n coins */
export const CoinStack: React.FC<{pos: V3; n: number; seed?: number}> = ({pos, n, seed = 1}) => (
  <group position={pos}>
    {n > 0 && <InkCylinder pos={[0, (n * 0.006) / 2, 0]} r={0.018} h={Math.max(0.004, n * 0.006)} seg={14} color={SILVER} kind="toon" edge={2} />}
    {/* the top coin slightly off-centre (stacks are never perfect) */}
    {n > 2 && <InkCylinder pos={[0.003 * (rnd(seed) - 0.5), n * 0.006 + 0.004, 0.003 * (rnd(seed, 2) - 0.5)]} r={0.018} h={0.004} seg={14} color="#D8DADC" kind="toon" edge={2} />}
  </group>
);

/** the lender's low counting table with what is on it. `coins` 0–1 = how much silver is still on the table */
export const CountingTable: React.FC<{coins?: number}> = ({coins = 1}) => {
  const [tx, , tz] = ROOM.table, h = ROOM.tableTop;
  const stacks = 9;
  return (
    <group position={[tx, 0, tz]}>
      {/* thick plank top on four square legs with a stretcher */}
      <InkBox pos={[0, h - 0.035, 0]} size={[1.5, 0.07, 0.78]} color={WOOD_L} kind="painted" tex="wood" />
      {[[-0.66, -0.32], [0.66, -0.32], [-0.66, 0.32], [0.66, 0.32]].map(([x, z], i) => (
        <InkBox key={i} pos={[x, (h - 0.07) / 2, z]} size={[0.07, h - 0.07, 0.07]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      ))}
      <InkBox pos={[0, 0.14, 0]} size={[1.3, 0.05, 0.05]} color={WOOD_D} kind="painted" tex="wood" edge={2} />
      {/* a leather cloth on the counting side */}
      <InkBox pos={[0.28, h + 0.006, 0.05]} size={[0.62, 0.012, 0.5]} color="#6A4A30" kind="matte" edge={2} />
      {/* stacks of silver on the cloth (they disappear one by one when `coins` falls) */}
      {Array.from({length: stacks}).map((_, i) => {
        const left = coins * stacks - i;
        if (left <= 0) return null;
        const n = Math.round((6 + Math.floor(rnd(i, 3) * 6)) * Math.min(1, left));
        return <CoinStack key={i} pos={[0.08 + (i % 3) * 0.12 + rnd(i) * 0.02, h + 0.012, -0.12 + Math.floor(i / 3) * 0.12]} n={n} seed={i} />;
      })}
      {/* the coin bag (leather, cinched) */}
      <group position={[0.58, h, -0.22]}>
        <Boulder pos={[0, 0.08, 0]} r={0.11} squash={0.85} color="#7A5A3A" seed={31} />
        <InkCylinder pos={[0, 0.19, 0]} r={0.035} rTop={0.05} h={0.06} seg={10} color="#6A4A30" kind="matte" edge={2} />
      </group>
      {/* a small balance: base post, beam, two pans on cords */}
      <group position={[-0.45, h, -0.18]}>
        <InkBox pos={[0, 0.015, 0]} size={[0.14, 0.03, 0.1]} color={WOOD_D} kind="painted" tex="wood" edge={2} />
        <InkCylinder pos={[0, 0.18, 0]} r={0.01} h={0.33} seg={8} color="#8A7048" kind="matte" edge={2} />
        <InkBox pos={[0, 0.345, 0]} size={[0.34, 0.012, 0.012]} color="#8A7048" kind="matte" edge={2} />
        {[-0.16, 0.16].map((x) => (
          <group key={x}>
            <InkCylinder pos={[x, 0.25, 0]} r={0.0025} h={0.19} seg={4} color="#4A3A28" kind="matte" edge={1} />
            <InkCylinder pos={[x, 0.15, 0]} r={0.06} rTop={0.065} h={0.012} seg={16} color="#A8884E" kind="toon" edge={2} />
          </group>
        ))}
      </group>
      {/* a second wax tablet (the lender's own record), lying on the table */}
      <group position={[-0.1, h + 0.015, 0.2]} rotation={[0, 0.25, 0]}>
        <InkBox pos={[0, 0, 0]} size={[0.26, 0.022, 0.18]} color={WOOD_L} kind="painted" tex="wood" edge={2} />
        <InkBox pos={[0, 0.012, 0]} size={[0.22, 0.004, 0.14]} color="#2E2418" kind="matte" edge={1} />
      </group>
    </group>
  );
};

/** the room itself: back wall with the street door, side wall, beamed ceiling, shelf with jars, a strongbox, floor */
export const CountingRoom: React.FC<{door?: number; coins?: number}> = ({door = 1, coins = 1}) => {
  const {backZ, sideL, sideR, wallH, doorX, doorW, doorH} = ROOM;
  const T = 0.45, zc = backZ - T / 2, dl = doorX - doorW / 2, dr = doorX + doorW / 2;
  return (
    <group>
      {/* floor: beaten-earth plaster with a few flagstones by the door */}
      <InkBox pos={[0, -0.05, 0]} size={[sideR - sideL + 1, 0.1, 9]} color="#A8916E" kind="painted" tex="mud" />
      {[[doorX - 0.25, backZ + 0.4], [doorX + 0.3, backZ + 0.45], [doorX, backZ + 0.95]].map(([x, z], i) => (
        <InkBox key={i} pos={[x, 0.012, z]} size={[0.5, 0.025, 0.42]} rot={[0, i * 0.3, 0]} color="#B9A888" kind="painted" tex="stone" edge={2} />
      ))}
      {/* back wall left of the door, right of it, above it (real thickness) */}
      <InkBox pos={[(sideL + dl) / 2, wallH / 2, zc]} size={[dl - sideL, wallH, T]} color={PLASTER} kind="painted" tex="plaster" />
      <InkBox pos={[(dr + sideR) / 2, wallH / 2, zc]} size={[sideR - dr, wallH, T]} color={PLASTER} kind="painted" tex="plaster" />
      <InkBox pos={[doorX, doorH + (wallH - doorH) / 2, zc]} size={[doorW, wallH - doorH, T]} color={PLASTER} kind="painted" tex="plaster" />
      {/* timber lintel + jambs */}
      <InkBox pos={[doorX, doorH + 0.08, backZ + 0.05]} size={[doorW + 0.4, 0.16, 0.14]} color={WOOD_D} kind="painted" tex="wood" />
      {/* the door leaf swung open inward on its pivot (thickness 7 cm) */}
      <group position={[dl + 0.04, 0, backZ + 0.05]} rotation={[0, 1.25 * door, 0]}>
        <InkBox pos={[doorW / 2 - 0.04, doorH / 2, 0]} size={[doorW - 0.08, doorH - 0.04, 0.07]} color={WOOD} kind="painted" tex="wood" edge={3} />
        {[0.45, 1.5].map((y) => <InkBox key={y} pos={[doorW / 2 - 0.04, y, 0.045]} size={[doorW - 0.14, 0.08, 0.025]} color={WOOD_D} kind="painted" tex="wood" edge={2} />)}
      </group>
      {/* (the sunlit street beyond the door is PAINTED behind the 3D set — StreetBeyond in ForgiveScenes — so daylight reads through the opening) */}
      {/* left side wall with a small high window */}
      <InkBox pos={[sideL - T / 2, wallH / 2, backZ / 2 + 2]} size={[T, wallH, 9]} color={PLASTER_D} kind="painted" tex="plaster" />
      <InkBox pos={[sideL + 0.005, 2.1, -1.2]} size={[0.02, 0.4, 0.34]} color="#F2DCA8" kind="matte" edge={2} />
      {/* right side wall */}
      <InkBox pos={[sideR + T / 2, wallH / 2, backZ / 2 + 2]} size={[T, wallH, 9]} color={PLASTER_D} kind="painted" tex="plaster" />
      {/* ceiling beams (seen in high shots) */}
      {Array.from({length: 6}).map((_, i) => (
        <InkBox key={i} pos={[sideL + 0.5 + i * 1.1, wallH - 0.08, 0]} size={[0.16, 0.16, 8]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />
      ))}
      {/* plank shelf on pegs along the back wall (left), storage jars + rolled documents on it */}
      <InkBox pos={[-1.6, 1.42, backZ + 0.14]} size={[2.2, 0.05, 0.28]} color={WOOD} kind="painted" tex="wood" edge={3} />
      {[-2.5, -0.7].map((x) => <InkBox key={x} pos={[x, 1.34, backZ + 0.1]} size={[0.06, 0.12, 0.2]} color={WOOD_D} kind="painted" tex="wood" edge={2} />)}
      {[[-2.4, 0.2, 0.09], [-2.05, 0.26, 0.11], [-1.7, 0.18, 0.08]].map(([x, h, r], i) => (
        <group key={i} position={[x, 1.45, backZ + 0.14]}>
          <InkCylinder pos={[0, h / 2, 0]} r={r} rTop={r * 0.55} h={h} seg={14} color={i === 1 ? '#A8643E' : '#B4744A'} kind="painted" tex="mud" edge={3} />
          <InkCylinder pos={[0, h + 0.02, 0]} r={r * 0.4} h={0.04} seg={10} color="#8E5434" kind="matte" edge={2} />
        </group>
      ))}
      {[[-1.3, 0], [-1.12, 0.02], [-0.95, -0.01]].map(([x, dy], i) => (
        <InkCylinder key={i} pos={[x, 1.49 + dy, backZ + 0.16]} rot={[0, 0, Math.PI / 2]} r={0.035} h={0.24} seg={10} color="#D8C8A0" kind="matte" edge={2} />
      ))}
      {/* the strongbox: an iron-banded chest against the back wall */}
      <group position={[-2.35, 0, backZ + 0.45]}>
        <InkBox pos={[0, 0.28, 0]} size={[0.8, 0.56, 0.5]} color={WOOD} kind="painted" tex="wood" />
        <InkBox pos={[0, 0.6, 0]} size={[0.84, 0.08, 0.54]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
        {[-0.28, 0.28].map((x) => <InkBox key={x} pos={[x, 0.32, 0.26]} size={[0.06, 0.62, 0.02]} color="#4A4644" kind="matte" edge={2} />)}
        <InkBox pos={[0, 0.48, 0.265]} size={[0.1, 0.1, 0.02]} color="#3A3634" kind="matte" edge={2} />
      </group>
      {/* a tall water jar by the door + a woven mat */}
      <InkCylinder pos={[2.5, 0.38, backZ + 0.45]} r={0.2} rTop={0.13} h={0.76} seg={16} color="#B4744A" kind="painted" tex="mud" />
      <InkBox pos={[0.5, 0.008, -0.6]} size={[1.6, 0.015, 1.0]} color="#A88A5A" kind="painted" tex="sand" edge={2} />
      <CountingTable coins={coins} />
      {/* the lender's stool behind the table */}
      <group position={[ROOM.table[0] - 0.1, 0, ROOM.table[2] + 0.75]}>
        <InkBox pos={[0, 0.4, 0]} size={[0.42, 0.06, 0.32]} color={WOOD_L} kind="painted" tex="wood" edge={3} />
        {[[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]].map(([x, z], i) => <InkBox key={i} pos={[x, 0.19, z]} size={[0.05, 0.38, 0.05]} color={WOOD_D} kind="painted" tex="wood" edge={2} />)}
      </group>
    </group>
  );
};

/* ======================= THRONE HALL ======================= */
export const HALL = {
  backZ: -6, dais: [0, 0, -4.3] as V3, daisH: 0.68, throne: [0, 0.68, -4.75] as V3,
  heap: [2.35, 0, -3.3] as V3, servant: [0.15, 0, -1.6] as V3,
};
/** hundreds of silver coins as ONE instanced mesh (no per-coin edges: at this size a coin reads by its glint, not an outline).
    Each coin lies on the mound surface `surf(x, z)` with a random tilt, so the heap reads as coins, never as a grey rock. */
const CoinField: React.FC<{n: number; surf: (x: number, z: number) => number; R: number; seed: number; r?: number}> = ({n, surf, R, seed, r = 0.055}) => {
  const mesh = useMemo(() => {
    const geo = new THREE.CylinderGeometry(r, r, r * 0.22, 14);
    const mat = new THREE.MeshStandardMaterial({color: '#E6E9EC', metalness: 0.12, roughness: 0.38, emissive: '#4A4C52', emissiveIntensity: 0.5});
    const m = new THREE.InstancedMesh(geo, mat, n);
    const o = new THREE.Object3D();
    const tint = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const a = rnd(i, seed) * Math.PI * 2, k = Math.sqrt(rnd(i, seed + 1)) * R;
      const x = Math.cos(a) * k, z = Math.sin(a) * k * 0.85;
      o.position.set(x, surf(x, z) + r * 0.1, z);
      o.rotation.set((rnd(i, seed + 2) - 0.5) * 1.4, rnd(i, seed + 3) * 6.28, (rnd(i, seed + 4) - 0.5) * 1.4);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      tint.set(rnd(i, seed + 5) > 0.75 ? '#F2F4F6' : rnd(i, seed + 6) > 0.5 ? '#C8CCD0' : '#B4B8BC');
      m.setColorAt(i, tint);
    }
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }, [n, R, seed, r, surf]);
  return <primitive object={mesh} />;
};
/** the heap's surface height (a rounded mound ~2.1 m high, 1.9 m radius, with a second lobe) */
const heapH = (x: number, z: number) => {
  const d = Math.hypot(x, z / 0.85);
  const main = 2.1 * Math.max(0, 1 - Math.pow(d / 1.9, 1.7));
  const lobe = 1.0 * Math.max(0, 1 - Math.pow(Math.hypot(x + 0.9, z - 0.6) / 1.0, 2));
  return Math.max(main, lobe);
};
const heapGeo = () => {
  const g = new THREE.PlaneGeometry(4.6, 4.6, 60, 60);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heapH(p.getX(i), p.getZ(i)) - 0.02);
  g.computeVertexNormals();
  return g;
};
const HeapBody: React.FC = () => {
  const geo = useMemo(heapGeo, []);
  return <mesh geometry={geo} receiveShadow castShadow><meshStandardMaterial color="#CDD2D7" metalness={0.1} roughness={0.45} emissive="#3A3C42" emissiveIntensity={0.42} /></mesh>;
};

/** the 10,000 talents: a mound of silver taller than a man, coins spilling onto the floor; `amount` 0–1 */
/** v9: a loose coin lying on the floor = a flat silver disc with NO ink hull (the 2.4 cm hull made pairs of thin coins read
    as black spectacles from above) */
const FloorCoin: React.FC<{pos: V3; r?: number; color?: string}> = ({pos, r = 0.05, color = '#D8DCE0'}) => (
  <mesh position={[pos[0], 0.004, pos[2]]}><cylinderGeometry args={[r, r, 0.008, 16]} /><SurfaceMat color={color} kind="toon" /></mesh>
);

export const SilverHeap: React.FC<{amount?: number}> = ({amount = 1}) => {
  if (amount <= 0.01) {
    // the empty place: a few stray coins and the scuffed outline on the floor
    return (
      <group position={HALL.heap}>
        {[[-0.4, 0.3], [0.5, 0.6], [0.1, 1.0]].map(([x, z], i) => <FloorCoin key={i} pos={[x, 0, z]} r={0.04} color={SILVER} />)}
      </group>
    );
  }
  const s = amount;
  return (
    <group position={HALL.heap} scale={[s, s, s]}>
      {/* the mound: a smooth body of silver, entirely covered in coins (two layers), so it reads as coins at any distance */}
      <HeapBody />
      <CoinField n={2600} surf={heapH} R={1.95} seed={11} />
      <CoinField n={1400} surf={(x, z) => heapH(x, z) + 0.03} R={1.9} seed={23} r={0.06} />
      {Array.from({length: 26}).map((_, i) => {
        const a = rnd(i, 9) * Math.PI * 2, r = 1.55 + rnd(i, 10) * 0.9;
        return <FloorCoin key={`f${i}`} pos={[Math.cos(a) * r, 0, Math.sin(a) * r]} />;
      })}
      {/* a few sacks and an ingot rack at the foot of the heap (silver arrives in bags and bars) */}
      {[[-1.5, 0.9, 0.3], [1.6, 0.7, 0.26], [-1.1, 1.4, 0.22]].map(([x, z, r], i) => (
        <group key={`b${i}`}>
          {/* a burlap sack (light, with a tied neck), never a brown rock */}
          <Boulder pos={[x, r * 0.8, z]} r={r} squash={0.9} color="#B39670" seed={420 + i} />
          <InkCylinder pos={[x, r * 1.62, z]} r={r * 0.2} rTop={r * 0.34} h={r * 0.4} seg={10} color="#A88A62" kind="toon" edge={2} />
          <InkCylinder pos={[x, r * 1.48, z]} r={r * 0.24} h={r * 0.08} seg={10} color="#6A5038" kind="toon" edge={2} />
        </group>
      ))}
      {[0, 1, 2].map((i) => <InkBox key={`ing${i}`} pos={[1.2 + i * 0.05, 0.05 + i * 0.07, 1.25]} rot={[0, 0.4 + i * 0.1, 0]} size={[0.32, 0.06, 0.12]} color={SILVER} kind="toon" edge={2} />)}
    </group>
  );
};

/** a palace column: pale marble shaft with FLUTES (thin vertical ribs), silver rings at the foot and the neck, a silver
    band on the capital (v5: owner "make the king's palace silver, the pillars and walls with a bit more detail") */
const PalaceColumn: React.FC<{pos: V3; h: number; r: number}> = ({pos, h, r}) => {
  const shaft = h - 0.62;
  return (
    <group position={pos}>
      <Column pos={[0, 0, 0]} h={h} r={r} color="#E4DED4" kind="painted" tex="stone" />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <InkBox key={i} pos={[Math.cos(a) * r * 0.93, 0.3 + shaft / 2, Math.sin(a) * r * 0.93]} rot={[0, -a, 0]} size={[0.02, shaft * 0.96, 0.05]} color="#C8C0B2" kind="matte" edge={1} />;
      })}
      <InkCylinder pos={[0, 0.34, 0]} r={r * 1.08} h={0.07} seg={20} color={SILVER} kind="toon" edge={2} />
      <InkCylinder pos={[0, 0.3 + shaft - 0.04, 0]} r={r * 0.95} h={0.08} seg={20} color={SILVER} kind="toon" edge={2} />
      <InkCylinder pos={[0, 0.3 + shaft + 0.1, 0]} r={r * 1.12} rTop={r * 1.26} h={0.06} seg={20} color={SILVER_D} kind="toon" edge={2} />
    </group>
  );
};

/** a wall elevation along x at depth z (facing +z): marble dado with a silver rail, framed panels between pilasters, a deep
    blue frieze with silver rosettes under the ceiling — `rot` turns it to line a side wall */
const PalaceWall: React.FC<{z: number; x0: number; x1: number; rotY?: number; pilasters: number[]}> = ({z, x0, x1, rotY = 0, pilasters}) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const edges = [x0, ...pilasters, x1];
  return (
    <group rotation={[0, rotY, 0]}>
      {/* dado (veined grey marble) + its silver rail */}
      <InkBox pos={[cx, 0.6, z + 0.04]} size={[w, 1.2, 0.08]} color="#8E8984" kind="painted" tex="stone" />
      <InkBox pos={[cx, 1.23, z + 0.1]} size={[w, 0.07, 0.08]} color={SILVER} kind="toon" edge={2} />
      {/* frieze: deep blue band, silver mouldings above and below, silver rosettes */}
      <InkBox pos={[cx, 5.05, z + 0.05]} size={[w, 0.5, 0.06]} color="#2C3A5C" kind="painted" tex="plaster" />
      {[4.78, 5.32].map((y) => <InkBox key={y} pos={[cx, y, z + 0.1]} size={[w, 0.06, 0.06]} color={SILVER} kind="toon" edge={2} />)}
      {Array.from({length: Math.floor(w / 0.8)}).map((_, i) => (
        <InkCylinder key={i} pos={[x0 + 0.4 + i * 0.8, 5.05, z + 0.1]} rot={[Math.PI / 2, 0, 0]} r={0.11} h={0.04} seg={12} color={SILVER} kind="toon" edge={2} />
      ))}
      {/* pilasters (flat marble piers with a silver cap) */}
      {pilasters.map((x) => (
        <group key={x}>
          <InkBox pos={[x, 2.4, z + 0.09]} size={[0.46, 4.8, 0.14]} color="#E2DCD2" kind="painted" tex="stone" />
          <InkBox pos={[x, 4.72, z + 0.17]} size={[0.58, 0.1, 0.06]} color={SILVER} kind="toon" edge={2} />
        </group>
      ))}
      {/* framed panels between the pilasters (silver mouldings on pale marble) */}
      {edges.slice(0, -1).map((e, i) => {
        const l = e + 0.45, r = edges[i + 1] - 0.45;
        if (r - l < 0.6) return null;
        const pc = (l + r) / 2, pw = r - l;
        return (
          <group key={i}>
            <InkBox pos={[pc, 1.75, z + 0.06]} size={[pw, 0.04, 0.04]} color={SILVER_D} kind="toon" edge={1} />
            <InkBox pos={[pc, 4.3, z + 0.06]} size={[pw, 0.04, 0.04]} color={SILVER_D} kind="toon" edge={1} />
            <InkBox pos={[l, 3.025, z + 0.06]} size={[0.04, 2.55, 0.04]} color={SILVER_D} kind="toon" edge={1} />
            <InkBox pos={[r, 3.025, z + 0.06]} size={[0.04, 2.55, 0.04]} color={SILVER_D} kind="toon" edge={1} />
          </group>
        );
      })}
    </group>
  );
};

export const ThroneHall: React.FC<{t: number; heap?: number}> = ({heap = 1}) => {
  const {backZ, dais, daisH, throne} = HALL;
  return (
    <group>
      {/* floor: pale polished marble flagstones on a grid, a red runner with silver edges from the door to the dais */}
      <InkBox pos={[0, -0.05, -1]} size={[16, 0.1, 14]} color="#CFC8BC" kind="painted" tex="stone" />
      {Array.from({length: 9}).map((_, i) => <InkBox key={`x${i}`} pos={[-6 + i * 1.5, 0.003, -1]} size={[0.025, 0.006, 14]} color="#A8A196" kind="matte" edge={1} />)}
      {Array.from({length: 8}).map((_, i) => <InkBox key={`z${i}`} pos={[0, 0.003, -5.5 + i * 1.5]} size={[16, 0.006, 0.025]} color="#A8A196" kind="matte" edge={1} />)}
      <InkBox pos={[0, 0.008, 0.2]} size={[1.5, 0.014, 6.6]} color="#6E1E22" kind="painted" tex="plaster" edge={2} />
      {[-0.72, 0.72].map((x) => <InkBox key={x} pos={[x, 0.018, 0.2]} size={[0.05, 0.01, 6.6]} color={SILVER} kind="toon" edge={1} />)}
      {/* back wall + side walls (pale marble), each dressed with dado, panels, pilasters and frieze */}
      <InkBox pos={[0, 3.5, backZ - 0.3]} size={[16, 7, 0.6]} color="#D6D0C6" kind="painted" tex="plaster" />
      <InkBox pos={[-7.3, 3.5, -1]} size={[0.6, 7, 14]} color="#CCC6BB" kind="painted" tex="plaster" />
      <InkBox pos={[7.3, 3.5, -1]} size={[0.6, 7, 14]} color="#CCC6BB" kind="painted" tex="plaster" />
      <PalaceWall z={backZ} x0={-7} x1={7} pilasters={[-5.4, -3.6, -1.8, 1.8, 3.6, 5.4]} />
      <PalaceWall z={-7} x0={-8} x1={6} rotY={Math.PI / 2} pilasters={[-4.5, -1.5, 1.5, 4.5]} />
      <PalaceWall z={-7} x0={-6} x1={8} rotY={-Math.PI / 2} pilasters={[-4.5, -1.5, 1.5, 4.5]} />
      {/* a woven hanging behind the throne: deep red, silver border and rod */}
      <InkBox pos={[0, 3.0, backZ + 0.12]} size={[2.6, 3.6, 0.04]} color="#7A2420" kind="painted" tex="plaster" />
      <InkBox pos={[0, 3.0, backZ + 0.15]} size={[2.3, 3.3, 0.01]} color="#8E2C26" kind="matte" edge={1} />
      {[-1.2, 1.2].map((x) => <InkBox key={x} pos={[x, 3.0, backZ + 0.16]} size={[0.08, 3.5, 0.02]} color={SILVER} kind="toon" edge={1} />)}
      {[1.27, 4.73].map((y) => <InkBox key={y} pos={[0, y, backZ + 0.16]} size={[2.48, 0.08, 0.02]} color={SILVER} kind="toon" edge={1} />)}
      <InkCylinder pos={[0, 4.86, backZ + 0.2]} rot={[0, 0, Math.PI / 2]} r={0.035} h={2.9} seg={10} color={SILVER} kind="toon" edge={2} />
      {/* (no round rosette on the hanging: at the king's head height it read as a ring / halo behind him) */}
      {/* the dais: three marble steps up to the throne platform, silver nosings */}
      <InkBox pos={[dais[0], daisH / 2, dais[2] - 0.6]} size={[4.2, daisH, 2.2]} color="#D8D2C8" kind="painted" tex="stone" />
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <InkBox pos={[dais[0], (daisH / 3) * (i + 0.5), dais[2] + 0.5 + 0.32 * (2 - i) + 0.16]} size={[3.2, daisH / 3, 0.32]} color={i % 2 ? '#DCD6CC' : '#CEC8BC'} kind="painted" tex="stone" edge={3} />
          <InkBox pos={[dais[0], (daisH / 3) * (i + 1) - 0.012, dais[2] + 0.5 + 0.32 * (2 - i) + 0.315]} size={[3.2, 0.025, 0.025]} color={SILVER} kind="toon" edge={1} />
        </group>
      ))}
      {/* the throne: a high-backed dark wooden chair overlaid with silver, armrests, a cushion, a footstool */}
      <group position={throne}>
        <InkBox pos={[0, 0.25, 0]} size={[0.9, 0.5, 0.7]} color="#4E3620" kind="painted" tex="wood" />
        <InkBox pos={[0, 0.25, 0.355]} size={[0.8, 0.06, 0.01]} color={SILVER} kind="toon" edge={1} />
        <InkBox pos={[0, 0.52, 0.02]} size={[0.8, 0.08, 0.62]} color="#8A2A24" kind="matte" edge={2} />
        <InkBox pos={[0, 1.15, -0.33]} size={[0.9, 1.3, 0.1]} color="#4E3620" kind="painted" tex="wood" />
        <InkBox pos={[0, 1.15, -0.275]} size={[0.7, 1.1, 0.01]} color="#8A2A24" kind="matte" edge={1} />
        <InkBox pos={[0, 1.76, -0.27]} size={[0.92, 0.1, 0.03]} color={SILVER} kind="toon" edge={2} />
        {[-0.45, 0.45].map((x) => <InkBox key={x} pos={[x, 0.72, 0.02]} size={[0.1, 0.07, 0.68]} color={SILVER} kind="toon" edge={2} />)}
        <InkBox pos={[0, 0.08, 0.6]} size={[0.6, 0.16, 0.34]} color="#4E3620" kind="painted" tex="wood" edge={3} />
      </group>
      {/* fluted marble columns in two rows (depth) with silver rings */}
      {[-4.8, -2.9, 2.9, 4.8].flatMap((x) => [-4.6, -1.6, 1.4].map((z) => <PalaceColumn key={`${x}_${z}`} pos={[x, 0, z]} h={5.6} r={0.3} />))}
      {/* a cedar ceiling: main band + cross beams (coffers) */}
      <InkBox pos={[0, 5.75, -1]} size={[16, 0.3, 14]} color="#4E3A2A" kind="painted" tex="wood" />
      {Array.from({length: 6}).map((_, i) => <InkBox key={`cb${i}`} pos={[0, 5.55, -5.5 + i * 1.8]} size={[16, 0.14, 0.22]} color="#5E4632" kind="painted" tex="wood" edge={2} />)}
      {/* hanging silver lamps on chains (lit) */}
      {[[-2, -2.8], [2, -2.8]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <InkCylinder pos={[0, 4.6, 0]} r={0.008} h={2.2} seg={4} color="#55585C" kind="matte" edge={1} />
          <InkCylinder pos={[0, 3.45, 0]} r={0.22} rTop={0.12} h={0.12} seg={14} color={SILVER} kind="toon" edge={2} />
          <InkCylinder pos={[0, 3.36, 0]} r={0.08} rTop={0.2} h={0.08} seg={14} color={SILVER_D} kind="toon" edge={2} />
        </group>
      ))}
      <SilverHeap amount={heap} />
    </group>
  );
};
