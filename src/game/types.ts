export type FloorId =
  | '10F'
  | '9F'
  | '8F'
  | '7F'
  | '6F'
  | '5F'
  | '4F'
  | '3F'
  | '2F'
  | '1F'
  | 'B1'
  | 'B2';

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
  // Expanded Ashwood Village Districts & Cottages
  | 'village_market_east'
  | 'village_tavern'
  | 'village_south_common'
  | 'village_smithy'
  | 'village_apothecary'
  | 'village_west_road'
  | 'village_woodcutter_cabin'
  | 'village_ruined_shed'
  | 'village_west_outskirts'
  | 'village_hunters_lodge'
  | 'village_old_watchtower'
  | 'village_windmill_ruin'
  | 'village_east_lane'
  | 'village_bakery'
  | 'village_graveyard_south'
  | 'village_south_orchard'
  | 'village_gravedigger_cottage'
  // Building 4: Caretaker's House (1F & 2F Attic)
  | 'cottage_1f'
  | 'cottage_2f'
  // Building 5: Watchman's Armory Shed (1F)
  | 'armory_shed'
  // Building 6: Old Ashwood Chapel (1F)
  | 'chapel_nave'
  // Building 7: Tall Lady's Villa (B1 Wine Cellar + 1F..10F Estate + Stairwell)
  | 'tall_lady_courtyard'
  | 'tall_lady_hall'
  | 'tall_lady_cellar'
  | 'villa_2f_gallery'
  | 'villa_3f_parlor'
  | 'villa_4f_opera'
  | 'villa_5f_portraits'
  | 'villa_6f_dressing'
  | 'villa_7f_curio'
  | 'villa_8f_boudoir'
  | 'villa_9f_belltower'
  | 'villa_10f_roof'
  | 'villa_stairwell'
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
  // Building 9: Raccoon City Avenue, R.P.D. (RE2), 10F Hospital, 10F Train Station & Miranda Sanctum
  | 'city_avenue'
  | 'rpd_west_office'
  | 'rpd_main_hall'
  | 'rpd_stars_office'
  | 'rpd_basement'
  | 'hospital_lobby'
  | 'hospital_ward'
  | 'hospital_icu'
  | 'hospital_3f_pharmacy'
  | 'hospital_4f_radiology'
  | 'hospital_5f_surgery'
  | 'hospital_6f_psych'
  | 'hospital_7f_research'
  | 'hospital_8f_director'
  | 'hospital_9f_solarium'
  | 'hospital_10f_rooftop'
  | 'hospital_stairwell'
  | 'train_station_hall'
  | 'train_platform'
  | 'station_2f_lounge'
  | 'station_3f_ticketing'
  | 'station_4f_baggage'
  | 'station_5f_dispatch'
  | 'station_6f_dorms'
  | 'station_7f_clockwork'
  | 'station_8f_security'
  | 'station_9f_watertower'
  | 'station_10f_bellspire'
  | 'station_stairwell'
  | 'miranda_sanctum'
  // Building 2: 5-Floor Bio-Research Tower (1F..5F)
  | 'tower_1f_lobby'
  | 'tower_2f_breaker'
  | 'tower_3f_archive'
  | 'tower_4f_reactor'
  | 'tower_5f_helipad'
  | 'tower_stairwell'
  // Northwest Timber Harbor, Boathouse & Flooded Quarry Mine (1F + B1)
  | 'harbor_boardwalk'
  | 'boathouse_shed'
  | 'quarry_yard'
  | 'quarry_descent'
  | 'quarry_mine_b1'
  // Raccoon Sub-City Drainage Sewers (B1)
  | 'sewer_pump_room'
  | 'sewer_sluice_tunnel'
  // East Commercial Block, Freight Yard & Umbrella Cryo-Annex (1F)
  | 'east_freight_yard'
  | 'raccoon_gas_station'
  | 'raccoon_diner'
  | 'umbrella_bunker_annex'
  // West Expansion: Frozen Alpine Dam, Logging Sawmill & Cable-Car Observatory
  | 'dam_access_gorge'
  | 'logging_sawmill_yard'
  | 'sawmill_interior'
  | 'ranger_post'
  | 'hydro_dam_wall'
  | 'dam_control_room'
  | 'dam_turbine_b1'
  | 'frozen_waterfall_cave'
  | 'alpine_cable_base'
  | 'alpine_cable_upper'
  | 'summit_observatory'
  | 'alpine_bunker_cache'
  // North Expansion: Castle Causeway, Gothic Monastery, Spencer North Greenhouse & Deep Catacombs
  | 'castle_north_causeway'
  | 'spencer_greenhouse_north'
  | 'herbal_apothecary_lab'
  | 'monastery_courtyard'
  | 'monastery_nave'
  | 'monastery_bell_2f'
  | 'monastery_scriptorium_2f'
  | 'monastery_crypt_b1'
  | 'glacial_cemetery_north'
  | 'ice_mausoleum'
  | 'catacomb_west_b1'
  | 'catacomb_ossuary_b2'
  | 'monastery_gatehouse'
  // East Expansion: Raccoon Downtown, St. Michael Clocktower, Metro Subway, Umbrella Factory & Deep NEST
  | 'downtown_boulevard'
  | 'ubcs_depot'
  | 'kendo_gunshop'
  | 'raccoon_pharmacy_east'
  | 'clocktower_plaza'
  | 'clocktower_1f_foyer'
  | 'clocktower_2f_gearroom'
  | 'clocktower_3f_belfry'
  | 'subway_entrance'
  | 'subway_concourse_b1'
  | 'subway_tunnel_east_b1'
  | 'umbrella_factory_yard'
  | 'umbrella_assembly_hall'
  | 'nest_freight_lift'
  | 'nest_west_biolab_b1'
  | 'nest_east_core_b1'
  | 'nest_subzero_b2'
  // South Expansion: Frozen Marsh, Winter Carnival, Fishing Village, Cannery & Stone Lighthouse
  | 'marsh_north_boardwalk'
  | 'swamp_shack_safe'
  | 'carnival_midway'
  | 'carnival_funhouse'
  | 'carnival_bigtop'
  | 'frozen_marsh_causeway'
  | 'fishing_village_pier'
  | 'boater_tavern'
  | 'cannery_warehouse'
  | 'smuggler_cove_b1'
  | 'lighthouse_cape'
  | 'lighthouse_1f_base'
  | 'lighthouse_2f_keepers'
  | 'lighthouse_3f_beacon';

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
  | 'rooftop_key'
  | 'harbor_key'
  | 'sewer_valve_key'
  | 'freight_key'
  | 'dam_keycard'
  | 'cable_car_token'
  | 'catacomb_key'
  | 'monastery_crest'
  | 'metro_pass'
  | 'carnival_ticket'
  | 'lighthouse_key'
  | 'ubcs_override'
  | 'clocktower_gear'
  | 'nest_level1'
  | 'nest_omega_key'
  | 'master_evac_cipher';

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
  | 'reactor_valve_puzzle'
  | 'rpd_goddess_puzzle'
  | 'hospital_centrifuge_puzzle'
  | 'castle_portrait_puzzle'
  | 'quarry_detonator_puzzle'
  | 'sewer_sluice_puzzle'
  | 'diner_jukebox_puzzle'
  | 'station_signal_puzzle'
  | 'villa_musicbox_puzzle'
  | 'manor_piano_puzzle'
  | 'b1_gene_sequencer_puzzle'
  | 'greenhouse_herb_puzzle'
  | 'cottage_lockbox_puzzle'
  | 'chapel_bell_puzzle'
  | 'castle_wine_puzzle'
  | 'castle_reliquary_puzzle'
  | 'rpd_evidence_puzzle'
  | 'rpd_stars_terminal_puzzle'
  | 'hospital_pharmacy_puzzle'
  | 'hospital_director_safe_puzzle'
  | 'station_clockwork_puzzle'
  | 'villa_boudoir_puzzle'
  | 'boathouse_compass_puzzle'
  | 'gas_station_pump_puzzle'
  | 'annex_cryo_puzzle'
  | 'miranda_altar_puzzle'
  | 'sawmill_switch_puzzle'
  | 'dam_turbine_puzzle'
  | 'observatory_star_puzzle'
  | 'greenhouse_mist_puzzle'
  | 'monastery_organ_puzzle'
  | 'mausoleum_coffin_puzzle'
  | 'ossuary_skull_puzzle'
  | 'carnival_ticket_puzzle'
  | 'funhouse_mirror_puzzle'
  | 'cannery_conveyor_puzzle'
  | 'lighthouse_prism_puzzle'
  | 'kendo_safe_puzzle'
  | 'clocktower_gear_puzzle'
  | 'subway_breaker_puzzle'
  | 'nest_sequencer_puzzle'
  | 'nest_omega_cipher_puzzle';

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
  | 'tyrant'
  | 'warden'
  | 'leviathan';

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
    | 'sanctum'
    | 'harbor'
    | 'sewer'
    | 'commercial'
    | 'dam'
    | 'monastery'
    | 'downtown'
    | 'nest'
    | 'carnival'
    | 'lighthouse';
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
    | 'street_lamp'
    | 'sofa'
    | 'grand_piano'
    | 'operating_table'
    | 'curtain_screen'
    | 'medicine_cabinet'
    | 'waiting_bench'
    | 'ticket_counter'
    | 'wardrobe'
    | 'dining_chair'
    | 'market_stall'
    | 'stone_well'
    | 'forge_anvil'
    | 'wooden_bed'
    | 'office_desk'
    | 'bookshelf_tall'
    | 'chandelier_stand'
    | 'boat_wreck'
    | 'mine_cart'
    | 'sewer_valve_wheel'
    | 'gas_pump'
    | 'diner_booth'
    | 'jukebox'
    | 'wooden_barrel'
    | 'lab_incubator'
    | 'boiler_furnace'
    | 'curio_cabinet'
    | 'xray_lightbox'
    | 'lantern_post'
    | 'rug_runner'
    | 'piano_stool'
    | 'filing_cabinet'
    | 'forklift'
    | 'gun_rack'
    | 'sandbag_barricade'
    | 'dumpster'
    | 'wheelchair'
    | 'iv_stand'
    | 'vending_machine'
    | 'candlestick_stand'
    | 'statue_bust'
    | 'ammo_crate';
  x: number;
  z: number;
  rotY?: number;
  collider?: { halfW: number; halfD: number; height?: number };
}

export type SurvivorAppearance =
  | 'soldier'
  | 'priest'
  | 'captain'
  | 'smuggler'
  | 'officer'
  | 'engineer'
  | 'nurse'
  | 'worker'
  | 'waitress';

export interface SurvivorDef {
  id: string;
  name: string;
  role: string;
  appearance: SurvivorAppearance;
  roomId: RoomId;
  floor: FloorId;
  x: number;
  z: number;
  rotY?: number;
  greeting: string;
  lines: string[];
  rewardLabel: string;
  reward: {
    lei?: number;
    ammo9mm?: number;
    shells?: number;
    magnum?: number;
    sniper?: number;
    herbs?: number;
    sprays?: number;
    molotovs?: number;
    grenades?: number;
    keyId?: KeyId;
  };
  postGiftLine: string;
}

export interface SurvivorActiveInfo {
  id: string;
  name: string;
  role: string;
  lines: string[];
  rewardClaimed: boolean;
  rewardGrantedNow: boolean;
  rewardLabel: string;
  postGiftLine: string;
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
  | 'flashlight'
  | 'heal'
  | 'inventory'
  | 'map'
  | 'toggleView';

export type CameraDistance3P = 'close' | 'standard' | 'wide';
export type ReticleStyle = 'dynamic' | 'dot' | 'off';
export type GoreLevel = 'high' | 'standard' | 'reduced';

export interface GameSettings {
  perspective: CameraPerspective;
  cameraDistance3p: CameraDistance3P;
  fov: number;
  quality: GraphicsQuality;
  brightness: number;
  shadowsEnabled: boolean;
  postProcessing: boolean;
  goreLevel: GoreLevel;
  cameraShake: number;
  showWeapon: boolean;
  handWobble: number;
  reticleStyle: ReticleStyle;
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  muted: boolean;
  sensitivity: number;
  aimSensitivity: number;
  invertY: boolean;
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
  | 'castle_descent'
  | 'tall_lady_encounter'
  | 'rpd_city'
  | 'sewer_depths'
  | 'hospital_outbreak'
  | 'miranda_sanctum'
  | 'alpine_dam_arrival'
  | 'monastery_catacombs'
  | 'carnival_lighthouse'
  | 'downtown_nest_descent'
  | 'final_victory';

export type CutsceneSceneKind =
  | 'manor_storm'
  | 'pond_forest'
  | 'castle_throne'
  | 'villa_hall'
  | 'rpd_precinct'
  | 'sewer_abyss'
  | 'hospital_ward'
  | 'miranda_ritual'
  | 'helipad_escape';

export interface CutsceneSlide {
  speaker: string;
  role: string;
  line: string;
  mood: 'crimson' | 'blizzard' | 'gold' | 'emerald' | 'obsidian';
  scene?: CutsceneSceneKind;
  duration?: number;
  camera?: 'dolly_in' | 'pan_right' | 'pan_left' | 'tilt_up' | 'shake';
  fx?: 'snow' | 'spores' | 'embers' | 'rain' | 'flash';
}

export interface CutsceneDef {
  id: CutsceneId;
  title: string;
  chapter: string;
  location: string;
  slides: CutsceneSlide[];
}

export interface MapWaypoint {
  x: number;
  y: number;
  z: number;
  floor: FloorId;
  roomId: RoomId;
  label?: string;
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
  activeSurvivor: SurvivorActiveInfo | null;
  talkedSurvivors: string[];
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
  flashlightOn: boolean;
  grappleActive: boolean;
  grappleEnemyName: string | null;
  mapWaypoint: MapWaypoint | null;
}
