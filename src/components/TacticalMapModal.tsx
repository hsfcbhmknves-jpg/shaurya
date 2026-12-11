import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Layers,
  Lock,
  Puzzle,
  Search,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import { DOORS, ITEMS, PUZZLES, ROOMS, ROOM_MAP } from '../game/mapData';
import { FloorId, GameHudSnapshot, KeyId, RoomDef, RoomId } from '../game/types';

interface TacticalMapModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
}

const KEY_LABELS: Record<KeyId, string> = {
  armor_key: 'Armor Key',
  helmet_key: 'Helmet Key',
  garden_key: 'Garden Key',
  crest_key: 'Crest Key',
  shed_key: 'Shed Key',
  tower_passcard: 'Tower Passcard',
  power_fuse: 'Power Fuse',
  vault_keycard: 'Vault Keycard',
  rooftop_key: 'Rooftop Seal',
};

const FLOOR_BOUNDS: Record<FloorId, { minX: number; maxX: number; minZ: number; maxZ: number }> = {
  '5F': { minX: 50, maxX: 76, minZ: -19, maxZ: 9 },
  '4F': { minX: 50, maxX: 76, minZ: -19, maxZ: 9 },
  '3F': { minX: 50, maxX: 76, minZ: -19, maxZ: 9 },
  '2F': { minX: -18, maxX: 76, minZ: -24, maxZ: 28 },
  '1F': { minX: -30, maxX: 76, minZ: -46, maxZ: 46 },
  B1: { minX: -11, maxX: 15, minZ: -42, maxZ: -16 },
};

const FLOOR_TABS: Array<{ id: FloorId; label: string }> = [
  { id: '5F', label: '5F ROOF' },
  { id: '4F', label: '4F TOWER' },
  { id: '3F', label: '3F TOWER' },
  { id: '2F', label: '2F UPPER' },
  { id: '1F', label: '1F GROUNDS' },
  { id: 'B1', label: 'B1 LAB' },
];

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({ snapshot, onClose }) => {
  const [activeFloor, setActiveFloor] = useState<FloorId>(snapshot.currentFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(snapshot.currentRoomId);

  const visitedSet = useMemo(() => new Set(snapshot.visitedRooms), [snapshot.visitedRooms]);
  const collectedSet = useMemo(() => new Set(snapshot.collectedItems), [snapshot.collectedItems]);
  const keysSet = useMemo(() => new Set(snapshot.keysOwned), [snapshot.keysOwned]);
  const solvedSet = useMemo(() => new Set(snapshot.solvedPuzzles), [snapshot.solvedPuzzles]);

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
    if (visitedSet.has('garden_west')) adj.add('garden_plaza');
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
    if (visitedSet.has('snow_village_square')) adj.add('village_trail');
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

  const fb = FLOOR_BOUNDS[activeFloor];
  const vbWidth = fb.maxX - fb.minX;
  const vbHeight = fb.maxZ - fb.minZ;
  const toSvgX = (wx: number) => wx - fb.minX;
  const toSvgY = (wz: number) => wz - fb.minZ;
  const playerDeg = (-snapshot.playerYaw * 180) / Math.PI + 180;

  // Include tower_stairwell across all 5 Tower floors (1F..5F)
  const floorRooms = ROOMS.filter(
    (r) => r.floor === activeFloor || (r.id === 'tower_stairwell' && activeFloor !== 'B1')
  );
  const floorDoors = DOORS.filter((d) => d.floor === activeFloor);
  const floorPuzzles = PUZZLES.filter((p) => p.floor === activeFloor);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/92 p-4 md:p-6"
      role="dialog"
      aria-label="Ashwood Manor & Tower Tactical Map"
    >
      <div className="relative flex h-full max-h-[780px] w-full max-w-6xl flex-col overflow-hidden border border-emerald-500/35 bg-[#060b0f] text-zinc-100 shadow-2xl">
        {/* Top Blueprint Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/25 bg-[#091116] px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center border border-emerald-400/50 bg-emerald-950/60 text-emerald-300">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.22em] text-emerald-400/90 uppercase">
                S.T.A.R.S. Tactical Floorplan · Manor, Garden & 5F Tower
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
                onClick={() => setActiveFloor(lvl.id)}
                className={`font-mono-tech cursor-pointer border px-2.5 py-1.5 text-[11px] font-semibold tracking-wider transition-colors ${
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

        {/* Main Split: Blueprint Canvas + Tactical Dossier */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Interactive SVG Architectural Blueprint */}
          <div className="relative flex min-h-0 items-center justify-center overflow-hidden bg-[#04080b] p-4 lg:col-span-8">
            <svg
              viewBox={`0 0 ${vbWidth} ${vbHeight}`}
              className="h-full max-h-full w-full select-none"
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

              {/* Building Wing Section Labels on 1F */}
              {activeFloor === '1F' && (
                <>
                  <text x={toSvgX(-27.5)} y={toSvgY(-8)} fill="rgba(52,211,153,0.45)" fontSize="1.4" fontFamily="monospace" fontWeight="bold">
                    GREENHOUSE
                  </text>
                  <text x={toSvgX(0)} y={toSvgY(-20.5)} fill="rgba(148,163,184,0.45)" fontSize="1.6" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD MANOR
                  </text>
                  <text x={toSvgX(29)} y={toSvgY(-44.4)} fill="rgba(125,211,252,0.5)" fontSize="1.4" fontFamily="monospace" fontWeight="bold">
                    FROZEN GROUNDS
                  </text>
                  <text x={toSvgX(43)} y={toSvgY(-34.8)} fill="rgba(248,113,113,0.5)" fontSize="1.4" fontFamily="monospace" fontWeight="bold">
                    OLD CHAPEL
                  </text>
                  <text x={toSvgX(54)} y={toSvgY(-19)} fill="rgba(251,191,36,0.5)" fontSize="1.5" fontFamily="monospace" fontWeight="bold">
                    5F BIO-TOWER
                  </text>
                  <text x={toSvgX(28)} y={toSvgY(45.2)} fill="rgba(125,211,252,0.5)" fontSize="1.45" fontFamily="monospace" fontWeight="bold">
                    ASHWOOD VILLAGE
                  </text>
                  <text x={toSvgX(4)} y={toSvgY(45.2)} fill="rgba(251,191,36,0.45)" fontSize="1.4" fontFamily="monospace" fontWeight="bold">
                    FROZEN MILL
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

              {/* Rooms on Active Floor (RE2-style Crimson=Unsearched, Emerald=Cleared — NO exact item coordinate spoilers!) */}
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
                    onClick={() => setSelectedRoomId(room.id)}
                  >
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      fill={fill}
                      stroke={isCurrent ? '#6ee7b7' : isSelected ? '#fde047' : stroke}
                      strokeWidth={isCurrent ? 0.34 : isSelected ? 0.26 : 0.16}
                      strokeDasharray={isVisited ? undefined : '0.5 0.35'}
                    />

                    {/* Stairwell markers */}
                    {room.id === 'main_foyer' && (
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveFloor('2F');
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

                    <text
                      x={rx + rw / 2}
                      y={ry + rh / 2 + 0.25}
                      textAnchor="middle"
                      fill={isVisited ? '#f1f5f9' : '#94a3b8'}
                      fontSize={vbWidth > 40 ? '1.15' : '0.88'}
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
                  Unsearched Items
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
              </div>
              <span className="text-emerald-400/90">
                Explored {snapshot.visitedRooms.length}/{ROOMS.length} Sectors
              </span>
            </div>
          </div>

          {/* Right Tactical Dossier */}
          <div className="flex min-h-0 flex-col justify-between border-t border-emerald-500/20 bg-[#080d12] p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
            <div className="space-y-3.5 overflow-y-auto pr-1">
              {/* Active Mission Banner */}
              <div className="border border-amber-500/35 bg-amber-950/20 p-3.5">
                <div className="font-mono-tech text-[10px] tracking-widest text-amber-400 uppercase">
                  {snapshot.missionTitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-amber-100">{snapshot.objectiveText}</p>
              </div>

              <div className="border border-zinc-800 bg-[#0b1218] p-4">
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
                    <span className="flex items-center gap-1.5 text-red-400">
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
                  </div>
                )}
              </div>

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
              <div className="font-mono-tech text-[11px] tracking-wider text-zinc-400 uppercase">
                Key Items & Clearance ({snapshot.keysOwned.length}/9)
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
