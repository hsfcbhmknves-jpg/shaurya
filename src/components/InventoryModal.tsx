import React, { useMemo, useState } from 'react';
import {
  Coins,
  Crosshair,
  FileText,
  Flame,
  HeartPulse,
  KeyRound,
  Package,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { ITEMS } from '../game/mapData';
import { FirearmId, GameHudSnapshot, KeyId, WeaponId } from '../game/types';

interface InventoryModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
  onEquipWeapon: (weapon: WeaponId) => void;
  onReloadWeapon: () => void;
  onUseHeal: (kind: 'herb' | 'spray') => void;
  onCombineHerbs: () => void;
}

type Selection =
  | { kind: 'weapon'; id: WeaponId }
  | { kind: 'medical'; id: 'herb' | 'spray' }
  | { kind: 'key'; id: KeyId }
  | { kind: 'note'; id: string };

interface WeaponMeta {
  id: WeaponId;
  hotkey: string;
  name: string;
  category: string;
  damage: string;
  range: string;
  description: string;
}

const WEAPON_META: Record<WeaponId, WeaponMeta> = {
  knife: {
    id: 'knife',
    hotkey: '1',
    name: 'S.T.A.R.S. Combat Knife',
    category: 'Tactical Blade',
    damage: '28 DMG · 13 STM',
    range: '2.25m Close',
    description:
      'Razor-edged survival blade recovered from the West Study. Silent, reliable, and deadly against Crawlers without wasting scarce rounds.',
  },
  pistol: {
    id: 'pistol',
    hotkey: '2',
    name: '9mm Tactical Handgun',
    category: 'Semi-Auto Sidearm',
    damage: '22–29 DMG (×2.25 Headshot)',
    range: '26m Medium',
    description:
      'Precision 9mm sidearm. Hold [RMB / F] to steady aim for lethal critical headshots and upgrade firepower at Merchant carts.',
  },
  shotgun: {
    id: 'shotgun',
    hotkey: '3',
    name: '12G Pump Shotgun',
    category: 'Close-Range Heavy',
    damage: '96 DMG (6-Pellet Spread)',
    range: '16m Short-Mid',
    description:
      'Devastating pump-action scattergun from the Watchman Armory. Ideal for halting Brutes and aggressive boss specimens.',
  },
  revolver: {
    id: 'revolver',
    hotkey: '4',
    name: '.357 Magnum Revolver',
    category: 'Heavy Hand Cannon',
    damage: '78 DMG (×2.35 Headshot)',
    range: '32m Medium-Long',
    description:
      'High-caliber six-shooter locked inside Castle 2F Royal Armory. Punches straight through heavy bone armor with extreme stopping power.',
  },
  sniper: {
    id: 'sniper',
    hotkey: '5',
    name: 'Bolt-Action Sniper Rifle',
    category: 'Long-Range Precision',
    damage: '108 DMG (×2.65 Headshot)',
    range: '64m Optical 24° Zoom',
    description:
      'Scoped 7.62mm bolt-action rifle stored in Castle 3F Bell Reliquary. Hold [RMB / F] to engage optical zoom for devastating headshots.',
  },
  grenade: {
    id: 'grenade',
    hotkey: '6',
    name: 'M67 Frag Grenade',
    category: 'High-Explosive Throwable',
    damage: 'Up to 170 AoE DMG',
    range: '5.0m Blast Radius',
    description:
      '1.6-second fuse fragmentation charge. Clears clusters of infected and shatters armored bosses. Keep clear of the blast.',
  },
  molotov: {
    id: 'molotov',
    hotkey: '7',
    name: 'Molotov Cocktail',
    category: 'Incendiary Throwable',
    damage: '16 DMG / 0.4s Burn Pool',
    range: '2.65m Fire Zone',
    description:
      'Shatters on impact, igniting a 5-second chemical fire pool that continuously scorches creatures passing through.',
  },
};

const KEY_ORDER: KeyId[] = [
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
  'harbor_key',
  'sewer_valve_key',
  'freight_key',
  'dam_keycard',
  'cable_car_token',
  'catacomb_key',
  'monastery_crest',
  'metro_pass',
  'carnival_ticket',
  'lighthouse_key',
  'ubcs_override',
  'clocktower_gear',
  'nest_level1',
  'nest_omega_key',
  'master_evac_cipher',
];

const KEY_META: Record<KeyId, { name: string; usage: string; location: string }> = {
  armor_key: {
    name: 'Armor Key',
    usage: 'Unlocks the 1F Manor Guardroom.',
    location: 'Found in 1F East Corridor',
  },
  helmet_key: {
    name: 'Helmet Key',
    usage: 'Unlocks the 2F Manor East Wing corridor.',
    location: 'Found inside 1F Guardroom',
  },
  garden_key: {
    name: 'Garden Key',
    usage: 'Unlocks the East Botanical Garden iron gate.',
    location: 'Reward from 2F Library Clock Mechanism',
  },
  crest_key: {
    name: 'Crest Key',
    usage: 'Unlocks the 1F North Gallery leading to B1 Sub-Level.',
    location: 'Found inside 2F Master Suite',
  },
  shed_key: {
    name: "Watchman's Shed Key",
    usage: "Unlocks the Watchman's Armory (12G Shotgun).",
    location: "Found in Caretaker's House 2F Attic",
  },
  tower_passcard: {
    name: 'Tower Passcard',
    usage: 'Grants entry to the 5F Bio-Research Tower.',
    location: 'Guarded by B1 Morgue Boss "Morpheus"',
  },
  power_fuse: {
    name: 'Heavy Power Fuse',
    usage: 'Restores Tower 2F Power Grid to unlock 3F & 4F.',
    location: 'Guarded by Chapel Boss "Executioner"',
  },
  castle_key: {
    name: 'Castle Gate Key',
    usage: 'Unlocks the North Overlook Iron Portcullis into Ashwood Castle.',
    location: 'Guarded by Frozen Mill Boss "Mill Goliath"',
  },
  spire_key: {
    name: 'Upper Spire Key',
    usage: 'Unlocks Castle 3F Bell Reliquary & Sniper Alcove.',
    location: 'Guarded by Castle B2 Boss "Duke Malakor"',
  },
  castle_sigil: {
    name: 'Crimson Castle Sigil',
    usage: 'Required alongside Miranda Crest & Master Evac Cipher to unseal Tower 5F.',
    location: 'Guarded by Castle 4F Boss "Countess Vera"',
  },
  villa_key: {
    name: 'Crimson Villa Key',
    usage: "Unlocks Tall Lady Seraphina's Manor Courtyard.",
    location: 'Hidden inside Secret Chimney Basement beneath Ruined House #2',
  },
  rpd_badge: {
    name: 'S.T.A.R.S. USB Badge',
    usage: 'Unlocks the R.P.D. S.T.A.R.S. Armory & Basement Shutter.',
    location: "Guarded by Tall Lady Seraphina in Villa B1 Wine Cellar",
  },
  station_key: {
    name: 'Master Station Key',
    usage: 'Unlocks the Raccoon Central Train Station & Fungal Sanctum.',
    location: 'Recovered inside St. Jude Hospital 2F Surgical ICU',
  },
  miranda_crest: {
    name: "Mother Miranda's Crest",
    usage: 'Required with Castle Sigil & Master Evac Cipher to open Tower 5F Helipad.',
    location: 'Guarded by Mother Miranda in the Fungal Sanctum',
  },
  vault_keycard: {
    name: '4F Vault Keycard',
    usage: 'Unlocks the Tower 4F Bio-Reactor Control Room.',
    location: 'Reward from 3F Three Beasts Crest Shrine',
  },
  rooftop_key: {
    name: '5F Rooftop Clearance',
    usage: 'Calibrates the 5F Helipad Bio-Reactor Seal.',
    location: 'Reward from 4F Reactor Valve Calibration',
  },
  harbor_key: {
    name: 'Timber Harbor Gate Key',
    usage: 'Unlocks the Boathouse & Quarry Rim trail beyond Timber Harbor.',
    location: 'Recovered along the Timber Harbor boardwalk',
  },
  sewer_valve_key: {
    name: 'Sewer Drainage Key',
    usage: 'Unlocks the R.P.D. Basement Drainage Tunnel into Sub-City Sewers.',
    location: 'Reward from Flooded Quarry Mine Detonator Puzzle',
  },
  freight_key: {
    name: 'East Freight Depot Key',
    usage: 'Unlocks the East Rail Freight Yard & Cryo-Containment Annex.',
    location: "Reward from Stag's Head Diner Jukebox Relay",
  },
  dam_keycard: {
    name: 'Hydro-Dam Control Keycard',
    usage: 'Unlocks the Hydro-Dam Control Room above Turbine Vault B1.',
    location: 'Reward from Sawmill Breaker Bus in West Gorge',
  },
  cable_car_token: {
    name: 'Alpine Cable-Car Token',
    usage: 'Unlocks the Summit Observatory Gondola Airlock on 2F.',
    location: 'Guarded by Hydro-Mutant Gorgon in Dam Turbine B1',
  },
  catacomb_key: {
    name: 'Ancient North Catacomb Key',
    usage: 'Unlocks Castle North Causeway Gate to Spencer North Conservatory & Monastery.',
    location: 'Guarded by Frost Colossus Boreas in 2F Summit Observatory',
  },
  monastery_crest: {
    name: 'Monastery Sacred Crest',
    usage: 'Unlocks the Crypt Iron Portcullis & Ice Mausoleum Brass Door.',
    location: 'Reward from Basilica Pipe Organ in Monastery Nave',
  },
  metro_pass: {
    name: 'Raccoon Metro Master Pass',
    usage: 'Unlocks Raccoon Metro Concourse B1 beneath Clocktower Plaza.',
    location: 'Guarded by Ashwood Inquisitor in Catacomb B1',
  },
  carnival_ticket: {
    name: 'Pale Mirrors Pass',
    usage: 'Unlocks the Hall of Pale Mirrors turnstile in the Winter Carnival.',
    location: 'Reward from Carnival Token Machine on the Midway',
  },
  lighthouse_key: {
    name: 'Lighthouse Beacon Key',
    usage: 'Unlocks the Cape Stone Lighthouse Brass Doors.',
    location: 'Reward from Saltwater Cannery Conveyor Lock',
  },
  ubcs_override: {
    name: 'U.B.C.S. Depot Override Key',
    usage: 'Unlocks the U.B.C.S. Command Depot Armory on Downtown Boulevard.',
    location: 'Guarded by Lighthouse Warden Apex in 3F Beacon',
  },
  clocktower_gear: {
    name: 'St. Michael Belfry Gear',
    usage: 'Unlocks Clocktower 2F Pendulum Door up toward the 3F Belfry.',
    location: 'Reward from St. Michael Gear Plinth on Clocktower 1F',
  },
  nest_level1: {
    name: 'NEST Level-1 Security Card',
    usage: 'Unlocks the Umbrella Dead-Factory Hatch & NEST Sub-Tunnel Gate.',
    location: 'Guarded by Nemesis Stage 2 in Clocktower 3F Belfry',
  },
  nest_omega_key: {
    name: 'NEST Omega B2 Key',
    usage: 'Unlocks the NEST Omega Sub-Level B2 Blast Lock.',
    location: 'Reward from NEST B1 G-Virus Gene Decoder',
  },
  master_evac_cipher: {
    name: 'Master Evacuation Cipher',
    usage: 'Final Act-III clearance needed alongside Castle Sigil & Miranda Crest for Tower 5F.',
    location: 'Guarded by William Birkin G-4 & Terminal in NEST B2',
  },
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  snapshot,
  onClose,
  onEquipWeapon,
  onReloadWeapon,
  onUseHeal,
  onCombineHerbs,
}) => {
  const [tab, setTab] = useState<'gear' | 'files'>('gear');
  const [selection, setSelection] = useState<Selection>({
    kind: 'weapon',
    id: snapshot.equippedWeapon ?? 'knife',
  });

  const ownedWeaponsSet = useMemo(() => new Set(snapshot.ownedWeapons), [snapshot.ownedWeapons]);
  const ownedKeysSet = useMemo(() => new Set(snapshot.keysOwned), [snapshot.keysOwned]);
  const collectedSet = useMemo(() => new Set(snapshot.collectedItems), [snapshot.collectedItems]);

  const allNotes = useMemo(() => ITEMS.filter((i) => i.type === 'note'), []);
  const collectedNotes = useMemo(
    () => allNotes.filter((n) => collectedSet.has(n.id)),
    [allNotes, collectedSet]
  );

  const hpPct = Math.max(0, Math.min(100, Math.round((snapshot.hp / snapshot.maxHp) * 100)));
  const hpColor =
    hpPct > 60 ? 'text-emerald-400' : hpPct > 28 ? 'text-amber-400' : 'text-red-400';

  const getWeaponAmmoText = (id: WeaponId): string => {
    if (id === 'knife') return 'MELEE';
    if (id === 'pistol') return `${snapshot.pistolMag} / ${snapshot.pistolReserve}`;
    if (id === 'shotgun') return `${snapshot.shotgunMag} / ${snapshot.shotgunReserve}`;
    if (id === 'revolver') return `${snapshot.revolverMag} / ${snapshot.revolverReserve}`;
    if (id === 'sniper') return `${snapshot.sniperMag} / ${snapshot.sniperReserve}`;
    if (id === 'grenade') return `×${snapshot.grenadesCount}`;
    return `×${snapshot.molotovsCount}`;
  };

  const renderInspector = () => {
    if (selection.kind === 'weapon') {
      const meta = WEAPON_META[selection.id];
      const owned = ownedWeaponsSet.has(selection.id);
      const isEquipped = snapshot.equippedWeapon === selection.id;
      const canReload =
        owned &&
        ((selection.id === 'pistol' &&
          snapshot.pistolMag < snapshot.pistolMaxMag &&
          snapshot.pistolReserve > 0) ||
          (selection.id === 'shotgun' &&
            snapshot.shotgunMag < snapshot.shotgunMaxMag &&
            snapshot.shotgunReserve > 0) ||
          (selection.id === 'revolver' &&
            snapshot.revolverMag < snapshot.revolverMaxMag &&
            snapshot.revolverReserve > 0) ||
          (selection.id === 'sniper' &&
            snapshot.sniperMag < snapshot.sniperMaxMag &&
            snapshot.sniperReserve > 0));
      const noAmmoThrowable =
        (selection.id === 'grenade' && snapshot.grenadesCount <= 0) ||
        (selection.id === 'molotov' && snapshot.molotovsCount <= 0);
      const isFirearm =
        selection.id === 'pistol' ||
        selection.id === 'shotgun' ||
        selection.id === 'revolver' ||
        selection.id === 'sniper';
      const upg = isFirearm ? snapshot.upgrades[selection.id as FirearmId] : null;

      return (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-amber-400 uppercase">
              {meta.category} · Slot [{meta.hotkey}]
            </div>
            <h3 className="mt-1 text-lg font-bold tracking-wide text-zinc-100">
              {owned ? meta.name : 'Unacquired Weapon Slot'}
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-2 border-y border-zinc-800 py-3 font-mono-tech text-[11px]">
              <div>
                <div className="text-[9px] text-zinc-500 uppercase">Output</div>
                <div className="mt-0.5 text-zinc-200">{owned ? meta.damage : '---'}</div>
              </div>
              <div>
                <div className="text-[9px] text-zinc-500 uppercase">Range / Ammo</div>
                <div className="mt-0.5 text-emerald-300 tabular-nums">
                  {owned ? `${meta.range} · ${getWeaponAmmoText(selection.id)}` : '---'}
                </div>
              </div>
            </div>

            {owned && upg && (
              <div className="mt-3 grid grid-cols-3 gap-1.5 border border-zinc-800 bg-[#080c12] p-2 font-mono-tech text-[10px] text-zinc-400 tabular-nums">
                <div>PWR: Lv.{upg.firepower}</div>
                <div>CAP: Lv.{upg.capacity}</div>
                <div>RLD: Lv.{upg.reload}</div>
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-zinc-300">
              {owned
                ? meta.description
                : 'Search Ashwood Manor, the Watchman Armory, Ashwood Castle, and the Bio-Research Tower to locate this weapon.'}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            {owned && (
              <button
                type="button"
                disabled={isEquipped || noAmmoThrowable}
                onClick={() => onEquipWeapon(selection.id)}
                className="flex cursor-pointer items-center justify-center gap-2 border border-amber-500/60 bg-amber-950/50 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-amber-200 uppercase hover:bg-amber-900/60 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/60 disabled:text-zinc-500"
              >
                <Swords className="h-3.5 w-3.5" />
                {isEquipped ? 'Currently Equipped' : noAmmoThrowable ? 'Out of Munitions' : 'Equip Weapon'}
              </button>
            )}
            {canReload && (
              <button
                type="button"
                onClick={() => {
                  if (!isEquipped) onEquipWeapon(selection.id);
                  onReloadWeapon();
                }}
                className="flex cursor-pointer items-center justify-center gap-2 border border-emerald-500/60 bg-emerald-950/50 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-emerald-200 uppercase hover:bg-emerald-900/60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reload Magazine
              </button>
            )}
          </div>
        </div>
      );
    }

    if (selection.kind === 'medical') {
      const isHerb = selection.id === 'herb';
      const qty = isHerb ? snapshot.herbsCount : snapshot.spraysCount;
      const canHeal = qty > 0 && snapshot.hp < snapshot.maxHp;
      const canCombine = isHerb && snapshot.herbsCount >= 2;

      return (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
              Medical Supply · ×{qty}
            </div>
            <h3 className="mt-1 text-lg font-bold tracking-wide text-zinc-100">
              {isHerb ? 'Green Herb' : 'First Aid Spray'}
            </h3>
            <div className="mt-4 border-y border-zinc-800 py-3 font-mono-tech text-[11px] text-emerald-300">
              {isHerb ? 'Restores +45 Vitality (Combine 2 → Full-Restore Pack)' : 'Restores 100% Full Vitality'}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-zinc-300">
              {isHerb
                ? 'Native medicinal flora grown in the Ashwood Conservatory. Can be applied immediately or combined with a second Green Herb into a concentrated First Aid Pack.'
                : 'Aerosolized emergency hemostatic compound. Immediately stabilizes critical trauma and restores full vitality.'}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              disabled={!canHeal}
              onClick={() => onUseHeal(selection.id)}
              className="flex cursor-pointer items-center justify-center gap-2 border border-emerald-500/60 bg-emerald-950/50 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-emerald-200 uppercase hover:bg-emerald-900/60 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/60 disabled:text-zinc-500"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              {snapshot.hp >= snapshot.maxHp ? 'Vitality Full' : qty <= 0 ? 'None In Case' : 'Use Medical Item'}
            </button>

            {isHerb && (
              <button
                type="button"
                disabled={!canCombine}
                onClick={onCombineHerbs}
                className="flex cursor-pointer items-center justify-center gap-2 border border-teal-500/50 bg-teal-950/50 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-teal-200 uppercase hover:bg-teal-900/60 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/60 disabled:text-zinc-500"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Combine 2 Herbs → Full Pack
              </button>
            )}
          </div>
        </div>
      );
    }

    if (selection.kind === 'key') {
      const meta = KEY_META[selection.id];
      const owned = ownedKeysSet.has(selection.id);
      return (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-amber-400 uppercase">
              {owned ? 'Acquired Clearance Item' : 'Unrecovered Clearance Item'}
            </div>
            <h3 className="mt-1 text-lg font-bold tracking-wide text-zinc-100">
              {owned ? meta.name : 'Unknown Key / Passcard'}
            </h3>
            <div className="mt-4 border-y border-zinc-800 py-3 font-mono-tech text-[11px] text-zinc-300">
              {owned ? meta.usage : 'Locked security clearance required to progress deeper into the compound.'}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-zinc-400">
              {owned ? `Origin: ${meta.location}` : 'Hint: Inspect locked doors and read recovered files to locate key items.'}
            </p>
          </div>
          <div className="mt-6 border border-zinc-800 bg-zinc-950/80 px-3 py-2 font-mono-tech text-[10px] text-zinc-500">
            KEY ITEMS ARE AUTOMATICALLY USED AT MATCHING DOORS OR BREAKERS [E].
          </div>
        </div>
      );
    }

    const noteItem = allNotes.find((n) => n.id === selection.id);
    if (!noteItem) return null;
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="font-mono-tech text-[10px] tracking-[0.2em] text-amber-400 uppercase">
            Archived Document
          </div>
          <h3 className="mt-1 text-base font-bold tracking-wide text-zinc-100">
            {noteItem.noteTitle ?? noteItem.name}
          </h3>
          <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto border-t border-zinc-800 pt-3 pr-1 text-xs leading-relaxed text-zinc-300">
            {noteItem.noteBody?.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3 md:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col border border-emerald-500/40 bg-[#06090d] shadow-2xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-[#080d12] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Package className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-emerald-400 uppercase">
                S.T.A.R.S. Tactical Attaché Case
              </div>
              <h2 className="text-sm font-bold tracking-wider text-zinc-100 uppercase">
                Inventory &amp; Field Dossier
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs tabular-nums">
            <div className="flex items-center gap-1.5 border border-amber-500/35 bg-[#110e07] px-3 py-1 text-amber-300">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-bold">{snapshot.lei.toLocaleString()} LEI</span>
            </div>
            <div className="border border-zinc-800 bg-[#05080b] px-3 py-1">
              <span className="text-zinc-500">VITALITY: </span>
              <span className={`font-bold ${hpColor}`}>
                {snapshot.hp}/{snapshot.maxHp}
              </span>
            </div>
            <div className="border border-zinc-800 bg-[#05080b] px-3 py-1">
              <span className="text-zinc-500">STAMINA: </span>
              <span className="font-bold text-sky-300">
                {snapshot.stamina}/{snapshot.maxStamina}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 hover:border-emerald-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              CLOSE [I / ESC]
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 bg-[#070b10] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('gear')}
            className={`flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 font-mono-tech text-xs font-bold tracking-wider uppercase ${
              tab === 'gear'
                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Arsenal, Meds &amp; Keys
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('files');
              if (collectedNotes.length > 0) {
                setSelection({ kind: 'note', id: collectedNotes[0].id });
              }
            }}
            className={`flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 font-mono-tech text-xs font-bold tracking-wider uppercase ${
              tab === 'files'
                ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Recovered Files ({collectedNotes.length}/{allNotes.length})
          </button>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left Grid */}
          <div className="space-y-5 border-b border-zinc-800 p-5 md:col-span-7 md:border-r md:border-b-0">
            {tab === 'gear' ? (
              <>
                {/* Weapons & Throwables */}
                <div>
                  <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                    <span>Weapons &amp; Ordnance</span>
                    <span className="text-emerald-400 tabular-nums">
                      {snapshot.ownedWeapons.length} / 7 Acquired
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {(
                      ['knife', 'pistol', 'shotgun', 'revolver', 'sniper', 'grenade', 'molotov'] as WeaponId[]
                    ).map((wId) => {
                      const meta = WEAPON_META[wId];
                      const owned = ownedWeaponsSet.has(wId);
                      const equipped = snapshot.equippedWeapon === wId;
                      const selected = selection.kind === 'weapon' && selection.id === wId;
                      return (
                        <button
                          key={wId}
                          type="button"
                          onClick={() => setSelection({ kind: 'weapon', id: wId })}
                          className={`flex cursor-pointer flex-col items-start justify-between border p-2.5 text-left transition-colors ${
                            selected
                              ? 'border-amber-400 bg-amber-950/35'
                              : owned
                                ? 'border-zinc-700 bg-[#0b1016] hover:border-zinc-500'
                                : 'border-zinc-900 bg-[#06080b] opacity-55 hover:border-zinc-800'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between font-mono-tech text-[10px]">
                            <span className="text-zinc-500">[{meta.hotkey}]</span>
                            {equipped && (
                              <span className="border border-emerald-500/50 bg-emerald-950/70 px-1 text-[9px] text-emerald-300">
                                EQUIPPED
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                            {wId === 'molotov' ? (
                              <Flame className="h-3.5 w-3.5 text-orange-400" />
                            ) : (
                              <Crosshair className="h-3.5 w-3.5 text-zinc-400" />
                            )}
                            <span className="truncate">
                              {owned ? meta.name.split(' ').slice(-1)[0] : 'LOCKED'}
                            </span>
                          </div>
                          <div className="mt-1 font-mono-tech text-[10px] text-emerald-400 tabular-nums">
                            {owned ? getWeaponAmmoText(wId) : 'Not Found'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Medical Supplies */}
                <div>
                  <div className="mb-2 font-mono-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                    Medical Supplies
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelection({ kind: 'medical', id: 'herb' })}
                      className={`flex cursor-pointer items-center justify-between border p-3 text-left ${
                        selection.kind === 'medical' && selection.id === 'herb'
                          ? 'border-emerald-400 bg-emerald-950/35'
                          : 'border-zinc-700 bg-[#0b1016] hover:border-zinc-500'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <HeartPulse className="h-4 w-4 text-emerald-400" />
                        <div>
                          <div className="text-xs font-bold text-zinc-100">Green Herb</div>
                          <div className="font-mono-tech text-[10px] text-zinc-400">+45 HP · Combine ×2</div>
                        </div>
                      </div>
                      <span className="font-mono-tech text-sm font-bold text-emerald-300 tabular-nums">
                        ×{snapshot.herbsCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelection({ kind: 'medical', id: 'spray' })}
                      className={`flex cursor-pointer items-center justify-between border p-3 text-left ${
                        selection.kind === 'medical' && selection.id === 'spray'
                          ? 'border-teal-400 bg-teal-950/35'
                          : 'border-zinc-700 bg-[#0b1016] hover:border-zinc-500'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <HeartPulse className="h-4 w-4 text-teal-300" />
                        <div>
                          <div className="text-xs font-bold text-zinc-100">First Aid Spray</div>
                          <div className="font-mono-tech text-[10px] text-zinc-400">Full Restore</div>
                        </div>
                      </div>
                      <span className="font-mono-tech text-sm font-bold text-teal-300 tabular-nums">
                        ×{snapshot.spraysCount}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Key Items & Clearance */}
                <div>
                  <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                    <span>Key Items &amp; Clearance</span>
                    <span className="text-amber-400 tabular-nums">
                      {snapshot.keysOwned.length} / {KEY_ORDER.length} Recovered
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {KEY_ORDER.map((kId) => {
                      const owned = ownedKeysSet.has(kId);
                      const selected = selection.kind === 'key' && selection.id === kId;
                      return (
                        <button
                          key={kId}
                          type="button"
                          onClick={() => setSelection({ kind: 'key', id: kId })}
                          className={`flex cursor-pointer items-center gap-1.5 border px-2.5 py-2 text-left font-mono-tech text-[10px] ${
                            selected
                              ? 'border-amber-400 bg-amber-950/40 text-amber-200'
                              : owned
                                ? 'border-amber-500/40 bg-[#0e1217] text-amber-300 hover:border-amber-400'
                                : 'border-zinc-900 bg-[#06080b] text-zinc-600'
                          }`}
                        >
                          <KeyRound className="h-3 w-3 shrink-0" />
                          <span className="truncate">{owned ? KEY_META[kId].name : '---'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div>
                <div className="mb-3 font-mono-tech text-[10px] tracking-[0.2em] text-amber-400 uppercase">
                  Collected Field Notes &amp; Logs
                </div>
                {collectedNotes.length === 0 ? (
                  <div className="border border-zinc-800 bg-[#080c11] p-6 text-center text-xs text-zinc-400">
                    No files collected yet. Search desks and tables to recover cipher clues and incident logs.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {collectedNotes.map((note) => {
                      const selected = selection.kind === 'note' && selection.id === note.id;
                      return (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => setSelection({ kind: 'note', id: note.id })}
                          className={`flex w-full cursor-pointer items-center justify-between border p-3 text-left ${
                            selected
                              ? 'border-amber-400 bg-amber-950/35'
                              : 'border-zinc-800 bg-[#0a0f14] hover:border-zinc-600'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold text-zinc-100">{note.name}</div>
                            <div className="mt-0.5 text-[11px] text-zinc-400">{note.description}</div>
                          </div>
                          <FileText className="h-4 w-4 shrink-0 text-amber-400" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Inspector Pane */}
          <div className="bg-[#05080b] p-5 md:col-span-5">{renderInspector()}</div>
        </div>
      </div>
    </div>
  );
};
