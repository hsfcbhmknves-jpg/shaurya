import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Coins,
  Crosshair,
  Focus,
  Layers,
  Lock,
  Maximize2,
  Puzzle,
  Search,
  ShieldCheck,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DOORS, ITEMS, MERCHANTS, PUZZLES, ROOMS, ROOM_MAP } from '../game/mapData';
import { FloorId, GameHudSnapshot, KeyId, RoomDef, RoomId, WeaponId } from '../game/types';

interface TacticalMapModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
  onEquipWeapon?: (weapon: WeaponId) => void;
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
};

const FLOOR_BOUNDS: Record<FloorId, { minX: number; maxX: number; minZ: number; maxZ: number }> = {
  '5F': { minX: 50, maxX: 76, minZ: -19, maxZ: 9 },
  '4F': { minX: 20, maxX: 76, minZ: -77, maxZ: 9 },
  '3F': { minX: 20, maxX: 76, minZ: -77, maxZ: 9 },
  '2F': { minX: -18, maxX: 133, minZ: -77, maxZ: 28 },
  '1F': { minX: -30, maxX: 133, minZ: -77, maxZ: 89 },
  B1: { minX: -26, maxX: 108, minZ: -77, maxZ: 88 },
  B2: { minX: 19, maxX: 53, minZ: -77, maxZ: -41 },
};

const FLOOR_TABS: Array<{ id: FloorId; label: string }> = [
  { id: '5F', label: '5F ROOF' },
  { id: '4F', label: '4F THRONE/TOWER' },
  { id: '3F', label: '3F SPIRE/TOWER' },
  { id: '2F', label: '2F UPPER' },
  { id: '1F', label: '1F GROUNDS' },
  { id: 'B1', label: 'B1 CELLAR/LAB' },
  { id: 'B2', label: 'B2 OSSUARY' },
];

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({
  snapshot,
  onClose,
  onEquipWeapon,
}) => {
  const [activeFloor, setActiveFloor] = useState<FloorId>(snapshot.currentFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(snapshot.currentRoomId);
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
    }
    if (visitedSet.has('ruined_hamlet_west')) {
      adj.add('garden_pond');
      adj.add('frozen_mill');
    }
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
    }
    if (visitedSet.has('abandoned_house_2')) adj.add('secret_basement');
    if (visitedSet.has('secret_basement')) adj.add('abandoned_house_2');
    if (visitedSet.has('tall_lady_hall')) adj.add('tall_lady_cellar');
    if (visitedSet.has('tall_lady_cellar')) adj.add('tall_lady_hall');
    if (visitedSet.has('rpd_main_hall')) {
      adj.add('rpd_stars_office');
      adj.add('rpd_basement');
    }
    if (visitedSet.has('rpd_stars_office')) adj.add('rpd_main_hall');
    if (visitedSet.has('rpd_basement')) adj.add('rpd_main_hall');
    if (visitedSet.has('hospital_ward')) adj.add('hospital_icu');
    if (visitedSet.has('hospital_icu')) adj.add('hospital_ward');
    if (visitedSet.has('cottage_1f')) adj.add('cottage_2f');
    if (visitedSet.has('cottage_2f')) adj.add('cottage_1f');
    return adj;
  }, [visitedSet]);

  const selectedRoom: RoomDef = ROOM_MAP[selectedRoomId] ?? ROOM_MAP[snapshot.currentRoomId];
  const selectedVisited = visitedSet.has(selectedRoom.id);
  const selectedRemaining = getRoomRemainingItems(selectedRoom.id);
  const selectedDoors = DOORS.filter(
    (d) => d.roomA === selectedRoom.id || d.roomB === selectedRoom.id
  );
  const selectedMerchants = MERCHANTS.filter((m) => m.roomId === selectedRoom.id);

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

  const floorRooms = ROOMS.filter(
    (r) =>
      r.floor === activeFloor ||
      (r.id === 'tower_stairwell' && isTowerFloor) ||
      (r.id === 'castle_stairwell' && isCastleFloor)
  );
  const floorDoors = DOORS.filter((d) => d.floor === activeFloor);
  const floorPuzzles = PUZZLES.filter((p) => p.floor === activeFloor);
  const floorMerchants = MERCHANTS.filter(
    (m) => m.floor === activeFloor && visitedSet.has(m.roomId)
  );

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
            </div>

            <svg
              ref={svgRef}
              viewBox={`${vbMinX} ${vbMinY} ${viewW} ${viewH}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="h-full max-h-full w-full cursor-grab select-none active:cursor-grabbing"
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
                </>
              )}

              {activeFloor === 'B2' && (
                <text x={toSvgX(22.5)} y={toSvgY(-75.2)} fill="rgba(248,113,113,0.6)" fontSize="1.3" fontFamily="monospace" fontWeight="bold">
                  CASTLE B2 DEEP OSSUARY
                </text>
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
                    className="cursor-pointer"
                    onClick={() => {
                      if (dragRef.current.moved < 6) setSelectedRoomId(room.id);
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
                  Puzzle
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-amber-600" />
                  Merchant
                </span>
              </div>
              <span className="text-emerald-400/90 tabular-nums">
                Explored {snapshot.visitedRooms.length}/{ROOMS.length} Sectors
              </span>
            </div>
          </div>

          {/* Right Tactical Dossier (Mission, Weapon HUD, Sector Info & Keys) */}
          <div className="flex min-h-0 flex-col justify-between border-t border-emerald-500/20 bg-[#080d12] p-4 lg:col-span-3 lg:border-t-0 lg:border-l">
            <div className="space-y-3 overflow-y-auto pr-1">
              {/* Active Mission & Objective Banner */}
              <div className="border border-amber-500/45 bg-amber-950/25 p-3">
                <div className="font-mono-tech text-[10px] tracking-widest text-amber-400 uppercase">
                  {snapshot.missionTitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-amber-100">{snapshot.objectiveText}</p>
              </div>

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

                <div className="mt-3 flex items-center gap-2 border-t border-zinc-800/80 pt-3 font-mono-tech text-xs">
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
                Key Items &amp; Clearance ({snapshot.keysOwned.length}/16)
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  [
                    'armor_key',
                    'helmet_key',
                    'garden_key',
                    'crest_key',
                    'shed_key',
                    'tower_passcard',
                    'power_fuse',
                    'castle_key',
                    'spire_key',
                    'castle_sigil',
                    'villa_key',
                    'rpd_badge',
                    'station_key',
                    'miranda_crest',
                    'vault_keycard',
                    'rooftop_key',
                  ] as KeyId[]
                ).map((k) => {
                  const owned = keysSet.has(k);
                  return (
                    <div
                      key={k}
                      className={`border px-2 py-1 text-center font-mono-tech text-[10px] ${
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
        </div>
      </div>
    </div>
  );
};
