import { buildWallColliders, DOORS, PUZZLES, ROOMS, ROOM_MAP, SURVIVORS } from './mapData';
import { DoorRuntimeState, FloorId, GameHudSnapshot, RoomId } from './types';

export interface NavPoint {
  x: number;
  y: number;
  z: number;
  floor: FloorId;
  roomId: RoomId;
  isStair?: boolean;
  doorId?: string;
}

export interface ComputedRoute {
  points: NavPoint[];
  distanceMeters: number;
  nextFloorTarget: FloorId | null;
}

interface PortalNode {
  id: number;
  x: number;
  y: number;
  z: number;
  roomA: RoomId;
  roomB: RoomId;
  floorA: FloorId;
  floorB: FloorId;
  doorId?: string;
  isStair?: boolean;
}

let cachedPortals: PortalNode[] | null = null;
let cachedRoomPortals: Map<RoomId, number[]> | null = null;

function ensureNavGraph() {
  if (cachedPortals && cachedRoomPortals) {
    return { portals: cachedPortals, roomPortals: cachedRoomPortals };
  }

  const portals: PortalNode[] = [];
  const roomPortals = new Map<RoomId, number[]>();
  const linkPortal = (p: Omit<PortalNode, 'id'>) => {
    const id = portals.length;
    portals.push({ ...p, id });
    if (!roomPortals.has(p.roomA)) roomPortals.set(p.roomA, []);
    if (!roomPortals.has(p.roomB)) roomPortals.set(p.roomB, []);
    roomPortals.get(p.roomA)!.push(id);
    roomPortals.get(p.roomB)!.push(id);
  };

  // 1. All explicit doors across the 176-room world
  for (const d of DOORS) {
    const ra = ROOM_MAP[d.roomA];
    const rb = ROOM_MAP[d.roomB];
    if (!ra || !rb) continue;
    linkPortal({
      x: d.x,
      y: d.y,
      z: d.z,
      roomA: d.roomA,
      roomB: d.roomB,
      floorA: d.floor,
      floorB: d.floor,
      doorId: d.id,
      isStair: ra.floor !== rb.floor,
    });
  }

  // 2. Same-floor open archways & outdoor passages detected directly from wall geometry
  const walls = buildWallColliders();
  for (let i = 0; i < ROOMS.length; i++) {
    for (let j = i + 1; j < ROOMS.length; j++) {
      const a = ROOMS[i];
      const b = ROOMS[j];
      if (Math.abs(a.floorY - b.floorY) > 1.2) continue;
      if (DOORS.some((d) => (d.roomA === a.id && d.roomB === b.id) || (d.roomA === b.id && d.roomB === a.id))) {
        continue;
      }

      const oxMin = Math.max(a.bounds.minX, b.bounds.minX);
      const oxMax = Math.min(a.bounds.maxX, b.bounds.maxX);
      const ozMin = Math.max(a.bounds.minZ, b.bounds.minZ);
      const ozMax = Math.min(a.bounds.maxZ, b.bounds.maxZ);
      const ox = oxMax - oxMin;
      const oz = ozMax - ozMin;

      if (Math.abs(ox) < 0.5 && oz >= 1.2) {
        const edgeX = (oxMin + oxMax) * 0.5;
        let sumZ = 0;
        let openCount = 0;
        for (let z = ozMin + 0.6; z <= ozMax - 0.6; z += 0.6) {
          const blocked = walls.some(
            (w) =>
              w.minY <= a.floorY + 1.5 &&
              w.maxY >= a.floorY + 0.5 &&
              edgeX >= w.minX - 0.25 &&
              edgeX <= w.maxX + 0.25 &&
              z >= w.minZ - 0.25 &&
              z <= w.maxZ + 0.25
          );
          if (!blocked) {
            sumZ += z;
            openCount++;
          }
        }
        if (openCount > 0) {
          linkPortal({
            x: edgeX,
            y: a.floorY,
            z: sumZ / openCount,
            roomA: a.id,
            roomB: b.id,
            floorA: a.floor,
            floorB: b.floor,
          });
        }
      } else if (Math.abs(oz) < 0.5 && ox >= 1.2) {
        const edgeZ = (ozMin + ozMax) * 0.5;
        let sumX = 0;
        let openCount = 0;
        for (let x = oxMin + 0.6; x <= oxMax - 0.6; x += 0.6) {
          const blocked = walls.some(
            (w) =>
              w.minY <= a.floorY + 1.5 &&
              w.maxY >= a.floorY + 0.5 &&
              x >= w.minX - 0.25 &&
              x <= w.maxX + 0.25 &&
              edgeZ >= w.minZ - 0.25 &&
              edgeZ <= w.maxZ + 0.25
          );
          if (!blocked) {
            sumX += x;
            openCount++;
          }
        }
        if (openCount > 0) {
          linkPortal({
            x: sumX / openCount,
            y: a.floorY,
            z: edgeZ,
            roomA: a.id,
            roomB: b.id,
            floorA: a.floor,
            floorB: b.floor,
          });
        }
      }
    }
  }

  // 3. Explicit multi-floor staircases, ramps, and trapdoors without doors
  const stairLinks: Array<{ a: RoomId; b: RoomId; x: number; y: number; z: number }> = [
    { a: 'main_foyer', b: '2f_balcony', x: 0, y: 2.2, z: -3.5 },
    { a: 'art_gallery', b: 'b1_stairwell', x: -2.6, y: -1.8, z: -20.5 },
    { a: 'cottage_1f', b: 'cottage_2f', x: 23.3, y: 1.9, z: 19.5 },
    { a: 'tall_lady_hall', b: 'tall_lady_cellar', x: -21.5, y: -2.0, z: 73.0 },
    { a: 'abandoned_house_2', b: 'secret_basement', x: 32.0, y: -2.0, z: 72.0 },
    { a: 'rpd_main_hall', b: 'rpd_stars_office', x: 103.5, y: 2.1, z: 10.3 },
    { a: 'rpd_main_hall', b: 'rpd_basement', x: 78.6, y: -2.0, z: 0.0 },
    { a: 'quarry_yard', b: 'quarry_descent', x: -32.0, y: -0.5, z: -20.5 },
    { a: 'quarry_descent', b: 'quarry_mine_b1', x: -32.0, y: -3.8, z: -34.0 },
    { a: 'dam_control_room', b: 'dam_turbine_b1', x: -71.0, y: -2.0, z: -48.0 },
    { a: 'alpine_cable_base', b: 'alpine_cable_upper', x: -139.0, y: 2.1, z: 32.0 },
    { a: 'monastery_nave', b: 'monastery_bell_2f', x: 20.1, y: 2.2, z: -132.0 },
    { a: 'monastery_nave', b: 'monastery_crypt_b1', x: 51.9, y: -2.0, z: -132.0 },
    { a: 'ice_mausoleum', b: 'catacomb_west_b1', x: 60.1, y: -2.0, z: -128.0 },
    { a: 'catacomb_west_b1', b: 'catacomb_ossuary_b2', x: 83.9, y: -6.0, z: -128.0 },
    { a: 'subway_entrance', b: 'subway_concourse_b1', x: 207.0, y: -2.0, z: 102.0 },
    { a: 'nest_freight_lift', b: 'nest_east_core_b1', x: 209.0, y: -2.0, z: -10.0 },
    { a: 'nest_east_core_b1', b: 'nest_subzero_b2', x: 212.5, y: -6.0, z: 12.0 },
    { a: 'cannery_warehouse', b: 'smuggler_cove_b1', x: 132.0, y: -2.0, z: 152.0 },
    { a: 'carnival_midway', b: 'frozen_marsh_causeway', x: 44.0, y: 0.0, z: 138.0 },
  ];

  for (const s of stairLinks) {
    const ra = ROOM_MAP[s.a];
    const rb = ROOM_MAP[s.b];
    if (!ra || !rb) continue;
    linkPortal({
      x: s.x,
      y: s.y,
      z: s.z,
      roomA: s.a,
      roomB: s.b,
      floorA: ra.floor,
      floorB: rb.floor,
      isStair: ra.floor !== rb.floor,
    });
  }

  cachedPortals = portals;
  cachedRoomPortals = roomPortals;
  return { portals, roomPortals };
}

export function computeRouteToWaypoint(
  from: { x: number; y: number; z: number; floor: FloorId; roomId: RoomId },
  to: { x: number; y: number; z: number; floor: FloorId; roomId: RoomId },
  doorsState?: Record<string, DoorRuntimeState>
): ComputedRoute {
  const startPt: NavPoint = {
    x: from.x,
    y: from.y,
    z: from.z,
    floor: from.floor,
    roomId: from.roomId,
  };
  const endPt: NavPoint = {
    x: to.x,
    y: to.y,
    z: to.z,
    floor: to.floor,
    roomId: to.roomId,
  };

  if (from.roomId === to.roomId && Math.abs(from.y - to.y) < 1.8) {
    return {
      points: [startPt, endPt],
      distanceMeters: Math.hypot(to.x - from.x, to.z - from.z),
      nextFloorTarget: null,
    };
  }

  const { portals, roomPortals } = ensureNavGraph();
  const n = portals.length;
  const START_ID = n;
  const END_ID = n + 1;
  const totalNodes = n + 2;

  const dist = new Float64Array(totalNodes).fill(Infinity);
  const prev = new Int32Array(totalNodes).fill(-1);
  const visited = new Uint8Array(totalNodes);

  dist[START_ID] = 0;

  const nodePos = (id: number): { x: number; y: number; z: number } => {
    if (id === START_ID) return from;
    if (id === END_ID) return to;
    return portals[id];
  };

  const doorPenalty = (doorId?: string): number => {
    if (!doorId || !doorsState) return 0;
    const st = doorsState[doorId];
    if (st && !st.unlocked) return 10;
    return 0;
  };

  // Standard Dijkstra on ~185 portal nodes (<0.2ms)
  for (let step = 0; step < totalNodes; step++) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < totalNodes; i++) {
      if (!visited[i] && dist[i] < best) {
        best = dist[i];
        u = i;
      }
    }
    if (u === -1 || u === END_ID || !Number.isFinite(best)) break;
    visited[u] = 1;

    const upos = nodePos(u);
    const candidateNeighbors: number[] = [];

    if (u === START_ID) {
      for (const pid of roomPortals.get(from.roomId) ?? []) {
        candidateNeighbors.push(pid);
      }
      if (from.roomId === to.roomId) {
        candidateNeighbors.push(END_ID);
      }
    } else {
      const pu = portals[u];
      for (const pid of roomPortals.get(pu.roomA) ?? []) {
        if (pid !== u) candidateNeighbors.push(pid);
      }
      for (const pid of roomPortals.get(pu.roomB) ?? []) {
        if (pid !== u) candidateNeighbors.push(pid);
      }
      if (pu.roomA === to.roomId || pu.roomB === to.roomId) {
        candidateNeighbors.push(END_ID);
      }
    }

    for (const v of candidateNeighbors) {
      if (visited[v]) continue;
      const vpos = nodePos(v);
      const planar = Math.hypot(vpos.x - upos.x, vpos.z - upos.z);
      const vert = Math.abs(vpos.y - upos.y);
      const pen = v < n ? doorPenalty(portals[v].doorId) : 0;
      const w = planar + vert * 1.45 + pen;
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        prev[v] = u;
      }
    }
  }

  // Fallback straight line if somehow disconnected
  if (!Number.isFinite(dist[END_ID])) {
    return {
      points: [startPt, endPt],
      distanceMeters: Math.hypot(to.x - from.x, to.z - from.z),
      nextFloorTarget: to.floor !== from.floor ? to.floor : null,
    };
  }

  const chain: number[] = [];
  let cur = END_ID;
  while (cur !== -1) {
    chain.push(cur);
    cur = prev[cur];
  }
  chain.reverse();

  const points: NavPoint[] = [];
  let totalDist = 0;
  let nextFloorTarget: FloorId | null = null;

  for (let i = 0; i < chain.length; i++) {
    const id = chain[i];
    if (id === START_ID) {
      points.push(startPt);
    } else if (id === END_ID) {
      points.push(endPt);
    } else {
      const p = portals[id];
      const floor = p.floorA === from.floor ? p.floorA : p.floorB;
      if (!nextFloorTarget && p.floorA !== p.floorB) {
        nextFloorTarget = p.floorA === from.floor ? p.floorB : p.floorA;
      }
      points.push({
        x: p.x,
        y: p.y,
        z: p.z,
        floor,
        roomId: p.roomA,
        isStair: p.isStair,
        doorId: p.doorId,
      });
    }
    if (points.length >= 2) {
      const a = points[points.length - 2];
      const b = points[points.length - 1];
      totalDist += Math.hypot(b.x - a.x, b.z - a.z) + Math.abs(b.y - a.y);
    }
  }

  return {
    points,
    distanceMeters: totalDist,
    nextFloorTarget: nextFloorTarget ?? (to.floor !== from.floor ? to.floor : null),
  };
}

export interface CampaignStep {
  id: string;
  act: 'ACT I · MANOR & VILLAGE' | 'ACT II · GORGE & CATACOMBS' | 'ACT III · RACCOON & NEST' | 'FINALE · BIO-TOWER';
  title: string;
  action: string;
  targetRoomId: RoomId;
  targetRoomName: string;
  targetFloor: FloorId;
  targetX: number;
  targetY: number;
  targetZ: number;
  completed: boolean;
}

export interface CampaignProgressInfo {
  steps: CampaignStep[];
  currentStep: CampaignStep;
  completedCount: number;
  totalCount: number;
  percent: number;
  roomsVisited: number;
  totalRooms: number;
  puzzlesSolved: number;
  totalPuzzles: number;
  survivorsAided: number;
  totalSurvivors: number;
  keysCount: number;
  totalKeys: number;
}

export function getCampaignProgress(snapshot: GameHudSnapshot): CampaignProgressInfo {
  const keys = new Set(snapshot.keysOwned);
  const solved = new Set(snapshot.solvedPuzzles);
  const owned = new Set(snapshot.ownedWeapons);

  const defs: Array<{
    id: string;
    act: CampaignStep['act'];
    title: string;
    action: string;
    targetRoomId: RoomId;
    completed: boolean;
  }> = [
    {
      id: 'starter_weapons',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Find Initial Weapons',
      action: 'Search 1F West Study for the Combat Knife and Under-Stair Archive for the 9mm Pistol.',
      targetRoomId: 'west_study',
      completed: owned.has('knife') || owned.has('pistol'),
    },
    {
      id: 'armor_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Recover Armor Key',
      action: 'Search 1F East Corridor for the Armor Key and loot drawers/cupboards for supplies.',
      targetRoomId: 'east_corridor',
      completed: keys.has('armor_key'),
    },
    {
      id: 'helmet_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Unlock Guardroom for Helmet Key',
      action: 'Use the Armor Key on the 1F Guardroom door and collect the Helmet Key.',
      targetRoomId: 'guardroom',
      completed: keys.has('helmet_key'),
    },
    {
      id: 'crest_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Claim Master Suite Crest Key',
      action: 'Climb Foyer stairs to 2F and collect the Crest Key inside 2F Master Suite.',
      targetRoomId: '2f_master_suite',
      completed: keys.has('crest_key'),
    },
    {
      id: 'tower_passcard',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Defeat Morpheus in B1 Morgue',
      action: 'Descend from Art Gallery to B1 Morgue and defeat Specimen T-02 "Morpheus" for the Tower Passcard.',
      targetRoomId: 'b1_morgue',
      completed: keys.has('tower_passcard'),
    },
    {
      id: 'garden_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Solve 2F Library Clock',
      action: 'Solve the Grandfather Clock puzzle in 2F Library for the Garden Key to unseal the East Door.',
      targetRoomId: '2f_library',
      completed: keys.has('garden_key'),
    },
    {
      id: 'villa_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Descend Abandoned House Chimney',
      action: 'Cross Frozen Pond to Abandoned House #2 and drop down the chimney to Secret Basement for the Villa Key.',
      targetRoomId: 'secret_basement',
      completed: keys.has('villa_key'),
    },
    {
      id: 'rpd_badge',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Defeat The Tall Lady',
      action: "Unlock Lady Seraphina's Villa west of the Hamlet and defeat The Tall Lady for the R.P.D. Badge.",
      targetRoomId: 'tall_lady_hall',
      completed: keys.has('rpd_badge'),
    },
    {
      id: 'radio_relay',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Tune Convoy Field Radio',
      action: 'Reach Snow Village Square and tune the Crashed Convoy Field Radio to unseal Frozen Mill.',
      targetRoomId: 'snow_village_square',
      completed: solved.has('radio_relay_puzzle'),
    },
    {
      id: 'castle_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Defeat The Mill Goliath',
      action: 'Enter Frozen Mill and defeat The Mill Goliath to recover the Ancient Castle Gate Key.',
      targetRoomId: 'frozen_mill',
      completed: keys.has('castle_key'),
    },
    {
      id: 'spire_key',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Defeat Duke Malakor (Castle B2)',
      action: 'Enter Ashwood Castle north of Overlook, descend to B2 Ossuary, and defeat Duke Malakor for the Spire Key.',
      targetRoomId: 'castle_b2_ossuary',
      completed: keys.has('spire_key'),
    },
    {
      id: 'castle_sigil',
      act: 'ACT I · MANOR & VILLAGE',
      title: 'Defeat Countess Vera (Castle 4F)',
      action: 'Grab .357 Magnum (2F) & Sniper (3F), then defeat Countess Vera in 4F Throne Room for the Crimson Sigil.',
      targetRoomId: 'castle_4f_throne',
      completed: keys.has('castle_sigil'),
    },
    {
      id: 'dam_keycard',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Solve Sawmill Breaker Bus',
      action: 'Cross west into Alpine Gorge and solve the Sawmill Breaker Bus puzzle inside Sawmill Interior for the Dam Keycard.',
      targetRoomId: 'sawmill_interior',
      completed: keys.has('dam_keycard'),
    },
    {
      id: 'cable_car_token',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Defeat Hydro-Mutant Gorgon',
      action: 'Unlock Hydro-Dam Control Room, descend to Turbine Vault B1, and defeat Gorgon for the Cable-Car Token.',
      targetRoomId: 'dam_turbine_b1',
      completed: keys.has('cable_car_token'),
    },
    {
      id: 'catacomb_key',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Defeat Frost Colossus Boreas',
      action: 'Ride the Alpine Cable-Car up to 2F Summit Observatory and defeat Boreas for the North Catacomb Key.',
      targetRoomId: 'summit_observatory',
      completed: keys.has('catacomb_key'),
    },
    {
      id: 'monastery_crest',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Play Basilica Pipe Organ',
      action: 'Enter Glacial Monastery north of Castle Causeway and play the Pipe Organ in Monastery Nave for the Monastery Crest.',
      targetRoomId: 'monastery_nave',
      completed: keys.has('monastery_crest'),
    },
    {
      id: 'metro_pass',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Defeat Ashwood Inquisitor',
      action: 'Unseal Crypt Portcullis, push into Catacomb B1/B2, and defeat Ashwood Inquisitor for the Metro Pass.',
      targetRoomId: 'catacomb_west_b1',
      completed: keys.has('metro_pass'),
    },
    {
      id: 'carnival_ticket',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Decode Carnival Token Machine',
      action: 'Head south from Timber Harbor to Carnival Midway and solve the Token Machine for the Pale Mirrors Pass.',
      targetRoomId: 'carnival_midway',
      completed: keys.has('carnival_ticket'),
    },
    {
      id: 'lighthouse_key',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Solve Cannery Conveyor Lock',
      action: 'Traverse Big-Top & Fishing Pier to Cannery Warehouse and solve the Conveyor Lock for the Beacon Key.',
      targetRoomId: 'cannery_warehouse',
      completed: keys.has('lighthouse_key'),
    },
    {
      id: 'ubcs_override',
      act: 'ACT II · GORGE & CATACOMBS',
      title: 'Defeat Warden Apex (Lighthouse 3F)',
      action: 'Climb Cape Lighthouse to 3F Beacon and defeat Warden Apex for the U.B.C.S. Override Key.',
      targetRoomId: 'lighthouse_3f_beacon',
      completed: keys.has('ubcs_override'),
    },
    {
      id: 'station_key',
      act: 'ACT III · RACCOON & NEST',
      title: 'Recover Train Station Key',
      action: 'Head east along Raccoon City Avenue and search St. Jude Hospital 2F ICU for the Station & Sanctum Key.',
      targetRoomId: 'hospital_icu',
      completed: keys.has('station_key'),
    },
    {
      id: 'miranda_crest',
      act: 'ACT III · RACCOON & NEST',
      title: 'Defeat Mother Miranda',
      action: 'Unlock R.P.D. Main Hall with your Badge and defeat Mother Miranda in North Sanctum for the Miranda Crest.',
      targetRoomId: 'miranda_sanctum',
      completed: keys.has('miranda_crest'),
    },
    {
      id: 'clocktower_gear',
      act: 'ACT III · RACCOON & NEST',
      title: 'Align Clocktower Gear Plinth',
      action: 'Push through Downtown Boulevard & U.B.C.S. Depot and solve the St. Michael Clocktower 1F Gear Plinth.',
      targetRoomId: 'clocktower_1f_foyer',
      completed: keys.has('clocktower_gear'),
    },
    {
      id: 'nest_level1',
      act: 'ACT III · RACCOON & NEST',
      title: 'Defeat Nemesis Stage 2',
      action: 'Ascend St. Michael Clocktower to 3F Belfry and defeat Nemesis Stage 2 for the NEST Level-1 Card.',
      targetRoomId: 'clocktower_3f_belfry',
      completed: keys.has('nest_level1'),
    },
    {
      id: 'nest_omega_key',
      act: 'ACT III · RACCOON & NEST',
      title: 'Decode NEST B1 G-Virus Sample',
      action: 'Enter NEST B1 via Metro or Dead-Factory Lift and solve the West Bio-Lab Sequencer for the Omega Key.',
      targetRoomId: 'nest_west_biolab_b1',
      completed: keys.has('nest_omega_key'),
    },
    {
      id: 'master_evac_cipher',
      act: 'ACT III · RACCOON & NEST',
      title: 'Defeat Birkin G-4 & Authorize Cipher',
      action: 'Descend to NEST Sub-Level B2, defeat William Birkin G-4, and authorize the Master Evacuation Cipher.',
      targetRoomId: 'nest_subzero_b2',
      completed: keys.has('master_evac_cipher'),
    },
    {
      id: 'power_fuse',
      act: 'FINALE · BIO-TOWER',
      title: 'Defeat Belltower Executioner',
      action: 'Go to Old Ashwood Chapel and defeat The Belltower Executioner for the Heavy Power Fuse.',
      targetRoomId: 'chapel_nave',
      completed: keys.has('power_fuse'),
    },
    {
      id: 'tower_power',
      act: 'FINALE · BIO-TOWER',
      title: 'Restore Bio-Tower 2F Power',
      action: 'Unlock the 5F Bio-Research Tower with your Passcard and install the Heavy Power Fuse on 2F.',
      targetRoomId: 'tower_2f_breaker',
      completed: snapshot.towerPowerOn,
    },
    {
      id: 'vault_keycard',
      act: 'FINALE · BIO-TOWER',
      title: 'Align Three Beasts Shrine (3F)',
      action: 'Climb to Tower 3F Archive and align the Three Beasts Crest Shrine for the 4F Vault Keycard.',
      targetRoomId: 'tower_3f_archive',
      completed: keys.has('vault_keycard'),
    },
    {
      id: 'reactor_valve',
      act: 'FINALE · BIO-TOWER',
      title: 'Calibrate 4F Bio-Reactor Console',
      action: 'Solve the Bio-Reactor Console on Tower 4F to unseal the 5F Helipad Airlock.',
      targetRoomId: 'tower_4f_reactor',
      completed: solved.has('reactor_valve_puzzle'),
    },
    {
      id: 'final_extraction',
      act: 'FINALE · BIO-TOWER',
      title: 'Defeat Apex Tyrant & Rescue Maya',
      action: 'Ascend to the 5F Rooftop Helipad, defeat Apex Tyrant T-04 (920 HP), and ignite the Extraction Flare!',
      targetRoomId: 'tower_5f_helipad',
      completed: snapshot.phase === 'victory',
    },
  ];

  const steps: CampaignStep[] = defs.map((d) => {
    const rm = ROOM_MAP[d.targetRoomId];
    return {
      ...d,
      targetRoomName: rm?.name ?? d.targetRoomId,
      targetFloor: rm?.floor ?? '1F',
      targetX: rm ? Number(((rm.bounds.minX + rm.bounds.maxX) * 0.5).toFixed(2)) : 0,
      targetY: rm?.floorY ?? 0,
      targetZ: rm ? Number(((rm.bounds.minZ + rm.bounds.maxZ) * 0.5).toFixed(2)) : 0,
    };
  });

  const currentStep = steps.find((s) => !s.completed) ?? steps[steps.length - 1];
  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;

  return {
    steps,
    currentStep,
    completedCount,
    totalCount,
    percent: Math.round((completedCount / Math.max(1, totalCount)) * 100),
    roomsVisited: snapshot.visitedRooms.length,
    totalRooms: ROOMS.length,
    puzzlesSolved: snapshot.solvedPuzzles.length,
    totalPuzzles: PUZZLES.length,
    survivorsAided: snapshot.talkedSurvivors.length,
    totalSurvivors: SURVIVORS.length,
    keysCount: snapshot.keysOwned.length,
    totalKeys: 31,
  };
}

