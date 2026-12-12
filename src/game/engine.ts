import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  buildWallColliders,
  CONTAINERS,
  DOORS,
  ENEMIES,
  getFloorAtY,
  getRoomAt,
  groundHeightAt,
  ITEMS,
  MERCHANTS,
  PROPS,
  PUZZLES,
  ROOMS,
} from './mapData';
import {
  ContainerRig,
  createCastleStaircase,
  createCeilingFixture,
  createContainerModel,
  createDoorAssembly,
  createFirstPersonWeaponRig,
  createItemPickupModel,
  createMerchantModel,
  createMergedPineForest,
  createPlayerCharacterModel,
  createPropModel,
  createTowerStaircase,
  createVegetationCluster,
  createZombieModel,
  DoorRig,
  FirstPersonWeaponRig,
  PlayerCharacterRig,
  ZombieRig,
} from './models';
import { FIREARM_META, SHOP_OFFERS, UPGRADE_TIERS, UpgradeStat } from './shopCatalog';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  BossHudInfo,
  CutsceneDef,
  CutsceneId,
  DoorDef,
  DoorRuntimeState,
  EnemyDef,
  FirearmId,
  FirearmUpgrades,
  GameHudSnapshot,
  GameSettings,
  ItemDef,
  KeyBindingAction,
  KeyId,
  MonsterKind,
  PuzzleId,
  RoomId,
  SaveSlotMeta,
  ShopActiveInfo,
  WallRect,
  WeaponId,
} from './types';
import { soundEngine } from './audio';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3();
const _zeroNdc = new THREE.Vector2(0, 0);

const WEAPON_ORDER: WeaponId[] = ['knife', 'pistol', 'shotgun', 'revolver', 'sniper', 'grenade', 'molotov'];
const FIREARM_IDS: FirearmId[] = ['pistol', 'shotgun', 'revolver', 'sniper'];

const SETTINGS_STORAGE_KEY = 'ashwood_settings_v1';
const SAVES_STORAGE_KEY = 'ashwood_saves_v1';

export const DEFAULT_KEY_BINDINGS: Record<KeyBindingAction, string> = {
  moveForward: 'KeyW',
  moveBackward: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  sprint: 'ShiftLeft',
  aim: 'KeyF',
  fire: 'Space',
  reload: 'KeyR',
  interact: 'KeyE',
  heal: 'KeyH',
  inventory: 'KeyI',
  map: 'KeyM',
  toggleView: 'KeyV',
};

const DEFAULT_SETTINGS: GameSettings = {
  perspective: 'first_person',
  fov: 68,
  quality: 'medium',
  brightness: 1.02,
  showWeapon: false,
  handWobble: 0.65,
  masterVolume: 0.8,
  muted: false,
  sensitivity: 1.0,
  keyBindings: { ...DEFAULT_KEY_BINDINGS },
};

// Sparse RE-style Lei drops (regular ~8-18 Lei, bosses 50-60 Lei)
const MONSTER_LEI_REWARD: Record<MonsterKind, number> = {
  crawler: 8,
  zombie: 10,
  spitter: 12,
  crimson: 15,
  brute: 18,
  executioner: 50,
  tall_lady: 55,
  ossuary_lord: 55,
  matriarch: 58,
  miranda: 60,
  tyrant: 60,
};

const CUTSCENES: Record<CutsceneId, CutsceneDef> = {
  intro_manor: {
    id: 'intro_manor',
    title: 'WINTER SHROUD: ASHWOOD MANOR',
    chapter: 'PROLOGUE',
    location: 'Ashwood Manor · Main Foyer',
    slides: [
      {
        speaker: 'ETHAN REED',
        role: 'Tactical Response Operative',
        line: 'December 1998. Our convoy crashed on the ice road during a whiteout. When I regained consciousness inside Ashwood Manor, my gear was gone—and Maya had already been dragged east.',
        mood: 'crimson',
      },
      {
        speaker: 'RADIO ECHO',
        role: 'Encrypted Channel 04',
        line: '"...transport confirmed. Subject Maya Reed secured inside the 5-Floor Bio-Research Tower. Seal the Castle, the Villa, and Mother Miranda’s R.P.D. corridor..."',
        mood: 'blizzard',
      },
      {
        speaker: 'ETHAN REED',
        role: 'Internal Monologue',
        line: 'Check every drawer and cupboard carefully—most are empty, and supplies are scarce. Find a blade in West Study first.',
        mood: 'gold',
      },
    ],
  },
  pond_village: {
    id: 'pond_village',
    title: 'THE FROZEN POND & RUINED HAMLET',
    chapter: 'ACT II',
    location: 'Frozen Pond · Abandoned Houses',
    slides: [
      {
        speaker: 'ETHAN REED',
        role: 'Field Observation',
        line: 'Ice creeps over the dock of the southern pond, while moss and wild vines choke every ruined beam across the village lane.',
        mood: 'blizzard',
      },
      {
        speaker: 'SMUGGLER NOTE',
        role: 'Buried Rumor',
        line: 'The villagers fled before Lady Seraphina locked her Estate. Check the collapsed house chimney—iron rungs descend into a hidden smuggler basement holding the Villa Key.',
        mood: 'emerald',
      },
    ],
  },
  tall_lady_encounter: {
    id: 'tall_lady_encounter',
    title: 'HOUSE OF THE TALL LADY',
    chapter: 'ACT III',
    location: "Lady Seraphina's Villa",
    slides: [
      {
        speaker: 'LADY SERAPHINA',
        role: 'Matriarch of the West Estate',
        line: '"So a stray mortal crawled down our chimney to muddy my marble floors? You carry the stink of outside snow and iron."',
        mood: 'crimson',
      },
      {
        speaker: 'ETHAN REED',
        role: 'Survival Instinct',
        line: 'She towers nearly three meters tall with razor talons. Use the Villa Gate Peddler outside first—keep moving and aim high.',
        mood: 'gold',
      },
    ],
  },
  rpd_city: {
    id: 'rpd_city',
    title: 'RACCOON CITY & R.P.D. PRECINCT',
    chapter: 'ACT IV',
    location: 'Raccoon City Avenue · R.P.D. Main Hall',
    slides: [
      {
        speaker: 'DISPATCH ARCHIVE',
        role: 'R.P.D. Precinct Terminal',
        line: 'Patrol cruisers sit frozen outside the Raccoon Police Department. Beyond the Goddess Statue inside Main Hall, stairs rise to the S.T.A.R.S. Office and drop to B1 Holding Cells.',
        mood: 'blizzard',
      },
      {
        speaker: 'CHIEF LOG',
        role: 'St. Jude Hospital Notice',
        line: 'Survivors barricaded St. Jude Hospital across the avenue with the Train Station & Sanctum Key inside 2F ICU. Mother Miranda awaits behind the precinct’s north gate.',
        mood: 'obsidian',
      },
    ],
  },
  miranda_sanctum: {
    id: 'miranda_sanctum',
    title: 'ALTAR OF THE BLACK-WINGED ARCHON',
    chapter: 'ACT V',
    location: 'Fungal Sanctum · North of R.P.D.',
    slides: [
      {
        speaker: 'MOTHER MIRANDA',
        role: 'Archon of the Mold',
        line: '"All roads through village, castle, and precinct converge upon my wing. Lay down your weapon and witness what eternal snow was meant to preserve."',
        mood: 'obsidian',
      },
      {
        speaker: 'ETHAN REED',
        role: 'Final Resolve',
        line: 'Without her Black-Wing Crest, the 5F Bio-Tower Extraction Airlock will never open. End her reign and bring Maya home.',
        mood: 'crimson',
      },
    ],
  },
  final_victory: {
    id: 'final_victory',
    title: 'DAWN OVER ASHWOOD HELIPAD',
    chapter: 'EPILOGUE',
    location: '5F Bio-Research Tower · Rooftop',
    slides: [
      {
        speaker: 'MAYA REED',
        role: 'Survivor',
        line: '"Dad! Over here—the airlock opened! I heard the gunfire below and prayed you’d make it past T-04."',
        mood: 'gold',
      },
      {
        speaker: 'PILOT THETA-3',
        role: 'Evacuation Chopper',
        line: '"Flare visual confirmed on 5F Helipad! Touching down now—hold onto Maya, Reed. We’re leaving Ashwood Valley behind!"',
        mood: 'emerald',
      },
    ],
  },
};

const AUTOSAVE_ROOM_LABELS: Partial<Record<RoomId, string>> = {
  garden_west: 'Botanical Grounds Entry',
  garden_pond: 'Frozen Pond Overlook',
  tall_lady_courtyard: "Seraphina's Villa Courtyard",
  snow_village_square: 'Ashwood Village Square',
  castle_1f_hall: 'Ashwood Castle 1F Hall',
  city_avenue: 'Raccoon City Avenue',
  rpd_main_hall: 'R.P.D. Main Hall',
  hospital_lobby: 'St. Jude Hospital Lobby',
  train_platform: 'Central Train Platform',
  tower_1f_lobby: 'Bio-Tower 1F Lobby',
  miranda_sanctum: 'Fungal Sanctum Threshold',
};

interface SavedGameRecord {
  meta: SaveSlotMeta;
  state: {
    hp: number;
    maxHp: number;
    stamina: number;
    lei: number;
    playerX: number;
    playerY: number;
    playerZ: number;
    playerYaw: number;
    playerPitch: number;
    ownedWeapons: WeaponId[];
    equippedWeapon: WeaponId | null;
    pistolMag: number;
    pistolReserve: number;
    shotgunMag: number;
    shotgunReserve: number;
    revolverMag: number;
    revolverReserve: number;
    sniperMag: number;
    sniperReserve: number;
    grenadesCount: number;
    molotovsCount: number;
    upgrades: Record<FirearmId, FirearmUpgrades>;
    shopStock: Record<string, number>;
    visitedRooms: RoomId[];
    collectedItems: string[];
    openedContainers: string[];
    keysOwned: KeyId[];
    solvedPuzzles: PuzzleId[];
    towerPowerOn: boolean;
    herbsCount: number;
    spraysCount: number;
    doorsState: Record<string, DoorRuntimeState>;
    enemies: Array<{ id: string; hp: number; alive: boolean; x: number; y: number; z: number }>;
    kills: number;
    elapsedSeconds: number;
    triggeredCutscenes: CutsceneId[];
  };
}

interface EnemyRuntime {
  def: EnemyDef;
  rig: ZombieRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  staggerTimer: number;
  hitFlashTimer: number;
  attackCooldown: number;
  groanCooldown: number;
  walkPhase: number;
}

interface ThrownProjectile {
  kind: 'grenade' | 'molotov';
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
}

interface FirePool {
  group: THREE.Group;
  light: THREE.PointLight;
  x: number;
  y: number;
  z: number;
  life: number;
  tickTimer: number;
}

interface PropCollider3D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

interface FlickerLight {
  light: THREE.PointLight;
  baseIntensity: number;
  seed: number;
  isRedStrobe?: boolean;
  requiresPower?: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const KEY_LABELS: Record<KeyId, string> = {
  armor_key: 'Armor Key',
  helmet_key: 'Helmet Key',
  garden_key: 'Garden Key',
  crest_key: 'Crest Key',
  shed_key: "Watchman's Shed Key",
  tower_passcard: 'Tower Passcard',
  power_fuse: 'Heavy Power Fuse',
  castle_key: 'Ancient Castle Gate Key',
  spire_key: 'Upper Spire Key',
  castle_sigil: 'Crimson Castle Sigil',
  villa_key: 'Villa Crest Key',
  rpd_badge: 'R.P.D. Lieutenant Badge',
  station_key: 'Train Station & Sanctum Key',
  miranda_crest: 'Miranda Black-Wing Crest',
  vault_keycard: 'Vault Keycard',
  rooftop_key: 'Rooftop Clearance',
};

export class ManorGameEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: GameHudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private keyDirLight: THREE.DirectionalLight;
  private flashSpot: THREE.SpotLight;
  private flashTarget = new THREE.Object3D();
  private flickerLights: FlickerLight[] = [];
  private roomPointLights: Array<{
    light: THREE.PointLight;
    x: number;
    y: number;
    z: number;
    requiresPower?: boolean;
  }> = [];
  private closestLightIdx = new Int16Array(4);
  private closestLightDistSq = new Float32Array(4);
  private dustPoints: THREE.Points | null = null;
  private snowPoints: THREE.Points | null = null;
  private snowZoneIdx: Uint8Array | null = null;
  private snowSpeeds: Float32Array | null = null;

  private fpRig: FirstPersonWeaponRig;
  private playerRig: PlayerCharacterRig;
  private doorRigs = new Map<string, DoorRig>();
  private containerRigs = new Map<string, ContainerRig>();
  private itemMeshes = new Map<string, THREE.Group>();
  private itemSpinners = new Map<string, THREE.Object3D>();
  private enemyRuntimes: EnemyRuntime[] = [];
  private wallColliders: WallRect[] = [];
  private propColliders: PropCollider3D[] = [];
  private particles: Particle[] = [];
  private thrownProjectiles: ThrownProjectile[] = [];
  private firePools: FirePool[] = [];
  private disposables: Array<{ dispose: () => void }> = [];

  // Survival & Arsenal Simulation State (Starts completely UNARMED, 200 Max HP)
  private phase: GameHudSnapshot['phase'] = 'title';
  private hp = 200;
  private maxHp = 200;
  private stamina = 100;
  private maxStamina = 100;
  private exhausted = false;
  private lei = 0;

  private settings: GameSettings = {
    ...DEFAULT_SETTINGS,
    keyBindings: { ...DEFAULT_KEY_BINDINGS },
  };
  private savesList: SavedGameRecord[] = [];
  private lastAutoSaveTime = -20;

  private ownedWeapons = new Set<WeaponId>();
  private equippedWeapon: WeaponId | null = null;
  private pistolMag = 0;
  private pistolMaxMag = 8;
  private pistolReserve = 0;
  private shotgunMag = 0;
  private shotgunMaxMag = 4;
  private shotgunReserve = 0;
  private revolverMag = 0;
  private revolverMaxMag = 6;
  private revolverReserve = 0;
  private sniperMag = 0;
  private sniperMaxMag = 5;
  private sniperReserve = 0;
  private grenadesCount = 0;
  private molotovsCount = 0;
  private upgrades: Record<FirearmId, FirearmUpgrades> = {
    pistol: { firepower: 0, capacity: 0, reload: 0 },
    shotgun: { firepower: 0, capacity: 0, reload: 0 },
    revolver: { firepower: 0, capacity: 0, reload: 0 },
    sniper: { firepower: 0, capacity: 0, reload: 0 },
  };
  private shopStock: Record<string, number> = {};
  private activeShop: ShopActiveInfo | null = null;

  private reloading = false;
  private reloadTimer = 0;
  private shootCooldown = 0;
  private meleeAnimTimer = 0;
  private muzzleTimer = 0;
  private hitstopTimer = 0;
  private hitConfirmTimer = 0;
  private shakeIntensity = 0;
  private hurtCooldown = 0;
  private heartbeatTimer = 0;

  private playerX = 0;
  private playerY = 0;
  private playerZ = 4.0;
  private playerYaw = Math.PI;
  private playerPitch = 0;
  private playerWalkPhase = 0;
  private recoilAmt = 0;

  private visitedRooms = new Set<RoomId>(['main_foyer']);
  private collectedItems = new Set<string>();
  private openedContainers = new Set<string>();
  private keysOwned = new Set<KeyId>();
  private solvedPuzzles = new Set<PuzzleId>();
  private towerPowerOn = false;
  private herbsCount = 0;
  private spraysCount = 0;
  private doorsState: Record<string, DoorRuntimeState> = {};
  private kills = 0;
  private elapsedSeconds = 0;

  private promptText: string | null = null;
  private toastText: string | null = null;
  private toastTimer = 0;
  private activeNote: { title: string; body: string[] } | null = null;
  private activePuzzle: PuzzleId | null = null;
  private activeCutscene: CutsceneDef | null = null;
  private triggeredCutscenes = new Set<CutsceneId>();
  private pendingVictory = false;
  private externalPaused = false;

  // Input state
  private heldKeys = new Set<string>();
  private mouseAiming = false;
  private leftMouseDown = false;
  private dragMovedDist = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerLocked = false;
  private raycaster = new THREE.Raycaster();

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private lastHudEmit = 0;
  private lastHudSignature = '';
  private titlePanAngle = 0;

  constructor(container: HTMLElement, onSnapshot: (snap: GameHudSnapshot) => void) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.loadSettingsFromStorage();
    this.loadSavesFromStorage();

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.25));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Winter Blizzard Night Sky & Dense Freezing Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03060c);
    this.scene.fog = new THREE.FogExp2(0x03060c, 0.074);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.25;
    this.disposables.push(envTex);
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(68, w / h, 0.08, 68);
    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(-5.2, 3.0, 4.4);
    _currentLook.set(0, 2.2, -3.5);
    this.camera.lookAt(_currentLook);
    this.scene.add(this.camera);

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    // Cold winter moonlight + deep horror shadows
    const hemi = new THREE.HemisphereLight(0x3a5d82, 0x0b0a09, 0.2);
    this.scene.add(hemi);

    this.keyDirLight = new THREE.DirectionalLight(0x6b90bd, 0.36);
    this.keyDirLight.position.set(22, 34, 18);
    this.keyDirLight.castShadow = !this.isSoftwareGl;
    this.keyDirLight.shadow.mapSize.set(this.isSoftwareGl ? 512 : 1024, this.isSoftwareGl ? 512 : 1024);
    this.keyDirLight.shadow.camera.near = 1;
    this.keyDirLight.shadow.camera.far = 120;
    this.keyDirLight.shadow.camera.left = -52;
    this.keyDirLight.shadow.camera.right = 52;
    this.keyDirLight.shadow.camera.top = 52;
    this.keyDirLight.shadow.camera.bottom = -52;
    this.keyDirLight.shadow.bias = -0.0004;
    this.keyDirLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyDirLight);

    const roomLights: Array<{
      pos: [number, number, number];
      color: number;
      intensity: number;
      dist: number;
      flicker?: boolean;
      strobe?: boolean;
      requiresPower?: boolean;
      fixture?: 'chandelier' | 'lamp' | 'beacon' | 'lantern';
    }> = [
      // Manor 1F + West Greenhouse
      { pos: [0, 6.2, 0], color: 0xff9b4d, intensity: 10.5, dist: 16, fixture: 'chandelier' },
      { pos: [-12.5, 2.2, -0.5], color: 0xff9a44, intensity: 8.5, dist: 9.5 },
      { pos: [-22.0, 3.4, 0.0], color: 0x3b6e52, intensity: 5.8, dist: 12, flicker: true, fixture: 'lantern' },
      { pos: [12.0, 3.2, 0.8], color: 0xb85820, intensity: 4.8, dist: 10, flicker: true, fixture: 'lamp' },
      { pos: [12.0, 3.2, -11.0], color: 0x5c7fa3, intensity: 3.6, dist: 9, flicker: true, fixture: 'lamp' },
      { pos: [19.0, 3.2, -11.5], color: 0x9a4808, intensity: 5.0, dist: 9, fixture: 'lamp' },
      { pos: [-2.6, 3.3, -12.0], color: 0x4b6a8e, intensity: 4.8, dist: 11, fixture: 'lamp' },
      // Manor 2F
      { pos: [0, 7.2, -7.5], color: 0xc26528, intensity: 6.2, dist: 12, fixture: 'chandelier' },
      { pos: [-11.5, 7.2, -9.0], color: 0x8a4e20, intensity: 5.0, dist: 10, flicker: true, fixture: 'lamp' },
      { pos: [-12.5, 6.6, -17.0], color: 0xff9f4a, intensity: 8.5, dist: 9.5 },
      { pos: [11.0, 7.2, -9.5], color: 0x881616, intensity: 4.8, dist: 9.5, flicker: true, fixture: 'lamp' },
      { pos: [19.5, 7.2, -9.5], color: 0xc26528, intensity: 5.0, dist: 10, fixture: 'lamp' },
      // Manor B1
      { pos: [-2.5, -1.0, -24.5], color: 0xdc2626, intensity: 7.5, dist: 11, strobe: true, fixture: 'beacon' },
      { pos: [6.5, -1.0, -24.0], color: 0x991b1b, intensity: 6.4, dist: 10, flicker: true, fixture: 'lamp' },
      { pos: [-3.0, -1.0, -33.5], color: 0x059669, intensity: 9.0, dist: 12, flicker: true, fixture: 'lamp' },
      // Outside Snowbound Courtyard, Overlook & Ashwood Village
      { pos: [23.0, 3.0, 2.0], color: 0x6289b0, intensity: 5.8, dist: 13, fixture: 'lantern' },
      { pos: [36.0, 3.8, -2.0], color: 0x6d97c2, intensity: 8.2, dist: 17 },
      { pos: [36.0, 2.8, -24.5], color: 0x5c80a6, intensity: 5.6, dist: 13, flicker: true, fixture: 'lantern' },
      { pos: [36.0, 3.0, -37.0], color: 0x6b8fb5, intensity: 6.4, dist: 14, flicker: true, fixture: 'lantern' },
      { pos: [48.5, 3.2, -5.0], color: 0xd97706, intensity: 6.2, dist: 13, flicker: true, fixture: 'lantern' },
      { pos: [54.0, 3.0, 16.0], color: 0x6b8fb5, intensity: 5.8, dist: 13, fixture: 'lantern' },
      { pos: [38.0, 3.2, 34.5], color: 0xf59e0b, intensity: 7.4, dist: 15, flicker: true, fixture: 'lantern' },
      { pos: [24.0, 3.0, 35.5], color: 0xd97706, intensity: 6.2, dist: 13, flicker: true, fixture: 'lantern' },
      { pos: [9.0, 3.2, 35.0], color: 0xd97706, intensity: 6.6, dist: 13, flicker: true, fixture: 'lamp' },
      // Caretaker's House (1F & 2F), Watchman's Armory, Old Ashwood Chapel
      { pos: [29.0, 2.6, 20.0], color: 0xb45309, intensity: 5.8, dist: 11, flicker: true, fixture: 'lantern' },
      { pos: [29.0, 6.4, 20.0], color: 0x991b1b, intensity: 5.2, dist: 11, flicker: true, fixture: 'lamp' },
      { pos: [44.0, 3.2, 20.0], color: 0x3b82f6, intensity: 5.5, dist: 11, flicker: true, fixture: 'lamp' },
      { pos: [50.0, 4.4, -26.0], color: 0xf59e0b, intensity: 8.0, dist: 14, flicker: true, fixture: 'chandelier' },
      { pos: [53.8, 2.2, -26.0], color: 0xd97706, intensity: 5.8, dist: 9 },
      // 5-Floor Bio-Research Tower (1F..5F + Stairwell)
      { pos: [59.5, 3.0, -5.0], color: 0x3b82f6, intensity: 6.2, dist: 13, flicker: true, fixture: 'lamp' },
      { pos: [59.5, 7.0, -5.0], color: 0xd97706, intensity: 6.2, dist: 13, flicker: true, fixture: 'lamp' },
      { pos: [59.5, 11.0, -5.0], color: 0xf59e0b, intensity: 8.6, dist: 14, requiresPower: true, fixture: 'lamp' },
      { pos: [59.5, 15.0, -5.0], color: 0x10b981, intensity: 9.0, dist: 14, requiresPower: true, fixture: 'lamp' },
      { pos: [58.5, 17.8, -5.0], color: 0xf97316, intensity: 16.5, dist: 18 },
      { pos: [70.0, 4.0, -5.0], color: 0x991b1b, intensity: 5.8, dist: 13, strobe: true, fixture: 'beacon' },
      { pos: [70.0, 12.0, -5.0], color: 0xdc2626, intensity: 6.2, dist: 13, strobe: true, fixture: 'beacon' },
      // 6-Floor Ashwood Castle (B2, B1, 1F, 2F, 3F, 4F + Stairwell)
      { pos: [33.0, 3.6, -52.0], color: 0xff9a44, intensity: 7.5, dist: 15, fixture: 'chandelier' },
      { pos: [33.0, 3.6, -67.0], color: 0xd97706, intensity: 6.8, dist: 14, fixture: 'chandelier' },
      { pos: [33.0, -0.4, -60.0], color: 0xb45309, intensity: 6.5, dist: 16, flicker: true, fixture: 'lantern' },
      { pos: [33.0, -4.4, -60.0], color: 0x991b1b, intensity: 8.5, dist: 18, strobe: true, fixture: 'beacon' },
      { pos: [33.0, 7.8, -67.0], color: 0xf59e0b, intensity: 6.8, dist: 14, fixture: 'lamp' },
      { pos: [33.0, 7.8, -52.0], color: 0x5c7fa3, intensity: 6.4, dist: 14, fixture: 'lamp' },
      { pos: [33.0, 12.0, -59.0], color: 0xd97706, intensity: 7.5, dist: 18, flicker: true, fixture: 'chandelier' },
      { pos: [33.0, 16.8, -60.0], color: 0xdc2626, intensity: 10.8, dist: 20, fixture: 'chandelier' },
      { pos: [47.0, -2.0, -57.0], color: 0xb45309, intensity: 5.5, dist: 14, fixture: 'lantern' },
      { pos: [47.0, 2.2, -57.0], color: 0xd97706, intensity: 5.8, dist: 14, fixture: 'lantern' },
      { pos: [47.0, 10.6, -57.0], color: 0xd97706, intensity: 5.8, dist: 14, fixture: 'lantern' },
      // Frozen Pond, Ruined Village, Secret Basement & Tall Lady's Villa
      { pos: [-2.0, 2.6, 16.0], color: 0x7aa6d6, intensity: 7.4, dist: 16, fixture: 'lantern' },
      { pos: [-12.0, 3.0, 35.0], color: 0x6289b0, intensity: 6.5, dist: 16, fixture: 'lantern' },
      { pos: [32.0, 3.2, 55.0], color: 0xd97706, intensity: 6.5, dist: 16, flicker: true, fixture: 'lantern' },
      { pos: [18.0, 3.0, 72.0], color: 0x9a4808, intensity: 4.8, dist: 12, flicker: true, fixture: 'lamp' },
      { pos: [32.0, 3.0, 72.0], color: 0xf59e0b, intensity: 5.6, dist: 12, flicker: true, fixture: 'lamp' },
      { pos: [32.0, -0.8, 72.0], color: 0xb45309, intensity: 6.2, dist: 12, fixture: 'lantern' },
      { pos: [-12.0, 3.4, 54.0], color: 0xf59e0b, intensity: 7.5, dist: 16, fixture: 'lantern' },
      { pos: [-12.0, 4.6, 75.0], color: 0xffa65c, intensity: 9.8, dist: 18, fixture: 'chandelier' },
      { pos: [-12.0, -0.8, 76.0], color: 0x991b1b, intensity: 6.8, dist: 16, flicker: true, fixture: 'beacon' },
      // Raccoon City Avenue, R.P.D. Precinct, St. Jude Hospital, Train Station & Miranda Sanctum
      { pos: [74.0, 4.0, 36.0], color: 0xd97706, intensity: 7.8, dist: 18, flicker: true, fixture: 'lantern' },
      { pos: [95.0, 4.0, 36.0], color: 0x60a5fa, intensity: 7.2, dist: 18, flicker: true, fixture: 'lantern' },
      { pos: [91.0, 5.2, 12.0], color: 0xffb36b, intensity: 11.5, dist: 20, fixture: 'chandelier' },
      { pos: [67.0, 3.2, 17.0], color: 0x7aa6d6, intensity: 6.8, dist: 14, flicker: true, fixture: 'lamp' },
      { pos: [91.0, 7.2, 0.0], color: 0xf59e0b, intensity: 7.4, dist: 16, fixture: 'lamp' },
      { pos: [91.0, -0.8, 12.0], color: 0xdc2626, intensity: 6.8, dist: 16, strobe: true, fixture: 'beacon' },
      { pos: [118.0, 3.4, 35.0], color: 0x93c5fd, intensity: 7.8, dist: 15, flicker: true, fixture: 'lamp' },
      { pos: [118.0, 3.4, 17.0], color: 0x6ee7b7, intensity: 7.4, dist: 15, flicker: true, fixture: 'lamp' },
      { pos: [118.0, 7.2, 17.0], color: 0x93c5fd, intensity: 7.8, dist: 15, fixture: 'lamp' },
      { pos: [77.0, 3.8, 55.0], color: 0xfbbf24, intensity: 8.2, dist: 17, fixture: 'chandelier' },
      { pos: [88.0, 4.0, 69.0], color: 0xf59e0b, intensity: 9.2, dist: 20, flicker: true, fixture: 'lantern' },
      { pos: [91.0, 5.4, -22.0], color: 0xa855f7, intensity: 10.5, dist: 20, strobe: true, fixture: 'beacon' },
    ];

    for (const rl of roomLights) {
      const pt = new THREE.PointLight(rl.color, rl.requiresPower ? 0 : rl.intensity, rl.dist, 1.75);
      pt.position.set(rl.pos[0], rl.pos[1], rl.pos[2]);
      this.scene.add(pt);
      this.roomPointLights.push({
        light: pt,
        x: rl.pos[0],
        y: rl.pos[1],
        z: rl.pos[2],
        requiresPower: rl.requiresPower,
      });
      if (rl.fixture) {
        const fix = createCeilingFixture(rl.fixture, rl.color);
        fix.position.set(rl.pos[0], rl.pos[1] + 0.12, rl.pos[2]);
        this.scene.add(fix);
      }
      if (rl.flicker || rl.strobe || rl.requiresPower) {
        this.flickerLights.push({
          light: pt,
          baseIntensity: rl.intensity,
          seed: Math.random() * 100,
          isRedStrobe: rl.strobe,
          requiresPower: rl.requiresPower,
        });
      }
    }

    // Single Tactical Flashlight Cone (Balanced Center Hotspot + Soft Penumbra Spill)
    this.flashSpot = new THREE.SpotLight(0xfff3d8, 44, 24, Math.PI / 5.0, 0.85, 1.4);
    this.flashSpot.castShadow = false;
    this.scene.add(this.flashSpot, this.flashTarget);
    this.flashSpot.target = this.flashTarget;

    this.buildArchitecture();
    this.createAtmosphericDust();
    this.createSnowfall();
    this.fpRig = createFirstPersonWeaponRig();
    this.fpRig.root.visible = false;
    this.camera.add(this.fpRig.root);

    this.playerRig = createPlayerCharacterModel();
    this.playerRig.group.visible = false;
    this.scene.add(this.playerRig.group);

    this.applySettings();
    this.initParticlePool();
    this.resetWorldState('title');

    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHudSnapshot(true);
    this.clock.start();
    this.scheduleNextFrame();
  }

  private createAtmosphericDust() {
    const count = 210;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -28 + Math.random() * 104;
      positions[i * 3 + 1] = -7.6 + Math.random() * 27;
      positions[i * 3 + 2] = -74 + Math.random() * 118;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.dustParticle,
      size: 0.16,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  private static readonly SNOW_ZONES = [
    { minX: 17, maxX: 28, minZ: -16, maxZ: 14, minY: 0, maxY: 16 },
    { minX: 28, maxX: 43, minZ: -16, maxZ: 14, minY: 0, maxY: 16 },
    { minX: 28, maxX: 43, minZ: -30, maxZ: -16, minY: 0, maxY: 16 },
    { minX: 28, maxX: 46, minZ: -44, maxZ: -30, minY: 0, maxY: 16 },
    { minX: 43, maxX: 53, minZ: -18, maxZ: 14, minY: 0, maxY: 16 },
    { minX: 50, maxX: 58, minZ: 12, maxZ: 28, minY: 0, maxY: 16 },
    { minX: 17, maxX: 58, minZ: 26, maxZ: 44, minY: 0, maxY: 16 },
    { minX: -22, maxX: 16, minZ: 6, maxZ: 44, minY: 0, maxY: 16 },
    { minX: 12, maxX: 58, minZ: 44, maxZ: 78, minY: 0, maxY: 16 },
    { minX: -22, maxX: 12, minZ: 44, maxZ: 64, minY: 0, maxY: 16 },
    { minX: 58, maxX: 106, minZ: 26, maxZ: 48, minY: 0, maxY: 16 },
    { minX: 60, maxX: 112, minZ: 62, maxZ: 78, minY: 0, maxY: 16 },
    { minX: 53, maxX: 67, minZ: -16, maxZ: 6, minY: 16.3, maxY: 25 },
  ] as const;

  private createSnowfall() {
    const count = 400;
    const positions = new Float32Array(count * 3);
    const zoneIdx = new Uint8Array(count);
    const speeds = new Float32Array(count);
    const zones = ManorGameEngine.SNOW_ZONES;

    for (let i = 0; i < count; i++) {
      const zi = i % zones.length;
      const z = zones[zi];
      zoneIdx[i] = zi;
      speeds[i] = 2.2 + Math.random() * 1.9;
      positions[i * 3] = z.minX + Math.random() * (z.maxX - z.minX);
      positions[i * 3 + 1] = z.minY + Math.random() * (z.maxY - z.minY);
      positions[i * 3 + 2] = z.minZ + Math.random() * (z.maxZ - z.minZ);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.snowFlake,
      color: 0xe6f0fa,
      size: 0.27,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.snowZoneIdx = zoneIdx;
    this.snowSpeeds = speeds;
    this.snowPoints = new THREE.Points(geo, mat);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);
  }

  private updateSnowfall(dt: number) {
    if (!this.snowPoints || !this.snowZoneIdx || !this.snowSpeeds) return;
    const insideCastle = this.playerX >= 21.8 && this.playerX <= 50.2 && this.playerZ <= -44.0;
    const showSnow = this.playerY >= -1.5 && !insideCastle;
    this.snowPoints.visible = showSnow;
    if (!showSnow) return;
    const posAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const zones = ManorGameEngine.SNOW_ZONES;
    const t = this.clock.elapsedTime;
    const windX = 0.65 + Math.sin(t * 0.45) * 0.35;
    const windZ = 0.45 + Math.cos(t * 0.35) * 0.28;

    for (let i = 0; i < this.snowZoneIdx.length; i++) {
      const z = zones[this.snowZoneIdx[i]];
      const idx = i * 3;
      let x = arr[idx] + windX * dt;
      let y = arr[idx + 1] - this.snowSpeeds[i] * dt;
      let pz = arr[idx + 2] + windZ * dt;

      if (y < z.minY) y = z.maxY;
      if (x > z.maxX) x = z.minX;
      else if (x < z.minX) x = z.maxX;
      if (pz > z.maxZ) pz = z.minZ;
      else if (pz < z.minZ) pz = z.maxZ;

      arr[idx] = x;
      arr[idx + 1] = y;
      arr[idx + 2] = pz;
    }
    posAttr.needsUpdate = true;
  }

  private buildArchitecture() {
    this.wallColliders = buildWallColliders();

    const marbleMat = new THREE.MeshStandardMaterial({
      map: this.textures.marbleFloor,
      normalMap: this.textures.marbleNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: this.textures.marbleRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.22,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      map: this.textures.woodFloor,
      normalMap: this.textures.woodNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.woodRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.2,
    });
    const grateMat = new THREE.MeshStandardMaterial({
      map: this.textures.grateFloor,
      normalMap: this.textures.grateNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: this.textures.grateRough,
      roughness: 1.0,
      metalness: 0.4,
      envMapIntensity: 0.3,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.stoneFloor,
      normalMap: this.textures.stoneNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: this.textures.stoneRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.18,
    });
    const gardenMat = new THREE.MeshStandardMaterial({
      map: this.textures.gardenFloor,
      normalMap: this.textures.gardenNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: this.textures.gardenRough,
      roughness: 1.0,
      metalness: 0.01,
      envMapIntensity: 0.22,
    });
    const manorWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.manorWall,
      normalMap: this.textures.manorNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: this.textures.manorRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.18,
    });
    const labWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.labWall,
      normalMap: this.textures.labNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.labRough,
      roughness: 1.0,
      metalness: 0.15,
      envMapIntensity: 0.25,
    });
    const towerWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.towerWall,
      normalMap: this.textures.towerNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: this.textures.towerRough,
      roughness: 1.0,
      metalness: 0.34,
      envMapIntensity: 0.28,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      map: this.textures.hedgeWall,
      normalMap: this.textures.hedgeNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.15,
    });
    const woodHouseWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.woodHouseWall,
      normalMap: this.textures.woodHouseNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: this.textures.woodHouseRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.18,
    });
    const chapelWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.chapelWall,
      normalMap: this.textures.chapelNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: this.textures.chapelRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.18,
    });
    const castleWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.castleWall,
      normalMap: this.textures.castleNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: this.textures.castleRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.18,
    });
    const castleFloorMat = new THREE.MeshStandardMaterial({
      map: this.textures.castleFloor,
      normalMap: this.textures.castleFloorNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.castleFloorRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.2,
    });
    const glassWallMat = new THREE.MeshStandardMaterial({
      color: 0x3b6e52,
      roughness: 0.32,
      metalness: 0.08,
      transparent: true,
      opacity: 0.36,
      envMapIntensity: 0.3,
    });
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltFloor,
      normalMap: this.textures.asphaltNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.asphaltRough,
      roughness: 1.0,
      metalness: 0.04,
      envMapIntensity: 0.2,
    });
    const tileMat = new THREE.MeshStandardMaterial({
      map: this.textures.hospitalTile,
      normalMap: this.textures.hospitalNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: this.textures.hospitalRough,
      roughness: 1.0,
      metalness: 0.03,
      envMapIntensity: 0.24,
    });
    const rpdWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.rpdWall,
      normalMap: this.textures.rpdNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.rpdRough,
      roughness: 1.0,
      metalness: 0.03,
      envMapIntensity: 0.2,
    });
    const villaWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.villaWall,
      normalMap: this.textures.villaNormal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: this.textures.villaRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.2,
    });
    const stationWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.stationWall,
      normalMap: this.textures.stationNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.stationRough,
      roughness: 1.0,
      metalness: 0.1,
      envMapIntensity: 0.22,
    });
    const ruinedWallMat = new THREE.MeshStandardMaterial({
      map: this.textures.woodHouseWall,
      normalMap: this.textures.woodHouseNormal,
      color: 0x6b5c54,
      roughness: 0.96,
      metalness: 0.02,
      envMapIntensity: 0.14,
    });
    const manorCeilingMat = new THREE.MeshStandardMaterial({ color: 0x100b09, roughness: 0.92, metalness: 0.02, envMapIntensity: 0.15 });
    const labCeilingMat = new THREE.MeshStandardMaterial({ color: 0x0b1015, roughness: 0.78, metalness: 0.2, envMapIntensity: 0.2 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x161c22, roughness: 0.68, metalness: 0.42, envMapIntensity: 0.25 });
    const railWoodMat = new THREE.MeshStandardMaterial({ color: 0x2d180e, roughness: 0.84, metalness: 0.04, envMapIntensity: 0.18 });
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x4f0d12, roughness: 0.96, envMapIntensity: 0.12 });

    this.disposables.push(
      marbleMat,
      woodMat,
      grateMat,
      stoneMat,
      gardenMat,
      manorWallMat,
      labWallMat,
      towerWallMat,
      hedgeMat,
      woodHouseWallMat,
      chapelWallMat,
      castleWallMat,
      castleFloorMat,
      asphaltMat,
      tileMat,
      rpdWallMat,
      villaWallMat,
      stationWallMat,
      ruinedWallMat,
      glassWallMat,
      manorCeilingMat,
      labCeilingMat,
      fenceMat,
      railWoodMat,
      carpetMat
    );

    const geoBuckets = new Map<
      string,
      { mat: THREE.Material; castShadow: boolean; receiveShadow: boolean; geos: THREE.BufferGeometry[] }
    >();
    const pushGeo = (
      mat: THREE.Material,
      geo: THREE.BufferGeometry,
      castShadow = false,
      receiveShadow = false
    ) => {
      const key = `${mat.uuid}_${castShadow ? 1 : 0}_${receiveShadow ? 1 : 0}`;
      let bucket = geoBuckets.get(key);
      if (!bucket) {
        bucket = { mat, castShadow, receiveShadow, geos: [] };
        geoBuckets.set(key, bucket);
      }
      bucket.geos.push(geo);
    };

    const addSegmentedFloor = (
      pieces: Array<{ w: number; d: number; x: number; z: number }>,
      y: number,
      flMat: THREE.Material,
      underMat: THREE.Material | null
    ) => {
      for (const p of pieces) {
        const flGeo = new THREE.PlaneGeometry(p.w, p.d);
        flGeo.rotateX(-Math.PI / 2);
        flGeo.translate(p.x, y, p.z);
        pushGeo(flMat, flGeo, false, true);
        if (underMat) {
          const underGeo = new THREE.PlaneGeometry(p.w, p.d);
          underGeo.rotateX(Math.PI / 2);
          underGeo.translate(p.x, y - 0.14, p.z);
          pushGeo(underMat, underGeo, false, false);
        }
      }
    };

    for (const room of ROOMS) {
      if (room.id === 'tower_stairwell' || room.id === 'castle_stairwell') continue;

      const w = room.bounds.maxX - room.bounds.minX;
      const d = room.bounds.maxZ - room.bounds.minZ;
      const cx = (room.bounds.minX + room.bounds.maxX) / 2;
      const cz = (room.bounds.minZ + room.bounds.maxZ) / 2;

      if (room.id === 'b1_stairwell') {
        const rampGeo = new THREE.PlaneGeometry(w, 5.2, 1, 8);
        rampGeo.rotateX(-Math.PI / 2);
        const pos = rampGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const lz = pos.getZ(i);
          const t = THREE.MathUtils.clamp((2.6 - lz) / 5.2, 0, 1);
          pos.setY(i, -3.6 * t);
        }
        rampGeo.computeVertexNormals();
        rampGeo.translate(cx, 0, -20.5);
        pushGeo(grateMat, rampGeo, false, true);

        const ceilRampGeo = new THREE.PlaneGeometry(w, 5.2, 1, 8);
        ceilRampGeo.rotateX(Math.PI / 2);
        const cPos = ceilRampGeo.attributes.position;
        for (let i = 0; i < cPos.count; i++) {
          const lz = cPos.getZ(i);
          const t = THREE.MathUtils.clamp((2.6 - lz) / 5.2, 0, 1);
          cPos.setY(i, 4.2 - 4.4 * t);
        }
        ceilRampGeo.computeVertexNormals();
        ceilRampGeo.translate(cx, 0, -20.5);
        pushGeo(labCeilingMat, ceilRampGeo, false, false);

        const flatLabGeo = new THREE.PlaneGeometry(w, 5.4);
        flatLabGeo.rotateX(-Math.PI / 2);
        flatLabGeo.translate(cx, -3.6, -25.5);
        pushGeo(grateMat, flatLabGeo, false, true);

        const flatCeilGeo = new THREE.PlaneGeometry(w, 5.4);
        flatCeilGeo.rotateX(Math.PI / 2);
        flatCeilGeo.translate(cx, -0.2, -25.5);
        pushGeo(labCeilingMat, flatCeilGeo, false, false);
      } else if (room.id === 'cottage_2f') {
        addSegmentedFloor(
          [
            { w: 9.4, d: 12.0, x: 29.3, z: 20.0 },
            { w: 2.6, d: 2.5, x: 23.3, z: 15.25 },
            { w: 2.6, d: 3.5, x: 23.3, z: 24.25 },
          ],
          3.8,
          woodMat,
          manorCeilingMat
        );
        const ceilGeo = new THREE.PlaneGeometry(w + 0.4, d + 0.4);
        ceilGeo.rotateX(Math.PI / 2);
        ceilGeo.translate(cx, room.ceilY, cz);
        pushGeo(manorCeilingMat, ceilGeo, false, false);
      } else if (room.id === 'rpd_main_hall') {
        // Cut out west B1 stairs opening (x: 76..81.5, z: -3..3)
        addSegmentedFloor(
          [
            { w: 30.0, d: 23.0, x: 91.0, z: 14.5 },
            { w: 24.5, d: 11.0, x: 93.75, z: -2.5 },
            { w: 5.5, d: 5.0, x: 78.75, z: -5.5 },
          ],
          0,
          marbleMat,
          null
        );
        const ceilGeo = new THREE.PlaneGeometry(w + 0.4, 18.4);
        ceilGeo.rotateX(Math.PI / 2);
        ceilGeo.translate(cx, room.ceilY, 17.0);
        pushGeo(manorCeilingMat, ceilGeo, false, false);
      } else if (room.id === 'tall_lady_hall') {
        // Cut out west B1 wine cellar stairs opening (x: -24..-19.5, z: 70..76)
        addSegmentedFloor(
          [
            { w: 19.5, d: 22.0, x: -9.75, z: 75.0 },
            { w: 4.5, d: 6.0, x: -21.75, z: 67.0 },
            { w: 4.5, d: 10.0, x: -21.75, z: 81.0 },
          ],
          0,
          marbleMat,
          null
        );
        const ceilGeo = new THREE.PlaneGeometry(w + 0.4, d + 0.4);
        ceilGeo.rotateX(Math.PI / 2);
        ceilGeo.translate(cx, room.ceilY, cz);
        pushGeo(manorCeilingMat, ceilGeo, false, false);
      } else if (room.id === 'hospital_icu') {
        // Cut out east stairs opening (x: 125.5..130, z: 14..20)
        addSegmentedFloor(
          [
            { w: 19.5, d: 18.0, x: 115.75, z: 17.0 },
            { w: 4.5, d: 6.0, x: 127.75, z: 11.0 },
            { w: 4.5, d: 6.0, x: 127.75, z: 23.0 },
          ],
          4.2,
          tileMat,
          labCeilingMat
        );
        const ceilGeo = new THREE.PlaneGeometry(w + 0.4, d + 0.4);
        ceilGeo.rotateX(Math.PI / 2);
        ceilGeo.translate(cx, room.ceilY, cz);
        pushGeo(labCeilingMat, ceilGeo, false, false);
      } else {
        const mat =
          room.floorStyle === 'marble'
            ? marbleMat
            : room.floorStyle === 'wood'
              ? woodMat
              : room.floorStyle === 'grate'
                ? grateMat
                : room.floorStyle === 'garden'
                  ? gardenMat
                  : room.floorStyle === 'castle'
                    ? castleFloorMat
                    : room.floorStyle === 'asphalt'
                      ? asphaltMat
                      : room.floorStyle === 'tile'
                        ? tileMat
                        : stoneMat;
        const floorGeo = new THREE.PlaneGeometry(w, d);
        floorGeo.rotateX(-Math.PI / 2);
        floorGeo.translate(cx, room.floorY, cz);
        pushGeo(mat, floorGeo, false, true);

        if (room.floorY > 0.5) {
          const underGeo = new THREE.PlaneGeometry(w + 0.15, d + 0.15);
          underGeo.rotateX(Math.PI / 2);
          underGeo.translate(cx, room.floorY - 0.12, cz);
          pushGeo(room.building === 'tower' || room.building === 'hospital' ? labCeilingMat : manorCeilingMat, underGeo, false, false);
        }

        if (!room.isOutdoor && !room.isDestroyed) {
          const ceilMat =
            room.building === 'greenhouse'
              ? glassWallMat
              : room.building === 'tower' || room.building === 'hospital' || room.floor === 'B1' || room.floor === 'B2' || room.building === 'armory'
                ? labCeilingMat
                : manorCeilingMat;
          const ceilGeo = new THREE.PlaneGeometry(w + 0.4, d + 0.4);
          ceilGeo.rotateX(Math.PI / 2);
          ceilGeo.translate(cx, room.ceilY, cz);
          pushGeo(ceilMat, ceilGeo, false, false);
        }
      }
    }

    // 5-Floor Switchback Steel Stairwell Core
    const towerStairs = createTowerStaircase(grateMat);
    this.scene.add(towerStairs);
    const shaftRoofGeo = new THREE.PlaneGeometry(6.4, 22.4);
    shaftRoofGeo.rotateX(Math.PI / 2);
    shaftRoofGeo.translate(70, 20.0, -5);
    pushGeo(labCeilingMat, shaftRoofGeo, false, false);

    // 6-Floor Ashwood Castle Stone Switchback Staircase
    const castleStairs = createCastleStaircase(castleFloorMat, stoneMat);
    this.scene.add(castleStairs);
    const castleShaftRoofGeo = new THREE.PlaneGeometry(6.4, 30.4);
    castleShaftRoofGeo.rotateX(Math.PI / 2);
    castleShaftRoofGeo.translate(47, 17.6, -59);
    pushGeo(manorCeilingMat, castleShaftRoofGeo, false, false);

    // Foyer Crimson Velvet Runner Carpet
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 7.6), carpetMat);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.025, 2.0);
    runner.receiveShadow = true;
    this.scene.add(runner);

    // Surrounding Snowbound Forest Terrain & Merged Pines framing valley, pond, village, villa, castle & city
    const forestFloor = new THREE.Mesh(new THREE.PlaneGeometry(280, 260), gardenMat);
    forestFloor.rotation.x = -Math.PI / 2;
    forestFloor.position.set(50, -0.08, 0);
    this.scene.add(forestFloor);

    const pineCoords: Array<[number, number]> = [
      [-31, -8], [-31, 4], [-22, -10], [-24, 12], [-24, 24], [-24, 38],
      [-26, 52], [4, 48], [8, 62], [44, 72], [55, 62], [52, 11],
      [25, -21], [25, -28], [25, -37], [16, -48], [16, -60], [16, -72],
      [24, -79], [36, -79], [48, -79], [56, -68], [56, -56], [56, -46],
      [48, -36], [55, -37], [60, -26], [55, 9], [64, 9], [74, -18], [74, -32],
      [110, -14], [110, -28], [114, 52], [114, 70], [48, 80], [20, 82],
    ];
    this.scene.add(createMergedPineForest(pineCoords, -0.08));

    // Vines, Weeds & Moss scattered across Pond, Ruined Village, Villa, Castle, R.P.D., Station & Garden
    const mossBoxes: Array<{ x: number; y: number; z: number; s: number; rotY: number }> = [];
    const weedSpots: Array<{ x: number; y: number; z: number; s: number; rotY: number }> = [];
    const vineSpots: Array<{ x: number; y: number; z: number; len: number; rotY: number }> = [];
    const hRand = (seed: number) => {
      const n = Math.sin(seed * 127.1 + 31.7) * 43758.5453;
      return n - Math.floor(n);
    };
    const addFoliageZone = (x0: number, x1: number, z0: number, z1: number, y: number, count: number, wallVineY?: number) => {
      for (let i = 0; i < count; i++) {
        const s = x0 * 7 + z0 * 13 + i * 19;
        const fx = x0 + hRand(s + 1) * (x1 - x0);
        const fz = z0 + hRand(s + 2) * (z1 - z0);
        const rot = hRand(s + 3) * Math.PI * 2;
        if (i % 2 === 0) {
          mossBoxes.push({ x: fx, y, z: fz, s: 0.9 + hRand(s + 4) * 1.4, rotY: rot });
        } else {
          weedSpots.push({ x: fx, y, z: fz, s: 0.75 + hRand(s + 5) * 0.9, rotY: rot });
        }
        if (wallVineY && i % 3 === 0) {
          vineSpots.push({ x: fx, y: wallVineY, z: i % 6 === 0 ? z0 + 0.25 : z1 - 0.25, len: 1.4 + hRand(s + 6) * 2.0, rotY: rot });
        }
      }
    };
    addFoliageZone(18, 42, -14, 12, 0, 32, 2.4); // Botanical Garden
    addFoliageZone(-20, 14, 8, 25, 0, 26, 2.3); // Frozen Pond banks
    addFoliageZone(-20, 14, 27, 43, 0, 22); // Ruined Hamlet West
    addFoliageZone(14, 56, 45, 65, 0, 28); // Village South Lane
    addFoliageZone(13, 37, 67, 77, 0, 26, 3.6); // Abandoned Ruined Houses
    addFoliageZone(-21, 10, 45, 63, 0, 22, 2.4); // Tall Lady Courtyard
    addFoliageZone(24, 42, -72, -46, -8.0, 16); // Castle B2 Ossuary mold/moss
    addFoliageZone(24, 42, -72, -46, -4.0, 14); // Castle B1 Cellar moss
    addFoliageZone(60, 104, 27, 47, 0, 24); // Raccoon City Avenue
    addFoliageZone(78, 104, -36, -10, 0, 18, 5.2); // Miranda Fungal Sanctum hanging vines
    addFoliageZone(62, 108, 63, 77, 0, 18); // Train Platform overgrown tracks
    this.scene.add(createVegetationCluster(this.textures, mossBoxes, weedSpots, vineSpots));

    // 3D Walls, Railings, Hedges, Glass, Timber, Stone & Fences
    for (const wRect of this.wallColliders) {
      const w = wRect.maxX - wRect.minX;
      const d = wRect.maxZ - wRect.minZ;
      const h = wRect.maxY - wRect.minY;
      const cx = (wRect.minX + wRect.maxX) / 2;
      const cy = wRect.minY + h / 2;
      const cz = (wRect.minZ + wRect.maxZ) / 2;

      if (wRect.isRailing) {
        if (wRect.minY >= 3.8 || wRect.maxY >= 4.0) {
          const railMat = wRect.minY >= 15.0 ? fenceMat : railWoodMat;
          const topRailGeo = new THREE.BoxGeometry(w, 0.14, d);
          topRailGeo.translate(cx, wRect.maxY - 0.07, cz);
          pushGeo(railMat, topRailGeo, false, false);
          const span = Math.max(w, d);
          const alongX = w >= d;
          const posts = Math.max(2, Math.floor(span / 0.75));
          for (let i = 0; i <= posts; i++) {
            const offset = -span / 2 + (i / posts) * span;
            const balGeo = new THREE.BoxGeometry(0.1, Math.min(h, 1.3), 0.1);
            balGeo.translate(
              cx + (alongX ? offset : 0),
              wRect.maxY - Math.min(h, 1.3) / 2,
              cz + (alongX ? 0 : offset)
            );
            pushGeo(railMat, balGeo, false, false);
          }
        }
      } else if (wRect.isHedge) {
        const hedgeGeo = new THREE.BoxGeometry(w + 0.18, h, d + 0.18);
        hedgeGeo.translate(cx, cy, cz);
        pushGeo(hedgeMat, hedgeGeo, true, true);
      } else if (wRect.isFence) {
        const curbGeo = new THREE.BoxGeometry(w, 0.45, d);
        curbGeo.translate(cx, wRect.minY + 0.225, cz);
        pushGeo(stoneMat, curbGeo, false, false);
        const railGeo = new THREE.BoxGeometry(w, 0.12, d * 0.4);
        railGeo.translate(cx, wRect.minY + 2.25, cz);
        pushGeo(fenceMat, railGeo, false, false);
        const span = Math.max(w, d);
        const alongX = w >= d;
        const count = Math.max(2, Math.floor(span / 0.75));
        for (let i = 0; i <= count; i++) {
          const offset = -span / 2 + (i / count) * span;
          const postGeo = new THREE.BoxGeometry(0.08, 1.85, 0.08);
          postGeo.translate(cx + (alongX ? offset : 0), wRect.minY + 1.35, cz + (alongX ? 0 : offset));
          pushGeo(fenceMat, postGeo, false, false);
        }
      } else {
        const mat = wRect.isGlass
          ? glassWallMat
          : wRect.isRpd
            ? rpdWallMat
            : wRect.isHospital
              ? tileMat
              : wRect.isStation
                ? stationWallMat
                : wRect.isVilla
                  ? villaWallMat
                  : wRect.isRuined
                    ? ruinedWallMat
                    : wRect.isCastle
                      ? castleWallMat
                      : wRect.isWoodHouse
                        ? woodHouseWallMat
                        : wRect.isChapel
                          ? chapelWallMat
                          : wRect.isTower
                            ? towerWallMat
                            : wRect.isLab
                              ? labWallMat
                              : manorWallMat;
        const wallGeo = new THREE.BoxGeometry(w, h, d);
        wallGeo.translate(cx, cy, cz);
        const casts =
          !wRect.isGlass &&
          wRect.minY >= 0 &&
          Boolean(wRect.isWoodHouse || wRect.isChapel || wRect.isTower || wRect.isRpd || wRect.isVilla);
        pushGeo(mat, wallGeo, casts, true);
      }
    }

    // Header lintels above doorways
    for (const door of DOORS) {
      const isCastle = door.roomA.startsWith('castle_') || door.roomB.startsWith('castle_');
      const isTower = door.roomA.startsWith('tower_') || door.roomB.startsWith('tower_');
      const isLab = !isCastle && (door.floor === 'B1' || door.roomB === 'armory_shed');
      const isWood = door.roomB === 'cottage_1f' || door.roomB === 'frozen_mill';
      const isRuined = door.roomB === 'abandoned_house_1' || door.roomB === 'abandoned_house_2';
      const isVilla = door.roomB === 'tall_lady_hall';
      const isRpd = door.roomB.startsWith('rpd_');
      const isHospital = door.roomB.startsWith('hospital_');
      const isStation = door.roomB.startsWith('train_');
      const isChapel = door.roomB === 'chapel_nave';
      const baseY = door.y + 2.8;
      const lintelH = isCastle
        ? door.floor === '4F'
          ? 2.2
          : door.floor === 'B1' || door.floor === 'B2'
            ? 1.2
            : 1.4
        : isVilla
          ? 3.0
          : isRpd
            ? 3.6
            : isStation
              ? 2.0
              : isChapel
                ? 3.6
                : isTower || isLab || isHospital
                  ? 1.2
                  : isWood || isRuined
                    ? 1.0
                    : 1.4;
      const w = door.axis === 'x' ? door.width + 0.2 : 0.42;
      const d = door.axis === 'z' ? door.width + 0.2 : 0.42;
      const mat = isRpd
        ? rpdWallMat
        : isHospital
          ? tileMat
          : isStation
            ? stationWallMat
            : isVilla
              ? villaWallMat
              : isRuined
                ? ruinedWallMat
                : isCastle
                  ? castleWallMat
                  : isChapel
                    ? chapelWallMat
                    : isWood
                      ? woodHouseWallMat
                      : isTower
                        ? towerWallMat
                        : isLab
                          ? labWallMat
                          : manorWallMat;
      const lintelGeo = new THREE.BoxGeometry(w, lintelH, d);
      lintelGeo.translate(door.x, baseY + lintelH / 2, door.z);
      pushGeo(mat, lintelGeo, false, false);
    }

    for (const bucket of geoBuckets.values()) {
      const merged = mergeGeometries(bucket.geos, false);
      for (const geo of bucket.geos) geo.dispose();
      if (merged) {
        const mesh = new THREE.Mesh(merged, bucket.mat);
        mesh.castShadow = bucket.castShadow;
        mesh.receiveShadow = bucket.receiveShadow;
        this.scene.add(mesh);
      }
    }

    // Props
    let paintIdx = 0;
    for (const prop of PROPS) {
      const room = ROOMS.find((r) => r.id === prop.roomId)!;
      const model = createPropModel(prop, this.textures, this.isSoftwareGl, paintIdx);
      if (prop.kind === 'painting') paintIdx++;
      const floorBase = room.floorY;
      model.position.y = floorBase;
      this.scene.add(model);

      if (prop.collider) {
        const pH = prop.collider.height ?? 3.0;
        this.propColliders.push({
          minX: prop.x - prop.collider.halfW,
          maxX: prop.x + prop.collider.halfW,
          minZ: prop.z - prop.collider.halfD,
          maxZ: prop.z + prop.collider.halfD,
          minY: floorBase,
          maxY: floorBase + pH,
        });
      }
    }

    // Interactive Cupboards & Drawers
    for (const cont of CONTAINERS) {
      const room = ROOMS.find((r) => r.id === cont.roomId)!;
      const rig = createContainerModel(cont, this.textures);
      rig.group.position.y = room.floorY;
      this.scene.add(rig.group);
      this.containerRigs.set(cont.id, rig);

      const rot = cont.rotY ?? 0;
      const swap = Math.abs(Math.sin(rot)) > 0.7;
      const baseW = cont.collider?.halfW ?? 0.65;
      const baseD = cont.collider?.halfD ?? 0.36;
      const hw = swap ? baseD : baseW;
      const hd = swap ? baseW : baseD;
      const pH = cont.collider?.height ?? (cont.kind === 'cupboard' ? 1.95 : 1.05);
      this.propColliders.push({
        minX: cont.x - hw,
        maxX: cont.x + hw,
        minZ: cont.z - hd,
        maxZ: cont.z + hd,
        minY: room.floorY,
        maxY: room.floorY + pH,
      });
    }

    // Merchant Wagons & Lantern Lights (1 Before Every Boss)
    for (const merch of MERCHANTS) {
      const room = ROOMS.find((r) => r.id === merch.roomId)!;
      const mGroup = createMerchantModel(merch, this.textures);
      mGroup.position.y = room.floorY;
      this.scene.add(mGroup);

      const rot = merch.rotY ?? 0;
      const swap = Math.abs(Math.sin(rot)) > 0.7;
      const hw = swap ? 0.65 : 1.15;
      const hd = swap ? 1.15 : 0.65;
      this.propColliders.push({
        minX: merch.x - hw,
        maxX: merch.x + hw,
        minZ: merch.z - hd,
        maxZ: merch.z + hd,
        minY: room.floorY,
        maxY: room.floorY + 2.4,
      });

      const lantern = new THREE.PointLight(0xffaa3b, 6.8, 9.5, 1.7);
      lantern.position.set(merch.x, room.floorY + 2.15, merch.z);
      this.scene.add(lantern);
      this.roomPointLights.push({
        light: lantern,
        x: merch.x,
        y: room.floorY + 2.15,
        z: merch.z,
      });
    }

    // Doors
    for (const door of DOORS) {
      const unlocked = !door.requiredKey && !door.requiresPower && !door.lockedByPuzzle;
      const rig = createDoorAssembly(door, unlocked);
      this.scene.add(rig.group);
      this.doorRigs.set(door.id, rig);
    }
  }

  private initParticlePool() {
    const geo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xb91c1c, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.4 });
    }
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count = 8, speedScale = 1) {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.life <= 0) {
        p.mesh.position.set(x, y, z);
        (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1;
        p.mesh.visible = true;
        p.vx = (Math.random() - 0.5) * 4.2 * speedScale;
        p.vy = (1.2 + Math.random() * 2.8) * speedScale;
        p.vz = (Math.random() - 0.5) * 4.2 * speedScale;
        p.maxLife = 0.28 + Math.random() * 0.24;
        p.life = p.maxLife;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  private recomputeCapacities() {
    this.pistolMaxMag = FIREARM_META.pistol.baseCap + FIREARM_META.pistol.capBonuses[this.upgrades.pistol.capacity];
    this.shotgunMaxMag = FIREARM_META.shotgun.baseCap + FIREARM_META.shotgun.capBonuses[this.upgrades.shotgun.capacity];
    this.revolverMaxMag = FIREARM_META.revolver.baseCap + FIREARM_META.revolver.capBonuses[this.upgrades.revolver.capacity];
    this.sniperMaxMag = FIREARM_META.sniper.baseCap + FIREARM_META.sniper.capBonuses[this.upgrades.sniper.capacity];
  }

  public resetWorldState(targetPhase: GameHudSnapshot['phase'] = 'playing') {
    this.phase = targetPhase;
    this.hp = 200;
    this.maxHp = 200;
    this.stamina = 100;
    this.exhausted = false;
    this.lei = 0;

    // Start completely UNARMED: zero weapons & zero ammo!
    this.ownedWeapons = new Set<WeaponId>();
    this.equippedWeapon = null;
    this.pistolMag = 0;
    this.pistolReserve = 0;
    this.shotgunMag = 0;
    this.shotgunReserve = 0;
    this.revolverMag = 0;
    this.revolverReserve = 0;
    this.sniperMag = 0;
    this.sniperReserve = 0;
    this.grenadesCount = 0;
    this.molotovsCount = 0;
    this.upgrades = {
      pistol: { firepower: 0, capacity: 0, reload: 0 },
      shotgun: { firepower: 0, capacity: 0, reload: 0 },
      revolver: { firepower: 0, capacity: 0, reload: 0 },
      sniper: { firepower: 0, capacity: 0, reload: 0 },
    };
    this.recomputeCapacities();

    this.shopStock = {};
    for (const offer of SHOP_OFFERS) {
      this.shopStock[offer.id] = offer.initialStock;
    }
    this.activeShop = null;

    this.reloading = false;
    this.reloadTimer = 0;
    this.shootCooldown = 0;
    this.meleeAnimTimer = 0;
    this.hitstopTimer = 0;
    this.hitConfirmTimer = 0;
    this.shakeIntensity = 0;
    this.hurtCooldown = 0;
    this.heartbeatTimer = 0;

    this.playerX = 0;
    this.playerY = 0;
    this.playerZ = 4.0;
    this.playerYaw = Math.PI;
    this.playerPitch = 0;
    this.playerWalkPhase = 0;

    this.syncWeaponRigVisibility();
    this.fpRig.root.visible = false;
    this.playerRig.group.visible = false;

    this.visitedRooms = new Set<RoomId>(['main_foyer']);
    this.collectedItems.clear();
    this.openedContainers.clear();
    this.keysOwned.clear();
    this.solvedPuzzles.clear();
    this.towerPowerOn = false;
    this.herbsCount = 0;
    this.spraysCount = 0;
    this.kills = 0;
    this.elapsedSeconds = 0;
    this.lastAutoSaveTime = -20;
    this.activeNote = null;
    this.activePuzzle = null;
    this.activeCutscene = null;
    this.triggeredCutscenes.clear();
    this.pendingVictory = false;
    this.promptText = null;
    this.toastText =
      targetPhase === 'playing'
        ? 'Unarmed. Search West Study (left) for Combat Knife & check drawers for Lei.'
        : null;
    this.toastTimer = targetPhase === 'playing' ? 5.5 : 0;

    // Clear active projectiles & fire pools
    for (const pr of this.thrownProjectiles) this.scene.remove(pr.mesh);
    this.thrownProjectiles = [];
    for (const fp of this.firePools) this.scene.remove(fp.group);
    this.firePools = [];

    if (targetPhase === 'playing') {
      this.camera.fov = this.settings.fov;
      this.camera.updateProjectionMatrix();
      this.syncPlayerCamera(0);
    }

    for (const rig of this.containerRigs.values()) {
      rig.currentOpen = 0;
      rig.targetOpen = 0;
      if (rig.leftDoorPivot) rig.leftDoorPivot.rotation.y = 0;
      if (rig.rightDoorPivot) rig.rightDoorPivot.rotation.y = 0;
      if (rig.drawerPivot) rig.drawerPivot.position.z = 0;
    }

    this.doorsState = {};
    for (const door of DOORS) {
      const unlocked = !door.requiredKey && !door.requiresPower && !door.lockedByPuzzle;
      this.doorsState[door.id] = { id: door.id, unlocked, inspected: false };
      const rig = this.doorRigs.get(door.id);
      if (rig) {
        rig.currentAngle = 0;
        rig.targetAngle = 0;
        rig.pivot.rotation.y = 0;
        const gemHex = door.isExitGate ? (unlocked ? 0x22c55e : 0xef4444) : unlocked ? 0x3b82f6 : 0xef4444;
        rig.statusGemMat.color.setHex(gemHex);
        rig.statusGemMat.emissive.setHex(gemHex);
      }
    }

    for (const [, mesh] of this.itemMeshes) {
      this.scene.remove(mesh);
    }
    this.itemMeshes.clear();
    this.itemSpinners.clear();
    for (const item of ITEMS) {
      const room = ROOMS.find((r) => r.id === item.roomId)!;
      const mesh = createItemPickupModel(item);
      const baseY = room.floorY + (item.tableHeight ?? 0);
      mesh.position.set(item.x, baseY, item.z);
      if (item.containerId) {
        mesh.visible = false;
      }
      this.scene.add(mesh);
      this.itemMeshes.set(item.id, mesh);
      const spinner = mesh.getObjectByName('spinner');
      if (spinner) {
        if (item.type === 'note') {
          spinner.position.y = 0.015;
          spinner.rotation.y = 0;
        }
        this.itemSpinners.set(item.id, spinner);
      }
    }

    for (const e of this.enemyRuntimes) {
      this.scene.remove(e.rig.group);
    }
    this.enemyRuntimes = ENEMIES.map((def) => {
      const room = ROOMS.find((r) => r.id === def.roomId)!;
      const rig = createZombieModel(def.kind, this.textures.contactShadow);
      rig.group.position.set(def.x, room.floorY, def.z);
      this.scene.add(rig.group);
      return {
        def,
        rig,
        x: def.x,
        y: room.floorY,
        z: def.z,
        yaw: Math.random() * Math.PI * 2,
        hp: def.hp,
        maxHp: def.hp,
        alive: true,
        staggerTimer: 0,
        hitFlashTimer: 0,
        attackCooldown: 0,
        groanCooldown: 2 + Math.random() * 5,
        walkPhase: Math.random() * 6,
      };
    });

    this.emitHudSnapshot(true);
  }

  private syncWeaponRigVisibility() {
    for (const w of WEAPON_ORDER) {
      this.fpRig.groups[w].visible = this.equippedWeapon === w;
    }
    this.fpRig.muzzleFlash.visible = false;
  }

  public equipWeapon(weaponId: WeaponId) {
    if ((this.phase !== 'playing' && this.phase !== 'paused') || !this.ownedWeapons.has(weaponId)) return;
    if (weaponId === 'grenade' && this.grenadesCount <= 0) {
      this.showToast('No Frag Grenades left.');
      return;
    }
    if (weaponId === 'molotov' && this.molotovsCount <= 0) {
      this.showToast('No Molotov Cocktails left.');
      return;
    }
    this.reloading = false;
    this.reloadTimer = 0;
    this.equippedWeapon = weaponId;
    this.syncWeaponRigVisibility();
    this.emitHudSnapshot(true);
  }

  private cycleWeapon(dir: number) {
    const available = WEAPON_ORDER.filter((w) => {
      if (!this.ownedWeapons.has(w)) return false;
      if (w === 'grenade' && this.grenadesCount <= 0) return false;
      if (w === 'molotov' && this.molotovsCount <= 0) return false;
      return true;
    });
    if (available.length <= 1) return;
    const idx = this.equippedWeapon ? available.indexOf(this.equippedWeapon) : 0;
    const next = available[(Math.max(0, idx) + dir + available.length) % available.length];
    this.equipWeapon(next);
  }

  public startGame() {
    soundEngine.startAmbience();
    this.resetWorldState('playing');
    this.triggerCutscene('intro_manor');
  }

  public togglePause() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.heldKeys.clear();
      this.exitPointerLock();
      this.emitHudSnapshot(true);
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.tryLockPointer();
      this.emitHudSnapshot(true);
    }
  }

  public closeNote() {
    this.activeNote = null;
    this.tryLockPointer();
    this.emitHudSnapshot(true);
  }

  public closePuzzle() {
    this.activePuzzle = null;
    this.tryLockPointer();
    this.emitHudSnapshot(true);
  }

  public closeShop() {
    this.activeShop = null;
    this.tryLockPointer();
    this.emitHudSnapshot(true);
  }

  public closeCutscene() {
    this.activeCutscene = null;
    if (this.pendingVictory) {
      this.pendingVictory = false;
      this.phase = 'victory';
      this.exitPointerLock();
      soundEngine.playVictory();
    } else if (this.phase === 'playing' && !this.externalPaused) {
      this.tryLockPointer();
    }
    this.emitHudSnapshot(true);
  }

  private triggerCutscene(id: CutsceneId) {
    if (this.triggeredCutscenes.has(id)) return;
    this.triggeredCutscenes.add(id);
    this.activeCutscene = CUTSCENES[id];
    this.heldKeys.clear();
    this.mouseAiming = false;
    this.leftMouseDown = false;
    this.exitPointerLock();
    this.emitHudSnapshot(true);
  }

  private loadSettingsFromStorage() {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      this.settings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        keyBindings: {
          ...DEFAULT_KEY_BINDINGS,
          ...(parsed.keyBindings ?? {}),
        },
      };
    } catch {
      // Ignore malformed settings
    }
  }

  private saveSettingsToStorage() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore quota errors
    }
  }

  private applySettings() {
    this.renderer.toneMappingExposure = THREE.MathUtils.clamp(this.settings.brightness, 0.65, 1.5);
    const pr = this.isSoftwareGl
      ? 1
      : this.settings.quality === 'low'
        ? 0.8
        : this.settings.quality === 'high'
          ? Math.min(window.devicePixelRatio || 1, 1.65)
          : Math.min(window.devicePixelRatio || 1, 1.2);
    this.renderer.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.quality !== 'low';
    soundEngine.setMasterVolume(this.settings.masterVolume);
    soundEngine.setMuted(this.settings.muted);
  }

  public updateSettings(
    partial: Partial<Omit<GameSettings, 'keyBindings'>> & {
      keyBindings?: Partial<Record<KeyBindingAction, string>>;
    }
  ) {
    this.settings = {
      ...this.settings,
      ...partial,
      keyBindings: {
        ...this.settings.keyBindings,
        ...(partial.keyBindings ?? {}),
      },
    };
    this.applySettings();
    this.saveSettingsToStorage();
    this.emitHudSnapshot(true);
  }

  public resetKeyBindings() {
    this.settings = {
      ...this.settings,
      keyBindings: { ...DEFAULT_KEY_BINDINGS },
    };
    this.saveSettingsToStorage();
    this.showToast('Key bindings reset to defaults.');
    this.emitHudSnapshot(true);
  }

  public togglePerspective() {
    const next = this.settings.perspective === 'first_person' ? 'third_person' : 'first_person';
    this.updateSettings({ perspective: next });
    this.showToast(next === 'third_person' ? 'Camera View: Third-Person Over-Shoulder' : 'Camera View: First-Person');
  }

  private loadSavesFromStorage() {
    try {
      const raw = localStorage.getItem(SAVES_STORAGE_KEY);
      if (!raw) {
        this.savesList = [];
        return;
      }
      const parsed = JSON.parse(raw) as SavedGameRecord[];
      if (Array.isArray(parsed)) {
        this.savesList = parsed.slice(0, 6);
      }
    } catch {
      this.savesList = [];
    }
  }

  private persistSavesToStorage() {
    try {
      localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(this.savesList));
    } catch {
      // Ignore quota errors
    }
  }

  private buildSaveRecord(slotId: string, label: string, isAutoSave: boolean): SavedGameRecord {
    const room = getRoomAt(this.playerX, this.playerY, this.playerZ);
    const floor = getFloorAtY(this.playerY, this.playerX, this.playerZ);
    const mission = this.computeMission();
    return {
      meta: {
        slotId,
        label,
        isAutoSave,
        savedAt: Date.now(),
        roomName: room.name,
        floor,
        hp: Math.round(this.hp),
        maxHp: this.maxHp,
        lei: this.lei,
        kills: this.kills,
        elapsedSeconds: Math.floor(this.elapsedSeconds),
        missionTitle: mission.missionTitle,
      },
      state: {
        hp: this.hp,
        maxHp: this.maxHp,
        stamina: this.stamina,
        lei: this.lei,
        playerX: this.playerX,
        playerY: this.playerY,
        playerZ: this.playerZ,
        playerYaw: this.playerYaw,
        playerPitch: this.playerPitch,
        ownedWeapons: Array.from(this.ownedWeapons),
        equippedWeapon: this.equippedWeapon,
        pistolMag: this.pistolMag,
        pistolReserve: this.pistolReserve,
        shotgunMag: this.shotgunMag,
        shotgunReserve: this.shotgunReserve,
        revolverMag: this.revolverMag,
        revolverReserve: this.revolverReserve,
        sniperMag: this.sniperMag,
        sniperReserve: this.sniperReserve,
        grenadesCount: this.grenadesCount,
        molotovsCount: this.molotovsCount,
        upgrades: {
          pistol: { ...this.upgrades.pistol },
          shotgun: { ...this.upgrades.shotgun },
          revolver: { ...this.upgrades.revolver },
          sniper: { ...this.upgrades.sniper },
        },
        shopStock: { ...this.shopStock },
        visitedRooms: Array.from(this.visitedRooms),
        collectedItems: Array.from(this.collectedItems),
        openedContainers: Array.from(this.openedContainers),
        keysOwned: Array.from(this.keysOwned),
        solvedPuzzles: Array.from(this.solvedPuzzles),
        towerPowerOn: this.towerPowerOn,
        herbsCount: this.herbsCount,
        spraysCount: this.spraysCount,
        doorsState: { ...this.doorsState },
        enemies: this.enemyRuntimes.map((e) => ({
          id: e.def.id,
          hp: e.hp,
          alive: e.alive,
          x: e.x,
          y: e.y,
          z: e.z,
        })),
        kills: this.kills,
        elapsedSeconds: this.elapsedSeconds,
        triggeredCutscenes: Array.from(this.triggeredCutscenes),
      },
    };
  }

  private saveAutoCheckpoint(label: string, force = false) {
    if (this.phase !== 'playing' || this.hp <= 0) return;
    if (!force && this.elapsedSeconds - this.lastAutoSaveTime < 12) return;
    this.lastAutoSaveTime = this.elapsedSeconds;

    const manuals = this.savesList.filter((s) => !s.meta.isAutoSave);
    const autos = this.savesList
      .filter((s) => s.meta.isAutoSave)
      .sort((a, b) => b.meta.savedAt - a.meta.savedAt);
    const nextSlotNum = (autos.length % 3) + 1;
    const rec = this.buildSaveRecord(`auto_${Date.now()}`, `Auto-Save · ${label}`, true);
    const keptAutos = [rec, ...autos].slice(0, 3); // Strictly limit to 3 auto-saves!
    this.savesList = [...manuals, ...keptAutos];
    this.persistSavesToStorage();
    this.showToast(`Checkpoint Saved (${keptAutos.length}/3): ${label}`);
  }

  public manualSave(slotNum: 1 | 2 | 3) {
    if (this.phase === 'title' || this.phase === 'gameover') return;
    const slotId = `manual_${slotNum}`;
    const rec = this.buildSaveRecord(slotId, `Save Slot #${slotNum}`, false);
    this.savesList = [
      rec,
      ...this.savesList.filter((s) => s.meta.slotId !== slotId),
    ];
    this.persistSavesToStorage();
    soundEngine.playPickup(false);
    this.showToast(`Game Saved to Slot #${slotNum}!`);
    this.emitHudSnapshot(true);
  }

  public loadSave(slotId: string) {
    const rec = this.savesList.find((s) => s.meta.slotId === slotId);
    if (!rec) return;
    soundEngine.startAmbience();
    this.resetWorldState('playing');
    const st = rec.state;

    this.hp = Math.min(200, Math.max(25, st.hp));
    this.maxHp = st.maxHp || 200;
    this.stamina = st.stamina ?? 100;
    this.lei = st.lei ?? 0;
    this.playerX = st.playerX;
    this.playerY = st.playerY;
    this.playerZ = st.playerZ;
    this.playerYaw = st.playerYaw;
    this.playerPitch = st.playerPitch;

    this.ownedWeapons = new Set(st.ownedWeapons);
    this.equippedWeapon = st.equippedWeapon;
    this.pistolMag = st.pistolMag;
    this.pistolReserve = st.pistolReserve;
    this.shotgunMag = st.shotgunMag;
    this.shotgunReserve = st.shotgunReserve;
    this.revolverMag = st.revolverMag;
    this.revolverReserve = st.revolverReserve;
    this.sniperMag = st.sniperMag;
    this.sniperReserve = st.sniperReserve;
    this.grenadesCount = st.grenadesCount;
    this.molotovsCount = st.molotovsCount;
    this.upgrades = {
      pistol: { ...st.upgrades.pistol },
      shotgun: { ...st.upgrades.shotgun },
      revolver: { ...st.upgrades.revolver },
      sniper: { ...st.upgrades.sniper },
    };
    this.recomputeCapacities();
    this.shopStock = { ...this.shopStock, ...st.shopStock };

    this.visitedRooms = new Set(st.visitedRooms);
    this.collectedItems = new Set(st.collectedItems);
    this.openedContainers = new Set(st.openedContainers);
    this.keysOwned = new Set(st.keysOwned);
    this.solvedPuzzles = new Set(st.solvedPuzzles);
    this.towerPowerOn = st.towerPowerOn;
    this.herbsCount = st.herbsCount;
    this.spraysCount = st.spraysCount;
    this.kills = st.kills;
    this.elapsedSeconds = st.elapsedSeconds;
    this.triggeredCutscenes = new Set(st.triggeredCutscenes ?? ['intro_manor']);
    this.triggeredCutscenes.add('intro_manor');

    // Sync world meshes to saved state
    for (const contId of this.openedContainers) {
      const rig = this.containerRigs.get(contId);
      if (rig) {
        rig.currentOpen = 1;
        rig.targetOpen = 1;
        if (rig.leftDoorPivot) rig.leftDoorPivot.rotation.y = -Math.PI * 0.62;
        if (rig.rightDoorPivot) rig.rightDoorPivot.rotation.y = Math.PI * 0.62;
        if (rig.drawerPivot) rig.drawerPivot.position.z = 0.36;
      }
    }
    for (const item of ITEMS) {
      const mesh = this.itemMeshes.get(item.id);
      if (!mesh) continue;
      const hidden = this.collectedItems.has(item.id) || Boolean(item.containerId && !this.openedContainers.has(item.containerId));
      mesh.visible = !hidden;
    }
    for (const door of DOORS) {
      const savedDoor = st.doorsState[door.id];
      if (savedDoor) {
        this.doorsState[door.id] = { ...savedDoor };
        const rig = this.doorRigs.get(door.id);
        if (rig) {
          const hex = door.isExitGate ? (savedDoor.unlocked ? 0x22c55e : 0xef4444) : savedDoor.unlocked ? 0x3b82f6 : 0xef4444;
          rig.statusGemMat.color.setHex(hex);
          rig.statusGemMat.emissive.setHex(hex);
        }
      }
    }
    for (const es of st.enemies) {
      const runtime = this.enemyRuntimes.find((e) => e.def.id === es.id);
      if (!runtime) continue;
      runtime.hp = es.hp;
      runtime.alive = es.alive;
      runtime.x = es.x;
      runtime.y = es.y;
      runtime.z = es.z;
      runtime.rig.group.position.set(es.x, es.alive ? es.y : es.y + 0.14, es.z);
      runtime.rig.group.rotation.x = es.alive ? 0 : -Math.PI / 2;
    }

    this.syncWeaponRigVisibility();
    this.syncPlayerCamera(0);
    this.showToast(`Loaded: ${rec.meta.label}`);
    this.tryLockPointer();
    this.emitHudSnapshot(true);
  }

  public continueFromAutoSave() {
    const latestAuto = this.savesList
      .filter((s) => s.meta.isAutoSave)
      .sort((a, b) => b.meta.savedAt - a.meta.savedAt)[0];
    if (latestAuto) {
      this.loadSave(latestAuto.meta.slotId);
    }
  }

  public buyShopItem(offerId: string) {
    if (!this.activeShop) return;
    const offer = SHOP_OFFERS.find((o) => o.id === offerId);
    if (!offer) return;
    const rem = this.shopStock[offerId] ?? 0;
    if (rem <= 0) {
      soundEngine.playDoorLocked();
      this.showToast('Sold out!');
      return;
    }
    if (offer.requiresWeapon && !this.ownedWeapons.has(offer.requiresWeapon)) {
      soundEngine.playDoorLocked();
      this.showToast(`Find ${FIREARM_META[offer.requiresWeapon].name} before buying ammo!`);
      return;
    }
    if (this.lei < offer.price) {
      soundEngine.playDoorLocked();
      this.showToast('Not enough Lei!');
      return;
    }

    this.lei -= offer.price;
    this.shopStock[offerId] = rem - 1;

    if (offerId === 'green_herb') this.herbsCount++;
    else if (offerId === 'first_aid') this.spraysCount++;
    else if (offerId === 'ammo_pistol') this.pistolReserve += 6;
    else if (offerId === 'ammo_shotgun') this.shotgunReserve += 3;
    else if (offerId === 'ammo_revolver') this.revolverReserve += 3;
    else if (offerId === 'ammo_sniper') this.sniperReserve += 3;
    else if (offerId === 'grenade') {
      this.ownedWeapons.add('grenade');
      this.grenadesCount++;
      if (!this.equippedWeapon) {
        this.equippedWeapon = 'grenade';
        this.syncWeaponRigVisibility();
      }
    } else if (offerId === 'molotov') {
      this.ownedWeapons.add('molotov');
      this.molotovsCount++;
      if (!this.equippedWeapon) {
        this.equippedWeapon = 'molotov';
        this.syncWeaponRigVisibility();
      }
    }

    soundEngine.playShopPurchase();
    this.showToast(`Purchased ${offer.name}`);
    this.emitHudSnapshot(true);
  }

  public upgradeFirearm(weaponId: FirearmId, stat: UpgradeStat) {
    if (!this.activeShop || !this.ownedWeapons.has(weaponId)) return;
    const curLv = this.upgrades[weaponId][stat];
    if (curLv >= 3) return;
    const cost = UPGRADE_TIERS[stat][curLv];
    if (this.lei < cost) {
      soundEngine.playDoorLocked();
      this.showToast('Not enough Lei for this upgrade!');
      return;
    }

    this.lei -= cost;
    this.upgrades[weaponId][stat] = curLv + 1;
    if (stat === 'capacity') {
      const prevMax =
        weaponId === 'pistol'
          ? this.pistolMaxMag
          : weaponId === 'shotgun'
            ? this.shotgunMaxMag
            : weaponId === 'revolver'
              ? this.revolverMaxMag
              : this.sniperMaxMag;
      this.recomputeCapacities();
      const newMax =
        weaponId === 'pistol'
          ? this.pistolMaxMag
          : weaponId === 'shotgun'
            ? this.shotgunMaxMag
            : weaponId === 'revolver'
              ? this.revolverMaxMag
              : this.sniperMaxMag;
      const bonus = Math.max(0, newMax - prevMax);
      if (weaponId === 'pistol') this.pistolMag += bonus;
      else if (weaponId === 'shotgun') this.shotgunMag += bonus;
      else if (weaponId === 'revolver') this.revolverMag += bonus;
      else this.sniperMag += bonus;
    }

    soundEngine.playShopPurchase();
    this.showToast(`Upgraded ${FIREARM_META[weaponId].name} (${stat.toUpperCase()} Lv.${curLv + 1})`);
    this.emitHudSnapshot(true);
  }

  public solvePuzzle(puzzleId: PuzzleId) {
    const puzzle = PUZZLES.find((p) => p.id === puzzleId);
    if (!puzzle) return;

    this.solvedPuzzles.add(puzzleId);
    this.activePuzzle = null;
    soundEngine.playPickup(true);

    if (puzzle.rewardKey) {
      this.keysOwned.add(puzzle.rewardKey);
    }

    if (puzzle.unlocksDoorId) {
      const targetDoor = DOORS.find((d) => d.id === puzzle.unlocksDoorId);
      const stillNeedsKey = Boolean(targetDoor?.requiredKey && !this.keysOwned.has(targetDoor.requiredKey));
      if (!stillNeedsKey) {
        const st = this.doorsState[puzzle.unlocksDoorId];
        const rig = this.doorRigs.get(puzzle.unlocksDoorId);
        if (st) st.unlocked = true;
        if (rig) {
          rig.statusGemMat.color.setHex(0x22c55e);
          rig.statusGemMat.emissive.setHex(0x22c55e);
        }
        soundEngine.playDoorOpen(true);
      }
    }

    if (puzzleId === 'clock_puzzle') {
      this.showToast('Clock Mechanism Solved! Obtained Garden Key.');
    } else if (puzzleId === 'crest_dial_puzzle') {
      this.showToast('Crest Shrine Unlocked! Obtained 4F Vault Keycard.');
    } else if (puzzleId === 'radio_relay_puzzle') {
      this.showToast('Convoy Radio Tuned! Frozen Mill Barn unsealed — recover Castle Key inside!');
    } else {
      this.showToast(
        this.keysOwned.has('castle_sigil') && this.keysOwned.has('miranda_crest')
          ? 'Reactor Calibrated! 5F Rooftop Helipad Airlock Unsealed!'
          : 'Reactor Calibrated! Ensure you hold Countess Vera’s Crimson Sigil & Miranda’s Black-Wing Crest.'
      );
    }

    this.saveAutoCheckpoint(puzzle.name, true);
    this.tryLockPointer();
    this.emitHudSnapshot(true);
  }

  public setExternalPause(paused: boolean) {
    this.externalPaused = paused;
    if (paused) {
      this.heldKeys.clear();
      this.mouseAiming = false;
      this.leftMouseDown = false;
      this.exitPointerLock();
    }
  }

  public useHealingItem(kind: 'herb' | 'spray') {
    if ((this.phase !== 'playing' && this.phase !== 'paused') || this.hp >= this.maxHp) return;
    if (kind === 'herb' && this.herbsCount > 0) {
      this.herbsCount--;
      this.hp = Math.min(this.maxHp, this.hp + 45);
      soundEngine.playHeal();
      this.showToast('Used Green Herb (+45 Vitality)');
      this.emitHudSnapshot(true);
    } else if (kind === 'spray' && this.spraysCount > 0) {
      this.spraysCount--;
      this.hp = this.maxHp;
      soundEngine.playHeal();
      this.showToast('Used First Aid Spray (Full Vitality)');
      this.emitHudSnapshot(true);
    }
  }

  public combineHerbs() {
    if ((this.phase !== 'playing' && this.phase !== 'paused') || this.herbsCount < 2) return;
    this.herbsCount -= 2;
    this.spraysCount += 1;
    soundEngine.playPickup(true);
    this.showToast('Combined 2 Green Herbs into a Full-Restore Medical Pack!');
    this.emitHudSnapshot(true);
  }

  public reloadWeapon() {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    if (this.externalPaused || this.phase === 'paused') {
      if (this.equippedWeapon === 'pistol' && this.pistolMag < this.pistolMaxMag && this.pistolReserve > 0) {
        const load = Math.min(this.pistolMaxMag - this.pistolMag, this.pistolReserve);
        this.pistolMag += load;
        this.pistolReserve -= load;
        soundEngine.playReload();
        this.emitHudSnapshot(true);
      } else if (this.equippedWeapon === 'shotgun' && this.shotgunMag < this.shotgunMaxMag && this.shotgunReserve > 0) {
        const load = Math.min(this.shotgunMaxMag - this.shotgunMag, this.shotgunReserve);
        this.shotgunMag += load;
        this.shotgunReserve -= load;
        soundEngine.playReload();
        this.emitHudSnapshot(true);
      } else if (this.equippedWeapon === 'revolver' && this.revolverMag < this.revolverMaxMag && this.revolverReserve > 0) {
        const load = Math.min(this.revolverMaxMag - this.revolverMag, this.revolverReserve);
        this.revolverMag += load;
        this.revolverReserve -= load;
        soundEngine.playReload();
        this.emitHudSnapshot(true);
      } else if (this.equippedWeapon === 'sniper' && this.sniperMag < this.sniperMaxMag && this.sniperReserve > 0) {
        const load = Math.min(this.sniperMaxMag - this.sniperMag, this.sniperReserve);
        this.sniperMag += load;
        this.sniperReserve -= load;
        soundEngine.playReload();
        this.emitHudSnapshot(true);
      }
      return;
    }
    this.tryReload();
  }

  public toggleMute(): boolean {
    const next = !this.settings.muted;
    this.updateSettings({ muted: next });
    return next;
  }

  private tryLockPointer() {
    try {
      const el = this.renderer.domElement;
      if (el.requestPointerLock) {
        const res = el.requestPointerLock() as unknown as Promise<void> | undefined;
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch {
      // Fallback drag/arrow look active
    }
  }

  private exitPointerLock() {
    try {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    } catch {
      // Ignore
    }
  }

  private showToast(msg: string) {
    this.toastText = msg;
    this.toastTimer = 3.8;
    this.emitHudSnapshot(true);
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('contextmenu', this.handleContextMenu);
  }

  private handleContextMenu = (e: MouseEvent) => e.preventDefault();

  private handleWheel = (e: WheelEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.activeShop || this.externalPaused) return;
    if (Math.abs(e.deltaY) > 4) {
      this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    }
  };

  private handlePointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHudSnapshot(true);
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleBlur = () => {
    this.heldKeys.clear();
    this.mouseAiming = false;
    this.leftMouseDown = false;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    const code = e.code;
    this.heldKeys.add(code);

    if (this.phase === 'title') {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    if (this.activeCutscene && (code === 'Enter' || code === 'Escape' || code === 'Space')) {
      return;
    }

    if (this.activeNote && (code === this.settings.keyBindings.interact || code === 'KeyE' || code === 'Enter' || code === 'Escape' || code === 'Space')) {
      e.preventDefault();
      this.closeNote();
      return;
    }

    if (this.activePuzzle && code === 'Escape') {
      e.preventDefault();
      this.closePuzzle();
      return;
    }

    if (this.activeShop && (code === 'Escape' || code === this.settings.keyBindings.interact || code === 'KeyE')) {
      e.preventDefault();
      this.closeShop();
      return;
    }

    if (this.phase !== 'playing' || this.externalPaused || this.activePuzzle || this.activeShop || this.activeCutscene) return;

    const kb = this.settings.keyBindings;
    if (code === 'Digit1') this.equipWeapon('knife');
    else if (code === 'Digit2') this.equipWeapon('pistol');
    else if (code === 'Digit3') this.equipWeapon('shotgun');
    else if (code === 'Digit4') this.equipWeapon('revolver');
    else if (code === 'Digit5') this.equipWeapon('sniper');
    else if (code === 'Digit6') this.equipWeapon('grenade');
    else if (code === 'Digit7') this.equipWeapon('molotov');
    else if (code === kb.interact || code === 'Enter') {
      this.tryInteract();
    } else if (code === kb.fire) {
      e.preventDefault();
      this.tryAttack();
    } else if (code === kb.reload) {
      this.tryReload();
    } else if (code === kb.heal) {
      if (this.herbsCount > 0) this.useHealingItem('herb');
      else if (this.spraysCount > 0) this.useHealingItem('spray');
    } else if (code === kb.toggleView) {
      this.togglePerspective();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.activeShop || this.activeCutscene || this.externalPaused) return;

    const sensMult = this.settings.sensitivity;
    if (this.pointerLocked) {
      const aiming = this.isAiming();
      const sens = (aiming && this.equippedWeapon === 'sniper' ? 0.00085 : aiming ? 0.0017 : 0.0024) * sensMult;
      this.playerYaw -= e.movementX * sens;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - e.movementY * sens, -1.22, 1.22);
    } else if (this.leftMouseDown || this.mouseAiming) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.dragMovedDist += Math.hypot(dx, dy);
      const sens = (this.isAiming() && this.equippedWeapon === 'sniper' ? 0.0018 : 0.0042) * sensMult;
      this.playerYaw -= dx * sens;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - dy * sens, -1.22, 1.22);
    }
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.activeShop || this.activeCutscene || this.externalPaused) return;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.dragMovedDist = 0;

    if (e.button === 2) {
      this.mouseAiming = true;
      return;
    }

    if (e.button === 0) {
      this.leftMouseDown = true;
      // Fix: Always allow immediate shooting while aiming (even if pointer lock is unavailable)
      if (this.pointerLocked || this.isAiming()) {
        this.tryAttack();
      }
      if (!this.pointerLocked) {
        this.tryLockPointer();
      }
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (e.button === 2) {
      this.mouseAiming = false;
    } else if (e.button === 0) {
      if (
        !this.pointerLocked &&
        !this.isAiming() &&
        this.leftMouseDown &&
        this.dragMovedDist < 6 &&
        this.phase === 'playing' &&
        !this.activeNote &&
        !this.activePuzzle &&
        !this.activeShop &&
        !this.activeCutscene &&
        !this.externalPaused
      ) {
        this.tryAttack();
      }
      this.leftMouseDown = false;
    }
  };

  private isAiming(): boolean {
    return (
      (this.equippedWeapon === 'pistol' ||
        this.equippedWeapon === 'shotgun' ||
        this.equippedWeapon === 'revolver' ||
        this.equippedWeapon === 'sniper') &&
      (this.mouseAiming || this.heldKeys.has(this.settings.keyBindings.aim))
    );
  }

  private getReloadDuration(w: FirearmId): number {
    const base = w === 'pistol' ? 0.95 : w === 'shotgun' ? 1.25 : w === 'revolver' ? 1.35 : 1.55;
    return base * (1 - this.upgrades[w].reload * 0.16);
  }

  private tryReload() {
    if (this.reloading) return;
    if (this.equippedWeapon === 'pistol') {
      if (this.pistolMag >= this.pistolMaxMag || this.pistolReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = this.getReloadDuration('pistol');
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    } else if (this.equippedWeapon === 'shotgun') {
      if (this.shotgunMag >= this.shotgunMaxMag || this.shotgunReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = this.getReloadDuration('shotgun');
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    } else if (this.equippedWeapon === 'revolver') {
      if (this.revolverMag >= this.revolverMaxMag || this.revolverReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = this.getReloadDuration('revolver');
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    } else if (this.equippedWeapon === 'sniper') {
      if (this.sniperMag >= this.sniperMaxMag || this.sniperReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = this.getReloadDuration('sniper');
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    }
  }

  private tryAttack() {
    if (!this.equippedWeapon) {
      this.showToast('Unarmed — search West Study for the Combat Knife!');
      return;
    }
    if (this.reloading || this.shootCooldown > 0) return;

    if (this.equippedWeapon === 'knife') {
      this.performMelee();
    } else if (this.equippedWeapon === 'pistol') {
      this.firePistol();
    } else if (this.equippedWeapon === 'shotgun') {
      this.fireShotgun();
    } else if (this.equippedWeapon === 'revolver') {
      this.fireRevolver();
    } else if (this.equippedWeapon === 'sniper') {
      this.fireSniper();
    } else if (this.equippedWeapon === 'grenade') {
      this.throwThrowable('grenade');
    } else if (this.equippedWeapon === 'molotov') {
      this.throwThrowable('molotov');
    }
  }

  private performMelee() {
    if (this.exhausted || this.stamina < 8) {
      this.showToast('Exhausted — Catch your breath to strike!');
      return;
    }
    this.stamina = Math.max(0, this.stamina - 12);
    if (this.stamina <= 0) this.exhausted = true;

    this.shootCooldown = 0.36;
    this.meleeAnimTimer = 0.24;
    soundEngine.playMeleeSwing(true);

    const reach = 2.25;
    const dmg = 30;
    const fx = Math.sin(this.playerYaw);
    const fz = Math.cos(this.playerYaw);

    let hitEnemy: EnemyRuntime | null = null;
    let bestD = reach;

    for (const enemy of this.enemyRuntimes) {
      if (!enemy.alive || Math.abs(enemy.y - this.playerY) > 2.2) continue;
      const dx = enemy.x - this.playerX;
      const dz = enemy.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist > reach) continue;
      const dot = dist > 0.05 ? (dx * fx + dz * fz) / dist : 1;
      if (dot >= 0.35 && dist < bestD && !this.lineBlockedByWall(this.playerX, this.playerY + 1.1, this.playerZ, enemy.x, enemy.y + 0.8, enemy.z)) {
        bestD = dist;
        hitEnemy = enemy;
      }
    }

    if (hitEnemy) {
      this.applyDamageToEnemy(
        hitEnemy,
        dmg,
        hitEnemy.x,
        hitEnemy.y + (hitEnemy.def.kind === 'crawler' ? 0.3 : 1.15),
        hitEnemy.z,
        false,
        0.52
      );
    }
    this.emitHudSnapshot(true);
  }

  private getFirepowerMult(w: FirearmId): number {
    return 1 + this.upgrades[w].firepower * 0.18;
  }

  private firePistol() {
    if (this.pistolMag <= 0) {
      soundEngine.playEmptyClick();
      if (this.pistolReserve > 0) this.tryReload();
      else this.showToast('Out of 9mm rounds! Visit a Merchant or search drawers.');
      return;
    }

    this.pistolMag--;
    this.shootCooldown = 0.27;
    this.muzzleTimer = 0.06;
    this.recoilAmt = 0.095;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.045);
    soundEngine.playGunshot();

    this.raycaster.setFromCamera(_zeroNdc, this.camera);
    _rayOrigin.copy(this.raycaster.ray.origin);
    _rayDir.copy(this.raycaster.ray.direction).normalize();

    const hit = this.raycastEnemies(_rayOrigin, _rayDir, 26);
    if (hit) {
      const baseDmg = Math.round((this.isAiming() ? 29 : 22) * this.getFirepowerMult('pistol'));
      const dmg = hit.isHeadshot ? Math.round(baseDmg * 1.65) : baseDmg;
      this.applyDamageToEnemy(hit.enemy, dmg, hit.hx, hit.hy, hit.hz, hit.isHeadshot, 0.42);
    } else {
      this.spawnBurst(_rayOrigin.x + _rayDir.x * 2.2, _rayOrigin.y + _rayDir.y * 2.2, _rayOrigin.z + _rayDir.z * 2.2, 0xfbbf24, 3);
    }
    this.emitHudSnapshot(true);
  }

  private fireShotgun() {
    if (this.shotgunMag <= 0) {
      soundEngine.playEmptyClick();
      if (this.shotgunReserve > 0) this.tryReload();
      else this.showToast('Out of 12G Shells! Switch weapons.');
      return;
    }

    this.shotgunMag--;
    this.shootCooldown = 0.82;
    this.muzzleTimer = 0.09;
    this.recoilAmt = 0.2;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.11);
    soundEngine.playShotgunBlast();

    this.raycaster.setFromCamera(_zeroNdc, this.camera);
    _rayOrigin.copy(this.raycaster.ray.origin);
    const baseDir = this.raycaster.ray.direction.clone().normalize();

    const pelletHits = new Map<EnemyRuntime, { dmg: number; hx: number; hy: number; hz: number; head: boolean }>();
    const pellets = 6;
    const spread = this.isAiming() ? 0.055 : 0.085;
    const fpMult = this.getFirepowerMult('shotgun');

    for (let i = 0; i < pellets; i++) {
      _rayDir.copy(baseDir);
      _rayDir.x += (Math.random() - 0.5) * spread;
      _rayDir.y += (Math.random() - 0.5) * spread;
      _rayDir.z += (Math.random() - 0.5) * spread;
      _rayDir.normalize();

      const hit = this.raycastEnemies(_rayOrigin, _rayDir, 15.5);
      if (hit) {
        const distFalloff = Math.max(0.45, 1.0 - hit.t / 18);
        const dmg = Math.round(15 * fpMult * distFalloff * (hit.isHeadshot ? 1.35 : 1.0));
        const cur = pelletHits.get(hit.enemy);
        if (cur) {
          cur.dmg += dmg;
          cur.head = cur.head || hit.isHeadshot;
        } else {
          pelletHits.set(hit.enemy, { dmg, hx: hit.hx, hy: hit.hy, hz: hit.hz, head: hit.isHeadshot });
        }
      }
    }

    if (pelletHits.size > 0) {
      for (const [enemy, info] of pelletHits) {
        this.applyDamageToEnemy(enemy, info.dmg, info.hx, info.hy, info.hz, info.head, 0.72, 0.6);
      }
    } else {
      this.spawnBurst(_rayOrigin.x + baseDir.x * 2.2, _rayOrigin.y + baseDir.y * 2.2, _rayOrigin.z + baseDir.z * 2.2, 0xfbbf24, 5);
    }
    this.emitHudSnapshot(true);
  }

  private fireRevolver() {
    if (this.revolverMag <= 0) {
      soundEngine.playEmptyClick();
      if (this.revolverReserve > 0) this.tryReload();
      else this.showToast('Out of .357 Magnum rounds!');
      return;
    }

    this.revolverMag--;
    this.shootCooldown = 0.56;
    this.muzzleTimer = 0.08;
    this.recoilAmt = 0.19;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.095);
    soundEngine.playRevolverShot();

    this.raycaster.setFromCamera(_zeroNdc, this.camera);
    _rayOrigin.copy(this.raycaster.ray.origin);
    _rayDir.copy(this.raycaster.ray.direction).normalize();

    const hit = this.raycastEnemies(_rayOrigin, _rayDir, 34);
    if (hit) {
      const baseDmg = Math.round((this.isAiming() ? 90 : 72) * this.getFirepowerMult('revolver'));
      const dmg = hit.isHeadshot ? Math.round(baseDmg * 1.85) : baseDmg;
      this.applyDamageToEnemy(hit.enemy, dmg, hit.hx, hit.hy, hit.hz, hit.isHeadshot, 0.78, 1.3);
    } else {
      this.spawnBurst(_rayOrigin.x + _rayDir.x * 2.5, _rayOrigin.y + _rayDir.y * 2.5, _rayOrigin.z + _rayDir.z * 2.5, 0xfbbf24, 4);
    }
    this.emitHudSnapshot(true);
  }

  private fireSniper() {
    if (this.sniperMag <= 0) {
      soundEngine.playEmptyClick();
      if (this.sniperReserve > 0) this.tryReload();
      else this.showToast('Out of 7.62mm Rifle rounds!');
      return;
    }

    this.sniperMag--;
    this.shootCooldown = 0.96;
    this.muzzleTimer = 0.09;
    this.recoilAmt = 0.24;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.115);
    soundEngine.playSniperShot();

    this.raycaster.setFromCamera(_zeroNdc, this.camera);
    _rayOrigin.copy(this.raycaster.ray.origin);
    _rayDir.copy(this.raycaster.ray.direction).normalize();

    const hit = this.raycastEnemies(_rayOrigin, _rayDir, 56);
    if (hit) {
      const baseDmg = Math.round((this.isAiming() ? 145 : 112) * this.getFirepowerMult('sniper'));
      const dmg = hit.isHeadshot ? Math.round(baseDmg * 2.1) : baseDmg;
      this.applyDamageToEnemy(hit.enemy, dmg, hit.hx, hit.hy, hit.hz, hit.isHeadshot, 0.88, 1.4);
    } else {
      this.spawnBurst(_rayOrigin.x + _rayDir.x * 2.8, _rayOrigin.y + _rayDir.y * 2.8, _rayOrigin.z + _rayDir.z * 2.8, 0xfbbf24, 4);
    }
    this.emitHudSnapshot(true);
  }

  private throwThrowable(kind: 'grenade' | 'molotov') {
    if (kind === 'grenade' && this.grenadesCount <= 0) return;
    if (kind === 'molotov' && this.molotovsCount <= 0) return;

    if (kind === 'grenade') this.grenadesCount--;
    else this.molotovsCount--;

    this.shootCooldown = 0.6;
    soundEngine.playMeleeSwing(false);

    this.camera.getWorldDirection(_rayDir).normalize();
    const startX = this.playerX + _rayDir.x * 0.45;
    const startY = this.playerY + 1.42 + _rayDir.y * 0.35;
    const startZ = this.playerZ + _rayDir.z * 0.45;

    const grp = new THREE.Group();
    if (kind === 'grenade') {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.5, metalness: 0.4 })
      );
      grp.add(m);
    } else {
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.055, 0.18, 10),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.2 })
      );
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      fl.position.y = 0.12;
      grp.add(b, fl);
    }
    grp.position.set(startX, startY, startZ);
    this.scene.add(grp);

    const speed = 13.0;
    this.thrownProjectiles.push({
      kind,
      mesh: grp,
      x: startX,
      y: startY,
      z: startZ,
      vx: _rayDir.x * speed,
      vy: _rayDir.y * speed + 3.2,
      vz: _rayDir.z * speed,
      fuse: kind === 'grenade' ? 1.35 : 4.0,
    });

    // Auto-switch off empty throwable
    if ((kind === 'grenade' && this.grenadesCount <= 0) || (kind === 'molotov' && this.molotovsCount <= 0)) {
      const fallback = (['pistol', 'shotgun', 'revolver', 'sniper', 'knife'] as WeaponId[]).find((w) =>
        this.ownedWeapons.has(w)
      );
      this.equippedWeapon = fallback ?? null;
      this.syncWeaponRigVisibility();
    }
    this.emitHudSnapshot(true);
  }

  private raycastEnemies(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number
  ): { enemy: EnemyRuntime; t: number; hx: number; hy: number; hz: number; isHeadshot: boolean } | null {
    let bestTarget: EnemyRuntime | null = null;
    const minDistCam =
      this.settings.perspective === 'third_person'
        ? Math.hypot(this.camera.position.x - this.playerX, this.camera.position.z - this.playerZ) * 0.65
        : 0.1;
    let bestT = maxDist + minDistCam;
    let bestHitX = 0;
    let bestHitY = 0;
    let bestHitZ = 0;

    for (const enemy of this.enemyRuntimes) {
      if (!enemy.alive) continue;
      const k = enemy.def.kind;
      const isCrawler = k === 'crawler';
      const scale =
        k === 'tyrant'
          ? 1.52
          : k === 'tall_lady'
            ? 1.62
            : k === 'miranda'
              ? 1.38
              : k === 'ossuary_lord'
                ? 1.48
                : k === 'executioner'
                  ? 1.42
                  : k === 'matriarch'
                    ? 1.38
                    : k === 'brute'
                      ? 1.32
                      : 1.05;
      const baseY = enemy.y;
      const radius =
        k === 'brute' ||
        k === 'executioner' ||
        k === 'tall_lady' ||
        k === 'miranda' ||
        k === 'ossuary_lord' ||
        k === 'matriarch' ||
        k === 'tyrant'
          ? 0.72
          : 0.48;
      const topY = isCrawler ? baseY + 0.65 : baseY + 1.78 * scale;

      const ocX = enemy.x - origin.x;
      const ocZ = enemy.z - origin.z;
      const hLenSq = dir.x * dir.x + dir.z * dir.z;
      const t = hLenSq > 0.0001 ? (ocX * dir.x + ocZ * dir.z) / hLenSq : Math.hypot(ocX, ocZ);
      if (t <= minDistCam || t >= bestT) continue;

      const hx = origin.x + dir.x * t;
      const hy = origin.y + dir.y * t;
      const hz = origin.z + dir.z * t;

      const radialDist = Math.hypot(hx - enemy.x, hz - enemy.z);
      if (radialDist <= radius && hy >= baseY && hy <= topY) {
        if (!this.lineBlockedByWall(origin.x, origin.y, origin.z, hx, hy, hz)) {
          bestT = t;
          bestTarget = enemy;
          bestHitX = hx;
          bestHitY = hy;
          bestHitZ = hz;
        }
      }
    }

    if (!bestTarget) return null;
    const k = bestTarget.def.kind;
    const isCrawler = k === 'crawler';
    const scale =
      k === 'tyrant'
        ? 1.52
        : k === 'tall_lady'
          ? 1.62
          : k === 'miranda'
            ? 1.38
            : k === 'ossuary_lord'
              ? 1.48
              : k === 'executioner'
                ? 1.42
                : k === 'matriarch'
                  ? 1.38
                  : k === 'brute'
                    ? 1.32
                    : 1.05;
    const isHeadshot = isCrawler ? bestHitY >= bestTarget.y + 0.32 : bestHitY >= bestTarget.y + 1.32 * scale;
    return { enemy: bestTarget, t: bestT, hx: bestHitX, hy: bestHitY, hz: bestHitZ, isHeadshot };
  }

  private applyDamageToEnemy(
    target: EnemyRuntime,
    dmg: number,
    hx: number,
    hy: number,
    hz: number,
    isHeadshot: boolean,
    staggerAmt: number,
    pushScale = 1
  ) {
    const isBoss = Boolean(target.def.bossName);
    target.hp -= dmg;
    target.hitFlashTimer = 0.12;
    target.staggerTimer = Math.max(target.staggerTimer, isBoss ? staggerAmt * 0.45 : staggerAmt);
    this.hitstopTimer = 0.032;
    this.hitConfirmTimer = 0.14;
    soundEngine.playHitImpact();

    this.spawnBurst(
      hx,
      hy,
      hz,
      target.def.kind === 'spitter' || target.def.kind === 'brute' ? 0x22c55e : isHeadshot ? 0xef4444 : 0xb91c1c,
      isHeadshot ? 12 : 7
    );

    const pushDist = (isBoss ? 0.14 : 0.34) * pushScale;
    const dLen = Math.max(0.1, Math.hypot(target.x - this.playerX, target.z - this.playerZ));
    const nx = (target.x - this.playerX) / dLen;
    const nz = (target.z - this.playerZ) / dLen;
    const resolved = this.resolveCircleCollision(target.x + nx * pushDist, target.y, target.z + nz * pushDist, 0.42);
    target.x = resolved.x;
    target.z = resolved.z;

    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      this.kills++;
      const leiGain = MONSTER_LEI_REWARD[target.def.kind] ?? 10;
      this.lei += leiGain;
      this.spawnBurst(target.x, target.y + 1.0, target.z, 0x991b1b, 14);
      if (target.def.bossName) {
        if (target.def.id === 'boss_tyrant') {
          this.showToast(`${target.def.bossName} defeated! Ignite the 5F Extraction Flare!`);
        } else {
          this.showToast(`BOSS DEFEATED: ${target.def.bossName}! +${leiGain} Lei`);
        }
        this.saveAutoCheckpoint(`Defeated ${target.def.bossName}`, true);
      }
    }
  }

  private lineBlockedByWall(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): boolean {
    const steps = 16;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      const pz = z1 + (z2 - z1) * t;
      for (const w of this.wallColliders) {
        if (
          !w.isFence &&
          !w.isRailing &&
          !w.isGlass &&
          px >= w.minX &&
          px <= w.maxX &&
          pz >= w.minZ &&
          pz <= w.maxZ &&
          py >= w.minY &&
          py <= w.maxY
        ) {
          return true;
        }
      }
    }
    return false;
  }

  private tryInteract() {
    for (const item of ITEMS) {
      if (this.collectedItems.has(item.id)) continue;
      if (item.containerId && !this.openedContainers.has(item.containerId)) continue;
      const room = ROOMS.find((r) => r.id === item.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(item.x - this.playerX, item.z - this.playerZ) < 2.05
      ) {
        if (item.guardedByBossId) {
          const boss = this.enemyRuntimes.find((e) => e.def.id === item.guardedByBossId);
          if (boss && boss.alive) {
            soundEngine.playDoorLocked();
            this.showToast(`Guarded — Defeat ${boss.def.bossName ?? 'the Boss'} first!`);
            return;
          }
        }
        this.collectItem(item);
        return;
      }
    }

    // Interactive Cupboards & Drawers
    for (const cont of CONTAINERS) {
      if (this.openedContainers.has(cont.id)) continue;
      const room = ROOMS.find((r) => r.id === cont.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(cont.x - this.playerX, cont.z - this.playerZ) < 2.15
      ) {
        this.openedContainers.add(cont.id);
        const rig = this.containerRigs.get(cont.id);
        if (rig) rig.targetOpen = 1;
        soundEngine.playContainerOpen(cont.kind === 'cupboard');
        const hiddenItems = ITEMS.filter((it) => it.containerId === cont.id && !this.collectedItems.has(it.id));
        if (hiddenItems.length > 0) {
          for (const hi of hiddenItems) {
            const mesh = this.itemMeshes.get(hi.id);
            if (mesh) mesh.visible = true;
          }
          this.showToast(`Opened ${cont.label} — found ${hiddenItems.map((i) => i.name).join(', ')}!`);
        } else {
          this.showToast(`Opened ${cont.label} — empty.`);
        }
        this.emitHudSnapshot(true);
        return;
      }
    }

    // Merchant Stalls (before every boss)
    for (const merch of MERCHANTS) {
      const room = ROOMS.find((r) => r.id === merch.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(merch.x - this.playerX, merch.z - this.playerZ) < 2.55
      ) {
        this.activeShop = {
          merchantId: merch.id,
          name: merch.name,
          subtitle: merch.subtitle,
          greeting: merch.greeting,
        };
        this.heldKeys.clear();
        this.mouseAiming = false;
        this.leftMouseDown = false;
        this.exitPointerLock();
        soundEngine.playPickup(false);
        this.emitHudSnapshot(true);
        return;
      }
    }

    // Tower 2F Power Breaker Panel (55.2, -5.0, y = 4.0)
    if (
      Math.abs(this.playerY - 4.0) < 1.8 &&
      Math.hypot(55.2 - this.playerX, -5.0 - this.playerZ) < 2.3
    ) {
      if (this.towerPowerOn) {
        this.showToast('Tower Emergency Power is already online.');
      } else if (this.keysOwned.has('power_fuse')) {
        this.towerPowerOn = true;
        const door3f = this.doorsState['door_tower_3f_enter'];
        const rig3f = this.doorRigs.get('door_tower_3f_enter');
        if (door3f) door3f.unlocked = true;
        if (rig3f) {
          rig3f.statusGemMat.color.setHex(0x3b82f6);
          rig3f.statusGemMat.emissive.setHex(0x3b82f6);
        }
        soundEngine.playDoorOpen(true);
        this.showToast('Heavy Power Fuse installed! Tower 3F & 4F systems restored.');
        this.emitHudSnapshot(true);
      } else {
        soundEngine.playDoorLocked();
        this.showToast('Breaker Dead — Requires Heavy Power Fuse from Old Ashwood Chapel.');
      }
      return;
    }

    for (const puzzle of PUZZLES) {
      if (
        !this.solvedPuzzles.has(puzzle.id) &&
        Math.abs(puzzle.y - this.playerY) < 2.0 &&
        Math.hypot(puzzle.x - this.playerX, puzzle.z - this.playerZ) < 2.3
      ) {
        this.activePuzzle = puzzle.id;
        this.heldKeys.clear();
        this.exitPointerLock();
        this.emitHudSnapshot(true);
        return;
      }
    }

    // Secret Chimney Entrance in Abandoned House 2 <-> Smuggler Secret Basement
    if (Math.hypot(32.0 - this.playerX, 75.8 - this.playerZ) < 2.2) {
      if (Math.abs(this.playerY) < 1.5) {
        this.playerX = 32.0;
        this.playerY = -4.0;
        this.playerZ = 73.6;
        soundEngine.playDoorOpen(false);
        this.showToast('Climbed down the Secret Chimney into Smuggler Basement!');
        this.saveAutoCheckpoint('Chimney Secret Basement', true);
        this.emitHudSnapshot(true);
        return;
      } else if (Math.abs(this.playerY + 4.0) < 1.5) {
        this.playerX = 32.0;
        this.playerY = 0;
        this.playerZ = 73.6;
        soundEngine.playDoorOpen(false);
        this.showToast('Climbed up the Chimney Ladder back into Abandoned House.');
        this.emitHudSnapshot(true);
        return;
      }
    }

    for (const door of DOORS) {
      if (
        Math.abs(door.y - this.playerY) < 2.2 &&
        Math.hypot(door.x - this.playerX, door.z - this.playerZ) < 2.3
      ) {
        this.interactDoor(door);
        return;
      }
    }

    // Tower 5F Rooftop Extraction Flare (58.5, -5.0, y = 16.0)
    if (this.playerY >= 14.5 && Math.hypot(58.5 - this.playerX, -5.0 - this.playerZ) < 2.8) {
      const tyrant = this.enemyRuntimes.find((e) => e.def.id === 'boss_tyrant');
      if (tyrant && tyrant.alive) {
        soundEngine.playDoorLocked();
        this.showToast('Defeat Apex Tyrant T-04 before triggering the Extraction Flare!');
        return;
      }
      this.pendingVictory = true;
      this.triggerCutscene('final_victory');
    }
  }

  private collectItem(item: ItemDef) {
    if (item.type === 'note' && item.noteTitle && item.noteBody) {
      this.activeNote = { title: item.noteTitle, body: item.noteBody };
      this.collectedItems.add(item.id);
      const mesh = this.itemMeshes.get(item.id);
      if (mesh) mesh.visible = false;
      this.exitPointerLock();
      soundEngine.playPickup(false);
      this.emitHudSnapshot(true);
      return;
    }

    this.collectedItems.add(item.id);
    const mesh = this.itemMeshes.get(item.id);
    if (mesh) mesh.visible = false;

    if (item.type === 'weapon' && item.weaponId) {
      this.ownedWeapons.add(item.weaponId);
      if (item.weaponId === 'pistol') {
        this.pistolMag = item.amount ?? 6;
      } else if (item.weaponId === 'shotgun') {
        this.shotgunMag = item.amount ?? 4;
      } else if (item.weaponId === 'revolver') {
        this.revolverMag = item.amount ?? 4;
      } else if (item.weaponId === 'sniper') {
        this.sniperMag = item.amount ?? 3;
      }
      this.equipWeapon(item.weaponId);
      soundEngine.playPickup(true);
      this.showToast(`Acquired Weapon: ${item.name}!`);
    } else if (item.type === 'key' && item.keyId) {
      this.keysOwned.add(item.keyId);
      soundEngine.playPickup(true);
      this.showToast(`Obtained Key Item: ${item.name}`);
    } else if (item.type === 'ammo') {
      this.pistolReserve += item.amount ?? 5;
      soundEngine.playPickup(false);
      this.showToast(`Picked up ${item.name}`);
    } else if (item.type === 'shotgun_ammo') {
      this.shotgunReserve += item.amount ?? 3;
      soundEngine.playPickup(false);
      this.showToast(`Picked up ${item.name}`);
    } else if (item.type === 'revolver_ammo') {
      this.revolverReserve += item.amount ?? 4;
      soundEngine.playPickup(false);
      this.showToast(`Picked up ${item.name}`);
    } else if (item.type === 'sniper_ammo') {
      this.sniperReserve += item.amount ?? 3;
      soundEngine.playPickup(false);
      this.showToast(`Picked up ${item.name}`);
    } else if (item.type === 'lei') {
      const amt = item.amount ?? 150;
      this.lei += amt;
      soundEngine.playShopPurchase();
      this.showToast(`Collected ${amt} Lei!`);
    } else if (item.type === 'grenade') {
      this.ownedWeapons.add('grenade');
      this.grenadesCount += item.amount ?? 1;
      if (!this.equippedWeapon) this.equipWeapon('grenade');
      soundEngine.playPickup(true);
      this.showToast(`Picked up ${item.name} — Press [6] to equip`);
    } else if (item.type === 'molotov') {
      this.ownedWeapons.add('molotov');
      this.molotovsCount += item.amount ?? 1;
      if (!this.equippedWeapon) this.equipWeapon('molotov');
      soundEngine.playPickup(true);
      this.showToast(`Picked up ${item.name} — Press [7] to equip`);
    } else if (item.type === 'green_herb') {
      this.herbsCount++;
      soundEngine.playPickup(false);
      this.showToast('Picked up Green Herb (Press H or click to heal)');
    } else if (item.type === 'first_aid') {
      this.spraysCount++;
      soundEngine.playPickup(false);
      this.showToast('Picked up First Aid Spray');
    }

    this.emitHudSnapshot(true);
  }

  private interactDoor(door: DoorDef) {
    const state = this.doorsState[door.id];
    const rig = this.doorRigs.get(door.id);
    if (!state || !rig) return;

    state.inspected = true;

    if (!state.unlocked) {
      if (door.requiresPower && !this.towerPowerOn) {
        soundEngine.playDoorLocked();
        this.showToast('No Power — Restore 2F Power Grid using Old Chapel Power Fuse.');
      } else if (door.id === 'door_tower_5f_enter' && !this.keysOwned.has('castle_sigil')) {
        soundEngine.playDoorLocked();
        this.showToast(`Locked — Requires Crimson Castle Sigil & ${KEY_LABELS[door.requiredKey!]}`);
      } else if (door.lockedByPuzzle && !this.solvedPuzzles.has(door.lockedByPuzzle)) {
        soundEngine.playDoorLocked();
        this.showToast(
          door.lockedByPuzzle === 'radio_relay_puzzle'
            ? 'Sealed — Tune Convoy Field Radio in Snow Village Square first.'
            : 'Sealed by 4F Reactor Interlock — Calibrate Reactor Valves first.'
        );
      } else if (door.requiredKey && !this.keysOwned.has(door.requiredKey)) {
        soundEngine.playDoorLocked();
        this.showToast(`Locked — Requires ${KEY_LABELS[door.requiredKey]}`);
      } else {
        state.unlocked = true;
        const hex = door.isExitGate ? 0x22c55e : 0x3b82f6;
        rig.statusGemMat.color.setHex(hex);
        rig.statusGemMat.emissive.setHex(hex);
        rig.targetAngle = Math.PI * 0.54;
        soundEngine.playDoorOpen(true);
        this.showToast(`Unlocked ${door.label}!`);
      }
    } else {
      rig.targetAngle = rig.targetAngle > 0.2 ? 0 : Math.PI * 0.54;
      soundEngine.playDoorOpen(false);
    }

    this.emitHudSnapshot(true);
  }

  private resolveCircleCollision(x: number, y: number, z: number, radius: number): { x: number; z: number } {
    let rx = x;
    let rz = z;
    const bodyMinY = y + 0.25;
    const bodyMaxY = y + 1.65;

    const pushOut = (minX: number, maxX: number, minZ: number, maxZ: number) => {
      const closestX = THREE.MathUtils.clamp(rx, minX, maxX);
      const closestZ = THREE.MathUtils.clamp(rz, minZ, maxZ);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          const penLeft = Math.abs(rx - minX);
          const penRight = Math.abs(maxX - rx);
          const penTop = Math.abs(rz - minZ);
          const penBot = Math.abs(maxZ - rz);
          const m = Math.min(penLeft, penRight, penTop, penBot);
          if (m === penLeft) rx = minX - radius;
          else if (m === penRight) rx = maxX + radius;
          else if (m === penTop) rz = minZ - radius;
          else rz = maxZ + radius;
        }
      }
    };

    for (const w of this.wallColliders) {
      if (w.maxY > bodyMinY && w.minY < bodyMaxY) {
        pushOut(w.minX, w.maxX, w.minZ, w.maxZ);
      }
    }
    for (const p of this.propColliders) {
      if (p.maxY > bodyMinY && p.minY < bodyMaxY) {
        pushOut(p.minX, p.maxX, p.minZ, p.maxZ);
      }
    }

    for (const door of DOORS) {
      if (Math.abs(door.y - y) > 2.2) continue;
      const rig = this.doorRigs.get(door.id);
      const st = this.doorsState[door.id];
      if (!rig || !st) continue;
      if (!st.unlocked || rig.currentAngle < 0.35) {
        const halfW = door.axis === 'x' ? door.width / 2 : 0.2;
        const halfD = door.axis === 'z' ? door.width / 2 : 0.2;
        pushOut(door.x - halfW, door.x + halfW, door.z - halfD, door.z + halfD);
      }
    }

    return { x: rx, z: rz };
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);

    this.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private updateRoomLightCulling() {
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;
    const maxActive = 4;
    for (let k = 0; k < maxActive; k++) {
      this.closestLightIdx[k] = -1;
      this.closestLightDistSq[k] = 1e9;
    }

    for (let i = 0; i < this.roomPointLights.length; i++) {
      const rl = this.roomPointLights[i];
      rl.light.visible = false;
      if (rl.requiresPower && !this.towerPowerOn) continue;
      const dx = Math.abs(rl.x - cx);
      const dy = Math.abs(rl.y - cy);
      const dz = Math.abs(rl.z - cz);
      if (dx >= 20 || dz >= 20 || dy >= 6.8) continue;

      const dSq = dx * dx + dy * dy + dz * dz;
      for (let k = 0; k < maxActive; k++) {
        if (dSq < this.closestLightDistSq[k]) {
          for (let s = maxActive - 1; s > k; s--) {
            this.closestLightDistSq[s] = this.closestLightDistSq[s - 1];
            this.closestLightIdx[s] = this.closestLightIdx[s - 1];
          }
          this.closestLightDistSq[k] = dSq;
          this.closestLightIdx[k] = i;
          break;
        }
      }
    }

    for (let k = 0; k < maxActive; k++) {
      const idx = this.closestLightIdx[k];
      if (idx >= 0) {
        this.roomPointLights[idx].light.visible = true;
      }
    }
  }

  private update(dt: number) {
    this.updateRoomLightCulling();
    this.updateFlickerLights();
    this.updateSnowfall(dt);
    this.textures.waterNormal.offset.x = (this.textures.waterNormal.offset.x + dt * 0.04) % 1;
    this.textures.waterNormal.offset.y = (this.textures.waterNormal.offset.y + dt * 0.025) % 1;
    if (this.dustPoints) {
      this.dustPoints.rotation.y += dt * 0.015;
    }

    if (this.phase === 'title') {
      this.fpRig.root.visible = false;
      this.playerRig.group.visible = false;
      this.titlePanAngle += dt * 0.22;
      _camTargetPos.set(
        Math.sin(this.titlePanAngle) * 5.2,
        2.9 + Math.sin(this.titlePanAngle * 0.7) * 0.4,
        4.4 + Math.cos(this.titlePanAngle) * 1.2
      );
      _camTargetLook.set(0, 2.2, -3.5);
      this.camera.position.lerp(_camTargetPos, 1 - Math.exp(-3 * dt));
      _currentLook.lerp(_camTargetLook, 1 - Math.exp(-3 * dt));
      this.camera.lookAt(_currentLook);
      this.animatePickups(dt);
      return;
    }

    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.activeShop || this.activeCutscene || this.externalPaused) {
      return;
    }

    const sniperScope = this.isAiming() && this.equippedWeapon === 'sniper';
    const isThirdPerson = this.settings.perspective === 'third_person' && !sniperScope;
    this.fpRig.root.visible =
      !isThirdPerson &&
      this.settings.showWeapon &&
      Boolean(this.equippedWeapon) &&
      !sniperScope;
    this.playerRig.group.visible = isThirdPerson;
    this.elapsedSeconds += dt;

    if (this.hp <= 45 && this.hp > 0) {
      this.heartbeatTimer -= dt;
      if (this.heartbeatTimer <= 0) {
        soundEngine.playHeartbeat();
        this.heartbeatTimer = 1.25;
      }
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText = null;
        this.emitHudSnapshot(true);
      }
    }

    if (this.hitConfirmTimer > 0) {
      this.hitConfirmTimer -= dt;
      if (this.hitConfirmTimer <= 0) {
        this.emitHudSnapshot(true);
      }
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.syncPlayerCamera(dt);
      return;
    }

    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.meleeAnimTimer > 0) this.meleeAnimTimer -= dt;
    if (this.hurtCooldown > 0) this.hurtCooldown -= dt;

    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      this.fpRig.muzzleFlash.visible = this.muzzleTimer > 0;
      this.fpRig.gunLight.intensity = this.muzzleTimer > 0 ? 11 : 0;
    } else {
      this.fpRig.muzzleFlash.visible = false;
      this.fpRig.gunLight.intensity = 0;
    }

    if (this.equippedWeapon === 'molotov') {
      const f = 0.88 + Math.sin(this.clock.elapsedTime * 22) * 0.16;
      this.fpRig.flameMesh.scale.set(f, 0.9 + Math.cos(this.clock.elapsedTime * 19) * 0.2, f);
    }

    this.recoilAmt = THREE.MathUtils.damp(this.recoilAmt, 0, 18, dt);

    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        if (this.equippedWeapon === 'pistol') {
          const load = Math.min(this.pistolMaxMag - this.pistolMag, this.pistolReserve);
          this.pistolMag += load;
          this.pistolReserve -= load;
        } else if (this.equippedWeapon === 'shotgun') {
          const load = Math.min(this.shotgunMaxMag - this.shotgunMag, this.shotgunReserve);
          this.shotgunMag += load;
          this.shotgunReserve -= load;
        } else if (this.equippedWeapon === 'revolver') {
          const load = Math.min(this.revolverMaxMag - this.revolverMag, this.revolverReserve);
          this.revolverMag += load;
          this.revolverReserve -= load;
        } else if (this.equippedWeapon === 'sniper') {
          const load = Math.min(this.sniperMaxMag - this.sniperMag, this.sniperReserve);
          this.sniperMag += load;
          this.sniperReserve -= load;
        }
        this.reloading = false;
        this.emitHudSnapshot(true);
      }
    }

    this.updatePlayer(dt);
    this.updateDoors(dt);
    this.updateContainers(dt);
    this.animatePickups(dt);
    this.updateThrownProjectiles(dt);
    this.updateFirePools(dt);
    this.updateEnemies(dt);
    this.updateParticles(dt);
    this.updatePrompt();
    this.syncPlayerCamera(dt);

    if (this.elapsedSeconds - this.lastHudEmit > 0.16) {
      this.emitHudSnapshot(false);
    }
  }

  private updateFlickerLights() {
    const t = this.clock.elapsedTime;
    for (const fl of this.flickerLights) {
      if (!fl.light.visible) continue;
      if (fl.requiresPower) {
        fl.light.intensity = this.towerPowerOn ? fl.baseIntensity : 0;
        continue;
      }
      if (fl.isRedStrobe) {
        const wave = 0.45 + 0.55 * Math.sin(t * 4.2 + fl.seed);
        fl.light.intensity = fl.baseIntensity * wave;
      } else {
        const jitter = Math.sin(t * 17 + fl.seed) * 0.14 + Math.sin(t * 31 + fl.seed * 2) * 0.08;
        const blackout = Math.sin(t * 2.3 + fl.seed) > 0.92 ? 0.35 : 1.0;
        fl.light.intensity = Math.max(0.4, fl.baseIntensity * (0.85 + jitter) * blackout);
      }
    }
  }

  private updatePlayer(dt: number) {
    const kb = this.settings.keyBindings;
    const turnSpeed = 2.35;
    const pitchSpeed = 1.6;
    if (this.heldKeys.has('ArrowLeft')) this.playerYaw += turnSpeed * dt;
    if (this.heldKeys.has('ArrowRight')) this.playerYaw -= turnSpeed * dt;
    if (this.heldKeys.has('ArrowUp')) {
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch + pitchSpeed * dt, -1.22, 1.22);
    }
    if (this.heldKeys.has('ArrowDown')) {
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - pitchSpeed * dt, -1.22, 1.22);
    }

    let fwd = 0;
    let strafe = 0;
    if (this.heldKeys.has(kb.moveForward)) fwd += 1;
    if (this.heldKeys.has(kb.moveBackward)) fwd -= 1;
    if (this.heldKeys.has(kb.moveRight)) strafe += 1;
    if (this.heldKeys.has(kb.moveLeft)) strafe -= 1;

    const aiming = this.isAiming();
    const wantsSprint = (this.heldKeys.has(kb.sprint) || this.heldKeys.has('ShiftRight')) && !aiming && fwd > 0;
    const sprinting = wantsSprint && !this.exhausted && this.stamina > 0.5;

    let moving = false;
    if (fwd !== 0 || strafe !== 0) {
      moving = true;
      const fx = Math.sin(this.playerYaw);
      const fz = Math.cos(this.playerYaw);
      const rx = -fz;
      const rz = fx;

      let wx = fx * fwd + rx * strafe;
      let wz = fz * fwd + rz * strafe;
      const len = Math.hypot(wx, wz) || 1;
      wx /= len;
      wz /= len;

      const speed = aiming ? 2.35 : sprinting ? 5.15 : this.exhausted ? 2.9 : 3.7;
      const next = this.resolveCircleCollision(
        this.playerX + wx * speed * dt,
        this.playerY,
        this.playerZ + wz * speed * dt,
        0.36
      );
      this.playerX = next.x;
      this.playerZ = next.z;
      this.playerY = groundHeightAt(this.playerX, this.playerY, this.playerZ);
      this.playerWalkPhase += dt * (sprinting ? 13 : 9.5);
    }

    // Stamina drain & recovery
    if (sprinting && moving) {
      this.stamina = Math.max(0, this.stamina - 24 * dt);
      if (this.stamina <= 0) {
        this.exhausted = true;
        this.showToast('Stamina depleted!');
      }
    } else if (this.meleeAnimTimer <= 0) {
      const regenRate = moving ? 10.5 : 17.5;
      this.stamina = Math.min(this.maxStamina, this.stamina + regenRate * dt);
      if (this.exhausted && this.stamina >= 22) {
        this.exhausted = false;
      }
    }

    const baseFov = THREE.MathUtils.clamp(this.settings.fov, 55, 95);
    const targetFov = aiming && this.equippedWeapon === 'sniper' ? 24 : aiming ? Math.max(46, baseFov - 14) : baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 14, dt);
      this.camera.updateProjectionMatrix();
    }

    // Controlled hand wobble (breathing + stride + fatigue sway, reduced when aiming)
    const wobbleScale = THREE.MathUtils.clamp(this.settings.handWobble, 0, 1);
    const aimDamp = aiming ? 0.35 : 1.0;
    const fatigueMult = this.exhausted ? 1.55 : this.hp < 65 ? 1.25 : 1.0;
    const tW = this.clock.elapsedTime;
    const wobbleX = Math.sin(tW * 1.9) * 0.0045 * wobbleScale * aimDamp * fatigueMult;
    const wobbleY = Math.cos(tW * 2.7) * 0.004 * wobbleScale * aimDamp * fatigueMult;
    const wobbleRoll = Math.sin(tW * 1.6) * 0.018 * wobbleScale * aimDamp * fatigueMult;

    const bobX = moving ? Math.cos(this.playerWalkPhase * 0.5) * (aiming ? 0.004 : 0.014) : 0;
    const bobY = moving ? Math.abs(Math.sin(this.playerWalkPhase)) * (aiming ? 0.004 : 0.014) : 0;
    const reloadDip = this.reloading ? -0.18 : 0;
    const slashCurve = this.meleeAnimTimer > 0 ? Math.sin((this.meleeAnimTimer / 0.24) * Math.PI) : 0;

    let targetGunX = (aiming ? 0.0 : 0.24) + bobX + wobbleX;
    let targetGunY = (aiming ? -0.125 : -0.22) - bobY + wobbleY + reloadDip;
    let targetGunZ = (aiming ? -0.34 : -0.44) + this.recoilAmt * 0.7;
    let targetRotX = this.recoilAmt * 1.9 + (this.reloading ? -0.45 : 0);

    if (this.equippedWeapon === 'knife') {
      targetGunX = 0.24 - slashCurve * 0.2 + bobX + wobbleX;
      targetGunY = -0.21 - slashCurve * 0.05 - bobY + wobbleY;
      targetGunZ = -0.42 - slashCurve * 0.24;
      targetRotX = -slashCurve * 0.85;
    }

    this.fpRig.gunPivot.position.x = THREE.MathUtils.damp(this.fpRig.gunPivot.position.x, targetGunX, 20, dt);
    this.fpRig.gunPivot.position.y = THREE.MathUtils.damp(this.fpRig.gunPivot.position.y, targetGunY, 20, dt);
    this.fpRig.gunPivot.position.z = THREE.MathUtils.damp(this.fpRig.gunPivot.position.z, targetGunZ, 22, dt);
    this.fpRig.gunPivot.rotation.x = THREE.MathUtils.damp(this.fpRig.gunPivot.rotation.x, targetRotX, 20, dt);
    this.fpRig.gunPivot.rotation.z = THREE.MathUtils.damp(this.fpRig.gunPivot.rotation.z, wobbleRoll, 14, dt);
    this.fpRig.slideMesh.position.z = -0.05 + this.recoilAmt * 0.45;

    // Update 3rd-person Ethan Reed rig pose
    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;
    this.playerRig.gunHold.visible = this.settings.showWeapon && Boolean(this.equippedWeapon);
    const swing = moving ? Math.sin(this.playerWalkPhase) * 0.55 : 0;
    this.playerRig.leftLeg.rotation.x = swing;
    this.playerRig.rightLeg.rotation.x = -swing;
    this.playerRig.leftArm.rotation.x = aiming ? -0.55 : -swing * 0.65;
    const armAim = aiming ? -1.42 + this.playerPitch * 0.5 : Boolean(this.equippedWeapon) && this.settings.showWeapon ? -0.85 : swing * 0.65;
    this.playerRig.rightArm.rotation.x = armAim - slashCurve * 0.9 + wobbleY * 6;

    const room = getRoomAt(this.playerX, this.playerY, this.playerZ);
    if (!this.visitedRooms.has(room.id)) {
      this.visitedRooms.add(room.id);
      this.showToast(`Entered ${room.name} [${getFloorAtY(this.playerY, this.playerX, this.playerZ)}]`);

      if (room.id === 'garden_pond' || room.id === 'ruined_hamlet_west') {
        this.triggerCutscene('pond_village');
      } else if (room.id === 'tall_lady_courtyard' || room.id === 'tall_lady_hall') {
        this.triggerCutscene('tall_lady_encounter');
      } else if (room.id === 'city_avenue' || room.id === 'rpd_main_hall') {
        this.triggerCutscene('rpd_city');
      } else if (room.id === 'miranda_sanctum') {
        this.triggerCutscene('miranda_sanctum');
      }

      const cpLabel = AUTOSAVE_ROOM_LABELS[room.id];
      if (cpLabel) {
        this.saveAutoCheckpoint(cpLabel);
      }
      this.emitHudSnapshot(true);
    }
  }

  private updateThrownProjectiles(dt: number) {
    for (let i = this.thrownProjectiles.length - 1; i >= 0; i--) {
      const p = this.thrownProjectiles[i];
      p.fuse -= dt;
      p.vy -= 14.5 * dt;

      const nx = p.x + p.vx * dt;
      const ny = p.y + p.vy * dt;
      const nz = p.z + p.vz * dt;
      const floorY = groundHeightAt(nx, p.y, nz);

      const wallBlocked = this.lineBlockedByWall(p.x, p.y, p.z, nx, Math.max(floorY + 0.1, ny), nz);

      if (p.kind === 'molotov') {
        let hitEnemy = false;
        for (const e of this.enemyRuntimes) {
          if (e.alive && Math.abs(e.y - ny) < 2.0 && Math.hypot(e.x - nx, e.z - nz) < 0.75) {
            hitEnemy = true;
            break;
          }
        }
        if (ny <= floorY + 0.12 || wallBlocked || hitEnemy || p.fuse <= 0) {
          this.detonateMolotov(nx, floorY, nz);
          this.scene.remove(p.mesh);
          this.thrownProjectiles.splice(i, 1);
          continue;
        }
        p.x = nx;
        p.y = ny;
        p.z = nz;
      } else {
        if (wallBlocked) {
          p.vx *= -0.35;
          p.vz *= -0.35;
        } else {
          p.x = nx;
          p.z = nz;
        }
        if (ny <= floorY + 0.08) {
          p.y = floorY + 0.08;
          p.vy = Math.abs(p.vy) * 0.35;
          p.vx *= 0.6;
          p.vz *= 0.6;
        } else {
          p.y = ny;
        }
        if (p.fuse <= 0) {
          this.detonateGrenade(p.x, p.y, p.z);
          this.scene.remove(p.mesh);
          this.thrownProjectiles.splice(i, 1);
          continue;
        }
      }

      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.z += dt * 5;
    }
  }

  private detonateGrenade(x: number, y: number, z: number) {
    soundEngine.playExplosion();
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
    this.spawnBurst(x, y + 0.4, z, 0xf97316, 18, 2.0);
    this.spawnBurst(x, y + 0.6, z, 0xfef08a, 10, 1.5);

    const radius = 5.0;
    for (const enemy of this.enemyRuntimes) {
      if (!enemy.alive || Math.abs(enemy.y - y) > 3.5) continue;
      const dist = Math.hypot(enemy.x - x, enemy.z - z);
      if (dist <= radius) {
        const falloff = Math.max(0.35, 1.0 - dist / (radius + 0.5));
        const dmg = Math.round(170 * falloff);
        this.applyDamageToEnemy(enemy, dmg, enemy.x, enemy.y + 1.0, enemy.z, false, 1.1, 1.8);
      }
    }
    // Slight self-damage if too close
    const pDist = Math.hypot(this.playerX - x, this.playerZ - z);
    if (Math.abs(this.playerY - y) < 3.0 && pDist < 3.2) {
      const selfDmg = Math.round(30 * (1 - pDist / 3.2));
      if (selfDmg > 0) {
        this.hp = Math.max(0, this.hp - selfDmg);
        if (this.hp <= 0) {
          this.phase = 'gameover';
          this.exitPointerLock();
        }
      }
    }
    this.emitHudSnapshot(true);
  }

  private detonateMolotov(x: number, y: number, z: number) {
    soundEngine.playMolotovShatter();
    this.spawnBurst(x, y + 0.3, z, 0xf97316, 14, 1.4);

    const group = new THREE.Group();
    group.position.set(x, y, z);
    const scorch = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 18),
      new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.42, depthWrite: false })
    );
    scorch.rotation.x = -Math.PI / 2;
    scorch.position.y = 0.04;
    group.add(scorch);

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const r = i === 0 ? 0 : 1.05;
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.9, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xfacc15, transparent: true, opacity: 0.88 })
      );
      flame.position.set(Math.cos(ang) * r, 0.45, Math.sin(ang) * r);
      flame.name = 'flame';
      group.add(flame);
    }

    const light = new THREE.PointLight(0xf97316, 10, 9, 1.6);
    light.position.y = 0.8;
    group.add(light);
    this.scene.add(group);

    this.firePools.push({ group, light, x, y, z, life: 5.0, tickTimer: 0 });
  }

  private updateFirePools(dt: number) {
    for (let i = this.firePools.length - 1; i >= 0; i--) {
      const fp = this.firePools[i];
      fp.life -= dt;
      if (fp.life <= 0) {
        this.scene.remove(fp.group);
        this.firePools.splice(i, 1);
        continue;
      }

      const fade = Math.min(1, fp.life / 1.2);
      fp.light.intensity = (8 + Math.sin(this.clock.elapsedTime * 22 + i) * 3) * fade;
      fp.group.children.forEach((child, idx) => {
        if (child.name === 'flame') {
          child.scale.y = (0.7 + Math.sin(this.clock.elapsedTime * 16 + idx * 1.4) * 0.35) * fade;
        }
      });

      fp.tickTimer -= dt;
      if (fp.tickTimer <= 0) {
        fp.tickTimer = 0.4;
        for (const enemy of this.enemyRuntimes) {
          if (!enemy.alive || Math.abs(enemy.y - fp.y) > 2.2) continue;
          if (Math.hypot(enemy.x - fp.x, enemy.z - fp.z) <= 2.65) {
            this.applyDamageToEnemy(enemy, 16, enemy.x, enemy.y + 0.8, enemy.z, false, 0.25, 0.1);
          }
        }
      }
    }
  }

  private syncPlayerCamera(dt: number) {
    const kb = this.settings.keyBindings;
    const moving =
      this.heldKeys.has(kb.moveForward) ||
      this.heldKeys.has(kb.moveBackward) ||
      this.heldKeys.has(kb.moveLeft) ||
      this.heldKeys.has(kb.moveRight);
    const headBob = moving ? Math.sin(this.playerWalkPhase * 2) * 0.032 : 0;

    // Subtle organic aim/hand wobble scaled by settings (capped in limit)
    const wobbleScale = THREE.MathUtils.clamp(this.settings.handWobble, 0, 1);
    const tW = this.clock.elapsedTime;
    const aiming = this.isAiming();
    const camSwayYaw = Math.sin(tW * 1.45) * (aiming ? 0.0022 : 0.0012) * wobbleScale;
    const camSwayPitch = Math.cos(tW * 2.15) * (aiming ? 0.0022 : 0.0012) * wobbleScale;

    const sniperScope = aiming && this.equippedWeapon === 'sniper';
    const isThirdPerson = this.settings.perspective === 'third_person' && !sniperScope;

    if (!isThirdPerson) {
      this.camera.position.set(this.playerX, this.playerY + 1.56 + headBob, this.playerZ);
    } else {
      const pivotX = this.playerX;
      const pivotY = this.playerY + 1.58 + headBob * 0.4;
      const pivotZ = this.playerZ;
      const fx = Math.sin(this.playerYaw) * Math.cos(this.playerPitch);
      const fy = Math.sin(this.playerPitch);
      const fz = Math.cos(this.playerYaw) * Math.cos(this.playerPitch);
      const rx = -Math.cos(this.playerYaw);
      const rz = Math.sin(this.playerYaw);

      const backDist = aiming ? 1.55 : 2.8;
      const rightOff = aiming ? 0.56 : 0.45;
      let wantX = pivotX - fx * backDist + rx * rightOff;
      let wantY = pivotY - fy * backDist + 0.14;
      let wantZ = pivotZ - fz * backDist + rz * rightOff;

      // Wall-pull-in ray check so 3rd-person camera never clips behind walls
      for (let s = 1; s <= 10; s++) {
        const frac = s / 10;
        const tx = pivotX + (wantX - pivotX) * frac;
        const ty = pivotY + (wantY - pivotY) * frac;
        const tz = pivotZ + (wantZ - pivotZ) * frac;
        if (this.lineBlockedByWall(pivotX, pivotY, pivotZ, tx, ty, tz)) {
          const safeFrac = Math.max(0.22, (s - 1) / 10);
          wantX = pivotX + (wantX - pivotX) * safeFrac;
          wantY = pivotY + (wantY - pivotY) * safeFrac;
          wantZ = pivotZ + (wantZ - pivotZ) * safeFrac;
          break;
        }
      }
      this.camera.position.set(wantX, wantY, wantZ);
    }

    this.camera.rotation.y = this.playerYaw - Math.PI + camSwayYaw;
    this.camera.rotation.x = this.playerPitch + this.recoilAmt * 0.16 + camSwayPitch;
    this.camera.rotation.z = 0;

    if (this.shakeIntensity > 0.002 && dt > 0) {
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 14, dt);
      _vec3B.set(
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity
      );
      this.camera.position.add(_vec3B);
    }

    this.camera.getWorldDirection(_vec3A);
    this.flashSpot.position.copy(this.camera.position);
    this.flashTarget.position.copy(this.camera.position).addScaledVector(_vec3A, 8);
  }

  private updateDoors(dt: number) {
    for (const door of DOORS) {
      const rig = this.doorRigs.get(door.id);
      const st = this.doorsState[door.id];
      if (!rig || !st) continue;

      const sameLevel = Math.abs(door.y - this.playerY) < 2.2;
      const dist = Math.hypot(door.x - this.playerX, door.z - this.playerZ);
      if (sameLevel && st.unlocked && dist < 1.45) {
        if (rig.targetAngle < 0.2) {
          rig.targetAngle = Math.PI * 0.54;
          soundEngine.playDoorOpen(false);
        }
      } else if ((!sameLevel || dist > 2.6) && st.unlocked && rig.targetAngle > 0.2) {
        rig.targetAngle = 0;
      }

      if (Math.abs(rig.currentAngle - rig.targetAngle) > 0.002) {
        rig.currentAngle = THREE.MathUtils.damp(rig.currentAngle, rig.targetAngle, 8, dt);
        rig.pivot.rotation.y = rig.currentAngle;
      } else if (rig.currentAngle !== rig.targetAngle) {
        rig.currentAngle = rig.targetAngle;
        rig.pivot.rotation.y = rig.targetAngle;
      }
    }
  }

  private updateContainers(dt: number) {
    for (const rig of this.containerRigs.values()) {
      if (Math.abs(rig.currentOpen - rig.targetOpen) > 0.004) {
        rig.currentOpen = THREE.MathUtils.damp(rig.currentOpen, rig.targetOpen, 9, dt);
        if (rig.leftDoorPivot) rig.leftDoorPivot.rotation.y = -rig.currentOpen * Math.PI * 0.62;
        if (rig.rightDoorPivot) rig.rightDoorPivot.rotation.y = rig.currentOpen * Math.PI * 0.62;
        if (rig.drawerPivot) rig.drawerPivot.position.z = rig.currentOpen * 0.36;
      } else if (rig.currentOpen !== rig.targetOpen) {
        rig.currentOpen = rig.targetOpen;
        if (rig.leftDoorPivot) rig.leftDoorPivot.rotation.y = -rig.targetOpen * Math.PI * 0.62;
        if (rig.rightDoorPivot) rig.rightDoorPivot.rotation.y = rig.targetOpen * Math.PI * 0.62;
        if (rig.drawerPivot) rig.drawerPivot.position.z = rig.targetOpen * 0.36;
      }
    }
  }

  private animatePickups(dt: number) {
    const t = this.clock.elapsedTime;
    for (const item of ITEMS) {
      const group = this.itemMeshes.get(item.id);
      if (!group) continue;
      if (this.collectedItems.has(item.id)) {
        if (group.visible) group.visible = false;
        continue;
      }
      if (item.containerId && !this.openedContainers.has(item.containerId)) {
        if (group.visible) group.visible = false;
        continue;
      }
      if (item.containerId) {
        const rig = this.containerRigs.get(item.containerId);
        const cont = CONTAINERS.find((c) => c.id === item.containerId);
        if (rig && cont?.kind === 'drawer_chest') {
          const rot = cont.rotY ?? 0;
          group.position.x = item.x + Math.sin(rot) * rig.currentOpen * 0.36;
          group.position.z = item.z + Math.cos(rot) * rig.currentOpen * 0.36;
        }
      }

      const dy = Math.abs(group.position.y - this.playerY);
      if (dy > 6.5 || Math.hypot(group.position.x - this.playerX, group.position.z - this.playerZ) > 26) {
        if (group.visible) group.visible = false;
        continue;
      }
      if (!group.visible) group.visible = true;
      const spinner = this.itemSpinners.get(item.id);
      if (spinner && item.type !== 'note') {
        spinner.rotation.y += dt * 1.4;
        const baseHover = item.tableHeight != null ? 0.12 : 0.22;
        spinner.position.y = baseHover + Math.sin(t * 2.4 + item.id.length) * 0.028;
      }
    }
  }

  private updateEnemies(dt: number) {
    const playerRoom = getRoomAt(this.playerX, this.playerY, this.playerZ);
    const playerFloor = getFloorAtY(this.playerY, this.playerX, this.playerZ);

    for (const e of this.enemyRuntimes) {
      const dx = this.playerX - e.x;
      const dz = this.playerZ - e.z;
      const dist = Math.hypot(dx, dz);
      if (Math.abs(e.y - this.playerY) > 6.5 || dist > 32) {
        if (e.rig.group.visible) e.rig.group.visible = false;
        continue;
      }
      if (!e.rig.group.visible) e.rig.group.visible = true;

      if (!e.alive) {
        if (
          Math.abs(e.rig.group.rotation.x + Math.PI / 2) > 0.01 ||
          Math.abs(e.rig.group.position.y - (e.y + 0.14)) > 0.01
        ) {
          e.rig.group.rotation.x = THREE.MathUtils.damp(e.rig.group.rotation.x, -Math.PI / 2, 7, dt);
          e.rig.group.position.y = THREE.MathUtils.damp(e.rig.group.position.y, e.y + 0.14, 7, dt);
        }
        continue;
      }

      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
        e.rig.bodyMat.emissive.setHex(e.hitFlashTimer > 0 ? 0x991b1b : 0x000000);
      }
      if (e.attackCooldown > 0) e.attackCooldown -= dt;
      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        e.rig.head.rotation.x = -0.35;
        continue;
      }
      if (Math.abs(e.rig.head.rotation.x - 0.1) > 0.005) {
        e.rig.head.rotation.x = THREE.MathUtils.damp(e.rig.head.rotation.x, 0.1, 8, dt);
      }

      const sameFloor = e.def.floor === playerFloor && Math.abs(e.y - this.playerY) < 2.2;

      const active =
        sameFloor &&
        (e.def.roomId === playerRoom.id ||
          (dist < 11.5 && !this.lineBlockedByWall(e.x, e.y + 0.9, e.z, this.playerX, this.playerY + 1.0, this.playerZ)));

      if (active) {
        const isBoss = Boolean(e.def.bossName);
        e.groanCooldown -= dt;
        if (e.groanCooldown <= 0 && dist < 12.0) {
          soundEngine.playZombieGroan(isBoss);
          e.groanCooldown = 3.8 + Math.random() * 4;
        }

        if (dist > 0.78) {
          const nx = dx / dist;
          const nz = dz / dist;
          const next = this.resolveCircleCollision(
            e.x + nx * e.def.speed * dt,
            e.y,
            e.z + nz * e.def.speed * dt,
            isBoss ? 0.58 : 0.4
          );
          e.x = next.x;
          e.z = next.z;
          e.yaw = Math.atan2(nx, nz);

          e.walkPhase += dt * (e.def.speed * 4.2);
          const limp = Math.sin(e.walkPhase) * 0.45;
          if (e.def.kind === 'crawler') {
            e.rig.leftArm.rotation.y = limp * 0.6;
            e.rig.rightArm.rotation.y = -limp * 0.6;
            e.rig.leftLeg.rotation.y = -limp * 0.6;
            e.rig.rightLeg.rotation.y = limp * 0.6;
          } else {
            e.rig.leftLeg.rotation.x = limp;
            e.rig.rightLeg.rotation.x = -limp * 0.8;
            e.rig.leftArm.rotation.x = -Math.PI / 2.3 + Math.sin(e.walkPhase) * 0.14;
            e.rig.rightArm.rotation.x = -Math.PI / 2.3 - Math.sin(e.walkPhase) * 0.14;
          }
        }

        const strikeRange = isBoss ? 1.32 : 0.96;
        if (dist < strikeRange && e.attackCooldown <= 0 && this.hurtCooldown <= 0) {
          this.hp = Math.max(0, this.hp - e.def.damage);
          this.hurtCooldown = 0.85;
          e.attackCooldown = 1.25;
          this.hitstopTimer = 0.05;
          this.shakeIntensity = 0.18;
          soundEngine.playHurt();
          this.spawnBurst(this.playerX, this.playerY + 1.0, this.playerZ, 0xdc2626, 8);

          if (this.hp <= 0) {
            this.phase = 'gameover';
            this.exitPointerLock();
          }
          this.emitHudSnapshot(true);
        }
      }

      e.rig.group.position.set(e.x, e.y, e.z);
      e.rig.group.rotation.y = e.yaw;
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 9.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = p.life / p.maxLife;
    }
  }

  private updatePrompt() {
    let nextPrompt: string | null = null;

    for (const item of ITEMS) {
      if (this.collectedItems.has(item.id)) continue;
      if (item.containerId && !this.openedContainers.has(item.containerId)) continue;
      const room = ROOMS.find((r) => r.id === item.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(item.x - this.playerX, item.z - this.playerZ) < 2.05
      ) {
        if (item.guardedByBossId) {
          const boss = this.enemyRuntimes.find((e) => e.def.id === item.guardedByBossId);
          if (boss && boss.alive) {
            nextPrompt = `[GUARDED — Defeat ${boss.def.bossName ?? 'Boss'} First!]`;
            break;
          }
        }
        nextPrompt = item.type === 'note' ? `[E] Read ${item.name}` : `[E] Pick up ${item.name}`;
        break;
      }
    }

    if (!nextPrompt) {
      for (const cont of CONTAINERS) {
        if (this.openedContainers.has(cont.id)) continue;
        const room = ROOMS.find((r) => r.id === cont.roomId)!;
        if (
          Math.abs(room.floorY - this.playerY) < 2.2 &&
          Math.hypot(cont.x - this.playerX, cont.z - this.playerZ) < 2.15
        ) {
          nextPrompt = `[E] Open ${cont.label}`;
          break;
        }
      }
    }

    if (!nextPrompt) {
      for (const merch of MERCHANTS) {
        const room = ROOMS.find((r) => r.id === merch.roomId)!;
        if (
          Math.abs(room.floorY - this.playerY) < 2.2 &&
          Math.hypot(merch.x - this.playerX, merch.z - this.playerZ) < 2.55
        ) {
          nextPrompt = `[E] Trade with ${merch.name}`;
          break;
        }
      }
    }

    if (
      !nextPrompt &&
      Math.abs(this.playerY - 4.0) < 1.8 &&
      Math.hypot(55.2 - this.playerX, -5.0 - this.playerZ) < 2.3
    ) {
      nextPrompt = this.towerPowerOn
        ? '[E] Tower Breaker Panel (Power Online)'
        : this.keysOwned.has('power_fuse')
          ? '[E] Insert Heavy Power Fuse into Tower Breaker'
          : '[E] Inspect Breaker Panel — Dead (Needs Old Chapel Power Fuse)';
    }

    if (!nextPrompt) {
      for (const puzzle of PUZZLES) {
        if (
          !this.solvedPuzzles.has(puzzle.id) &&
          Math.abs(puzzle.y - this.playerY) < 2.0 &&
          Math.hypot(puzzle.x - this.playerX, puzzle.z - this.playerZ) < 2.3
        ) {
          nextPrompt = puzzle.prompt;
          break;
        }
      }
    }

    if (
      !nextPrompt &&
      Math.hypot(32.0 - this.playerX, 75.8 - this.playerZ) < 2.2
    ) {
      if (Math.abs(this.playerY) < 1.5) {
        nextPrompt = '[E] Climb down Secret Chimney to Basement';
      } else if (Math.abs(this.playerY + 4.0) < 1.5) {
        nextPrompt = '[E] Climb up Chimney Ladder to Ruined House';
      }
    }

    if (!nextPrompt) {
      for (const door of DOORS) {
        if (
          Math.abs(door.y - this.playerY) < 2.2 &&
          Math.hypot(door.x - this.playerX, door.z - this.playerZ) < 2.3
        ) {
          const st = this.doorsState[door.id];
          if (st && !st.unlocked) {
            if (door.requiresPower && !this.towerPowerOn) {
              nextPrompt = `[E] Inspect ${door.label} — Dead (Needs 2F Power Grid)`;
            } else if (door.id === 'door_tower_5f_enter' && !this.keysOwned.has('castle_sigil')) {
              nextPrompt = `[E] Inspect ${door.label} — Needs Crimson Sigil & Miranda Crest`;
            } else if (door.lockedByPuzzle && !this.solvedPuzzles.has(door.lockedByPuzzle)) {
              nextPrompt =
                door.lockedByPuzzle === 'radio_relay_puzzle'
                  ? `[E] Inspect ${door.label} — Locked (Tune Convoy Radio)`
                  : `[E] Inspect ${door.label} — Sealed by 4F Reactor`;
            } else if (door.requiredKey && !this.keysOwned.has(door.requiredKey)) {
              const keyName = KEY_LABELS[door.requiredKey];
              nextPrompt = `[E] Inspect ${door.label} — Locked (${keyName})`;
            } else if (door.requiredKey) {
              nextPrompt = `[E] Unlock ${door.label} (${KEY_LABELS[door.requiredKey]})`;
            } else {
              nextPrompt = `[E] ${door.label}`;
            }
          } else {
            nextPrompt = `[E] ${door.label}`;
          }
          break;
        }
      }
    }

    if (
      !nextPrompt &&
      this.playerY >= 14.5 &&
      Math.hypot(58.5 - this.playerX, -5.0 - this.playerZ) < 2.8
    ) {
      const tyrant = this.enemyRuntimes.find((e) => e.def.id === 'boss_tyrant');
      nextPrompt =
        tyrant && tyrant.alive
          ? '[E] Extraction Flare — Defeat Apex Tyrant T-04 First!'
          : '[E] Trigger 5F Extraction Flare & Escape!';
    }

    if (nextPrompt !== this.promptText) {
      this.promptText = nextPrompt;
      this.emitHudSnapshot(true);
    }
  }

  private getActiveBossInfo(): BossHudInfo | null {
    const playerRoom = getRoomAt(this.playerX, this.playerY, this.playerZ);
    const playerFloor = getFloorAtY(this.playerY, this.playerX, this.playerZ);
    for (const e of this.enemyRuntimes) {
      if (!e.alive || !e.def.bossName) continue;
      const sameFloor = e.def.floor === playerFloor && Math.abs(e.y - this.playerY) < 2.4;
      const dist = Math.hypot(e.x - this.playerX, e.z - this.playerZ);
      if (sameFloor && (e.def.roomId === playerRoom.id || dist < 14.5)) {
        return { name: e.def.bossName, hp: Math.max(0, Math.round(e.hp)), maxHp: e.maxHp };
      }
    }
    return null;
  }

  private computeMission(): { missionTitle: string; objectiveText: string } {
    if (!this.ownedWeapons.has('knife') && !this.ownedWeapons.has('pistol')) {
      return {
        missionTitle: 'MISSION 01 · OPERATION WINTER SHROUD',
        objectiveText: 'You are unarmed. Search West Study for the Combat Knife & check Under-Stair Archive for a 9mm Pistol.',
      };
    }
    if (!this.keysOwned.has('armor_key')) {
      return {
        missionTitle: 'MISSION 01 · MANOR INFILTRATION',
        objectiveText: 'Search 1F East Corridor for the Armor Key and check drawers/cupboards (some are empty) for hidden ammo & Lei.',
      };
    }
    if (!this.keysOwned.has('helmet_key')) {
      return {
        missionTitle: 'MISSION 01 · MANOR INFILTRATION',
        objectiveText: 'Unlock the 1F Guardroom with the Armor Key to obtain the Helmet Key.',
      };
    }
    if (!this.keysOwned.has('crest_key')) {
      return {
        missionTitle: 'MISSION 01 · MANOR INFILTRATION',
        objectiveText: 'Climb to 2F, solve the Library Clock for the Garden Key, and claim the Crest Key in Master Suite.',
      };
    }
    if (!this.keysOwned.has('tower_passcard')) {
      return {
        missionTitle: 'MISSION 02 · SUB-LEVEL MORGUE',
        objectiveText: 'Descend to B1, trade at the Merchant cart, and defeat Specimen T-02 "Morpheus" for the Tower Passcard.',
      };
    }
    if (!this.keysOwned.has('garden_key')) {
      return {
        missionTitle: 'MISSION 03 · INTO THE BLIZZARD',
        objectiveText: 'Solve the 2F Library Grandfather Clock puzzle to unseal the East Door into the snowbound valley.',
      };
    }
    if (!this.keysOwned.has('villa_key')) {
      return {
        missionTitle: 'MISSION 04 · FROZEN POND & SECRET CHIMNEY',
        objectiveText: 'Cross the Frozen Pond and Ruined Village Lane, then climb down the Chimney inside Abandoned House #2 for the Villa Key.',
      };
    }
    if (!this.keysOwned.has('rpd_badge')) {
      return {
        missionTitle: 'MISSION 05 · HOUSE OF THE TALL LADY',
        objectiveText: "Unlock Lady Seraphina's Villa west of the Hamlet and defeat The Tall Lady to claim the R.P.D. Lieutenant Badge.",
      };
    }
    if (!this.solvedPuzzles.has('radio_relay_puzzle')) {
      return {
        missionTitle: 'MISSION 06 · SNOW VILLAGE CONVOY',
        objectiveText: 'Follow Village Trail to the Crashed Convoy and tune the Field Radio to unseal Frozen Mill.',
      };
    }
    if (!this.keysOwned.has('castle_key')) {
      return {
        missionTitle: 'MISSION 07 · FROZEN WATERMILL',
        objectiveText: 'Visit the Village Merchant and defeat The Mill Goliath in Frozen Mill for the Ancient Castle Gate Key.',
      };
    }
    if (!this.keysOwned.has('spire_key')) {
      return {
        missionTitle: 'MISSION 08 · CASTLE ASHWOOD CATACOMBS',
        objectiveText: 'Enter Ashwood Castle north of Overlook, visit the B1 Cellar Merchant, and defeat Duke Malakor in B2 Ossuary.',
      };
    }
    if (!this.keysOwned.has('castle_sigil')) {
      return {
        missionTitle: 'MISSION 09 · CRIMSON THRONE ROOM',
        objectiveText: 'Claim the .357 Magnum on Castle 2F, Sniper Rifle on 3F, and defeat Countess Vera on 4F for the Crimson Sigil.',
      };
    }
    if (!this.keysOwned.has('station_key')) {
      return {
        missionTitle: 'MISSION 10 · RACCOON CITY & ST. JUDE HOSPITAL',
        objectiveText: 'Push east into Raccoon City Avenue and search St. Jude Hospital 2F ICU for the Train Station & Sanctum Key.',
      };
    }
    if (!this.keysOwned.has('miranda_crest')) {
      return {
        missionTitle: 'MISSION 11 · R.P.D. & MOTHER MIRANDA',
        objectiveText: 'Unlock R.P.D. Main Hall with your Badge, trade at 2F S.T.A.R.S. Office, and defeat Mother Miranda in the North Sanctum.',
      };
    }
    if (!this.keysOwned.has('power_fuse')) {
      return {
        missionTitle: 'MISSION 12 · OLD ASHWOOD CHAPEL',
        objectiveText: 'Stop by the Cemetery Merchant and defeat The Belltower Executioner inside Old Chapel for the Heavy Power Fuse.',
      };
    }
    if (!this.towerPowerOn) {
      return {
        missionTitle: 'MISSION 13 · TOWER POWER GRID',
        objectiveText: 'Unlock the 5F Bio-Research Tower with the Passcard and install the Heavy Power Fuse on 2F.',
      };
    }
    if (!this.keysOwned.has('vault_keycard')) {
      return {
        missionTitle: 'MISSION 13 · TOWER ARCHIVE',
        objectiveText: 'Ascend to Tower 3F Archive and align the Three Beasts Crest Shrine for the 4F Vault Keycard.',
      };
    }
    if (!this.solvedPuzzles.has('reactor_valve_puzzle')) {
      return {
        missionTitle: 'MISSION 13 · BIO-REACTOR',
        objectiveText: 'Trade at the Tower 4F Merchant and calibrate the Bio-Reactor Console to unseal the 5F Helipad Airlock.',
      };
    }
    return {
      missionTitle: 'FINAL MISSION · RESCUE MAYA',
      objectiveText: 'Defeat Apex Tyrant T-04 (700 HP) on the snow-swept 5F Rooftop Helipad and ignite the Extraction Flare!',
    };
  }

  public getSnapshot(): GameHudSnapshot {
    const room = getRoomAt(this.playerX, this.playerY, this.playerZ);
    const currentFloor = getFloorAtY(this.playerY, this.playerX, this.playerZ);
    const mission = this.computeMission();
    const saveSlots = [...this.savesList]
      .sort((a, b) => b.meta.savedAt - a.meta.savedAt)
      .map((s) => s.meta);
    const hasAutoSave = this.savesList.some((s) => s.meta.isAutoSave);

    return {
      phase: this.phase,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      exhausted: this.exhausted,
      lei: this.lei,
      equippedWeapon: this.equippedWeapon,
      ownedWeapons: WEAPON_ORDER.filter((w) => this.ownedWeapons.has(w)),
      pistolMag: this.pistolMag,
      pistolMaxMag: this.pistolMaxMag,
      pistolReserve: this.pistolReserve,
      shotgunMag: this.shotgunMag,
      shotgunMaxMag: this.shotgunMaxMag,
      shotgunReserve: this.shotgunReserve,
      revolverMag: this.revolverMag,
      revolverMaxMag: this.revolverMaxMag,
      revolverReserve: this.revolverReserve,
      sniperMag: this.sniperMag,
      sniperMaxMag: this.sniperMaxMag,
      sniperReserve: this.sniperReserve,
      grenadesCount: this.grenadesCount,
      molotovsCount: this.molotovsCount,
      upgrades: {
        pistol: { ...this.upgrades.pistol },
        shotgun: { ...this.upgrades.shotgun },
        revolver: { ...this.upgrades.revolver },
        sniper: { ...this.upgrades.sniper },
      },
      shopStock: { ...this.shopStock },
      activeShop: this.activeShop ? { ...this.activeShop } : null,
      reloading: this.reloading,
      aiming: this.isAiming(),
      currentRoomId: room.id,
      currentFloor,
      playerX: this.playerX,
      playerY: this.playerY,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      visitedRooms: Array.from(this.visitedRooms),
      collectedItems: Array.from(this.collectedItems),
      openedContainers: Array.from(this.openedContainers),
      keysOwned: Array.from(this.keysOwned),
      solvedPuzzles: Array.from(this.solvedPuzzles),
      towerPowerOn: this.towerPowerOn,
      herbsCount: this.herbsCount,
      spraysCount: this.spraysCount,
      doorsState: { ...this.doorsState },
      activeBoss: this.getActiveBossInfo(),
      kills: this.kills,
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      promptText: this.promptText,
      toastText: this.toastText,
      activeNote: this.activeNote,
      activePuzzle: this.activePuzzle,
      activeCutscene: this.activeCutscene,
      settings: {
        ...this.settings,
        keyBindings: { ...this.settings.keyBindings },
      },
      hasAutoSave,
      saveSlots,
      missionTitle: mission.missionTitle,
      objectiveText: mission.objectiveText,
      muted: this.settings.muted,
      pointerLocked: this.pointerLocked,
      hitConfirm: this.hitConfirmTimer > 0,
    };
  }

  private emitHudSnapshot(force: boolean) {
    if (!force && this.elapsedSeconds - this.lastHudEmit <= 0.16) {
      return;
    }
    const boss = this.getActiveBossInfo();
    const sig = `${this.phase}|${Math.round(this.hp)}|${Math.round(this.stamina)}|${this.lei}|${this.equippedWeapon ?? 'none'}|${this.exhausted ? 1 : 0}|${Math.round(this.playerX * 2)}|${Math.round(this.playerZ * 2)}|${Math.round(this.playerYaw * 12)}|${this.isAiming() ? 1 : 0}|${this.reloading ? 1 : 0}|${boss ? `${boss.name}:${boss.hp}` : ''}|${this.kills}|${this.promptText ?? ''}|${this.toastText ?? ''}|${this.activeShop?.merchantId ?? ''}|${this.activeCutscene?.id ?? ''}|${this.settings.perspective}|${this.settings.showWeapon ? 1 : 0}`;
    if (!force && sig === this.lastHudSignature) {
      return;
    }
    this.lastHudEmit = this.elapsedSeconds;
    this.lastHudSignature = sig;
    this.onSnapshot(this.getSnapshot());
  }

  public dispose() {
    this.disposed = true;
    this.exitPointerLock();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('wheel', this.handleWheel);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenu);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material?.dispose();
      }
    });
    this.textures.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
