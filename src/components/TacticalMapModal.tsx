import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Coins,
  Crosshair,
  Focus,
  Layers,
  ListChecks,
  Lock,
  MapPin,
  Maximize2,
  Navigation,
  Puzzle,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  Unlock,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DOORS, ITEMS, MERCHANTS, PUZZLES, ROOMS, ROOM_MAP, SURVIVORS } from '../game/mapData';
import { computeRouteToWaypoint, getCampaignProgress } from '../game/navigation';
import { FloorId, GameHudSnapshot, KeyId, MapWaypoint, RoomDef, RoomId, WeaponId } from '../game/types';

interface TacticalMapModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
  onEquipWeapon?: (weapon: WeaponId) => void;
  onSetWaypoint?: (wp: MapWaypoint | null) => void;
}

const WEAPON_SLOTS: Array<{ id: WeaponId; key: string; label: string }> = [
  { id: 'knife', key: '1', label: 'KNIFE' },
  { id: 'pistol', key: '2', label: '9MM' },
  { id: 'shotgun', key: '3', label: '12G' },
  { id: 'revolver', key: '4', label: 'MAGNUM' },
  { id: 'sniper', key: '5', label: 'SNIPER' },
  { id: 'grenade', key: '6', label: 'FRAG' },
  { id: 'molotov', key: '7', label: 'MOLOTOV' },
];

const KEY_LABELS: Record<KeyId, string> = {
  armor_key: 'Armor Key',
  helmet_key: 'Helmet Key',
  garden_key: 'Garden Key',
  crest_key: 'Crest Key',
  shed_key: 'Shed Key',
  tower_passcard: 'Tower Passcard',
  power_fuse: 'Power Fuse',
  castle_key: 'Castle Key',
  spire_key: 'Spire Key',
  castle_sigil: 'Castle Sigil',
  villa_key: 'Villa Key',
  rpd_badge: 'S.T.A.R.S. Badge',
  station_key: 'Station Key',
  miranda_crest: 'Miranda Crest',
  vault_keycard: 'Vault Keycard',
  rooftop_key: 'Rooftop Seal',
  harbor_key: 'Harbor Key',
  sewer_valve_key: 'Sewer Key',
  freight_key: 'Freight Key',
  dam_keycard: 'Dam Keycard',
  cable_car_token: 'Gondola Token',
  catacomb_key: 'Catacomb Key',
  monastery_crest: 'Abbey Crest',
  metro_pass: 'Metro Pass',
  carnival_ticket: 'Golden Pass',
  lighthouse_key: 'Beacon Key',
  ubcs_override: 'U.B.C.S. Card',
  clocktower_gear: 'Belfry Key',
  nest_level1: 'NEST L1 Card',
  nest_omega_key: 'NEST Omega',
  master_evac_cipher: 'Evac Cipher',
};

const FLOOR_BOUNDS: Record<FloorId, { minX: number; maxX: number; minZ: number; maxZ: number }> = {
  '10F': { minX: -28, maxX: 140, minZ: 4, maxZ: 90 },
  '9F': { minX: -28, maxX: 140, minZ: 4, maxZ: 90 },
  '8F': { minX: -28, maxX: 140, minZ: 4, maxZ: 90 },
  '7F': { minX: -28, maxX: 140, minZ: 4, maxZ: 90 },
  '6F': { minX: -28, maxX: 140, minZ: 4, maxZ: 90 },
  '5F': { minX: -28, maxX: 140, minZ: -19, maxZ: 90 },
  '4F': { minX: -28, maxX: 140, minZ: -77, maxZ: 90 },
  '3F': { minX: -28, maxX: 250, minZ: -77, maxZ: 210 },
  '2F': { minX: -148, maxX: 250, minZ: -150, maxZ: 210 },
  '1F': { minX: -148, maxX: 250, minZ: -150, maxZ: 210 },
  B1: { minX: -108, maxX: 250, minZ: -150, maxZ: 174 },
  B2: { minX: 18, maxX: 250, minZ: -150, maxZ: 30 },
};

const FLOOR_TABS: Array<{ id: FloorId; label: string }> = [
  { id: '10F', label: '10F ROOF' },
  { id: '9F', label: '9F' },
  { id: '8F', label: '8F' },
  { id: '7F', label: '7F' },
  { id: '6F', label: '6F' },
  { id: '5F', label: '5F HELIPAD' },
  { id: '4F', label: '4F CASTLE/TOWER' },
  { id: '3F', label: '3F SPIRE' },
  { id: '2F', label: '2F UPPER' },
  { id: '1F', label: '1F GROUNDS' },
  { id: 'B1', label: 'B1 CELLAR/LAB' },
  { id: 'B2', label: 'B2 OSSUARY' },
];

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({
  snapshot,
  onClose,
  onEquipWeapon,
  onSetWaypoint,
}) => {
  const [activeFloor, setActiveFloor] = useState<FloorId>(snapshot.currentFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(snapshot.currentRoomId);
  const [dossierTab, setDossierTab] = useState<'guide' | 'sector'>('guide');
  const [pinMode, setPinMode] = useState<boolean>(false);
  const initialFb = FLOOR_BOUNDS[snapshot.currentFloor];
  const initialW = initialFb.maxX - initialFb.minX;
  const [zoom, setZoom] = useState<number>(() => (initialW > 85 ? 2.2 : 1.0));
  const [viewCenter, setViewCenter] = useState<{ x: number; z: number }>(() => ({
    x: snapshot.playerX - initialFb.minX,
    z: snapshot.playerZ - initialFb.minZ,
  }));
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number; moved: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const visitedSet = useMemo(() => new Set(snapshot.visitedRooms), [snapshot.visitedRooms]);
  const collectedSet = useMemo(() => new Set(snapshot.collectedItems), [snapshot.collectedItems]);
  const keysSet = useMemo(() => new Set(snapshot.keysOwned), [snapshot.keysOwned]);
  const solvedSet = useMemo(() => new Set(snapshot.solvedPuzzles), [snapshot.solvedPuzzles]);
  const ownedWeaponSet = useMemo(() => new Set(snapshot.ownedWeapons), [snapshot.ownedWeapons]);

  const talkedSet = useMemo(() => new Set(snapshot.talkedSurvivors ?? []), [snapshot.talkedSurvivors]);

  const getRoomRemainingItems = (roomId: RoomId) =>
    ITEMS.filter((it) => it.roomId === roomId && !collectedSet.has(it.id));

  const adjacentRooms = useMemo(() => {
    const adj = new Set<RoomId>();
    for (const door of DOORS) {
      if (visitedSet.has(door.roomA)) adj.add(door.roomB);
      if (visitedSet.has(door.roomB)) adj.add(door.roomA);
    }
    if (visitedSet.has('main_foyer')) adj.add('2f_balcony');
    if (visitedSet.has('2f_balcony')) adj.add('main_foyer');
    if (visitedSet.has('garden_west')) {
      adj.add('garden_plaza');
      adj.add('garden_pond');
    }
    if (visitedSet.has('garden_pond')) {
      adj.add('garden_west');
      adj.add('ruined_hamlet_west');
      adj.add('harbor_boardwalk');
    }
    if (visitedSet.has('harbor_boardwalk')) {
      adj.add('garden_pond');
      adj.add('boathouse_shed');
      adj.add('quarry_yard');
    }
    if (visitedSet.has('quarry_yard')) {
      adj.add('harbor_boardwalk');
      adj.add('quarry_descent');
    }
    if (visitedSet.has('quarry_descent')) {
      adj.add('quarry_yard');
      adj.add('quarry_mine_b1');
    }
    if (visitedSet.has('quarry_mine_b1')) adj.add('quarry_descent');
    if (visitedSet.has('ruined_hamlet_west')) {
      adj.add('garden_pond');
      adj.add('frozen_mill');
      adj.add('village_west_road');
    }
    if (visitedSet.has('village_west_road')) {
      adj.add('ruined_hamlet_west');
      adj.add('village_west_outskirts');
      adj.add('village_windmill_ruin');
    }
    if (visitedSet.has('village_west_outskirts')) {
      adj.add('village_west_road');
      adj.add('village_hunters_lodge');
      adj.add('village_old_watchtower');
    }
    if (visitedSet.has('village_windmill_ruin')) adj.add('village_west_road');
    if (visitedSet.has('village_hunters_lodge')) adj.add('village_west_outskirts');
    if (visitedSet.has('village_old_watchtower')) adj.add('village_west_outskirts');
    if (visitedSet.has('garden_plaza')) {
      adj.add('garden_west');
      adj.add('garden_graveyard');
      adj.add('garden_east');
    }
    if (visitedSet.has('garden_graveyard')) {
      adj.add('garden_plaza');
      adj.add('frozen_overlook');
    }
    if (visitedSet.has('frozen_overlook')) adj.add('garden_graveyard');
    if (visitedSet.has('garden_east')) {
      adj.add('garden_plaza');
      adj.add('village_trail');
    }
    if (visitedSet.has('village_trail')) {
      adj.add('garden_east');
      adj.add('snow_village_square');
    }
    if (visitedSet.has('snow_village_square')) {
      adj.add('village_trail');
      adj.add('village_south_lane');
      adj.add('city_avenue');
    }
    if (visitedSet.has('village_south_lane')) {
      adj.add('snow_village_square');
      adj.add('abandoned_house_1');
      adj.add('abandoned_house_2');
      adj.add('tall_lady_courtyard');
      adj.add('village_market_east');
    }
    if (visitedSet.has('village_market_east')) {
      adj.add('village_south_lane');
      adj.add('village_south_common');
      adj.add('village_east_lane');
    }
    if (visitedSet.has('village_east_lane')) {
      adj.add('village_market_east');
      adj.add('village_bakery');
      adj.add('village_graveyard_south');
    }
    if (visitedSet.has('village_bakery')) adj.add('village_east_lane');
    if (visitedSet.has('village_graveyard_south')) adj.add('village_east_lane');
    if (visitedSet.has('village_south_common')) {
      adj.add('village_market_east');
      adj.add('village_south_orchard');
    }
    if (visitedSet.has('village_south_orchard')) {
      adj.add('village_south_common');
      adj.add('village_gravedigger_cottage');
    }
    if (visitedSet.has('village_gravedigger_cottage')) adj.add('village_south_orchard');
    if (visitedSet.has('abandoned_house_2')) adj.add('secret_basement');
    if (visitedSet.has('secret_basement')) adj.add('abandoned_house_2');
    if (visitedSet.has('tall_lady_hall')) adj.add('tall_lady_cellar');
    if (visitedSet.has('tall_lady_cellar')) adj.add('tall_lady_hall');
    if (visitedSet.has('rpd_main_hall')) {
      adj.add('rpd_stars_office');
      adj.add('rpd_basement');
    }
    if (visitedSet.has('rpd_stars_office')) adj.add('rpd_main_hall');
    if (visitedSet.has('rpd_basement')) {
      adj.add('rpd_main_hall');
      adj.add('sewer_pump_room');
    }
    if (visitedSet.has('sewer_pump_room')) {
      adj.add('rpd_basement');
      adj.add('sewer_sluice_tunnel');
    }
    if (visitedSet.has('sewer_sluice_tunnel')) adj.add('sewer_pump_room');
    if (visitedSet.has('city_avenue')) {
      adj.add('east_freight_yard');
      adj.add('umbrella_bunker_annex');
    }
    if (visitedSet.has('east_freight_yard')) {
      adj.add('city_avenue');
      adj.add('raccoon_gas_station');
      adj.add('raccoon_diner');
    }
    if (visitedSet.has('umbrella_bunker_annex')) adj.add('city_avenue');
    if (visitedSet.has('cottage_1f')) adj.add('cottage_2f');
    if (visitedSet.has('cottage_2f')) adj.add('cottage_1f');
    // Expansion Open Arches & Multi-Level Transitions
    const pairs: Array<[RoomId, RoomId]> = [
      ['village_west_outskirts', 'dam_access_gorge'],
      ['harbor_boardwalk', 'logging_sawmill_yard'],
      ['dam_access_gorge', 'logging_sawmill_yard'],
      ['logging_sawmill_yard', 'hydro_dam_wall'],
      ['dam_control_room', 'dam_turbine_b1'],
      ['alpine_cable_base', 'alpine_cable_upper'],
      ['alpine_cable_upper', 'summit_observatory'],
      ['castle_north_causeway', 'monastery_courtyard'],
      ['castle_north_causeway', 'glacial_cemetery_north'],
      ['monastery_nave', 'monastery_bell_2f'],
      ['monastery_bell_2f', 'monastery_scriptorium_2f'],
      ['monastery_nave', 'monastery_crypt_b1'],
      ['ice_mausoleum', 'catacomb_west_b1'],
      ['catacomb_west_b1', 'catacomb_ossuary_b2'],
      ['east_freight_yard', 'downtown_boulevard'],
      ['downtown_boulevard', 'clocktower_plaza'],
      ['clocktower_1f_foyer', 'clocktower_2f_gearroom'],
      ['clocktower_2f_gearroom', 'clocktower_3f_belfry'],
      ['subway_entrance', 'subway_concourse_b1'],
      ['nest_freight_lift', 'nest_east_core_b1'],
      ['nest_east_core_b1', 'nest_subzero_b2'],
      ['village_graveyard_south', 'marsh_north_boardwalk'],
      ['marsh_north_boardwalk', 'fishing_village_pier'],
      ['marsh_north_boardwalk', 'frozen_marsh_causeway'],
      ['swamp_shack_safe', 'carnival_midway'],
      ['carnival_midway', 'frozen_marsh_causeway'],
      ['carnival_midway', 'carnival_bigtop'],
      ['frozen_marsh_causeway', 'lighthouse_cape'],
      ['cannery_warehouse', 'smuggler_cove_b1'],
      ['lighthouse_1f_base', 'lighthouse_2f_keepers'],
      ['lighthouse_2f_keepers', 'lighthouse_3f_beacon'],
    ];
    for (const [a, b] of pairs) {
      if (visitedSet.has(a)) adj.add(b);
      if (visitedSet.has(b)) adj.add(a);
    }
    return adj;
  }, [visitedSet]);

  const selectedRoom: RoomDef = ROOM_MAP[selectedRoomId] ?? ROOM_MAP[snapshot.currentRoomId];
  const selectedVisited = visitedSet.has(selectedRoom.id);
  const selectedRemaining = getRoomRemainingItems(selectedRoom.id);
  const selectedDoors = DOORS.filter(
    (d) => d.roomA === selectedRoom.id || d.roomB === selectedRoom.id
  );
  const selectedMerchants = MERCHANTS.filter((m) => m.roomId === selectedRoom.id);
  const selectedSurvivors = SURVIVORS.filter((s) => s.roomId === selectedRoom.id);

  const fb = FLOOR_BOUNDS[activeFloor];
  const vbWidth = fb.maxX - fb.minX;
  const vbHeight = fb.maxZ - fb.minZ;
  const toSvgX = (wx: number) => wx - fb.minX;
  const toSvgY = (wz: number) => wz - fb.minZ;
  const playerDeg = (-snapshot.playerYaw * 180) / Math.PI + 180;

  const viewW = vbWidth / zoom;
  const viewH = vbHeight / zoom;
  const clampedCenterX =
    zoom <= 1.01
      ? vbWidth / 2
      : Math.max(viewW * 0.35, Math.min(vbWidth - viewW * 0.35, viewCenter.x));
  const clampedCenterZ =
    zoom <= 1.01
      ? vbHeight / 2
      : Math.max(viewH * 0.35, Math.min(vbHeight - viewH * 0.35, viewCenter.z));
  const vbMinX = clampedCenterX - viewW / 2;
  const vbMinY = clampedCenterZ - viewH / 2;
  const labelScale = 1 / Math.pow(zoom, 0.52);

  const switchFloor = (fl: FloorId) => {
    const nextFb = FLOOR_BOUNDS[fl];
    const nw = nextFb.maxX - nextFb.minX;
    const nh = nextFb.maxZ - nextFb.minZ;
    setActiveFloor(fl);
    if (fl === snapshot.currentFloor) {
      setZoom(nw > 85 ? 2.2 : 1.2);
      setViewCenter({ x: snapshot.playerX - nextFb.minX, z: snapshot.playerZ - nextFb.minZ });
    } else {
      setZoom(1.0);
      setViewCenter({ x: nw / 2, z: nh / 2 });
    }
  };

  const applyZoom = (nextZoom: number) => {
    const clamped = Math.max(1.0, Math.min(8.0, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1.01) {
      setViewCenter({ x: vbWidth / 2, z: vbHeight / 2 });
    }
  };

  const centerOnPlayer = () => {
    const pfb = FLOOR_BOUNDS[snapshot.currentFloor];
    setActiveFloor(snapshot.currentFloor);
    setZoom(2.8);
    setViewCenter({ x: snapshot.playerX - pfb.minX, z: snapshot.playerZ - pfb.minZ });
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    applyZoom(zoom * factor);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved += Math.hypot(dx, dy);
    const scale = Math.max(viewW / rect.width, viewH / rect.height);
    setViewCenter((prev) => ({
      x: Math.max(0, Math.min(vbWidth, prev.x - dx * scale)),
      z: Math.max(0, Math.min(vbHeight, prev.z - dy * scale)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const isTowerFloor =
    activeFloor === '1F' ||
    activeFloor === '2F' ||
    activeFloor === '3F' ||
    activeFloor === '4F' ||
    activeFloor === '5F';
  const isCastleFloor =
    activeFloor === 'B2' ||
    activeFloor === 'B1' ||
    activeFloor === '1F' ||
    activeFloor === '2F' ||
    activeFloor === '3F' ||
    activeFloor === '4F';
  const isTenStoryFloor = activeFloor !== 'B1' && activeFloor !== 'B2';

  const floorRooms = ROOMS.filter(
    (r) =>
      r.floor === activeFloor ||
      (r.id === 'tower_stairwell' && isTowerFloor) ||
      (r.id === 'castle_stairwell' && isCastleFloor) ||
      ((r.id === 'hospital_stairwell' || r.id === 'station_stairwell' || r.id === 'villa_stairwell') && isTenStoryFloor)
  );
  const floorDoors = DOORS.filter((d) => d.floor === activeFloor);
  const floorPuzzles = PUZZLES.filter((p) => p.floor === activeFloor);
  const floorMerchants = MERCHANTS.filter(
    (m) => m.floor === activeFloor && visitedSet.has(m.roomId)
  );
  const floorSurvivors = SURVIVORS.filter(
    (s) => s.floor === activeFloor && visitedSet.has(s.roomId)
  );

  const campaign = useMemo(() => getCampaignProgress(snapshot), [snapshot]);

  const activeRoute = useMemo(() => {
    if (!snapshot.mapWaypoint) return null;
    return computeRouteToWaypoint(
      {
        x: snapshot.playerX,
        y: snapshot.playerY,
        z: snapshot.playerZ,
        floor: snapshot.currentFloor,
        roomId: snapshot.currentRoomId,
      },
      snapshot.mapWaypoint,
      snapshot.doorsState
    );
  }, [
    snapshot.mapWaypoint,
    snapshot.playerX,
    snapshot.playerY,
    snapshot.playerZ,
    snapshot.currentFloor,
    snapshot.currentRoomId,
    snapshot.doorsState,
  ]);

  const focusRoomOnMap = (roomId: RoomId, floor: FloorId, pinWaypoint: boolean) => {
    const rm = ROOM_MAP[roomId];
    if (!rm) return;
    const nfb = FLOOR_BOUNDS[floor];
    const nw = nfb.maxX - nfb.minX;
    const cx = Number(((rm.bounds.minX + rm.bounds.maxX) * 0.5).toFixed(2));
    const cz = Number(((rm.bounds.minZ + rm.bounds.maxZ) * 0.5).toFixed(2));
    setActiveFloor(floor);
    setSelectedRoomId(roomId);
    setZoom(nw > 85 ? 2.4 : 1.3);
    setViewCenter({ x: cx - nfb.minX, z: cz - nfb.minZ });
    if (pinWaypoint && onSetWaypoint) {
      onSetWaypoint({
        x: cx,
        y: rm.floorY,
        z: cz,
        floor: rm.floor,
        roomId: rm.id,
        label: rm.name,
      });
    }
  };

  const placeWaypointAtClientPos = (clientX: number, clientY: number) => {
    if (!onSetWaypoint || !svgRef.current) return;
    const svg = svgRef.current;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const svgPt = pt.matrixTransform(ctm.inverse());
    const wx = Number((svgPt.x + fb.minX).toFixed(2));
    const wz = Number((svgPt.y + fb.minZ).toFixed(2));

    // Match room on activeFloor at (wx, wz), preferring indoor room over outdoor bounds
    let matched: RoomDef | null = null;
    for (const r of floorRooms) {
      if (wx >= r.bounds.minX && wx <= r.bounds.maxX && wz >= r.bounds.minZ && wz <= r.bounds.maxZ) {
        if (!r.isOutdoor) {
          matched = r;
          break;
        }
        if (!matched) matched = r;
      }
    }
    if (!matched) {
      let bestDist = Infinity;
      for (const r of floorRooms) {
        const cx = (r.bounds.minX + r.bounds.maxX) * 0.5;
        const cz = (r.bounds.minZ + r.bounds.maxZ) * 0.5;
        const d = Math.hypot(wx - cx, wz - cz);
        if (d < bestDist) {
          bestDist = d;
          matched = r;
        }
      }
    }
    const targetRoom = matched ?? selectedRoom;
    setSelectedRoomId(targetRoom.id);
    onSetWaypoint({
      x: wx,
      y: targetRoom.floorY,
      z: wz,
      floor: activeFloor,
      roomId: targetRoom.id,
      label: targetRoom.name,
    });
  };

  const renderBlueprintWeaponStatus = () => {
    const w = snapshot.equippedWeapon;
    if (!w) return 'UNARMED · EMPTY HANDS';
    if (w === 'knife') return 'COMBAT KNIFE · MELEE';
    if (w === 'pistol') return `9MM TACTICAL · ${snapshot.pistolMag} / ${snapshot.pistolReserve}`;
    if (w === 'shotgun') return `12G PUMP · ${snapshot.shotgunMag} / ${snapshot.shotgunReserve}`;
    if (w === 'revolver') return `.357 MAGNUM · ${snapshot.revolverMag} / ${snapshot.revolverReserve}`;
    if (w === 'sniper') return `7.62MM SNIPER · ${snapshot.sniperMag} / ${snapshot.sniperReserve}`;
    if (w === 'grenade') return `M67 FRAG GRENADE · ×${snapshot.grenadesCount}`;
    return `MOLOTOV COCKTAIL · ×${snapshot.molotovsCount}`;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/94 p-2 md:p-4"
      role="dialog"
      aria-label="Ashwood Compound & Castle Tactical Map"
    >
      <div className="relative flex h-[94vh] w-[96vw] max-w-[1620px] flex-col overflow-hidden border border-emerald-500/35 bg-[#060b0f] text-zinc-100 shadow-2xl">
        {/* Top Blueprint Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/25 bg-[#091116] px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center border border-emerald-400/50 bg-emerald-950/60 text-emerald-300">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.22em] text-emerald-400/90 uppercase">
                S.T.A.R.S. Tactical Blueprint · Scroll / Drag to Zoom &amp; Pan
              </div>
              <div className="text-sm font-semibold tracking-wide text-zinc-100">
                Location: {ROOM_MAP[snapshot.currentRoomId].name}{' '}
                <span className="font-mono-tech text-xs text-emerald-400">
                  [{snapshot.currentFloor}]
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {FLOOR_TABS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => switchFloor(lvl.id)}
                className={`font-mono-tech cursor-pointer border px-2 py-1.5 text-[10px] font-semibold tracking-wider transition-colors ${
                  activeFloor === lvl.id
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-zinc-700 bg-zinc-900/70 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {lvl.label}
                {snapshot.currentFloor === lvl.id ? ' •' : ''}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="ml-2 flex cursor-pointer items-center gap-1.5 border border-zinc-600 bg-zinc-900 px-3 py-1.5 font-mono-tech text-xs font-semibold text-zinc-200 hover:border-emerald-400 hover:text-emerald-200"
            >
              <X className="h-3.5 w-3.5" />
              CLOSE [M]
            </button>
          </div>
        </div>

        {/* Main Split: Large Interactive Blueprint Canvas + Tactical Dossier */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Interactive Zoomable SVG Architectural Blueprint */}
          <div
            onWheel={handleWheelZoom}
            className="relative flex min-h-0 items-center justify-center overflow-hidden bg-[#04080b] p-2 lg:col-span-9"
          >
            {/* Floating Map Zoom & Focus Toolbar */}
            <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 border border-emerald-500/35 bg-[#070d12]/95 p-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => applyZoom(zoom / 1.35)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-400"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[46px] text-center font-mono-tech text-[11px] font-bold text-emerald-300 tabular-nums">
                {zoom.toFixed(1)}×
              </span>
              <button
                type="button"
                onClick={() => applyZoom(zoom * 1.35)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-400"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={centerOnPlayer}
                className="flex cursor-pointer items-center gap-1 border border-emerald-500/50 bg-emerald-950/60 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-emerald-200 hover:bg-emerald-900/60"
                title="Zoom & Center on Player"
              >
                <Focus className="h-3 w-3" />
                PLAYER
              </button>
              <button
                type="button"
                onClick={() => applyZoom(1.0)}
                className="flex cursor-pointer items-center gap-1 border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-zinc-300 hover:border-zinc-500"
                title="Reset Zoom to Fit All"
              >
                <Maximize2 className="h-3 w-3" />
                FIT ALL
              </button>
              <button
                type="button"
                onClick={() => setPinMode((prev) => !prev)}
                className={`flex cursor-pointer items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                  pinMode
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-cyan-400/70 hover:text-cyan-200'
                }`}
                title="Click anywhere on the map to place a navigation pointer (or Right-Click / Double-Click anytime)"
              >
                <MapPin className="h-3 w-3" />
                {pinMode ? 'CLICK MAP TO PIN' : 'ADD POINTER'}
              </button>
              {snapshot.mapWaypoint && (
                <button
                  type="button"
                  onClick={() => onSetWaypoint?.(null)}
                  className="flex cursor-pointer items-center gap-1 border border-red-500/45 bg-red-950/45 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-red-200 hover:bg-red-900/50"
                  title="Remove active waypoint pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  CLEAR ({Math.round(activeRoute?.distanceMeters ?? 0)}m)
                </button>
              )}
            </div>

            <svg
              ref={svgRef}
              viewBox={`${vbMinX} ${vbMinY} ${viewW} ${viewH}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onClick={(e) => {
                if (pinMode && dragRef.current.moved < 6) {
                  placeWaypointAtClientPos(e.clientX, e.clientY);
                  setPinMode(false);
                }
              }}
              onDoubleClick={(e) => {
                e.preventDefault();
                placeWaypointAtClientPos(e.clientX, e.clientY);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                placeWaypointAtClientPos(e.clientX, e.clientY);
              }}
              className={`h-full max-h-full w-full select-none ${
                pinMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
              }`}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <pattern id="bp-grid" width="3" height="3" patternUnits="userSpaceOnUse">
                  <path
                    d="M 3 0 L 0 0 0 3"
                    fill="none"
                    stroke="rgba(52, 211, 153, 0.08)"
                    strokeWidth="0.08"
                  />
                </pattern>
                <pattern
                  id="bp-hatch"
                  width="1.2"
                  height="1.2"
                  patternTransform="rotate(45)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="1.2" stroke="rgba(148,163,184,0.12)" strokeWidth="0.22" />
                </pattern>
              </defs>

              <rect x="0" y="0" width={vbWidth} height={vbHeight} fill="url(#bp-grid)" />

              {/* Building Wing Section Labels */}
              {activeFloor === '1F' && (
                <>
                  <text x={toSvgX(-27.5)} y={toSvgY(-8)} fill="rgba(52,211,153,0.45)" fontSize="2.1" fontFamily="monospace" fontWeight="bold">
                    GREENHOUSE
                  </text>
                  <text x={toSvgX(-6)} y={toSvgY(-20.5)} fill="rgba(148,163,184,0.45)" fontSize="2.2" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD MANOR
                  </text>
                  <text x={toSvgX(23)} y={toSvgY(-75.2)} fill="rgba(248,113,113,0.55)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD CASTLE
                  </text>
                  <text x={toSvgX(54)} y={toSvgY(-19)} fill="rgba(251,191,36,0.5)" fontSize="2.1" fontFamily="monospace" fontWeight="bold">
                    5F BIO-TOWER
                  </text>
                  <text x={toSvgX(-21)} y={toSvgY(8.5)} fill="rgba(56,189,248,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    FROZEN POND
                  </text>
                  <text x={toSvgX(-22)} y={toSvgY(87.8)} fill="rgba(248,113,113,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    TALL LADY VILLA
                  </text>
                  <text x={toSvgX(77)} y={toSvgY(-10)} fill="rgba(96,165,250,0.6)" fontSize="2.2" fontFamily="monospace" fontWeight="bold">
                    R.P.D. PRECINCT
                  </text>
                  <text x={toSvgX(77)} y={toSvgY(-39)} fill="rgba(52,211,153,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    MIRANDA SANCTUM
                  </text>
                  <text x={toSvgX(107)} y={toSvgY(6.5)} fill="rgba(45,212,191,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    ST. JUDE HOSPITAL
                  </text>
                  <text x={toSvgX(62)} y={toSvgY(80)} fill="rgba(251,191,36,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    TRAIN STATION
                  </text>
                  <text x={toSvgX(-67)} y={toSvgY(5.8)} fill="rgba(52,211,153,0.55)" fontSize="2.1" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD WEST VILLAGE
                  </text>
                  <text x={toSvgX(14)} y={toSvgY(112.5)} fill="rgba(251,191,36,0.55)" fontSize="2.2" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD VILLAGE SOUTH
                  </text>
                  <text x={toSvgX(-53)} y={toSvgY(-26)} fill="rgba(56,189,248,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    TIMBER HARBOR
                  </text>
                  <text x={toSvgX(-52)} y={toSvgY(-54)} fill="rgba(251,146,60,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    QUARRY YARD
                  </text>
                  <text x={toSvgX(118)} y={toSvgY(36)} fill="rgba(251,191,36,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    EAST FREIGHT &amp; DINER
                  </text>
                  <text x={toSvgX(108)} y={toSvgY(-36)} fill="rgba(45,212,191,0.55)" fontSize="1.9" fontFamily="monospace" fontWeight="bold">
                    CRYO-ANNEX
                  </text>
                  <text x={toSvgX(-140)} y={toSvgY(-62)} fill="rgba(56,189,248,0.6)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    WEST DAM &amp; SAWMILL
                  </text>
                  <text x={toSvgX(16)} y={toSvgY(-146)} fill="rgba(196,181,253,0.6)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    NORTH MONASTERY &amp; NECROPOLIS
                  </text>
                  <text x={toSvgX(152)} y={toSvgY(30)} fill="rgba(251,191,36,0.6)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    DOWNTOWN &amp; CLOCKTOWER
                  </text>
                  <text x={toSvgX(138)} y={toSvgY(-42)} fill="rgba(45,212,191,0.6)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    DEAD-FACTORY &amp; NEST
                  </text>
                  <text x={toSvgX(8)} y={toSvgY(112)} fill="rgba(52,211,153,0.6)" fontSize="2.3" fontFamily="monospace" fontWeight="bold">
                    CARNIVAL, MARSH &amp; LIGHTHOUSE
                  </text>
                </>
              )}

              {(activeFloor === '3F' || activeFloor === '4F') && (
                <>
                  <text x={toSvgX(22.5)} y={toSvgY(-75.2)} fill="rgba(248,113,113,0.55)" fontSize="1.6" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD CASTLE · {activeFloor}
                  </text>
                  <text x={toSvgX(53.5)} y={toSvgY(-17.8)} fill="rgba(251,191,36,0.55)" fontSize="1.5" fontFamily="monospace" fontWeight="bold">
                    BIO-TOWER · {activeFloor}
                  </text>
                </>
              )}

              {activeFloor === 'B1' && (
                <>
                  <text x={toSvgX(-7.5)} y={toSvgY(-40.5)} fill="rgba(52,211,153,0.5)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    MANOR B1 BIO-LAB
                  </text>
                  <text x={toSvgX(22.5)} y={toSvgY(-75.2)} fill="rgba(248,113,113,0.55)" fontSize="2.1" fontFamily="monospace" fontWeight="bold">
                    CASTLE B1 CELLAR
                  </text>
                  <text x={toSvgX(-23)} y={toSvgY(62)} fill="rgba(248,113,113,0.55)" fontSize="1.9" fontFamily="monospace" fontWeight="bold">
                    VILLA CELLAR &amp; SECRET CHIMNEY
                  </text>
                  <text x={toSvgX(77)} y={toSvgY(-10)} fill="rgba(96,165,250,0.55)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    R.P.D. B1 BASEMENT
                  </text>
                  <text x={toSvgX(-52)} y={toSvgY(-73)} fill="rgba(251,146,60,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    QUARRY MINE B1
                  </text>
                  <text x={toSvgX(75)} y={toSvgY(36)} fill="rgba(52,211,153,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    SUB-CITY SEWERS B1
                  </text>
                  <text x={toSvgX(-102)} y={toSvgY(-62)} fill="rgba(56,189,248,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    DAM TURBINE B1
                  </text>
                  <text x={toSvgX(16)} y={toSvgY(-146)} fill="rgba(196,181,253,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    MONASTERY &amp; CATACOMB B1
                  </text>
                  <text x={toSvgX(180)} y={toSvgY(-42)} fill="rgba(45,212,191,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    NEST B1 &amp; METRO TUNNELS
                  </text>
                  <text x={toSvgX(96)} y={toSvgY(171)} fill="rgba(251,146,60,0.58)" fontSize="2.0" fontFamily="monospace" fontWeight="bold">
                    SMUGGLER COVE B1
                  </text>
                </>
              )}

              {activeFloor === 'B2' && (
                <>
                  <text x={toSvgX(22.5)} y={toSvgY(-75.2)} fill="rgba(248,113,113,0.6)" fontSize="1.6" fontFamily="monospace" fontWeight="bold">
                    CASTLE B2 DEEP OSSUARY
                  </text>
                  <text x={toSvgX(56)} y={toSvgY(-146)} fill="rgba(196,181,253,0.6)" fontSize="1.6" fontFamily="monospace" fontWeight="bold">
                    B2 CATACOMB OSSUARY
                  </text>
                  <text x={toSvgX(184)} y={toSvgY(-42)} fill="rgba(45,212,191,0.6)" fontSize="1.6" fontFamily="monospace" fontWeight="bold">
                    NEST SUBZERO B2 CORE
                  </text>
                </>
              )}

              {/* North Compass */}
              <g transform={`translate(${vbWidth - 2.6}, 2.4)`}>
                <circle r="1.4" fill="rgba(16, 185, 129, 0.08)" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="0.1" />
                <polygon points="0,-1.05 0.44,0.44 0,0.14 -0.44,0.44" fill="#34d399" />
                <text x="0" y="1.15" textAnchor="middle" fill="#6ee7b7" fontSize="0.68" fontFamily="monospace" fontWeight="bold">
                  N
                </text>
              </g>

              {/* Rooms on Active Floor */}
              {floorRooms.map((room) => {
                const isVisited = visitedSet.has(room.id);
                const isKnown = isVisited || adjacentRooms.has(room.id);
                const isCurrent = snapshot.currentRoomId === room.id;
                const isSelected = selectedRoom.id === room.id;
                const remItems = getRoomRemainingItems(room.id);
                const cleared = isVisited && remItems.length === 0;

                const rx = toSvgX(room.bounds.minX);
                const ry = toSvgY(room.bounds.minZ);
                const rw = room.bounds.maxX - room.bounds.minX;
                const rh = room.bounds.maxZ - room.bounds.minZ;

                let fill = 'rgba(15, 23, 32, 0.72)';
                let stroke = '#334155';
                if (isVisited) {
                  if (room.isSafeRoom && cleared) {
                    fill = 'rgba(13, 148, 136, 0.28)';
                    stroke = '#2dd4bf';
                  } else if (cleared) {
                    fill = 'rgba(6, 95, 70, 0.34)';
                    stroke = '#34d399';
                  } else {
                    fill = 'rgba(153, 27, 27, 0.34)';
                    stroke = '#f87171';
                  }
                } else if (isKnown) {
                  fill = 'url(#bp-hatch)';
                  stroke = '#475569';
                }

                return (
                  <g
                    key={room.id}
                    opacity={isKnown ? 1 : 0.32}
                    className={pinMode ? 'cursor-crosshair' : 'cursor-pointer'}
                    onClick={(e) => {
                      if (pinMode) {
                        if (dragRef.current.moved < 6) {
                          e.stopPropagation();
                          placeWaypointAtClientPos(e.clientX, e.clientY);
                          setPinMode(false);
                        }
                        return;
                      }
                      if (dragRef.current.moved < 6) {
                        setSelectedRoomId(room.id);
                        setDossierTab('sector');
                      }
                    }}
                  >
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      fill={fill}
                      stroke={isCurrent ? '#6ee7b7' : isSelected ? '#fde047' : stroke}
                      strokeWidth={(isCurrent ? 0.36 : isSelected ? 0.28 : 0.16) * labelScale}
                      strokeDasharray={isVisited ? undefined : `${0.5 * labelScale} ${0.35 * labelScale}`}
                    />

                    {/* Stairwell markers */}
                    {room.id === 'main_foyer' && (
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          switchFloor('2F');
                        }}
                      >
                        <rect
                          x={toSvgX(-1.4)}
                          y={toSvgY(-5.6)}
                          width="2.8"
                          height="4.6"
                          fill="rgba(251, 191, 36, 0.14)"
                          stroke="rgba(251, 191, 36, 0.65)"
                          strokeWidth="0.12"
                        />
                        <text x={toSvgX(0)} y={toSvgY(-3.0)} textAnchor="middle" fill="#fcd34d" fontSize="0.7" fontFamily="monospace">
                          ▲ 2F
                        </text>
                      </g>
                    )}

                    {room.id === 'tower_stairwell' && (
                      <g stroke="rgba(251, 191, 36, 0.55)" strokeWidth="0.1">
                        <line x1={toSvgX(70)} y1={toSvgY(-7)} x2={toSvgX(70)} y2={toSvgY(3)} />
                        <text x={toSvgX(70)} y={toSvgY(-2)} textAnchor="middle" fill="#fcd34d" fontSize="0.8" fontFamily="monospace">
                          STAIRS
                        </text>
                      </g>
                    )}

                    {room.id === 'castle_stairwell' && (
                      <g stroke="rgba(251, 191, 36, 0.55)" strokeWidth="0.1">
                        <line x1={toSvgX(47)} y1={toSvgY(-67)} x2={toSvgX(47)} y2={toSvgY(-51)} />
                        <text x={toSvgX(47)} y={toSvgY(-59)} textAnchor="middle" fill="#fcd34d" fontSize="0.82" fontFamily="monospace">
                          B2–4F
                        </text>
                      </g>
                    )}

                    <text
                      x={rx + rw / 2}
                      y={ry + rh / 2 + 0.25}
                      textAnchor="middle"
                      fill={isVisited ? '#f1f5f9' : '#94a3b8'}
                      fontSize={(vbWidth > 55 ? 1.5 : vbWidth > 40 ? 1.25 : 0.95) * labelScale}
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      {isVisited
                        ? room.name.toUpperCase()
                        : isKnown
                          ? room.name.toUpperCase()
                          : 'UNEXPLORED'}
                    </text>
                  </g>
                );
              })}

              {/* Puzzle Station Diamonds */}
              {floorPuzzles.map((puz) => {
                if (!visitedSet.has(puz.roomId)) return null;
                const solved = solvedSet.has(puz.id);
                const px = toSvgX(puz.x);
                const py = toSvgY(puz.z);
                return (
                  <g key={puz.id} transform={`translate(${px}, ${py})`}>
                    <polygon
                      points="0,-0.8 0.8,0 0,0.8 -0.8,0"
                      fill={solved ? '#10b981' : '#f59e0b'}
                      stroke="#04070a"
                      strokeWidth="0.14"
                    />
                  </g>
                );
              })}

              {/* Merchant Cart Markers on Visited Rooms */}
              {floorMerchants.map((merch) => (
                <g key={merch.id} transform={`translate(${toSvgX(merch.x)}, ${toSvgY(merch.z)})`}>
                  <rect
                    x="-0.8"
                    y="-0.8"
                    width="1.6"
                    height="1.6"
                    rx="0.25"
                    fill="#d97706"
                    stroke="#fef3c7"
                    strokeWidth="0.14"
                  />
                  <text x="0" y="0.34" textAnchor="middle" fill="#090b0f" fontSize="0.95" fontFamily="monospace" fontWeight="bold">
                    $
                  </text>
                </g>
              ))}

              {/* Survivor NPC Markers on Visited Rooms */}
              {floorSurvivors.map((surv) => {
                const aided = talkedSet.has(surv.id);
                return (
                  <g key={surv.id} transform={`translate(${toSvgX(surv.x)}, ${toSvgY(surv.z)})`}>
                    <circle
                      r="0.88"
                      fill={aided ? '#10b981' : '#f59e0b'}
                      stroke="#05080c"
                      strokeWidth="0.15"
                    />
                    <text x="0" y="0.34" textAnchor="middle" fill="#05080c" fontSize="0.95" fontFamily="monospace" fontWeight="bold">
                      S
                    </text>
                  </g>
                );
              })}

              {/* 5F Extraction Helipad Marker */}
              {activeFloor === '5F' && (
                <g transform={`translate(${toSvgX(58.5)}, ${toSvgY(-5.0)})`}>
                  <circle
                    r="1.8"
                    fill="rgba(249, 115, 22, 0.16)"
                    stroke="#f97316"
                    strokeWidth="0.18"
                    strokeDasharray="0.35 0.25"
                  />
                  <text x="0" y="0.35" textAnchor="middle" fill="#fdba74" fontSize="1.05" fontFamily="monospace" fontWeight="bold">
                    H
                  </text>
                </g>
              )}

              {/* Doors on Active Floor */}
              {floorDoors.map((door) => {
                const st = snapshot.doorsState[door.id];
                const roomAVisited = visitedSet.has(door.roomA);
                const roomBVisited = visitedSet.has(door.roomB);
                if (!roomAVisited && !roomBVisited) return null;

                const isUnlocked = st?.unlocked ?? (!door.requiredKey && !door.requiresPower && !door.lockedByPuzzle);
                const doorColor = isUnlocked
                  ? door.isExitGate
                    ? '#22c55e'
                    : '#3b82f6'
                  : '#ef4444';

                const dx = toSvgX(door.x);
                const dy = toSvgY(door.z);
                const w = door.axis === 'x' ? 2.0 : 0.7;
                const h = door.axis === 'z' ? 2.0 : 0.7;

                return (
                  <g
                    key={door.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedRoomId(roomAVisited ? door.roomA : door.roomB)}
                  >
                    <rect
                      x={dx - w / 2}
                      y={dy - h / 2}
                      width={w}
                      height={h}
                      rx="0.14"
                      fill={doorColor}
                      stroke="#05090d"
                      strokeWidth="0.15"
                    />
                  </g>
                );
              })}

              {/* Navigation Route Path to Pointer */}
              {activeRoute && activeRoute.points.length >= 2 && (() => {
                const segs: string[] = [];
                let curPts: string[] = [];
                for (let i = 0; i < activeRoute.points.length; i++) {
                  const pt = activeRoute.points[i];
                  if (pt.floor === activeFloor) {
                    curPts.push(`${toSvgX(pt.x)},${toSvgY(pt.z)}`);
                  } else {
                    if (curPts.length >= 2) segs.push(curPts.join(' '));
                    curPts = [];
                  }
                }
                if (curPts.length >= 2) segs.push(curPts.join(' '));
                return (
                  <g>
                    {segs.map((pts, idx) => (
                      <React.Fragment key={idx}>
                        <polyline
                          points={pts}
                          fill="none"
                          stroke="#042f2e"
                          strokeWidth={0.85 * labelScale}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={pts}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth={0.44 * labelScale}
                          strokeDasharray={`${1.2 * labelScale} ${0.75 * labelScale}`}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </React.Fragment>
                    ))}
                  </g>
                );
              })()}

              {/* Current Campaign Objective Beacon */}
              {campaign.currentStep.targetFloor === activeFloor && (
                <g
                  transform={`translate(${toSvgX(campaign.currentStep.targetX)}, ${toSvgY(campaign.currentStep.targetZ)})`}
                  className="pointer-events-none"
                >
                  <circle
                    r={2.1 * labelScale}
                    fill="rgba(245, 158, 11, 0.14)"
                    stroke="#f59e0b"
                    strokeWidth={0.22 * labelScale}
                    strokeDasharray={`${0.55 * labelScale} ${0.35 * labelScale}`}
                  />
                  <polygon
                    points={`0,${-1.2 * labelScale} ${0.9 * labelScale},0 0,${1.2 * labelScale} ${-0.9 * labelScale},0`}
                    fill="#f59e0b"
                    stroke="#1c1917"
                    strokeWidth={0.18 * labelScale}
                  />
                  <text
                    x="0"
                    y={2.4 * labelScale}
                    textAnchor="middle"
                    fill="#fcd34d"
                    fontSize={0.98 * labelScale}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    GOAL
                  </text>
                </g>
              )}

              {/* Active Waypoint Pointer Pin */}
              {snapshot.mapWaypoint && snapshot.mapWaypoint.floor === activeFloor && (
                <g transform={`translate(${toSvgX(snapshot.mapWaypoint.x)}, ${toSvgY(snapshot.mapWaypoint.z)})`}>
                  <circle
                    r={1.7 * labelScale}
                    fill="rgba(34, 211, 238, 0.16)"
                    stroke="#22d3ee"
                    strokeWidth={0.2 * labelScale}
                    strokeDasharray={`${0.55 * labelScale} ${0.35 * labelScale}`}
                  />
                  <polygon
                    points={`0,${-1.45 * labelScale} ${1.05 * labelScale},0 0,${1.45 * labelScale} ${-1.05 * labelScale},0`}
                    fill="#22d3ee"
                    stroke="#042f2e"
                    strokeWidth={0.2 * labelScale}
                  />
                  <circle r={0.32 * labelScale} fill="#ecfeff" />
                  <text
                    x="0"
                    y={-2.1 * labelScale}
                    textAnchor="middle"
                    fill="#67e8f9"
                    fontSize={1.05 * labelScale}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    POINTER
                  </text>
                </g>
              )}

              {/* Player Marker */}
              {activeFloor === snapshot.currentFloor && (
                <g transform={`translate(${toSvgX(snapshot.playerX)}, ${toSvgY(snapshot.playerZ)}) rotate(${playerDeg})`}>
                  <polygon
                    points="0,-1.8 0.9,0.7 0,0.24 -0.9,0.7"
                    fill="#34d399"
                    stroke="#022c22"
                    strokeWidth="0.16"
                  />
                  <circle r="0.4" fill="#ecfdf5" />
                </g>
              )}
            </svg>

            {/* Bottom Map Legend Bar */}
            <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 border border-emerald-500/25 bg-[#080e13]/95 px-3.5 py-2 font-mono-tech text-[11px] text-zinc-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 border border-emerald-400 bg-emerald-900/70" />
                  Cleared
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 border border-red-400 bg-red-900/70" />
                  Unsearched
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-blue-500" />
                  Open
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-red-500" />
                  Locked
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rotate-45 bg-amber-400" />
                  Goal / Puzzle
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rotate-45 bg-cyan-400" />
                  Pointer
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-emerald-400" />
                  Survivor
                </span>
              </div>
              <span className="text-emerald-400/90 tabular-nums">
                Progress {campaign.completedCount}/{campaign.totalCount} ({campaign.percent}%) · Explored {campaign.roomsVisited}/{campaign.totalRooms}
              </span>
            </div>
          </div>

          {/* Right Tactical Dossier (Progress Tracker, What To Do Next, Weapon HUD, Sector Info & Keys) */}
          <div className="flex min-h-0 flex-col border-t border-emerald-500/20 bg-[#080d12] p-4 lg:col-span-3 lg:border-t-0 lg:border-l">
            {/* Overall Progress Bar + Active Next Action Card */}
            <div className="space-y-2.5 pb-3">
              <div className="border border-emerald-500/35 bg-[#071015] p-3">
                <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-widest uppercase">
                  <span className="font-bold text-emerald-400">Campaign Progress</span>
                  <span className="font-bold text-zinc-100 tabular-nums">
                    {campaign.completedCount}/{campaign.totalCount} · {campaign.percent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden bg-zinc-900">
                  <div className="h-full bg-emerald-400" style={{ width: `${campaign.percent}%` }} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tech text-[10px] text-zinc-400 tabular-nums">
                  <span>Rooms {campaign.roomsVisited}/{campaign.totalRooms}</span>
                  <span aria-hidden="true" className="text-zinc-700">·</span>
                  <span>Puzzles {campaign.puzzlesSolved}/{campaign.totalPuzzles}</span>
                  <span aria-hidden="true" className="text-zinc-700">·</span>
                  <span>Keys {campaign.keysCount}/{campaign.totalKeys}</span>
                  <span aria-hidden="true" className="text-zinc-700">·</span>
                  <span>Survivors {campaign.survivorsAided}/{campaign.totalSurvivors}</span>
                </div>
              </div>

              <div className="border border-amber-500/50 bg-amber-950/25 p-3">
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] tracking-widest uppercase">
                  <span className="flex items-center gap-1 font-bold text-amber-400">
                    <Target className="h-3.5 w-3.5" />
                    What To Do Next
                  </span>
                  <span className="shrink-0 font-bold text-amber-200 tabular-nums">
                    {campaign.currentStep.targetFloor}
                  </span>
                </div>
                <div className="mt-1 text-sm font-bold text-white">{campaign.currentStep.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-amber-100/95">{snapshot.objectiveText}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/25 pt-2">
                  <span className="font-mono-tech text-[10px] text-amber-300">
                    Target: {campaign.currentStep.targetRoomName} [{campaign.currentStep.targetFloor}]
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      focusRoomOnMap(
                        campaign.currentStep.targetRoomId,
                        campaign.currentStep.targetFloor,
                        true
                      )
                    }
                    className="flex cursor-pointer items-center gap-1 border border-cyan-400/60 bg-cyan-950/60 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-cyan-200 hover:bg-cyan-900/60"
                  >
                    <Navigation className="h-3 w-3" />
                    {snapshot.mapWaypoint?.roomId === campaign.currentStep.targetRoomId
                      ? `ROUTING (${Math.round(activeRoute?.distanceMeters ?? 0)}m)`
                      : 'PIN & SHOW WAY'}
                  </button>
                </div>
              </div>

              {/* Dossier View Switcher */}
              <div className="grid grid-cols-2 gap-1.5 font-mono-tech text-[10px] tracking-wider uppercase">
                <button
                  type="button"
                  onClick={() => setDossierTab('guide')}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 border py-1.5 font-bold transition-colors ${
                    dossierTab === 'guide'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  Progress &amp; Steps
                </button>
                <button
                  type="button"
                  onClick={() => setDossierTab('sector')}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 border py-1.5 font-bold transition-colors ${
                    dossierTab === 'sector'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Sector &amp; Gear
                </button>
              </div>
            </div>

            {dossierTab === 'guide' ? (
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                {campaign.steps.map((step, idx) => {
                  const isCurrent = step.id === campaign.currentStep.id && !step.completed;
                  return (
                    <div
                      key={step.id}
                      className={`border p-2.5 transition-colors ${
                        isCurrent
                          ? 'border-amber-400/70 bg-amber-950/30'
                          : step.completed
                            ? 'border-emerald-500/25 bg-emerald-950/15'
                            : 'border-zinc-800/90 bg-[#0b1117]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {step.completed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : isCurrent ? (
                            <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          ) : (
                            <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-600" />
                          )}
                          <div>
                            <div className="font-mono-tech text-[9px] tracking-wider text-zinc-500 uppercase">
                              {String(idx + 1).padStart(2, '0')} · {step.act}
                            </div>
                            <div
                              className={`text-xs font-bold ${
                                isCurrent
                                  ? 'text-amber-200'
                                  : step.completed
                                    ? 'text-emerald-200/90'
                                    : 'text-zinc-300'
                              }`}
                            >
                              {step.title}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 font-mono-tech text-[9px] font-bold uppercase ${
                            step.completed
                              ? 'text-emerald-400'
                              : isCurrent
                                ? 'text-amber-300'
                                : 'text-zinc-500'
                          }`}
                        >
                          {step.completed ? 'DONE' : isCurrent ? 'NOW' : step.targetFloor}
                        </span>
                      </div>

                      {!step.completed && (
                        <>
                          <p className="mt-1.5 pl-5 text-[11px] leading-relaxed text-zinc-400">
                            {step.action}
                          </p>
                          <div className="mt-2 flex items-center justify-between pl-5">
                            <span className="font-mono-tech text-[9px] text-zinc-500">
                              {step.targetRoomName} [{step.targetFloor}]
                            </span>
                            <button
                              type="button"
                              onClick={() => focusRoomOnMap(step.targetRoomId, step.targetFloor, true)}
                              className="flex cursor-pointer items-center gap-1 border border-cyan-500/45 bg-cyan-950/45 px-2 py-0.5 font-mono-tech text-[9px] font-semibold text-cyan-200 hover:bg-cyan-900/50"
                            >
                              <Navigation className="h-2.5 w-2.5" />
                              PIN ROUTE
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col justify-between">
                <div className="space-y-3 overflow-y-auto pr-1">

              {/* Equipped Weapon & Arsenal HUD */}
              <div className="border border-zinc-700 bg-[#0b1016] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-widest text-emerald-400 uppercase">
                    <Crosshair className="h-3.5 w-3.5" />
                    Equipped Weapon
                  </span>
                  <span className="font-mono-tech text-[10px] text-amber-300 tabular-nums">
                    {snapshot.lei.toLocaleString()} LEI
                  </span>
                </div>
                <div className="mt-1 font-mono-tech text-xs font-bold text-white tabular-nums">
                  {renderBlueprintWeaponStatus()}
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {WEAPON_SLOTS.map((slot) => {
                    const owned = ownedWeaponSet.has(slot.id);
                    const active = snapshot.equippedWeapon === slot.id;
                    const qty =
                      slot.id === 'pistol'
                        ? snapshot.pistolMag + snapshot.pistolReserve
                        : slot.id === 'shotgun'
                          ? snapshot.shotgunMag + snapshot.shotgunReserve
                          : slot.id === 'revolver'
                            ? snapshot.revolverMag + snapshot.revolverReserve
                            : slot.id === 'sniper'
                              ? snapshot.sniperMag + snapshot.sniperReserve
                              : slot.id === 'grenade'
                                ? snapshot.grenadesCount
                                : slot.id === 'molotov'
                                  ? snapshot.molotovsCount
                                  : null;
                    const disabled =
                      !owned ||
                      !onEquipWeapon ||
                      (qty !== null && (slot.id === 'grenade' || slot.id === 'molotov') && qty <= 0);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => onEquipWeapon?.(slot.id)}
                        className={`flex cursor-pointer flex-col items-center border px-1 py-1 font-mono-tech text-[9px] transition-colors ${
                          active
                            ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                            : owned
                              ? 'border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:border-zinc-500'
                              : 'cursor-default border-zinc-900 bg-zinc-950/70 text-zinc-700'
                        }`}
                      >
                        <span className="font-bold">{owned ? slot.label : '---'}</span>
                        {owned && qty !== null && (
                          <span className="text-emerald-400 tabular-nums">×{qty}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border border-zinc-800 bg-[#0b1218] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] tracking-widest text-emerald-400 uppercase">
                    {selectedRoom.subtitle}
                  </span>
                  {selectedRoom.id === snapshot.currentRoomId && (
                    <span className="border border-emerald-400/50 bg-emerald-950/70 px-2 py-0.5 font-mono-tech text-[10px] text-emerald-300">
                      YOU ARE HERE
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-lg font-bold tracking-wide text-white">
                  {selectedVisited || adjacentRooms.has(selectedRoom.id)
                    ? selectedRoom.name
                    : 'Unexplored Sector'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {selectedVisited
                    ? selectedRoom.description
                    : 'Enter this sector to survey architectural layout, hazards, and hidden supplies.'}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 font-mono-tech text-xs">
                  {!selectedVisited ? (
                    <span className="text-zinc-500">STATUS: UNCHARTED</span>
                  ) : selectedRemaining.length === 0 ? (
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <ShieldCheck className="h-4 w-4" />
                      SECTOR CLEARED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-red-400 tabular-nums">
                      <Search className="h-4 w-4" />
                      UNSEARCHED SUPPLIES REMAIN ({selectedRemaining.length})
                    </span>
                  )}
                  {onSetWaypoint && (
                    <button
                      type="button"
                      onClick={() =>
                        onSetWaypoint({
                          x: Number(((selectedRoom.bounds.minX + selectedRoom.bounds.maxX) * 0.5).toFixed(2)),
                          y: selectedRoom.floorY,
                          z: Number(((selectedRoom.bounds.minZ + selectedRoom.bounds.maxZ) * 0.5).toFixed(2)),
                          floor: selectedRoom.floor,
                          roomId: selectedRoom.id,
                          label: selectedRoom.name,
                        })
                      }
                      className="flex cursor-pointer items-center gap-1 border border-cyan-500/50 bg-cyan-950/50 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-cyan-200 hover:bg-cyan-900/50"
                    >
                      <Navigation className="h-3 w-3" />
                      SET POINTER HERE
                    </button>
                  )}
                </div>

                {/* Quick Stairwell Transitions */}
                {(selectedRoom.id === 'main_foyer' ||
                  selectedRoom.id === '2f_balcony' ||
                  selectedRoom.id === 'art_gallery' ||
                  selectedRoom.id === 'b1_stairwell' ||
                  selectedRoom.building === 'castle' ||
                  selectedRoom.building === 'tower') && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-zinc-800/80 pt-3">
                    {selectedRoom.id === 'main_foyer' && (
                      <button
                        type="button"
                        onClick={() => setActiveFloor('2F')}
                        className="flex cursor-pointer items-center gap-1 border border-amber-500/40 bg-amber-950/30 px-2 py-1 font-mono-tech text-[10px] text-amber-300 hover:bg-amber-900/40"
                      >
                        <ArrowUp className="h-3 w-3" />
                        2F Balcony
                      </button>
                    )}
                    {selectedRoom.id === '2f_balcony' && (
                      <button
                        type="button"
                        onClick={() => setActiveFloor('1F')}
                        className="flex cursor-pointer items-center gap-1 border border-amber-500/40 bg-amber-950/30 px-2 py-1 font-mono-tech text-[10px] text-amber-300 hover:bg-amber-900/40"
                      >
                        <ArrowDown className="h-3 w-3" />
                        1F Foyer
                      </button>
                    )}
                    {selectedRoom.id === 'art_gallery' && (
                      <button
                        type="button"
                        onClick={() => setActiveFloor('B1')}
                        className="flex cursor-pointer items-center gap-1 border border-emerald-500/40 bg-emerald-950/30 px-2 py-1 font-mono-tech text-[10px] text-emerald-300 hover:bg-emerald-900/40"
                      >
                        <ArrowDown className="h-3 w-3" />
                        B1 Lab
                      </button>
                    )}
                    {selectedRoom.id === 'b1_stairwell' && (
                      <button
                        type="button"
                        onClick={() => setActiveFloor('1F')}
                        className="flex cursor-pointer items-center gap-1 border border-emerald-500/40 bg-emerald-950/30 px-2 py-1 font-mono-tech text-[10px] text-emerald-300 hover:bg-emerald-900/40"
                      >
                        <ArrowUp className="h-3 w-3" />
                        1F Gallery
                      </button>
                    )}
                    {selectedRoom.building === 'castle' &&
                      (['4F', '3F', '2F', '1F', 'B1', 'B2'] as FloorId[]).map((fl) => (
                        <button
                          key={fl}
                          type="button"
                          onClick={() => setActiveFloor(fl)}
                          className="cursor-pointer border border-red-500/40 bg-red-950/30 px-2 py-1 font-mono-tech text-[10px] text-red-200 hover:bg-red-900/40"
                        >
                          Castle {fl}
                        </button>
                      ))}
                    {selectedRoom.building === 'tower' &&
                      (['5F', '4F', '3F', '2F', '1F'] as FloorId[]).map((fl) => (
                        <button
                          key={fl}
                          type="button"
                          onClick={() => setActiveFloor(fl)}
                          className="cursor-pointer border border-amber-500/40 bg-amber-950/30 px-2 py-1 font-mono-tech text-[10px] text-amber-200 hover:bg-amber-900/40"
                        >
                          Tower {fl}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Merchant Presence inside selected room */}
              {selectedVisited &&
                selectedMerchants.map((merch) => (
                  <div key={merch.id} className="border border-amber-500/40 bg-[#120f08] p-3 text-xs">
                    <div className="flex items-center justify-between font-mono-tech text-[11px]">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Coins className="h-3.5 w-3.5" />
                        {merch.name}
                      </span>
                      <span className="text-emerald-400">MERCHANT OPEN</span>
                    </div>
                  </div>
                ))}

              {/* Survivors inside selected room */}
              {selectedVisited &&
                selectedSurvivors.map((surv) => {
                  const aided = talkedSet.has(surv.id);
                  return (
                    <div key={surv.id} className="border border-emerald-500/40 bg-[#08130f] p-3 text-xs">
                      <div className="flex items-center justify-between font-mono-tech text-[11px]">
                        <span className="flex items-center gap-1.5 text-emerald-300">
                          <Users className="h-3.5 w-3.5" />
                          {surv.name}
                        </span>
                        <span className={aided ? 'text-emerald-400' : 'text-amber-300'}>
                          {aided ? 'AIDED' : 'NEEDS CONTACT'}
                        </span>
                      </div>
                      <div className="mt-1 font-mono-tech text-[10px] text-zinc-400">
                        {surv.role}
                      </div>
                    </div>
                  );
                })}

              {/* Puzzle status inside selected room */}
              {selectedVisited &&
                PUZZLES.filter((p) => p.roomId === selectedRoom.id).map((puz) => (
                  <div key={puz.id} className="border border-amber-500/35 bg-[#0e1216] p-3 text-xs">
                    <div className="flex items-center justify-between font-mono-tech text-[11px]">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Puzzle className="h-3.5 w-3.5" />
                        {puz.name}
                      </span>
                      <span className={solvedSet.has(puz.id) ? 'text-emerald-400' : 'text-red-400'}>
                        {solvedSet.has(puz.id) ? 'SOLVED' : 'LOCKED'}
                      </span>
                    </div>
                  </div>
                ))}

              <div className="border border-zinc-800 bg-[#0b1218] p-4">
                <div className="font-mono-tech text-[11px] tracking-wider text-zinc-400 uppercase">
                  Access Points
                </div>
                <div className="mt-2.5 space-y-2">
                  {selectedDoors.map((d) => {
                    const st = snapshot.doorsState[d.id];
                    const unlocked = st?.unlocked ?? (!d.requiredKey && !d.requiresPower && !d.lockedByPuzzle);
                    const otherRoomId = d.roomA === selectedRoom.id ? d.roomB : d.roomA;
                    const lockLabel = d.requiresPower
                      ? 'NEEDS 2F POWER'
                      : d.lockedByPuzzle && d.requiredKey
                        ? `REACTOR + ${KEY_LABELS[d.requiredKey].toUpperCase()}`
                        : d.lockedByPuzzle
                          ? d.lockedByPuzzle === 'radio_relay_puzzle'
                            ? 'CONVOY RADIO'
                            : d.lockedByPuzzle === 'sewer_sluice_puzzle'
                              ? 'SEWER SLUICE'
                              : d.lockedByPuzzle === 'castle_portrait_puzzle'
                                ? 'HERALDRY LOCK'
                                : d.lockedByPuzzle === 'station_signal_puzzle'
                                  ? 'SIGNAL RELAY'
                                  : d.lockedByPuzzle === 'quarry_detonator_puzzle'
                                    ? 'BLAST DETONATOR'
                                    : d.lockedByPuzzle === 'diner_jukebox_puzzle'
                                      ? 'JUKEBOX RELAY'
                                      : d.lockedByPuzzle === 'villa_musicbox_puzzle'
                                        ? 'MUSIC BOX'
                                        : '4F REACTOR LOCK'
                          : d.requiredKey
                            ? KEY_LABELS[d.requiredKey]
                            : 'LOCKED';
                    return (
                      <div
                        key={d.id}
                        className="flex items-center justify-between border border-zinc-800/80 bg-zinc-950/60 px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="font-medium text-zinc-200">{d.label}</div>
                          <div className="font-mono-tech text-[10px] text-zinc-500">
                            To: {ROOM_MAP[otherRoomId].name}
                          </div>
                        </div>
                        {unlocked ? (
                          <span className="flex items-center gap-1 font-mono-tech text-[11px] text-blue-400">
                            <Unlock className="h-3.5 w-3.5" />
                            OPEN
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 font-mono-tech text-[11px] text-red-400">
                            <Lock className="h-3.5 w-3.5" />
                            {lockLabel}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Keycard & Clearance Footer */}
            <div className="mt-3 border-t border-zinc-800 pt-3">
              <div className="font-mono-tech text-[11px] tracking-wider text-zinc-400 uppercase tabular-nums">
                Key Items &amp; Clearance ({snapshot.keysOwned.length}/31)
              </div>
              <div className="mt-2 grid max-h-36 grid-cols-3 gap-1 overflow-y-auto pr-0.5">
                {(Object.keys(KEY_LABELS) as KeyId[]).map((k) => {
                  const owned = keysSet.has(k);
                  return (
                    <div
                      key={k}
                      className={`border px-1.5 py-0.5 text-center font-mono-tech text-[9px] ${
                        owned
                          ? 'border-amber-400/60 bg-amber-950/40 text-amber-200'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-600'
                      }`}
                    >
                      {KEY_LABELS[k]}
                    </div>
                  );
                })}
              </div>
            </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
