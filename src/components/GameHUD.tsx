import React, { useMemo } from 'react';
import {
  Crosshair,
  Flame,
  HeartPulse,
  KeyRound,
  Map as MapIcon,
  Package,
  Pause,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DOORS, ITEMS, ROOMS, ROOM_MAP } from '../game/mapData';
import { GameHudSnapshot, KeyId, WeaponId } from '../game/types';

interface GameHUDProps {
  snapshot: GameHudSnapshot;
  onOpenMap: () => void;
  onOpenInventory: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onUseHeal: (kind: 'herb' | 'spray') => void;
  onEquipWeapon: (weapon: WeaponId) => void;
}

const KEY_SHORT: Record<KeyId, string> = {
  armor_key: 'ARMOR',
  helmet_key: 'HELMET',
  garden_key: 'GARDEN',
  crest_key: 'CREST',
  shed_key: 'SHED KEY',
  tower_passcard: 'TOWER CARD',
  power_fuse: 'POWER FUSE',
  vault_keycard: 'VAULT CARD',
  rooftop_key: 'ROOFTOP',
};

const WEAPON_SLOTS: Array<{ id: WeaponId; key: string; label: string }> = [
  { id: 'fists', key: '1', label: 'FISTS' },
  { id: 'knife', key: '2', label: 'KNIFE' },
  { id: 'pistol', key: '3', label: '9MM' },
  { id: 'shotgun', key: '4', label: '12G' },
  { id: 'grenade', key: '5', label: 'FRAG' },
  { id: 'molotov', key: '6', label: 'MOLOTOV' },
];

export const GameHUD: React.FC<GameHUDProps> = ({
  snapshot,
  onOpenMap,
  onOpenInventory,
  onTogglePause,
  onToggleMute,
  onUseHeal,
  onEquipWeapon,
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
  const ownedWeaponSet = useMemo(() => new Set(snapshot.ownedWeapons), [snapshot.ownedWeapons]);

  const miniMapRooms = useMemo(() => {
    const visitedSet = new Set(snapshot.visitedRooms);
    const collectedSet = new Set(snapshot.collectedItems);
    return ROOMS.map((room) => {
      const showFloor =
        room.floor === snapshot.currentFloor ||
        (room.id === 'tower_stairwell' && snapshot.currentFloor !== 'B1');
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

  const renderWeaponReadout = () => {
    const w = snapshot.equippedWeapon;
    if (w === 'fists' || w === 'knife') {
      return (
        <>
          <div className="font-mono-tech text-[10px] tracking-widest text-zinc-400 uppercase">
            {w === 'knife' ? 'COMBAT KNIFE · MELEE' : 'UNARMED · FISTS'}
          </div>
          <div className="font-mono-tech text-sm font-bold tracking-wider text-emerald-300">
            {w === 'knife' ? 'SLASH [LMB]' : 'PUNCH [LMB]'}
          </div>
        </>
      );
    }
    if (w === 'pistol' || w === 'shotgun') {
      const mag = w === 'pistol' ? snapshot.pistolMag : snapshot.shotgunMag;
      const res = w === 'pistol' ? snapshot.pistolReserve : snapshot.shotgunReserve;
      return (
        <>
          <div className="font-mono-tech text-[10px] tracking-widest text-zinc-400 uppercase">
            {snapshot.reloading
              ? 'RELOADING...'
              : w === 'shotgun'
                ? '12G PUMP · [R] RELOAD'
                : '9MM TACTICAL · [R] RELOAD'}
          </div>
          <div className="font-mono-tech text-lg font-bold tracking-wider text-zinc-100 tabular-nums">
            <span className={mag === 0 ? 'text-red-400' : 'text-white'}>
              {String(mag).padStart(2, '0')}
            </span>
            <span className="mx-1 text-zinc-600">/</span>
            <span className="text-sm text-zinc-400">{String(res).padStart(2, '0')}</span>
          </div>
        </>
      );
    }
    const count = w === 'grenade' ? snapshot.grenadesCount : snapshot.molotovsCount;
    return (
      <>
        <div className="font-mono-tech text-[10px] tracking-widest text-amber-400 uppercase">
          {w === 'grenade' ? 'M67 FRAG · [LMB] THROW' : 'MOLOTOV · [LMB] THROW'}
        </div>
        <div className="font-mono-tech text-lg font-bold tracking-wider text-white tabular-nums">
          ×{count}
        </div>
      </>
    );
  };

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

      {/* First-Person Center Tactical Reticle */}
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

      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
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

          <div className="border border-amber-500/30 bg-[#080b0f]/88 px-3 py-1.5">
            <div className="font-mono-tech text-[9px] tracking-[0.18em] text-amber-400 uppercase">
              {snapshot.missionTitle}
            </div>
            <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-300">
              {snapshot.objectiveText}
            </div>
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

        {/* Top-Right Mini-Radar & Controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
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
      <div className="flex flex-col items-center gap-2">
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

      {/* Bottom Row: Keys, Healing, 6-Slot Arsenal Hotbar, Active Weapon Readout */}
      <div className="flex flex-wrap items-end justify-between gap-3">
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

        {/* 6-Slot Arsenal Hotbar */}
        <div className="pointer-events-auto flex items-center gap-1 border border-zinc-800 bg-[#070b0f]/94 p-1 shadow-lg">
          {WEAPON_SLOTS.map((slot) => {
            const owned = ownedWeaponSet.has(slot.id);
            const active = snapshot.equippedWeapon === slot.id;
            const qty =
              slot.id === 'pistol'
                ? snapshot.pistolMag + snapshot.pistolReserve
                : slot.id === 'shotgun'
                  ? snapshot.shotgunMag + snapshot.shotgunReserve
                  : slot.id === 'grenade'
                    ? snapshot.grenadesCount
                    : slot.id === 'molotov'
                      ? snapshot.molotovsCount
                      : null;
            const disabled = !owned || (qty !== null && (slot.id === 'grenade' || slot.id === 'molotov') && qty <= 0);
            return (
              <button
                key={slot.id}
                type="button"
                disabled={disabled}
                onClick={() => onEquipWeapon(slot.id)}
                className={`flex min-w-[54px] cursor-pointer flex-col items-center border px-2 py-1 font-mono-tech transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                    : owned && !disabled
                      ? 'border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:border-zinc-500'
                      : 'cursor-default border-zinc-900 bg-zinc-950/70 text-zinc-700'
                }`}
              >
                <span className="text-[9px] text-zinc-500">[{slot.key}]</span>
                <span className="text-[10px] font-bold">{owned ? slot.label : '---'}</span>
                {owned && qty !== null && <span className="text-[9px] text-emerald-400">×{qty}</span>}
              </button>
            );
          })}
        </div>

        {/* Active Weapon Readout */}
        <div className="flex items-center gap-3 border border-zinc-700/80 bg-[#070b0f]/94 px-4 py-2 shadow-lg">
          {snapshot.equippedWeapon === 'molotov' ? (
            <Flame className="h-4 w-4 text-orange-400" />
          ) : (
            <Crosshair className={`h-4 w-4 ${snapshot.aiming ? 'text-red-400' : 'text-zinc-400'}`} />
          )}
          <div>{renderWeaponReadout()}</div>
        </div>
      </div>
    </div>
  );
};
