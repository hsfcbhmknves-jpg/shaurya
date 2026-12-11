export type FloorId = '5F' | '4F' | '3F' | '2F' | '1F' | 'B1';

export type RoomId =
  // Building 1: Ashwood Manor (1F, 2F, B1)
  | 'main_foyer'
  | 'west_study'
  | 'east_banquet'
  | 'east_corridor'
  | 'guardroom'
  | 'north_storeroom'
  | 'art_gallery'
  | '2f_balcony'
  | '2f_library'
  | '2f_infirmary'
  | '2f_east_hall'
  | '2f_master_suite'
  | 'b1_stairwell'
  | 'b1_morgue'
  | 'b1_bio_lab'
  // Building 3: West Greenhouse Conservatory (1F)
  | 'greenhouse'
  // Outside Snowy Botanical Grounds & Ashwood Village (1F)
  | 'garden_west'
  | 'garden_plaza'
  | 'garden_graveyard'
  | 'garden_east'
  | 'village_trail'
  | 'snow_village_square'
  | 'frozen_mill'
  | 'frozen_overlook'
  // Building 4: Caretaker's House (1F & 2F Attic)
  | 'cottage_1f'
  | 'cottage_2f'
  // Building 5: Watchman's Armory Shed (1F)
  | 'armory_shed'
  // Building 6: Old Ashwood Chapel (1F)
  | 'chapel_nave'
  // Building 2: 5-Floor Bio-Research Tower (1F..5F)
  | 'tower_1f_lobby'
  | 'tower_2f_breaker'
  | 'tower_3f_archive'
  | 'tower_4f_reactor'
  | 'tower_5f_helipad'
  | 'tower_stairwell';

export type KeyId =
  | 'armor_key'
  | 'helmet_key'
  | 'garden_key'
  | 'crest_key'
  | 'shed_key'
  | 'tower_passcard'
  | 'power_fuse'
  | 'vault_keycard'
  | 'rooftop_key';

export type WeaponId = 'fists' | 'knife' | 'pistol' | 'shotgun' | 'grenade' | 'molotov';

export type PuzzleId =
  | 'clock_puzzle'
  | 'radio_relay_puzzle'
  | 'crest_dial_puzzle'
  | 'reactor_valve_puzzle';

export type ItemType =
  | 'key'
  | 'weapon'
  | 'ammo'
  | 'shotgun_ammo'
  | 'grenade'
  | 'molotov'
  | 'green_herb'
  | 'first_aid'
  | 'note';

export type MonsterKind = 'zombie' | 'crimson' | 'crawler' | 'spitter' | 'brute' | 'executioner' | 'tyrant';

export interface WallRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
  isFence?: boolean;
  isLab?: boolean;
  isTower?: boolean;
  isRailing?: boolean;
  isHedge?: boolean;
  isWoodHouse?: boolean;
  isChapel?: boolean;
  isGlass?: boolean;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  floor: FloorId;
  building: 'manor' | 'garden' | 'village' | 'tower' | 'cottage' | 'chapel' | 'greenhouse' | 'armory';
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  floorY: number;
  ceilY: number;
  floorStyle: 'marble' | 'wood' | 'grate' | 'stone' | 'garden';
  isSafeRoom?: boolean;
  isOutdoor?: boolean;
  description: string;
}

export interface DoorDef {
  id: string;
  label: string;
  floor: FloorId;
  x: number;
  z: number;
  y: number;
  axis: 'x' | 'z';
  width: number;
  roomA: RoomId;
  roomB: RoomId;
  requiredKey?: KeyId;
  requiresPower?: boolean;
  lockedByPuzzle?: PuzzleId;
  isExitGate?: boolean;
}

export interface ItemDef {
  id: string;
  roomId: RoomId;
  floor: FloorId;
  type: ItemType;
  name: string;
  description: string;
  x: number;
  z: number;
  keyId?: KeyId;
  weaponId?: 'knife' | 'pistol' | 'shotgun';
  amount?: number;
  noteTitle?: string;
  noteBody?: string[];
}

export interface PuzzleStationDef {
  id: PuzzleId;
  roomId: RoomId;
  floor: FloorId;
  name: string;
  prompt: string;
  x: number;
  z: number;
  y: number;
  rewardKey?: KeyId;
  unlocksDoorId?: string;
}

export interface EnemyDef {
  id: string;
  roomId: RoomId;
  floor: FloorId;
  kind: MonsterKind;
  bossName?: string;
  x: number;
  z: number;
  hp: number;
  speed: number;
  damage: number;
}

export interface PropDef {
  id: string;
  roomId: RoomId;
  floor: FloorId;
  kind:
    | 'staircase'
    | 'cottage_staircase'
    | 'pillar'
    | 'typewriter_desk'
    | 'bookcase'
    | 'armchair'
    | 'banquet_table'
    | 'fireplace'
    | 'crate'
    | 'locker'
    | 'painting'
    | 'pedestal'
    | 'bio_tube'
    | 'terminal'
    | 'helipad_beacon'
    | 'shutter'
    | 'morgue_table'
    | 'blood_pool'
    | 'fountain'
    | 'gravestone'
    | 'mausoleum'
    | 'grandfather_clock'
    | 'breaker_panel'
    | 'puzzle_shrine'
    | 'pew'
    | 'altar'
    | 'planter'
    | 'corpse_guard'
    | 'rescue_truck'
    | 'radio_terminal'
    | 'village_shrine';
  x: number;
  z: number;
  rotY?: number;
  collider?: { halfW: number; halfD: number; height?: number };
}

export interface DoorRuntimeState {
  id: string;
  unlocked: boolean;
  inspected: boolean;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
}

export interface GameHudSnapshot {
  phase: 'title' | 'playing' | 'paused' | 'gameover' | 'victory';
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  exhausted: boolean;
  equippedWeapon: WeaponId;
  ownedWeapons: WeaponId[];
  pistolMag: number;
  pistolMaxMag: number;
  pistolReserve: number;
  shotgunMag: number;
  shotgunMaxMag: number;
  shotgunReserve: number;
  grenadesCount: number;
  molotovsCount: number;
  reloading: boolean;
  aiming: boolean;
  currentRoomId: RoomId;
  currentFloor: FloorId;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  visitedRooms: RoomId[];
  collectedItems: string[];
  keysOwned: KeyId[];
  solvedPuzzles: PuzzleId[];
  towerPowerOn: boolean;
  herbsCount: number;
  spraysCount: number;
  doorsState: Record<string, DoorRuntimeState>;
  activeBoss: BossHudInfo | null;
  kills: number;
  elapsedSeconds: number;
  promptText: string | null;
  toastText: string | null;
  activeNote: { title: string; body: string[] } | null;
  activePuzzle: PuzzleId | null;
  missionTitle: string;
  objectiveText: string;
  muted: boolean;
  pointerLocked: boolean;
  hitConfirm: boolean;
}
