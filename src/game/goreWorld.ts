import { buildWallColliders, DOORS, PROPS, ROOMS } from './mapData';
import { RoomDef } from './types';

export type CorpseRole = 'officer' | 'scientist' | 'civilian' | 'villager' | 'soldier';
export type CorpsePose = 0 | 1 | 2 | 3;

export interface CorpsePlacement {
  id: string;
  roomId: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  role: CorpseRole;
  pose: CorpsePose;
}

export interface BloodDecalPlacement {
  id: string;
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scaleX: number;
  scaleZ: number;
  kind: 'pool' | 'splatter';
}

export interface WorldGoreData {
  corpses: CorpsePlacement[];
  decals: BloodDecalPlacement[];
}

function hash01(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function roleForRoom(room: RoomDef, seed: number): CorpseRole {
  const id = room.id;
  if (id.startsWith('rpd_') || id === 'guardroom' || id === 'ubcs_depot') {
    return seed % 3 === 0 ? 'soldier' : 'officer';
  }
  if (
    id.startsWith('hospital_') ||
    id.startsWith('tower_') ||
    id.startsWith('b1_') ||
    id.startsWith('nest_') ||
    id.startsWith('umbrella_') ||
    id === 'raccoon_pharmacy_east' ||
    id === 'herbal_apothecary_lab'
  ) {
    return seed % 3 === 0 ? 'soldier' : seed % 3 === 1 ? 'scientist' : 'civilian';
  }
  if (
    id.startsWith('village_') ||
    id.startsWith('abandoned_') ||
    id.startsWith('monastery_') ||
    id.startsWith('castle_') ||
    id.startsWith('villa_') ||
    id.startsWith('catacomb_') ||
    id === 'ruined_hamlet_west' ||
    id === 'chapel_nave'
  ) {
    return seed % 4 === 0 ? 'soldier' : 'villager';
  }
  if (id.startsWith('downtown_') || id.startsWith('subway_') || id.startsWith('station_') || id.startsWith('city_')) {
    const roles: CorpseRole[] = ['officer', 'soldier', 'civilian', 'civilian'];
    return roles[seed % roles.length];
  }
  const fallback: CorpseRole[] = ['civilian', 'villager', 'officer', 'soldier', 'scientist'];
  return fallback[seed % fallback.length];
}

export function generateWorldGore(): WorldGoreData {
  const corpses: CorpsePlacement[] = [];
  const decals: BloodDecalPlacement[] = [];
  const roomMap = new Map(ROOMS.map((r) => [r.id, r]));

  // Keep player start spawn & primary stairs clear of overlapping corpses
  const clearPoints: Array<{ x: number; z: number; y: number; r: number }> = [
    { x: 0, z: 4.0, y: 0, r: 3.4 },
    { x: 0, z: -4.0, y: 0, r: 3.6 },
    { x: -2.6, z: -18.0, y: 0, r: 2.8 },
    { x: 91.0, z: 11.4, y: 0, r: 3.0 },
  ];

  // Build spatial collider footprint list for solid props so corpses never intersect furniture
  const solidProps: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number }> = [];
  for (const p of PROPS) {
    if (!p.collider) continue;
    const r = roomMap.get(p.roomId);
    if (!r) continue;
    const rot = p.rotY ?? 0;
    const ca = Math.abs(Math.cos(rot));
    const sa = Math.abs(Math.sin(rot));
    const hx = p.collider.halfW * ca + p.collider.halfD * sa;
    const hz = p.collider.halfW * sa + p.collider.halfD * ca;
    solidProps.push({
      minX: p.x - hx,
      maxX: p.x + hx,
      minZ: p.z - hz,
      maxZ: p.z + hz,
      minY: r.floorY,
      maxY: r.floorY + (p.collider.height ?? 1.5),
    });
  }

  const walls = buildWallColliders();

  const isSpotClear = (x: number, y: number, z: number, pad: number): boolean => {
    for (const cp of clearPoints) {
      if (Math.abs(cp.y - y) < 2.2 && Math.hypot(x - cp.x, z - cp.z) < cp.r + pad) return false;
    }
    for (const d of DOORS) {
      if (Math.abs(d.y - y) < 2.2 && Math.hypot(x - d.x, z - d.z) < 1.95 + pad) return false;
    }
    for (const w of walls) {
      if (w.maxY <= y + 0.05 || w.minY >= y + 1.8) continue;
      if (x + pad > w.minX && x - pad < w.maxX && z + pad > w.minZ && z - pad < w.maxZ) return false;
    }
    for (const p of solidProps) {
      if (p.maxY <= y + 0.05 || p.minY >= y + 1.5) continue;
      if (x + pad > p.minX && x - pad < p.maxX && z + pad > p.minZ && z - pad < p.maxZ) return false;
    }
    return true;
  };

  const eligibleRooms = ROOMS.filter(
    (r) =>
      !r.id.includes('stairwell') &&
      r.id !== 'quarry_descent' &&
      r.id !== 'garden_pond' &&
      r.bounds.maxX - r.bounds.minX >= 4.2 &&
      r.bounds.maxZ - r.bounds.minZ >= 4.2
  );

  // Build candidate points inside every eligible room across the entire world
  type Slot = { room: RoomDef; x: number; z: number; seed: number };
  const roomSlots: Array<{ room: RoomDef; slots: Slot[]; cursor: number }> = [];

  for (let rIdx = 0; rIdx < eligibleRooms.length; rIdx++) {
    const room = eligibleRooms[rIdx];
    const { minX, maxX, minZ, maxZ } = room.bounds;
    const w = maxX - minX;
    const d = maxZ - minZ;
    const step = room.isOutdoor ? 3.2 : 2.35;
    const margin = 1.25;
    const slots: Slot[] = [];

    let k = 0;
    for (let x = minX + margin; x <= maxX - margin; x += step) {
      for (let z = minZ + margin; z <= maxZ - margin; z += step) {
        const seed = rIdx * 313 + k * 47;
        const jx = (hash01(seed + 1) - 0.5) * 0.85;
        const jz = (hash01(seed + 2) - 0.5) * 0.85;
        const cx = Math.max(minX + 1.0, Math.min(maxX - 1.0, x + jx));
        const cz = Math.max(minZ + 1.0, Math.min(maxZ - 1.0, z + jz));
        if (w >= 4.2 && d >= 4.2) {
          slots.push({ room, x: cx, z: cz, seed });
        }
        k++;
      }
    }

    // Deterministic scatter permutation so corpses spread naturally around each room
    slots.sort((a, b) => hash01(a.seed + 7) - hash01(b.seed + 7));
    if (slots.length > 0) {
      roomSlots.push({ room, slots, cursor: 0 });
    }
  }

  const TARGET_CORPSES = 500;
  const placedCorpsesPos: Array<{ x: number; y: number; z: number }> = [];
  let madeProgress = true;
  let round = 0;

  while (corpses.length < TARGET_CORPSES && madeProgress) {
    madeProgress = false;
    round++;
    for (const rs of roomSlots) {
      if (corpses.length >= TARGET_CORPSES) break;
      while (rs.cursor < rs.slots.length) {
        const slot = rs.slots[rs.cursor++];
        const y = slot.room.floorY;
        if (!isSpotClear(slot.x, y, slot.z, 0.72)) continue;

        let tooClose = false;
        const minBodyGap = round > 3 ? 1.05 : 1.55;
        for (const prev of placedCorpsesPos) {
          if (Math.abs(prev.y - y) < 1.5 && Math.hypot(prev.x - slot.x, prev.z - slot.z) < minBodyGap) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        const rotY = hash01(slot.seed + 11) * Math.PI * 2;
        const pose = (Math.floor(hash01(slot.seed + 17) * 4) % 4) as CorpsePose;
        const role = roleForRoom(slot.room, slot.seed);
        const idx = corpses.length;

        corpses.push({
          id: `gore_corpse_${idx + 1}`,
          roomId: slot.room.id,
          x: Math.round(slot.x * 100) / 100,
          y,
          z: Math.round(slot.z * 100) / 100,
          rotY,
          role,
          pose,
        });
        placedCorpsesPos.push({ x: slot.x, y, z: slot.z });

        // Arterial blood pool beneath every fallen body + directional splatter offset
        decals.push({
          id: `gore_pool_${idx + 1}`,
          x: slot.x + Math.sin(rotY) * 0.12,
          y: y + 0.022 + (idx % 7) * 0.0005,
          z: slot.z + Math.cos(rotY) * 0.12,
          rotX: -Math.PI / 2,
          rotY,
          rotZ: 0,
          scaleX: 1.55 + hash01(slot.seed + 23) * 1.15,
          scaleZ: 1.35 + hash01(slot.seed + 29) * 0.95,
          kind: 'pool',
        });

        if (idx % 2 === 0) {
          const smearAng = rotY + (hash01(slot.seed + 37) - 0.5) * 1.4;
          decals.push({
            id: `gore_smear_${idx + 1}`,
            x: slot.x + Math.cos(smearAng) * 0.72,
            y: y + 0.024 + (idx % 5) * 0.0004,
            z: slot.z + Math.sin(smearAng) * 0.72,
            rotX: -Math.PI / 2,
            rotY: smearAng,
            rotZ: 0,
            scaleX: 1.5 + hash01(slot.seed + 41) * 0.9,
            scaleZ: 0.95 + hash01(slot.seed + 43) * 0.65,
            kind: 'splatter',
          });
        }

        madeProgress = true;
        break;
      }
    }
  }

  // Standalone corridor/room blood pools, drag smears & vertical wall blood smears across all 176 sectors
  let extraBloodId = 1;
  for (let rIdx = 0; rIdx < eligibleRooms.length; rIdx++) {
    const room = eligibleRooms[rIdx];
    const { minX, maxX, minZ, maxZ } = room.bounds;
    const w = maxX - minX;
    const d = maxZ - minZ;
    const poolCount = room.isOutdoor ? 2 : 3;

    for (let p = 0; p < poolCount; p++) {
      const seed = rIdx * 409 + p * 79;
      const bx = minX + 1.1 + hash01(seed + 1) * Math.max(0.5, w - 2.2);
      const bz = minZ + 1.1 + hash01(seed + 2) * Math.max(0.5, d - 2.2);
      const rot = hash01(seed + 3) * Math.PI * 2;
      decals.push({
        id: `gore_floor_${extraBloodId++}`,
        x: bx,
        y: room.floorY + 0.023 + (extraBloodId % 9) * 0.0004,
        z: bz,
        rotX: -Math.PI / 2,
        rotY: rot,
        rotZ: 0,
        scaleX: 1.3 + hash01(seed + 4) * 1.4,
        scaleZ: 1.1 + hash01(seed + 5) * 1.2,
        kind: p % 2 === 0 ? 'pool' : 'splatter',
      });
    }

    // Wall blood smears inside indoor rooms (vertical splatter high on walls, kept clear of doorways)
    if (!room.isOutdoor && room.ceilY - room.floorY >= 2.8) {
      const side = rIdx % 4;
      const seed = rIdx * 521 + 17;
      let wx = (minX + maxX) * 0.5;
      let wz = (minZ + maxZ) * 0.5;
      let rotY = 0;
      if (side === 0) {
        wx = minX + 1.2 + hash01(seed) * Math.max(0.4, w - 2.4);
        wz = minZ + 0.14;
        rotY = 0;
      } else if (side === 1) {
        wx = minX + 1.2 + hash01(seed) * Math.max(0.4, w - 2.4);
        wz = maxZ - 0.14;
        rotY = Math.PI;
      } else if (side === 2) {
        wx = minX + 0.14;
        wz = minZ + 1.2 + hash01(seed) * Math.max(0.4, d - 2.4);
        rotY = Math.PI / 2;
      } else {
        wx = maxX - 0.14;
        wz = minZ + 1.2 + hash01(seed) * Math.max(0.4, d - 2.4);
        rotY = -Math.PI / 2;
      }

      let nearDoor = false;
      for (const door of DOORS) {
        if (Math.abs(door.y - room.floorY) < 2.2 && Math.hypot(wx - door.x, wz - door.z) < 2.2) {
          nearDoor = true;
          break;
        }
      }
      if (!nearDoor) {
        decals.push({
          id: `gore_wall_${extraBloodId++}`,
          x: wx,
          y: room.floorY + 1.15 + hash01(seed + 9) * 0.55,
          z: wz,
          rotX: 0,
          rotY,
          rotZ: (hash01(seed + 13) - 0.5) * 0.6,
          scaleX: 1.45 + hash01(seed + 15) * 0.85,
          scaleZ: 1.2 + hash01(seed + 19) * 0.7,
          kind: 'splatter',
        });
      }
    }
  }

  return { corpses, decals };
}
