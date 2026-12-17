import React, { useMemo } from 'react';
import { AlertTriangle, Crosshair, Flashlight, HeartPulse, KeyRound, MapPin, Skull } from 'lucide-react';
import { DOORS, MERCHANTS, PUZZLES, ROOMS, ROOM_MAP, SURVIVORS } from '../game/mapData';
import { computeRouteToWaypoint } from '../game/navigation';
import { GameHudSnapshot, KeyId } from '../game/types';

interface GameHUDProps {
  snapshot: GameHudSnapshot;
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
  harbor_key: 'HARBOR KEY',
  sewer_valve_key: 'SEWER KEY',
  freight_key: 'FREIGHT KEY',
  dam_keycard: 'DAM CARD',
  cable_car_token: 'GONDOLA TOKEN',
  catacomb_key: 'CATACOMB KEY',
  monastery_crest: 'MONASTERY CREST',
  metro_pass: 'METRO PASS',
  carnival_ticket: 'CARNIVAL PASS',
  lighthouse_key: 'BEACON KEY',
  ubcs_override: 'UBCS OVERRIDE',
  clocktower_gear: 'BELFRY GEAR',
  nest_level1: 'NEST L1 CARD',
  nest_omega_key: 'OMEGA B2 KEY',
  master_evac_cipher: 'MASTER CIPHER',
};

export const GameHUD: React.FC<GameHUDProps> = ({ snapshot, onUseHeal }) => {
  const hpPct = Math.max(0, Math.min(100, (snapshot.hp / snapshot.maxHp) * 100));
  const stamPct = Math.max(0, Math.min(100, (snapshot.stamina / snapshot.maxStamina) * 100));
  const statusInfo =
    hpPct > 60
      ? { label: 'FINE', color: '#22c55e', border: 'border-emerald-500/40', text: 'text-emerald-400' }
      : hpPct > 28
        ? { label: 'CAUTION', color: '#f59e0b', border: 'border-amber-500/50', text: 'text-amber-400' }
        : { label: 'DANGER', color: '#ef4444', border: 'border-red-500/60', text: 'text-red-400' };

  const isSniperScoped = snapshot.aiming && snapshot.equippedWeapon === 'sniper';
  const reticleStyle = snapshot.settings.reticleStyle;

  const visitedSet = useMemo(() => new Set(snapshot.visitedRooms), [snapshot.visitedRooms]);
  const talkedSet = useMemo(() => new Set(snapshot.talkedSurvivors ?? []), [snapshot.talkedSurvivors]);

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

  // Minimap viewport (44m x 44m centered around player)
  const MINI_HALF = 22;
  const miniMinX = snapshot.playerX - MINI_HALF;
  const miniMinZ = snapshot.playerZ - MINI_HALF;
  const miniSize = MINI_HALF * 2;
  const playerDeg = (-snapshot.playerYaw * 180) / Math.PI + 180;
  const currentRoom = ROOM_MAP[snapshot.currentRoomId];
  const fl = snapshot.currentFloor;
  const isTowerFloor = fl === '1F' || fl === '2F' || fl === '3F' || fl === '4F' || fl === '5F';
  const isCastleFloor = fl === 'B2' || fl === 'B1' || fl === '1F' || fl === '2F' || fl === '3F' || fl === '4F';
  const isTenStoryFloor = fl !== 'B1' && fl !== 'B2';

  const miniRooms = useMemo(() => {
    return ROOMS.filter((r) => {
      const onFloor =
        r.floor === fl ||
        (r.id === 'tower_stairwell' && isTowerFloor) ||
        (r.id === 'castle_stairwell' && isCastleFloor) ||
        ((r.id === 'hospital_stairwell' || r.id === 'station_stairwell' || r.id === 'villa_stairwell') && isTenStoryFloor);
      if (!onFloor) return false;
      return (
        r.bounds.maxX >= miniMinX - 4 &&
        r.bounds.minX <= miniMinX + miniSize + 4 &&
        r.bounds.maxZ >= miniMinZ - 4 &&
        r.bounds.minZ <= miniMinZ + miniSize + 4
      );
    });
  }, [fl, isTowerFloor, isCastleFloor, isTenStoryFloor, miniMinX, miniMinZ, miniSize]);

  const miniDoors = useMemo(() => {
    return DOORS.filter(
      (d) =>
        d.floor === fl &&
        d.x >= miniMinX - 3 &&
        d.x <= miniMinX + miniSize + 3 &&
        d.z >= miniMinZ - 3 &&
        d.z <= miniMinZ + miniSize + 3
    );
  }, [fl, miniMinX, miniMinZ, miniSize]);

  // Equipped Weapon & Compact Ammo Readout
  const eq = snapshot.equippedWeapon;
  const weaponMeta = useMemo(() => {
    if (!eq) {
      return { name: 'UNARMED', isFirearm: false, mag: 0, maxMag: 0, reserve: 0, count: 0 };
    }
    if (eq === 'knife') {
      return { name: 'KNIFE', isFirearm: false, mag: 0, maxMag: 0, reserve: 0, count: 1 };
    }
    if (eq === 'pistol') {
      return {
        name: '9MM',
        isFirearm: true,
        mag: snapshot.pistolMag,
        maxMag: snapshot.pistolMaxMag,
        reserve: snapshot.pistolReserve,
        count: snapshot.pistolMag + snapshot.pistolReserve,
      };
    }
    if (eq === 'shotgun') {
      return {
        name: 'SHOTGUN',
        isFirearm: true,
        mag: snapshot.shotgunMag,
        maxMag: snapshot.shotgunMaxMag,
        reserve: snapshot.shotgunReserve,
        count: snapshot.shotgunMag + snapshot.shotgunReserve,
      };
    }
    if (eq === 'revolver') {
      return {
        name: 'MAGNUM',
        isFirearm: true,
        mag: snapshot.revolverMag,
        maxMag: snapshot.revolverMaxMag,
        reserve: snapshot.revolverReserve,
        count: snapshot.revolverMag + snapshot.revolverReserve,
      };
    }
    if (eq === 'sniper') {
      return {
        name: 'SNIPER',
        isFirearm: true,
        mag: snapshot.sniperMag,
        maxMag: snapshot.sniperMaxMag,
        reserve: snapshot.sniperReserve,
        count: snapshot.sniperMag + snapshot.sniperReserve,
      };
    }
    if (eq === 'grenade') {
      return { name: 'FRAG', isFirearm: false, mag: 0, maxMag: 0, reserve: 0, count: snapshot.grenadesCount };
    }
    return { name: 'MOLOTOV', isFirearm: false, mag: 0, maxMag: 0, reserve: 0, count: snapshot.molotovsCount };
  }, [
    eq,
    snapshot.pistolMag,
    snapshot.pistolMaxMag,
    snapshot.pistolReserve,
    snapshot.shotgunMag,
    snapshot.shotgunMaxMag,
    snapshot.shotgunReserve,
    snapshot.revolverMag,
    snapshot.revolverMaxMag,
    snapshot.revolverReserve,
    snapshot.sniperMag,
    snapshot.sniperMaxMag,
    snapshot.sniperReserve,
    snapshot.grenadesCount,
    snapshot.molotovsCount,
  ]);

  const reloadKeyLabel = snapshot.settings.keyBindings.reload.replace(/^Key/, '');
  const mapKeyLabel = snapshot.settings.keyBindings.map.replace(/^Key/, '');

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 md:p-4">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 58%, rgba(2, 4, 8, 0.56) 100%)',
        }}
      />
      {(hpPct <= 35 || snapshot.grappleActive) && (
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            boxShadow: snapshot.grappleActive
              ? 'inset 0 0 135px rgba(220, 38, 38, 0.72)'
              : 'inset 0 0 110px rgba(185, 28, 28, 0.55)',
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
      ) : reticleStyle === 'off' ? null : reticleStyle === 'dot' ? (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <svg viewBox="0 0 40 40" className="h-8 w-8">
            {snapshot.hitConfirm && (
              <g stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round">
                <line x1="13" y1="13" x2="17" y2="17" />
                <line x1="27" y1="13" x2="23" y2="17" />
                <line x1="13" y1="27" x2="17" y2="23" />
                <line x1="27" y1="27" x2="23" y2="23" />
              </g>
            )}
            <circle
              cx="20"
              cy="20"
              r={snapshot.aiming ? 2.1 : 1.7}
              fill={snapshot.hitConfirm ? '#ef4444' : snapshot.aiming ? '#6ee7b7' : 'rgba(241, 245, 249, 0.92)'}
            />
          </svg>
        </div>
      ) : snapshot.settings.perspective === 'third_person' ? (
        /* Resident Evil Style Over-the-Shoulder Third-Person Tactical Crosshair */
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 80 80"
            className="h-16 w-16 transition-transform duration-100 ease-out"
            style={{
              transform: snapshot.aiming ? 'scale(0.86)' : 'scale(1.06)',
              filter: 'drop-shadow(0 0 3px rgba(0, 0, 0, 0.9))',
            }}
          >
            {snapshot.equippedWeapon === 'shotgun' ? (
              <circle
                cx="40"
                cy="40"
                r={snapshot.aiming ? 15 : 22}
                fill="none"
                stroke={snapshot.hitConfirm ? 'rgba(248, 113, 113, 0.9)' : 'rgba(226, 232, 240, 0.65)'}
                strokeWidth="1.15"
                strokeDasharray="6 4"
              />
            ) : snapshot.aiming ? (
              <circle
                cx="40"
                cy="40"
                r={snapshot.equippedWeapon === 'revolver' ? 11 : 13}
                fill="none"
                stroke={snapshot.hitConfirm ? 'rgba(248, 113, 113, 0.7)' : 'rgba(110, 231, 183, 0.35)'}
                strokeWidth="0.9"
              />
            ) : null}

            {snapshot.equippedWeapon === 'knife' ? (
              <>
                <path
                  d="M32 37 L40 31 L48 37"
                  fill="none"
                  stroke={snapshot.hitConfirm ? '#f87171' : 'rgba(241, 245, 249, 0.85)'}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M34 45 L40 49 L46 45"
                  fill="none"
                  stroke={snapshot.hitConfirm ? '#f87171' : 'rgba(241, 245, 249, 0.55)'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </>
            ) : (
              (() => {
                const gap = snapshot.aiming
                  ? snapshot.equippedWeapon === 'revolver'
                    ? 5.5
                    : snapshot.equippedWeapon === 'shotgun'
                      ? 9
                      : 6.5
                  : snapshot.equippedWeapon === 'shotgun'
                    ? 14
                    : 11.5;
                const len = snapshot.aiming ? 7.5 : 6.5;
                const strokeCol = snapshot.hitConfirm
                  ? '#f87171'
                  : snapshot.aiming
                    ? 'rgba(248, 250, 252, 0.96)'
                    : 'rgba(226, 232, 240, 0.78)';
                return (
                  <g stroke={strokeCol} strokeWidth={snapshot.aiming ? 1.65 : 1.4} strokeLinecap="square">
                    <line x1={40 - gap - len} y1="40" x2={40 - gap} y2="40" />
                    <line x1={40 + gap} y1="40" x2={40 + gap + len} y2="40" />
                    <line x1="40" y1={40 - gap - len} x2="40" y2={40 - gap} />
                    <line x1="40" y1={40 + gap} x2="40" y2={40 + gap + len} />
                    {snapshot.aiming && (
                      <>
                        <path
                          d={`M${40 - gap - 3} ${40 - gap + 1.5} L${40 - gap - 3} ${40 - gap - 3} L${40 - gap + 1.5} ${40 - gap - 3}`}
                          fill="none"
                          strokeWidth="1.1"
                          opacity="0.7"
                        />
                        <path
                          d={`M${40 + gap - 1.5} ${40 - gap - 3} L${40 + gap + 3} ${40 - gap - 3} L${40 + gap + 3} ${40 - gap + 1.5}`}
                          fill="none"
                          strokeWidth="1.1"
                          opacity="0.7"
                        />
                        <path
                          d={`M${40 - gap - 3} ${40 + gap - 1.5} L${40 - gap - 3} ${40 + gap + 3} L${40 - gap + 1.5} ${40 + gap + 3}`}
                          fill="none"
                          strokeWidth="1.1"
                          opacity="0.7"
                        />
                        <path
                          d={`M${40 + gap - 1.5} ${40 + gap + 3} L${40 + gap + 3} ${40 + gap + 3} L${40 + gap + 3} ${40 + gap - 1.5}`}
                          fill="none"
                          strokeWidth="1.1"
                          opacity="0.7"
                        />
                      </>
                    )}
                  </g>
                );
              })()
            )}

            {snapshot.hitConfirm && (
              <g stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round">
                <line x1="33" y1="33" x2="36.8" y2="36.8" />
                <line x1="47" y1="33" x2="43.2" y2="36.8" />
                <line x1="33" y1="47" x2="36.8" y2="43.2" />
                <line x1="47" y1="47" x2="43.2" y2="43.2" />
              </g>
            )}

            <circle
              cx="40"
              cy="40"
              r={snapshot.aiming ? 1.9 : 1.5}
              fill={
                snapshot.hitConfirm
                  ? '#ef4444'
                  : snapshot.aiming
                    ? '#6ee7b7'
                    : 'rgba(241, 245, 249, 0.92)'
              }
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

      {/* Top Row: Minimal Survival Monitor (Vitality/Stamina, Flashlight State, Active Boss) */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex max-w-xs flex-col gap-2">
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

            <div className="mt-2">
              <div className="flex items-center justify-between font-mono-tech text-[9px] tracking-wider uppercase">
                <span className={snapshot.exhausted ? 'text-red-400' : 'text-sky-300/90'}>
                  {snapshot.exhausted ? 'EXHAUSTED' : 'STAMINA'}
                </span>
                <span className="text-zinc-400 tabular-nums">
                  {snapshot.stamina} / {snapshot.maxStamina}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden bg-zinc-900">
                <div
                  className={`h-full ${snapshot.exhausted ? 'bg-red-500' : 'bg-sky-400'}`}
                  style={{ width: `${stamPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start border border-zinc-800/90 bg-[#070b0f]/90 px-2.5 py-1 font-mono-tech text-[10px] tracking-wider uppercase">
            <Flashlight className={`h-3 w-3 ${snapshot.flashlightOn ? 'text-amber-300' : 'text-zinc-500'}`} />
            <span className={snapshot.flashlightOn ? 'text-amber-200' : 'text-zinc-500'}>
              LIGHT [{snapshot.settings.keyBindings.flashlight.replace(/^Key/, '')}]: {snapshot.flashlightOn ? 'ON' : 'OFF'}
            </span>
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

        {/* Compact Top-Right Tactical Minimap */}
        <div className="flex w-28 flex-col border border-emerald-500/40 bg-[#060b10]/90 shadow-lg sm:w-32">
          <div className="flex items-center justify-between border-b border-emerald-500/20 bg-[#091118] px-1.5 py-0.5 font-mono-tech text-[8px] tracking-wider">
            <span className="truncate font-semibold text-zinc-200">
              {currentRoom?.name ?? 'Unknown'}
            </span>
            <span className="ml-1 shrink-0 font-bold text-emerald-400 tabular-nums">
              {snapshot.currentFloor}
            </span>
          </div>

          <div className="relative h-24 w-full overflow-hidden bg-[#04080c] sm:h-28">
            <svg
              viewBox={`${miniMinX} ${miniMinZ} ${miniSize} ${miniSize}`}
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="mini-grid" width="6" height="6" patternUnits="userSpaceOnUse">
                  <path
                    d="M 6 0 L 0 0 0 6"
                    fill="none"
                    stroke="rgba(52, 211, 153, 0.08)"
                    strokeWidth="0.2"
                  />
                </pattern>
              </defs>

              <rect x={miniMinX} y={miniMinZ} width={miniSize} height={miniSize} fill="url(#mini-grid)" />

              {/* Rooms within Minimap Window */}
              {miniRooms.map((r) => {
                const isVis = visitedSet.has(r.id);
                const isCur = r.id === snapshot.currentRoomId;
                return (
                  <rect
                    key={r.id}
                    x={r.bounds.minX}
                    y={r.bounds.minZ}
                    width={r.bounds.maxX - r.bounds.minX}
                    height={r.bounds.maxZ - r.bounds.minZ}
                    fill={
                      isCur
                        ? 'rgba(16, 185, 129, 0.22)'
                        : isVis
                          ? 'rgba(15, 29, 38, 0.85)'
                          : 'rgba(15, 23, 32, 0.42)'
                    }
                    stroke={isCur ? '#34d399' : isVis ? '#475569' : '#1e293b'}
                    strokeWidth={isCur ? 0.58 : 0.35}
                    strokeDasharray={isVis ? undefined : '0.9 0.7'}
                  />
                );
              })}

              {/* Doors within Minimap Window */}
              {miniDoors.map((d) => {
                const st = snapshot.doorsState[d.id];
                const isUnlocked = st?.unlocked ?? (!d.requiredKey && !d.requiresPower && !d.lockedByPuzzle);
                const color = isUnlocked ? (d.isExitGate ? '#22c55e' : '#38bdf8') : '#ef4444';
                const w = d.axis === 'x' ? 2.2 : 0.8;
                const h = d.axis === 'z' ? 2.2 : 0.8;
                return (
                  <rect
                    key={d.id}
                    x={d.x - w / 2}
                    y={d.z - h / 2}
                    width={w}
                    height={h}
                    fill={color}
                    stroke="#04080c"
                    strokeWidth="0.2"
                  />
                );
              })}

              {/* Nearby Puzzles / Merchants / Survivors in Visited Rooms */}
              {PUZZLES.filter(
                (p) =>
                  p.floor === fl &&
                  visitedSet.has(p.roomId) &&
                  !snapshot.solvedPuzzles.includes(p.id) &&
                  Math.abs(p.x - snapshot.playerX) < MINI_HALF &&
                  Math.abs(p.z - snapshot.playerZ) < MINI_HALF
              ).map((p) => (
                <polygon
                  key={p.id}
                  points={`${p.x},${p.z - 0.9} ${p.x + 0.9},${p.z} ${p.x},${p.z + 0.9} ${p.x - 0.9},${p.z}`}
                  fill="#f59e0b"
                  stroke="#04080c"
                  strokeWidth="0.2"
                />
              ))}

              {MERCHANTS.filter(
                (m) =>
                  m.floor === fl &&
                  visitedSet.has(m.roomId) &&
                  Math.abs(m.x - snapshot.playerX) < MINI_HALF &&
                  Math.abs(m.z - snapshot.playerZ) < MINI_HALF
              ).map((m) => (
                <circle key={m.id} cx={m.x} cy={m.z} r="0.85" fill="#d97706" stroke="#fef3c7" strokeWidth="0.2" />
              ))}

              {SURVIVORS.filter(
                (s) =>
                  s.floor === fl &&
                  visitedSet.has(s.roomId) &&
                  !talkedSet.has(s.id) &&
                  Math.abs(s.x - snapshot.playerX) < MINI_HALF &&
                  Math.abs(s.z - snapshot.playerZ) < MINI_HALF
              ).map((s) => (
                <circle key={s.id} cx={s.x} cy={s.z} r="0.85" fill="#10b981" stroke="#04080c" strokeWidth="0.2" />
              ))}

              {/* Active Navigation Route Path ("Show Me the Way") */}
              {activeRoute && activeRoute.points.length >= 2 && (() => {
                const segs: string[] = [];
                let curPts: string[] = [];
                for (let i = 0; i < activeRoute.points.length; i++) {
                  const pt = activeRoute.points[i];
                  if (pt.floor === fl) {
                    curPts.push(`${pt.x},${pt.z}`);
                  } else {
                    if (curPts.length >= 2) segs.push(curPts.join(' '));
                    curPts = [];
                  }
                }
                if (curPts.length >= 2) segs.push(curPts.join(' '));

                // Next directional target point on current floor for edge indicator
                const nextPt =
                  activeRoute.points.find((pt, idx) => idx > 0 && pt.floor === fl) ??
                  activeRoute.points[1] ??
                  activeRoute.points[0];
                const dx = nextPt.x - snapshot.playerX;
                const dz = nextPt.z - snapshot.playerZ;
                const dist = Math.hypot(dx, dz);
                const maxEdge = MINI_HALF - 2.2;
                const edgeClamped = dist > maxEdge;
                const ex = snapshot.playerX + (dx / (dist || 1)) * maxEdge;
                const ez = snapshot.playerZ + (dz / (dist || 1)) * maxEdge;
                const edgeDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;

                return (
                  <g>
                    {segs.map((pts, idx) => (
                      <React.Fragment key={idx}>
                        <polyline
                          points={pts}
                          fill="none"
                          stroke="#042f2e"
                          strokeWidth="1.55"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={pts}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="0.88"
                          strokeDasharray="1.6 1.0"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </React.Fragment>
                    ))}
                    {edgeClamped && (
                      <g transform={`translate(${ex}, ${ez}) rotate(${edgeDeg})`}>
                        <polygon points="0,-1.8 1.25,1.1 0,0.45 -1.25,1.1" fill="#22d3ee" stroke="#042f2e" strokeWidth="0.28" />
                      </g>
                    )}
                  </g>
                );
              })()}

              {/* Waypoint Pointer Marker if inside/near viewport on current floor */}
              {snapshot.mapWaypoint && snapshot.mapWaypoint.floor === fl && (
                <g transform={`translate(${snapshot.mapWaypoint.x}, ${snapshot.mapWaypoint.z})`}>
                  <circle r="1.9" fill="rgba(34, 211, 238, 0.22)" stroke="#22d3ee" strokeWidth="0.32" />
                  <polygon points="0,-1.45 1.15,0 0,1.45 -1.15,0" fill="#22d3ee" stroke="#042f2e" strokeWidth="0.28" />
                  <circle r="0.38" fill="#ecfeff" />
                </g>
              )}

              {/* Player Heading Cone & Marker */}
              <g transform={`translate(${snapshot.playerX}, ${snapshot.playerZ}) rotate(${playerDeg})`}>
                <polygon
                  points="0,0 -4.4,-8.8 4.4,-8.8"
                  fill={snapshot.flashlightOn ? 'rgba(253, 224, 71, 0.16)' : 'rgba(52, 211, 153, 0.12)'}
                />
                <polygon
                  points="0,-2.2 1.25,1.0 0,0.35 -1.25,1.0"
                  fill="#34d399"
                  stroke="#022c22"
                  strokeWidth="0.24"
                />
              </g>
            </svg>

            <div className="pointer-events-none absolute top-0.5 left-1/2 -translate-x-1/2 bg-[#04080c]/85 px-0.5 font-mono-tech text-[7px] font-bold text-emerald-400">
              N
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-emerald-500/20 bg-[#091118] px-1.5 py-0.5 font-mono-tech text-[8px] tracking-wider">
            {snapshot.mapWaypoint && activeRoute ? (
              <>
                <span className="flex min-w-0 items-center gap-0.5 text-cyan-300">
                  <MapPin className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">
                    {activeRoute.nextFloorTarget && activeRoute.nextFloorTarget !== snapshot.currentFloor
                      ? `GO ${activeRoute.nextFloorTarget}`
                      : 'PIN'}
                  </span>
                </span>
                <span className="ml-1 shrink-0 font-bold text-cyan-200 tabular-nums">
                  {Math.round(activeRoute.distanceMeters)}m
                </span>
              </>
            ) : (
              <span className="truncate text-zinc-500">MAP [{mapKeyLabel}]</span>
            )}
          </div>
        </div>
      </div>

      {/* Urgent Bite Grapple Warning + Toast / Contextual Interaction Prompt */}
      <div className="relative z-10 flex flex-col items-center gap-2.5">
        {snapshot.grappleActive && (
          <div className="border-2 border-red-500 bg-[#1a0406]/95 px-6 py-3 text-center shadow-2xl">
            <div className="flex items-center justify-center gap-2 font-mono-tech text-xs font-bold tracking-[0.22em] text-red-400 uppercase">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              WARNING · BITE GRAPPLE ({snapshot.grappleEnemyName ?? 'INFECTED'})
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-1 font-mono-tech text-sm font-extrabold tracking-widest text-white uppercase">
              PRESS LEFT MOUSE BUTTON TO PUSH
            </div>
          </div>
        )}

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

      {/* Bottom Row: Keys & Medical (Bottom-Left) + Ammo & Weapon Readout (Bottom-Right) */}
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

        {/* Compact Bottom-Right Ammo & Weapon Readout */}
        <div className="min-w-[116px] border border-zinc-700/80 bg-[#070b0f]/92 px-2.5 py-1.5 shadow-lg">
          <div className="flex items-center justify-between gap-2 font-mono-tech text-[9px] tracking-wider uppercase">
            <span className="flex items-center gap-1 font-bold text-zinc-300">
              <Crosshair className="h-2.5 w-2.5 text-emerald-400" />
              {weaponMeta.name}
            </span>
            {snapshot.reloading ? (
              <span className="font-bold text-amber-300">RELOAD</span>
            ) : weaponMeta.isFirearm && weaponMeta.mag === 0 ? (
              <span className="font-bold text-red-400">EMPTY</span>
            ) : weaponMeta.isFirearm && weaponMeta.mag < weaponMeta.maxMag && weaponMeta.reserve > 0 ? (
              <span className="font-bold text-amber-300">[{reloadKeyLabel}]</span>
            ) : null}
          </div>

          {weaponMeta.isFirearm ? (
            <>
              <div className="mt-1 flex items-baseline justify-end gap-1 font-mono-tech tabular-nums">
                <span
                  className={`text-xl leading-none font-extrabold ${
                    weaponMeta.mag === 0
                      ? 'text-red-400'
                      : weaponMeta.mag <= Math.max(1, Math.floor(weaponMeta.maxMag * 0.25))
                        ? 'text-amber-300'
                        : 'text-zinc-50'
                  }`}
                >
                  {weaponMeta.mag}
                </span>
                <span className="text-[11px] font-semibold text-zinc-400">/ {weaponMeta.reserve}</span>
              </div>

              <div className="mt-1 h-[2px] w-full overflow-hidden bg-zinc-800">
                <div
                  className={`h-full ${
                    weaponMeta.mag === 0
                      ? 'bg-red-500'
                      : weaponMeta.mag <= Math.max(1, Math.floor(weaponMeta.maxMag * 0.25))
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, (weaponMeta.mag / Math.max(1, weaponMeta.maxMag)) * 100)}%` }}
                />
              </div>
            </>
          ) : (
            <div className="mt-1 flex items-baseline justify-end font-mono-tech tabular-nums">
              <span className="text-base leading-none font-bold text-zinc-100">
                {eq === 'grenade' || eq === 'molotov' ? `×${weaponMeta.count}` : eq === 'knife' ? 'READY' : '--'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
