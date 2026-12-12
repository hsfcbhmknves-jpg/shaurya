import React, { useMemo } from 'react';
import {
  Coins,
  Eye,
  HeartPulse,
  KeyRound,
  Map as MapIcon,
  Package,
  Pause,
  Settings,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DOORS, ITEMS, ROOMS, ROOM_MAP } from '../game/mapData';
import { GameHudSnapshot, KeyId } from '../game/types';

interface GameHUDProps {
  snapshot: GameHudSnapshot;
  onOpenMap: () => void;
  onOpenInventory: () => void;
  onOpenSettings: () => void;
  onToggleView: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onUseHeal: (kind: 'herb' | 'spray') => void;
}

const KEY_SHORT: Record<KeyId, string> = {
  armor_key: 'ARMOR',
  helmet_key: 'HELMET',
  garden_key: 'GARDEN',
  crest_key: 'CREST',
  shed_key: 'SHED KEY',
  tower_passcard: 'TOWER CARD',
  power_fuse: 'POWER FUSE',
  castle_key: 'CASTLE KEY',
  spire_key: 'SPIRE KEY',
  castle_sigil: 'SIGIL',
  villa_key: 'VILLA KEY',
  rpd_badge: 'S.T.A.R.S. BADGE',
  station_key: 'STATION KEY',
  miranda_crest: 'MIRANDA CREST',
  vault_keycard: 'VAULT CARD',
  rooftop_key: 'ROOFTOP',
};

export const GameHUD: React.FC<GameHUDProps> = ({
  snapshot,
  onOpenMap,
  onOpenInventory,
  onOpenSettings,
  onToggleView,
  onTogglePause,
  onToggleMute,
  onUseHeal,
}) => {
  const hpPct = Math.max(0, Math.min(100, (snapshot.hp / snapshot.maxHp) * 100));
  const stamPct = Math.max(0, Math.min(100, (snapshot.stamina / snapshot.maxStamina) * 100));
  const statusInfo =
    hpPct > 60
      ? { label: 'FINE', color: '#22c55e', border: 'border-emerald-500/40', text: 'text-emerald-400' }
      : hpPct > 28
        ? { label: 'CAUTION', color: '#f59e0b', border: 'border-amber-500/50', text: 'text-amber-400' }
        : { label: 'DANGER', color: '#ef4444', border: 'border-red-500/60', text: 'text-red-400' };

  const currentRoom = ROOM_MAP[snapshot.currentRoomId];
  const isSniperScoped = snapshot.aiming && snapshot.equippedWeapon === 'sniper';

  const miniMapRooms = useMemo(() => {
    const visitedSet = new Set(snapshot.visitedRooms);
    const collectedSet = new Set(snapshot.collectedItems);
    return ROOMS.map((room) => {
      const isTowerFloor =
        snapshot.currentFloor === '1F' ||
        snapshot.currentFloor === '2F' ||
        snapshot.currentFloor === '3F' ||
        snapshot.currentFloor === '4F' ||
        snapshot.currentFloor === '5F';
      const isCastleFloor =
        snapshot.currentFloor === 'B2' ||
        snapshot.currentFloor === 'B1' ||
        snapshot.currentFloor === '1F' ||
        snapshot.currentFloor === '2F' ||
        snapshot.currentFloor === '3F' ||
        snapshot.currentFloor === '4F';
      const showFloor =
        room.floor === snapshot.currentFloor ||
        (room.id === 'tower_stairwell' && isTowerFloor) ||
        (room.id === 'castle_stairwell' && isCastleFloor);
      if (!showFloor || !visitedSet.has(room.id)) return null;
      let rem = 0;
      for (const it of ITEMS) {
        if (it.roomId === room.id && !collectedSet.has(it.id)) rem++;
      }
      const isCurr = snapshot.currentRoomId === room.id;
      return (
        <rect
          key={room.id}
          x={room.bounds.minX}
          y={room.bounds.minZ}
          width={room.bounds.maxX - room.bounds.minX}
          height={room.bounds.maxZ - room.bounds.minZ}
          fill={rem === 0 ? 'rgba(6, 95, 70, 0.42)' : 'rgba(153, 27, 27, 0.34)'}
          stroke={isCurr ? '#6ee7b7' : rem === 0 ? '#34d399' : '#f87171'}
          strokeWidth={isCurr ? 0.38 : 0.22}
        />
      );
    });
  }, [snapshot.currentFloor, snapshot.currentRoomId, snapshot.visitedRooms, snapshot.collectedItems]);

  const miniMapDoors = useMemo(() => {
    const visitedSet = new Set(snapshot.visitedRooms);
    return DOORS.map((d) => {
      if (d.floor !== snapshot.currentFloor) return null;
      if (!visitedSet.has(d.roomA) && !visitedSet.has(d.roomB)) return null;
      const st = snapshot.doorsState[d.id];
      const unlocked = st?.unlocked ?? (!d.requiredKey && !d.requiresPower && !d.lockedByPuzzle);
      const col = unlocked ? (d.isExitGate ? '#22c55e' : '#3b82f6') : '#ef4444';
      return (
        <rect
          key={d.id}
          x={d.x - (d.axis === 'x' ? 0.9 : 0.3)}
          y={d.z - (d.axis === 'z' ? 0.9 : 0.3)}
          width={d.axis === 'x' ? 1.8 : 0.6}
          height={d.axis === 'z' ? 1.8 : 0.6}
          fill={col}
        />
      );
    });
  }, [snapshot.currentFloor, snapshot.visitedRooms, snapshot.doorsState]);

  const mmSpan = 34;
  const mmX = snapshot.playerX - mmSpan / 2;
  const mmZ = snapshot.playerZ - mmSpan / 2;
  const playerDeg = (-snapshot.playerYaw * 180) / Math.PI + 180;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 58%, rgba(2, 4, 8, 0.56) 100%)',
        }}
      />
      {hpPct <= 35 && (
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            boxShadow: 'inset 0 0 110px rgba(185, 28, 28, 0.55)',
          }}
        />
      )}

      {/* Optical Sniper Scope Overlay when Scoped */}
      {isSniperScoped ? (
        <div
          className="pointer-events-none fixed inset-0 flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at center, transparent 27%, rgba(3, 5, 8, 0.94) 31%, rgba(2, 3, 5, 0.99) 100%)',
          }}
        >
          <svg viewBox="0 0 200 200" className="h-[58vmin] w-[58vmin]">
            <circle
              cx="100"
              cy="100"
              r="95"
              fill="none"
              stroke="rgba(16, 185, 129, 0.45)"
              strokeWidth="1.2"
            />
            <line x1="6" y1="100" x2="88" y2="100" stroke="rgba(226, 232, 240, 0.85)" strokeWidth="0.7" />
            <line x1="112" y1="100" x2="194" y2="100" stroke="rgba(226, 232, 240, 0.85)" strokeWidth="0.7" />
            <line x1="100" y1="6" x2="100" y2="88" stroke="rgba(226, 232, 240, 0.85)" strokeWidth="0.7" />
            <line x1="100" y1="112" x2="100" y2="194" stroke="rgba(226, 232, 240, 0.85)" strokeWidth="0.7" />
            <line x1="88" y1="100" x2="112" y2="100" stroke="rgba(239, 68, 68, 0.65)" strokeWidth="0.55" />
            <line x1="100" y1="88" x2="100" y2="112" stroke="rgba(239, 68, 68, 0.65)" strokeWidth="0.55" />
            {[74, 82, 118, 126].map((p) => (
              <React.Fragment key={p}>
                <circle cx={p} cy="100" r="1.1" fill="rgba(226, 232, 240, 0.85)" />
                <circle cx="100" cy={p} r="1.1" fill="rgba(226, 232, 240, 0.85)" />
              </React.Fragment>
            ))}
            <circle
              cx="100"
              cy="100"
              r="1.7"
              fill={snapshot.hitConfirm ? '#ef4444' : '#34d399'}
            />
          </svg>
        </div>
      ) : (
        /* Standard First-Person Center Tactical Reticle */
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <div className={`relative ${snapshot.aiming ? 'scale-75' : 'scale-100'}`}>
            <div
              className={`h-1 w-1 rounded-full ${
                snapshot.hitConfirm ? 'bg-red-400' : 'bg-emerald-300/90'
              }`}
            />
            <div
              className={`absolute top-1/2 -left-3 h-[1.5px] w-2 -translate-y-1/2 ${
                snapshot.hitConfirm ? 'bg-red-400' : 'bg-zinc-200/75'
              }`}
            />
            <div
              className={`absolute top-1/2 -right-3 h-[1.5px] w-2 -translate-y-1/2 ${
                snapshot.hitConfirm ? 'bg-red-400' : 'bg-zinc-200/75'
              }`}
            />
            <div
              className={`absolute -top-3 left-1/2 h-2 w-[1.5px] -translate-x-1/2 ${
                snapshot.hitConfirm ? 'bg-red-400' : 'bg-zinc-200/75'
              }`}
            />
            <div
              className={`absolute -bottom-3 left-1/2 h-2 w-[1.5px] -translate-x-1/2 ${
                snapshot.hitConfirm ? 'bg-red-400' : 'bg-zinc-200/75'
              }`}
            />
          </div>
        </div>
      )}

      {/* Top Row */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex max-w-xs flex-col gap-2">
          {/* Vitality + Stamina Card */}
          <div className={`border ${statusInfo.border} bg-[#070b0f]/92 px-3.5 py-2 shadow-lg`}>
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-28 overflow-hidden border border-zinc-800 bg-[#04070a]">
                <svg viewBox="0 0 100 40" className="h-full w-full" preserveAspectRatio="none">
                  <polyline
                    fill="none"
                    stroke={statusInfo.color}
                    strokeWidth="2.2"
                    points="0,20 18,20 24,14 29,20 35,20 39,25 44,5 50,35 55,20 65,20 71,15 78,20 100,20"
                  />
                </svg>
              </div>
              <div className="min-w-[68px]">
                <div className={`font-mono-tech text-xs font-bold tracking-widest ${statusInfo.text}`}>
                  {statusInfo.label}
                </div>
                <div className="font-mono-tech text-sm font-semibold text-zinc-100 tabular-nums">
                  {snapshot.hp} <span className="text-[11px] text-zinc-500">/ {snapshot.maxHp}</span>
                </div>
              </div>
            </div>

            {/* Stamina Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between font-mono-tech text-[9px] tracking-wider uppercase">
                <span className={snapshot.exhausted ? 'text-red-400' : 'text-sky-300/90'}>
                  {snapshot.exhausted ? 'EXHAUSTED' : 'STAMINA'}
                </span>
                <span className="text-zinc-400 tabular-nums">{snapshot.stamina}%</span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden bg-zinc-900">
                <div
                  className={`h-full ${snapshot.exhausted ? 'bg-red-500' : 'bg-sky-400'}`}
                  style={{ width: `${stamPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border border-zinc-800/90 bg-[#070b0f]/90 px-3 py-1.5">
            <div className="font-mono-tech text-[10px] tracking-[0.18em] text-emerald-400/90 uppercase">
              {currentRoom.subtitle}
            </div>
            <div className="text-xs font-semibold tracking-wide text-zinc-100">{currentRoom.name}</div>
          </div>
        </div>

        {/* Top-Center Active Boss Bar */}
        {snapshot.activeBoss && (
          <div className="hidden w-full max-w-md flex-col items-center border border-red-500/50 bg-[#0a0507]/92 px-4 py-2 shadow-xl md:flex">
            <div className="flex w-full items-center justify-between font-mono-tech text-[11px] font-bold tracking-widest text-red-400 uppercase">
              <span className="flex items-center gap-1.5">
                <Skull className="h-3.5 w-3.5" />
                {snapshot.activeBoss.name}
              </span>
              <span className="tabular-nums">
                {snapshot.activeBoss.hp} / {snapshot.activeBoss.maxHp}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden bg-zinc-900">
              <div
                className="h-full bg-red-600"
                style={{ width: `${Math.max(0, (snapshot.activeBoss.hp / snapshot.activeBoss.maxHp) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Top-Right Lei Balance, Controls & Mini-Radar */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 border border-amber-500/45 bg-[#121008]/95 px-2.5 py-1.5 font-mono-tech text-[11px] font-bold text-amber-300 tabular-nums">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              {snapshot.lei.toLocaleString()} LEI
            </div>
            <button
              type="button"
              onClick={onOpenInventory}
              className="flex cursor-pointer items-center gap-1.5 border border-amber-500/45 bg-[#100e08]/95 px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider text-amber-300 hover:border-amber-400 hover:bg-amber-950/80"
              title="Open Attaché Inventory (I)"
            >
              <Package className="h-3.5 w-3.5" />
              INV [I]
            </button>
            <button
              type="button"
              onClick={onOpenMap}
              className="flex cursor-pointer items-center gap-1.5 border border-emerald-500/45 bg-[#081016]/95 px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider text-emerald-300 hover:border-emerald-400 hover:bg-emerald-950/80"
              title="Open Full Tactical Map (M)"
            >
              <MapIcon className="h-3.5 w-3.5" />
              MAP [M]
            </button>
            <button
              type="button"
              onClick={onToggleView}
              className="flex cursor-pointer items-center gap-1 border border-zinc-700 bg-[#080d12]/95 px-2 py-1.5 font-mono-tech text-[11px] font-semibold text-sky-300 hover:border-sky-400 hover:text-white"
              title="Toggle First-Person / Third-Person View (V)"
            >
              <Eye className="h-3.5 w-3.5" />
              {snapshot.settings.perspective === 'third_person' ? '3P' : '1P'}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-zinc-700 bg-[#080d12]/95 text-zinc-300 hover:border-amber-400 hover:text-white"
              title="Settings, Key Bindings & Save Slots"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-zinc-700 bg-[#080d12]/95 text-zinc-300 hover:border-zinc-500 hover:text-white"
              title={snapshot.muted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {snapshot.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-zinc-700 bg-[#080d12]/95 text-zinc-300 hover:border-zinc-500 hover:text-white"
              title="Pause (Esc)"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenMap}
            title="Click to expand Resident Evil Tactical Blueprint [M]"
            className="group relative h-32 w-32 cursor-pointer overflow-hidden border border-emerald-500/40 bg-[#050a0e]/95 shadow-lg transition-colors hover:border-emerald-400"
          >
            <svg viewBox={`${mmX} ${mmZ} ${mmSpan} ${mmSpan}`} className="h-full w-full">
              {miniMapRooms}
              {miniMapDoors}
              <g transform={`translate(${snapshot.playerX}, ${snapshot.playerZ}) rotate(${playerDeg})`}>
                <polygon points="0,-1.45 0.72,0.56 0,0.18 -0.72,0.56" fill="#6ee7b7" />
              </g>
            </svg>
            <span className="pointer-events-none absolute right-1.5 bottom-1 font-mono-tech text-[9px] font-bold text-emerald-400">
              {snapshot.currentFloor}
            </span>
          </button>
        </div>
      </div>

      {/* Center Toast / Contextual Interaction Prompt */}
      <div className="relative z-10 flex flex-col items-center gap-2">
        {snapshot.toastText && (
          <div className="border border-emerald-500/40 bg-[#070c10]/94 px-4 py-1.5 font-mono-tech text-xs tracking-wide text-emerald-200 shadow-lg">
            {snapshot.toastText}
          </div>
        )}
        {snapshot.promptText && (
          <div className="border border-amber-400/60 bg-[#0a0d11]/95 px-4 py-2 font-mono-tech text-xs font-semibold tracking-wider text-amber-200 shadow-xl">
            {snapshot.promptText}
          </div>
        )}
      </div>

      {/* Bottom Row: Keys & Quick Medical Buttons (Weapon HUD moved to Tactical Blueprint [M]) */}
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex max-w-md flex-wrap items-center gap-1.5">
          {snapshot.keysOwned.map((k) => (
            <div
              key={k}
              className="flex items-center gap-1 border border-amber-500/50 bg-[#0d1117]/95 px-2 py-1 font-mono-tech text-[10px] font-semibold text-amber-300"
            >
              <KeyRound className="h-3 w-3" />
              {KEY_SHORT[k]}
            </div>
          ))}

          {snapshot.herbsCount > 0 && (
            <button
              type="button"
              onClick={() => onUseHeal('herb')}
              disabled={snapshot.hp >= snapshot.maxHp}
              className="flex cursor-pointer items-center gap-1 border border-emerald-500/50 bg-[#07110d]/95 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-emerald-300 hover:bg-emerald-950/90 disabled:cursor-default disabled:opacity-50"
              title="Use Green Herb (+45 Vitality) [H]"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              HERB ×{snapshot.herbsCount} [H]
            </button>
          )}

          {snapshot.spraysCount > 0 && (
            <button
              type="button"
              onClick={() => onUseHeal('spray')}
              disabled={snapshot.hp >= snapshot.maxHp}
              className="flex cursor-pointer items-center gap-1 border border-teal-400/50 bg-[#071112]/95 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-teal-200 hover:bg-teal-950/90 disabled:cursor-default disabled:opacity-50"
              title="Use First Aid Spray (Full Vitality) [H]"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              SPRAY ×{snapshot.spraysCount} [H]
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
