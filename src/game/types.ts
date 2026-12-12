export type FloorId = '5F' | '4F' | '3F' | '2F' | '1F' | 'B1' | 'B2';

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
  // Outside Snowy Botanical Grounds, Pond & Ashwood Village (1F + B1 Secret)
  | 'garden_west'
  | 'garden_plaza'
  | 'garden_graveyard'
  | 'garden_east'
  | 'garden_pond'
  | 'ruined_hamlet_west'
  | 'village_trail'
  | 'snow_village_square'
  | 'village_south_lane'
  | 'abandoned_house_1'
  | 'abandoned_house_2'
  | 'secret_basement'
  | 'frozen_mill'
  | 'frozen_overlook'
  // Building 4: Caretaker's House (1F & 2F Attic)
  | 'cottage_1f'
  | 'cottage_2f'
  // Building 5: Watchman's Armory Shed (1F)
  | 'armory_shed'
  // Building 6: Old Ashwood Chapel (1F)
  | 'chapel_nave'
  // Building 7: Tall Lady's Villa (1F Courtyard/Hall & B1 Wine Cellar)
  | 'tall_lady_courtyard'
  | 'tall_lady_hall'
  | 'tall_lady_cellar'
  // Building 8: Ashwood Castle (B2, B1, 1F, 2F, 3F, 4F — 6 Floors)
  | 'castle_b2_ossuary'
  | 'castle_b1_cellar'
  | 'castle_1f_hall'
  | 'castle_1f_dining'
  | 'castle_2f_study'
  | 'castle_2f_armory'
  | 'castle_3f_reliquary'
  | 'castle_4f_throne'
  | 'castle_stairwell'
  // Building 9: Raccoon City Avenue, R.P.D. (RE2), Hospital, Train Station & Miranda Sanctum
  | 'city_avenue'
  | 'rpd_west_office'
  | 'rpd_main_hall'
  | 'rpd_stars_office'
  | 'rpd_basement'
  | 'hospital_lobby'
  | 'hospital_ward'
  | 'hospital_icu'
  | 'train_station_hall'
  | 'train_platform'
  | 'miranda_sanctum'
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
  | 'castle_key'
  | 'spire_key'
  | 'castle_sigil'
  | 'villa_key'
  | 'rpd_badge'
  | 'station_key'
  | 'miranda_crest'
  | 'vault_keycard'
  | 'rooftop_key';

export type WeaponId =
  | 'knife'
  | 'pistol'
  | 'shotgun'
  | 'revolver'
  | 'sniper'
  | 'grenade'
  | 'molotov';

export type FirearmId = 'pistol' | 'shotgun' | 'revolver' | 'sniper';

export interface FirearmUpgrades {
  firepower: number;
  capacity: number;
  reload: number;
}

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
  | 'revolver_ammo'
  | 'sniper_ammo'
  | 'grenade'
  | 'molotov'
  | 'green_herb'
  | 'first_aid'
  | 'lei'
  | 'note';

export type MonsterKind =
  | 'zombie'
  | 'crimson'
  | 'crawler'
  | 'spitter'
  | 'brute'
  | 'executioner'
  | 'tall_lady'
  | 'ossuary_lord'
  | 'matriarch'
  | 'miranda'
  | 'tyrant';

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
  isCastle?: boolean;
  isGlass?: boolean;
  isRpd?: boolean;
  isHospital?: boolean;
  isStation?: boolean;
  isVilla?: boolean;
  isRuined?: boolean;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  floor: FloorId;
  building:
    | 'manor'
    | 'garden'
    | 'village'
    | 'tower'
    | 'cottage'
    | 'chapel'
    | 'greenhouse'
    | 'armory'
    | 'castle'
    | 'villa'
    | 'city'
    | 'rpd'
    | 'hospital'
    | 'station'
    | 'sanctum';
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  floorY: number;
  ceilY: number;
  floorStyle: 'marble' | 'wood' | 'grate' | 'stone' | 'garden' | 'castle' | 'asphalt' | 'tile';
  isSafeRoom?: boolean;
  isOutdoor?: boolean;
  isDestroyed?: boolean;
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
  tableHeight?: number;
  containerId?: string;
  guardedByBossId?: string;
  keyId?: KeyId;
  weaponId?: 'knife' | 'pistol' | 'shotgun' | 'revolver' | 'sniper';
  amount?: number;
  noteTitle?: string;
  noteBody?: string[];
}

export interface ContainerDef {
  id: string;
  roomId: RoomId;
  floor: FloorId;
  kind: 'cupboard' | 'drawer_chest';
  label: string;
  x: number;
  z: number;
  rotY?: number;
  collider?: { halfW: number; halfD: number; height?: number };
}

export interface MerchantDef {
  id: string;
  name: string;
  subtitle: string;
  roomId: RoomId;
  floor: FloorId;
  x: number;
  z: number;
  rotY?: number;
  greeting: string;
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
    | 'wood_table'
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
    | 'village_shrine'
    | 'throne'
    | 'pond_water'
    | 'wooden_dock'
    | 'chimney_hearth'
    | 'rpd_statue'
    | 'police_car'
    | 'hospital_bed'
    | 'train_car'
    | 'collapsed_roof'
    | 'street_lamp';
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

export interface ShopActiveInfo {
  merchantId: string;
  name: string;
  subtitle: string;
  greeting: string;
}

export type CameraPerspective = 'first_person' | 'third_person';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export type KeyBindingAction =
  | 'moveForward'
  | 'moveBackward'
  | 'moveLeft'
  | 'moveRight'
  | 'sprint'
  | 'aim'
  | 'fire'
  | 'reload'
  | 'interact'
  | 'heal'
  | 'inventory'
  | 'map'
  | 'toggleView';

export interface GameSettings {
  perspective: CameraPerspective;
  fov: number;
  quality: GraphicsQuality;
  brightness: number;
  showWeapon: boolean;
  handWobble: number;
  masterVolume: number;
  muted: boolean;
  sensitivity: number;
  keyBindings: Record<KeyBindingAction, string>;
}

export interface SaveSlotMeta {
  slotId: string;
  label: string;
  isAutoSave: boolean;
  savedAt: number;
  roomName: string;
  floor: FloorId;
  hp: number;
  maxHp: number;
  lei: number;
  kills: number;
  elapsedSeconds: number;
  missionTitle: string;
}

export type CutsceneId =
  | 'intro_manor'
  | 'pond_village'
  | 'tall_lady_encounter'
  | 'rpd_city'
  | 'miranda_sanctum'
  | 'final_victory';

export interface CutsceneSlide {
  speaker: string;
  role: string;
  line: string;
  mood: 'crimson' | 'blizzard' | 'gold' | 'emerald' | 'obsidian';
}

export interface CutsceneDef {
  id: CutsceneId;
  title: string;
  chapter: string;
  location: string;
  slides: CutsceneSlide[];
}

export interface GameHudSnapshot {
  phase: 'title' | 'playing' | 'paused' | 'gameover' | 'victory';
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  exhausted: boolean;
  lei: number;
  equippedWeapon: WeaponId | null;
  ownedWeapons: WeaponId[];
  pistolMag: number;
  pistolMaxMag: number;
  pistolReserve: number;
  shotgunMag: number;
  shotgunMaxMag: number;
  shotgunReserve: number;
  revolverMag: number;
  revolverMaxMag: number;
  revolverReserve: number;
  sniperMag: number;
  sniperMaxMag: number;
  sniperReserve: number;
  grenadesCount: number;
  molotovsCount: number;
  upgrades: Record<FirearmId, FirearmUpgrades>;
  shopStock: Record<string, number>;
  activeShop: ShopActiveInfo | null;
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
  openedContainers: string[];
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
  activeCutscene: CutsceneDef | null;
  settings: GameSettings;
  hasAutoSave: boolean;
  saveSlots: SaveSlotMeta[];
  missionTitle: string;
  objectiveText: string;
  muted: boolean;
  pointerLocked: boolean;
  hitConfirm: boolean;
}
