import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  buildWallColliders,
  DOORS,
  ENEMIES,
  getFloorAtY,
  getRoomAt,
  groundHeightAt,
  ITEMS,
  PROPS,
  PUZZLES,
  ROOMS,
} from './mapData';
import {
  createCeilingFixture,
  createDoorAssembly,
  createFirstPersonWeaponRig,
  createItemPickupModel,
  createMergedPineForest,
  createPropModel,
  createTowerStaircase,
  createZombieModel,
  DoorRig,
  FirstPersonWeaponRig,
  ZombieRig,
} from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  BossHudInfo,
  DoorDef,
  DoorRuntimeState,
  EnemyDef,
  GameHudSnapshot,
  ItemDef,
  KeyId,
  PuzzleId,
  RoomId,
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

const WEAPON_ORDER: WeaponId[] = ['fists', 'knife', 'pistol', 'shotgun', 'grenade', 'molotov'];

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
  private doorRigs = new Map<string, DoorRig>();
  private itemMeshes = new Map<string, THREE.Group>();
  private itemSpinners = new Map<string, THREE.Object3D>();
  private enemyRuntimes: EnemyRuntime[] = [];
  private wallColliders: WallRect[] = [];
  private propColliders: PropCollider3D[] = [];
  private particles: Particle[] = [];
  private thrownProjectiles: ThrownProjectile[] = [];
  private firePools: FirePool[] = [];
  private disposables: Array<{ dispose: () => void }> = [];

  // Survival & Arsenal Simulation State (Starts UNARMED: fists only, 120 Max HP)
  private phase: GameHudSnapshot['phase'] = 'title';
  private hp = 120;
  private maxHp = 120;
  private stamina = 100;
  private maxStamina = 100;
  private exhausted = false;

  private ownedWeapons = new Set<WeaponId>(['fists']);
  private equippedWeapon: WeaponId = 'fists';
  private pistolMag = 0;
  private pistolMaxMag = 8;
  private pistolReserve = 0;
  private shotgunMag = 0;
  private shotgunMaxMag = 4;
  private shotgunReserve = 0;
  private grenadesCount = 0;
  private molotovsCount = 0;

  private reloading = false;
  private reloadTimer = 0;
  private shootCooldown = 0;
  private meleeAnimTimer = 0;
  private meleeSwingSide = 1;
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
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -28 + Math.random() * 104;
      positions[i * 3 + 1] = -3.4 + Math.random() * 22;
      positions[i * 3 + 2] = -44 + Math.random() * 88;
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
    const showSnow = this.playerY >= -1.5;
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
    const glassWallMat = new THREE.MeshStandardMaterial({
      color: 0x3b6e52,
      roughness: 0.32,
      metalness: 0.08,
      transparent: true,
      opacity: 0.36,
      envMapIntensity: 0.3,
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

    for (const room of ROOMS) {
      if (room.id === 'tower_stairwell') continue;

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
        // 3-piece floor around stairwell cutout (x: 22..24.6, z: 16.5..22.5)
        const pieces: Array<{ w: number; d: number; x: number; z: number }> = [
          { w: 9.4, d: 12.0, x: 29.3, z: 20.0 },
          { w: 2.6, d: 2.5, x: 23.3, z: 15.25 },
          { w: 2.6, d: 3.5, x: 23.3, z: 24.25 },
        ];
        for (const p of pieces) {
          const flGeo = new THREE.PlaneGeometry(p.w, p.d);
          flGeo.rotateX(-Math.PI / 2);
          flGeo.translate(p.x, 3.8, p.z);
          pushGeo(woodMat, flGeo, false, true);

          const underGeo = new THREE.PlaneGeometry(p.w, p.d);
          underGeo.rotateX(Math.PI / 2);
          underGeo.translate(p.x, 3.66, p.z);
          pushGeo(manorCeilingMat, underGeo, false, false);
        }
        const ceilGeo = new THREE.PlaneGeometry(w + 0.4, d + 0.4);
        ceilGeo.rotateX(Math.PI / 2);
        ceilGeo.translate(cx, room.ceilY, cz);
        pushGeo(manorCeilingMat, ceilGeo, false, false);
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
                  : stoneMat;
        const floorGeo = new THREE.PlaneGeometry(w, d);
        floorGeo.rotateX(-Math.PI / 2);
        floorGeo.translate(cx, room.floorY, cz);
        pushGeo(mat, floorGeo, false, true);

        if (room.floorY > 0.5) {
          const underGeo = new THREE.PlaneGeometry(w + 0.15, d + 0.15);
          underGeo.rotateX(Math.PI / 2);
          underGeo.translate(cx, room.floorY - 0.12, cz);
          pushGeo(room.building === 'tower' ? labCeilingMat : manorCeilingMat, underGeo, false, false);
        }

        if (!room.isOutdoor) {
          const ceilMat =
            room.building === 'greenhouse'
              ? glassWallMat
              : room.building === 'tower' || room.floor === 'B1' || room.building === 'armory'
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

    // Foyer Crimson Velvet Runner Carpet
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 7.6), carpetMat);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.025, 2.0);
    runner.receiveShadow = true;
    this.scene.add(runner);

    // Surrounding Snowbound Forest Terrain & Merged Pines framing the valley & village
    const forestFloor = new THREE.Mesh(new THREE.PlaneGeometry(185, 165), gardenMat);
    forestFloor.rotation.x = -Math.PI / 2;
    forestFloor.position.set(24, -0.08, -2);
    this.scene.add(forestFloor);

    const pineCoords: Array<[number, number]> = [
      [-31, -8], [-31, 4], [-22, -10], [-22, 10],
      [18, 17], [18, 25], [27, 29], [35, 29], [44, 29], [53, 24], [52, 11],
      [26, -21], [26, -28], [26, -37], [29, -46], [38, -46], [47, -45], [48, -36],
      [55, -37], [60, -26], [55, 9], [64, 9], [76, 4], [76, -8], [76, -18],
      [60, 16], [60, 27], [60, 38], [52, 46], [40, 46], [28, 46], [16, 46], [0, 36], [0, 45],
    ];
    this.scene.add(createMergedPineForest(pineCoords, -0.08));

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
          Boolean(wRect.isWoodHouse || wRect.isChapel || wRect.isTower);
        pushGeo(mat, wallGeo, casts, true);
      }
    }

    // Header lintels above doorways
    for (const door of DOORS) {
      const isTower = door.roomA.startsWith('tower_') || door.roomB.startsWith('tower_');
      const isLab = door.floor === 'B1' || door.roomB === 'armory_shed';
      const isWood = door.roomB === 'cottage_1f' || door.roomB === 'frozen_mill';
      const isChapel = door.roomB === 'chapel_nave';
      const baseY = door.y + 2.8;
      const lintelH = isChapel ? 3.6 : isTower || isLab ? 1.2 : isWood ? 1.0 : 1.4;
      const w = door.axis === 'x' ? door.width + 0.2 : 0.42;
      const d = door.axis === 'z' ? door.width + 0.2 : 0.42;
      const mat = isChapel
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

  public resetWorldState(targetPhase: GameHudSnapshot['phase'] = 'playing') {
    this.phase = targetPhase;
    this.hp = 120;
    this.maxHp = 120;
    this.stamina = 100;
    this.exhausted = false;

    // Start UNARMED: Fists only!
    this.ownedWeapons = new Set<WeaponId>(['fists']);
    this.equippedWeapon = 'fists';
    this.pistolMag = 0;
    this.pistolReserve = 0;
    this.shotgunMag = 0;
    this.shotgunReserve = 0;
    this.grenadesCount = 0;
    this.molotovsCount = 0;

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
    this.fpRig.root.visible = targetPhase === 'playing';

    this.visitedRooms = new Set<RoomId>(['main_foyer']);
    this.collectedItems.clear();
    this.keysOwned.clear();
    this.solvedPuzzles.clear();
    this.towerPowerOn = false;
    this.herbsCount = 0;
    this.spraysCount = 0;
    this.kills = 0;
    this.elapsedSeconds = 0;
    this.activeNote = null;
    this.activePuzzle = null;
    this.promptText = null;
    this.toastText =
      targetPhase === 'playing'
        ? 'Unarmed. Search the West Study (left) for a Combat Knife & trace Maya Reed through the snowy valley.'
        : null;
    this.toastTimer = targetPhase === 'playing' ? 5.5 : 0;

    // Clear active projectiles & fire pools
    for (const pr of this.thrownProjectiles) this.scene.remove(pr.mesh);
    this.thrownProjectiles = [];
    for (const fp of this.firePools) this.scene.remove(fp.group);
    this.firePools = [];

    if (targetPhase === 'playing') {
      this.camera.fov = 68;
      this.camera.updateProjectionMatrix();
      this.syncFirstPersonCamera(0);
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
      let baseY = room.floorY;
      if (item.id === 'item_memo_study' || item.id === 'item_note_tower_dir') baseY = room.floorY + 0.88;
      else if (item.id === 'item_crest_key') baseY = room.floorY + 0.92;
      else if (item.id === 'item_power_fuse') baseY = room.floorY + 1.12;
      mesh.position.set(item.x, baseY, item.z);
      this.scene.add(mesh);
      this.itemMeshes.set(item.id, mesh);
      const spinner = mesh.getObjectByName('spinner');
      if (spinner) this.itemSpinners.set(item.id, spinner);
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
      this.fpRig.groups[w].visible = w === this.equippedWeapon;
    }
    this.fpRig.leftFist.visible = this.equippedWeapon === 'fists';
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
    const idx = available.indexOf(this.equippedWeapon);
    const next = available[(idx + dir + available.length) % available.length];
    this.equipWeapon(next);
  }

  public startGame() {
    soundEngine.startAmbience();
    this.resetWorldState('playing');
    this.tryLockPointer();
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
      const st = this.doorsState[puzzle.unlocksDoorId];
      const rig = this.doorRigs.get(puzzle.unlocksDoorId);
      if (st) st.unlocked = true;
      if (rig) {
        rig.statusGemMat.color.setHex(0x22c55e);
        rig.statusGemMat.emissive.setHex(0x22c55e);
      }
      soundEngine.playDoorOpen(true);
    }

    if (puzzleId === 'clock_puzzle') {
      this.showToast('Clock Mechanism Solved! Obtained Garden Key.');
    } else if (puzzleId === 'crest_dial_puzzle') {
      this.showToast('Crest Shrine Unlocked! Obtained 4F Vault Keycard.');
    } else if (puzzleId === 'radio_relay_puzzle') {
      this.showToast('Convoy Radio Tuned! Frozen Mill Barn unsealed — Maya traced toward 5F Bio-Tower!');
    } else {
      this.showToast('Reactor Calibrated! 5F Rooftop Helipad Airlock Unsealed!');
    }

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
      } else if (
        this.equippedWeapon === 'shotgun' &&
        this.shotgunMag < this.shotgunMaxMag &&
        this.shotgunReserve > 0
      ) {
        const load = Math.min(this.shotgunMaxMag - this.shotgunMag, this.shotgunReserve);
        this.shotgunMag += load;
        this.shotgunReserve -= load;
        soundEngine.playReload();
        this.emitHudSnapshot(true);
      }
      return;
    }
    this.tryReload();
  }

  public toggleMute(): boolean {
    const next = !soundEngine.isMuted();
    soundEngine.setMuted(next);
    this.emitHudSnapshot(true);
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
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.externalPaused) return;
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

    if (this.activeNote && (code === 'KeyE' || code === 'Enter' || code === 'Escape' || code === 'Space')) {
      e.preventDefault();
      this.closeNote();
      return;
    }

    if (this.activePuzzle && code === 'Escape') {
      e.preventDefault();
      this.closePuzzle();
      return;
    }

    if (this.phase !== 'playing' || this.externalPaused || this.activePuzzle) return;

    if (code === 'Digit1') this.equipWeapon('fists');
    else if (code === 'Digit2') this.equipWeapon('knife');
    else if (code === 'Digit3') this.equipWeapon('pistol');
    else if (code === 'Digit4') this.equipWeapon('shotgun');
    else if (code === 'Digit5') this.equipWeapon('grenade');
    else if (code === 'Digit6') this.equipWeapon('molotov');
    else if (code === 'KeyE' || code === 'Enter') {
      this.tryInteract();
    } else if (code === 'Space') {
      e.preventDefault();
      this.tryAttack();
    } else if (code === 'KeyR') {
      this.tryReload();
    } else if (code === 'KeyH') {
      if (this.herbsCount > 0) this.useHealingItem('herb');
      else if (this.spraysCount > 0) this.useHealingItem('spray');
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.externalPaused) return;

    if (this.pointerLocked) {
      const sens = this.isAiming() ? 0.0017 : 0.0024;
      this.playerYaw -= e.movementX * sens;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - e.movementY * sens, -1.22, 1.22);
    } else if (this.leftMouseDown || this.mouseAiming) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.dragMovedDist += Math.hypot(dx, dy);
      const sens = 0.0042;
      this.playerYaw -= dx * sens;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - dy * sens, -1.22, 1.22);
    }
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.externalPaused) return;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.dragMovedDist = 0;

    if (e.button === 2) {
      this.mouseAiming = true;
      return;
    }

    if (e.button === 0) {
      this.leftMouseDown = true;
      if (this.pointerLocked) {
        this.tryAttack();
      } else {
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
        this.leftMouseDown &&
        this.dragMovedDist < 6 &&
        this.phase === 'playing' &&
        !this.activeNote &&
        !this.activePuzzle &&
        !this.externalPaused
      ) {
        this.tryAttack();
      }
      this.leftMouseDown = false;
    }
  };

  private isAiming(): boolean {
    return (
      (this.equippedWeapon === 'pistol' || this.equippedWeapon === 'shotgun') &&
      (this.mouseAiming || this.heldKeys.has('KeyF'))
    );
  }

  private tryReload() {
    if (this.reloading) return;
    if (this.equippedWeapon === 'pistol') {
      if (this.pistolMag >= this.pistolMaxMag || this.pistolReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = 0.95;
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    } else if (this.equippedWeapon === 'shotgun') {
      if (this.shotgunMag >= this.shotgunMaxMag || this.shotgunReserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = 1.25;
      soundEngine.playReload();
      this.emitHudSnapshot(true);
    }
  }

  private tryAttack() {
    if (this.reloading || this.shootCooldown > 0) return;

    if (this.equippedWeapon === 'fists' || this.equippedWeapon === 'knife') {
      this.performMelee(this.equippedWeapon === 'knife');
    } else if (this.equippedWeapon === 'pistol') {
      this.firePistol();
    } else if (this.equippedWeapon === 'shotgun') {
      this.fireShotgun();
    } else if (this.equippedWeapon === 'grenade') {
      this.throwThrowable('grenade');
    } else if (this.equippedWeapon === 'molotov') {
      this.throwThrowable('molotov');
    }
  }

  private performMelee(isKnife: boolean) {
    const cost = isKnife ? 13 : 10;
    if (this.exhausted || this.stamina < 8) {
      this.showToast('Exhausted — Catch your breath to strike!');
      return;
    }
    this.stamina = Math.max(0, this.stamina - cost);
    if (this.stamina <= 0) this.exhausted = true;

    this.shootCooldown = isKnife ? 0.38 : 0.42;
    this.meleeAnimTimer = 0.24;
    this.meleeSwingSide *= -1;
    soundEngine.playMeleeSwing(isKnife);

    const reach = isKnife ? 2.25 : 1.85;
    const dmg = isKnife ? 28 : 14;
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
        isKnife ? 0.52 : 0.38
      );
    }
    this.emitHudSnapshot(true);
  }

  private firePistol() {
    if (this.pistolMag <= 0) {
      soundEngine.playEmptyClick();
      if (this.pistolReserve > 0) this.tryReload();
      else this.showToast('Out of 9mm rounds! Switch weapons or search carefully.');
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
      const baseDmg = this.isAiming() ? 29 : 22;
      const dmg = hit.isHeadshot ? Math.round(baseDmg * 1.6) : baseDmg;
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

    for (let i = 0; i < pellets; i++) {
      _rayDir.copy(baseDir);
      _rayDir.x += (Math.random() - 0.5) * spread;
      _rayDir.y += (Math.random() - 0.5) * spread;
      _rayDir.z += (Math.random() - 0.5) * spread;
      _rayDir.normalize();

      const hit = this.raycastEnemies(_rayOrigin, _rayDir, 15.5);
      if (hit) {
        const distFalloff = Math.max(0.45, 1.0 - hit.t / 18);
        const dmg = Math.round(15 * distFalloff * (hit.isHeadshot ? 1.35 : 1.0));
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
      const fallback = this.ownedWeapons.has('pistol')
        ? 'pistol'
        : this.ownedWeapons.has('shotgun')
          ? 'shotgun'
          : this.ownedWeapons.has('knife')
            ? 'knife'
            : 'fists';
      this.equippedWeapon = fallback;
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
    let bestT = maxDist;
    let bestHitX = 0;
    let bestHitY = 0;
    let bestHitZ = 0;

    for (const enemy of this.enemyRuntimes) {
      if (!enemy.alive) continue;
      const isCrawler = enemy.def.kind === 'crawler';
      const scale =
        enemy.def.kind === 'tyrant'
          ? 1.52
          : enemy.def.kind === 'executioner'
            ? 1.42
            : enemy.def.kind === 'brute'
              ? 1.32
              : 1.05;
      const baseY = enemy.y;
      const radius = enemy.def.kind === 'brute' || enemy.def.kind === 'executioner' || enemy.def.kind === 'tyrant' ? 0.68 : 0.48;
      const topY = isCrawler ? baseY + 0.65 : baseY + 1.75 * scale;

      const ocX = enemy.x - origin.x;
      const ocZ = enemy.z - origin.z;
      const hLenSq = dir.x * dir.x + dir.z * dir.z;
      const t = hLenSq > 0.0001 ? (ocX * dir.x + ocZ * dir.z) / hLenSq : Math.hypot(ocX, ocZ);
      if (t <= 0.1 || t >= bestT) continue;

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
    const isCrawler = bestTarget.def.kind === 'crawler';
    const scale =
      bestTarget.def.kind === 'tyrant'
        ? 1.52
        : bestTarget.def.kind === 'executioner'
          ? 1.42
          : bestTarget.def.kind === 'brute'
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
      this.spawnBurst(target.x, target.y + 1.0, target.z, 0x991b1b, 14);
      if (target.def.bossName) {
        if (target.def.id === 'boss_tyrant') {
          this.showToast(`${target.def.bossName} defeated! Ignite the 5F Extraction Flare!`);
        } else {
          this.showToast(`BOSS DEFEATED: ${target.def.bossName}!`);
        }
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
      const room = ROOMS.find((r) => r.id === item.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(item.x - this.playerX, item.z - this.playerZ) < 2.05
      ) {
        this.collectItem(item);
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
      this.phase = 'victory';
      this.exitPointerLock();
      soundEngine.playVictory();
      this.emitHudSnapshot(true);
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
    } else if (item.type === 'grenade') {
      this.ownedWeapons.add('grenade');
      this.grenadesCount += item.amount ?? 1;
      soundEngine.playPickup(true);
      this.showToast(`Picked up ${item.name} — Press [5] to equip`);
    } else if (item.type === 'molotov') {
      this.ownedWeapons.add('molotov');
      this.molotovsCount += item.amount ?? 1;
      soundEngine.playPickup(true);
      this.showToast(`Picked up ${item.name} — Press [6] to equip`);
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
      } else if (door.lockedByPuzzle && !this.solvedPuzzles.has(door.lockedByPuzzle)) {
        soundEngine.playDoorLocked();
        this.showToast(
          door.lockedByPuzzle === 'radio_relay_puzzle'
            ? 'Sealed — Tune Convoy Field Radio in Snow Village Square first.'
            : 'Sealed by 4F Reactor Interlock — Calibrate Reactor Valves first.'
        );
      } else if (door.requiredKey) {
        if (this.keysOwned.has(door.requiredKey)) {
          state.unlocked = true;
          const hex = door.isExitGate ? 0x22c55e : 0x3b82f6;
          rig.statusGemMat.color.setHex(hex);
          rig.statusGemMat.emissive.setHex(hex);
          rig.targetAngle = Math.PI * 0.54;
          soundEngine.playDoorOpen(true);
          this.showToast(`Unlocked ${door.label}!`);
        } else {
          soundEngine.playDoorLocked();
          this.showToast(`Locked — Requires ${KEY_LABELS[door.requiredKey]}`);
        }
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
    if (this.dustPoints) {
      this.dustPoints.rotation.y += dt * 0.015;
    }

    if (this.phase === 'title') {
      this.fpRig.root.visible = false;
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

    if (this.phase !== 'playing' || this.activeNote || this.activePuzzle || this.externalPaused) {
      return;
    }

    this.fpRig.root.visible = true;
    this.elapsedSeconds += dt;

    if (this.hp <= 35 && this.hp > 0) {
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
      this.syncFirstPersonCamera(dt);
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
        }
        this.reloading = false;
        this.emitHudSnapshot(true);
      }
    }

    this.updatePlayer(dt);
    this.updateDoors(dt);
    this.animatePickups(dt);
    this.updateThrownProjectiles(dt);
    this.updateFirePools(dt);
    this.updateEnemies(dt);
    this.updateParticles(dt);
    this.updatePrompt();
    this.syncFirstPersonCamera(dt);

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
    if (this.heldKeys.has('KeyW')) fwd += 1;
    if (this.heldKeys.has('KeyS')) fwd -= 1;
    if (this.heldKeys.has('KeyD')) strafe += 1;
    if (this.heldKeys.has('KeyA')) strafe -= 1;

    const aiming = this.isAiming();
    const wantsSprint = (this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight')) && !aiming && fwd > 0;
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

    const targetFov = aiming ? 54 : 68;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 14, dt);
      this.camera.updateProjectionMatrix();
    }

    const bobX = moving ? Math.cos(this.playerWalkPhase * 0.5) * (aiming ? 0.004 : 0.014) : 0;
    const bobY = moving ? Math.abs(Math.sin(this.playerWalkPhase)) * (aiming ? 0.004 : 0.014) : 0;
    const reloadDip = this.reloading ? -0.18 : 0;
    const punchCurve = this.meleeAnimTimer > 0 ? Math.sin((this.meleeAnimTimer / 0.24) * Math.PI) : 0;

    let targetGunX = (aiming ? 0.0 : 0.24) + bobX;
    let targetGunY = (aiming ? -0.125 : -0.22) - bobY + reloadDip;
    let targetGunZ = (aiming ? -0.34 : -0.44) + this.recoilAmt * 0.7;
    let targetRotX = this.recoilAmt * 1.9 + (this.reloading ? -0.45 : 0);

    if (this.equippedWeapon === 'fists') {
      const rightSwing = this.meleeSwingSide > 0 ? punchCurve : 0;
      const leftSwing = this.meleeSwingSide < 0 ? punchCurve : 0;
      targetGunX = 0.23 - rightSwing * 0.14 + bobX;
      targetGunY = -0.21 + rightSwing * 0.06 - bobY;
      targetGunZ = -0.42 - rightSwing * 0.26;
      this.fpRig.leftFist.position.x = THREE.MathUtils.damp(this.fpRig.leftFist.position.x, -0.23 + leftSwing * 0.14 - bobX, 22, dt);
      this.fpRig.leftFist.position.y = THREE.MathUtils.damp(this.fpRig.leftFist.position.y, -0.22 + leftSwing * 0.06 - bobY, 22, dt);
      this.fpRig.leftFist.position.z = THREE.MathUtils.damp(this.fpRig.leftFist.position.z, -0.42 - leftSwing * 0.26, 22, dt);
    } else if (this.equippedWeapon === 'knife') {
      targetGunX = 0.24 - punchCurve * 0.2 + bobX;
      targetGunY = -0.21 - punchCurve * 0.05 - bobY;
      targetGunZ = -0.42 - punchCurve * 0.24;
      targetRotX = -punchCurve * 0.85;
    }

    this.fpRig.gunPivot.position.x = THREE.MathUtils.damp(this.fpRig.gunPivot.position.x, targetGunX, 20, dt);
    this.fpRig.gunPivot.position.y = THREE.MathUtils.damp(this.fpRig.gunPivot.position.y, targetGunY, 20, dt);
    this.fpRig.gunPivot.position.z = THREE.MathUtils.damp(this.fpRig.gunPivot.position.z, targetGunZ, 22, dt);
    this.fpRig.gunPivot.rotation.x = THREE.MathUtils.damp(this.fpRig.gunPivot.rotation.x, targetRotX, 20, dt);
    this.fpRig.slideMesh.position.z = -0.05 + this.recoilAmt * 0.45;

    const room = getRoomAt(this.playerX, this.playerY, this.playerZ);
    if (!this.visitedRooms.has(room.id)) {
      this.visitedRooms.add(room.id);
      this.showToast(`Entered ${room.name} [${getFloorAtY(this.playerY, this.playerX, this.playerZ)}]`);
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

  private syncFirstPersonCamera(dt: number) {
    const moving =
      this.heldKeys.has('KeyW') ||
      this.heldKeys.has('KeyS') ||
      this.heldKeys.has('KeyA') ||
      this.heldKeys.has('KeyD');
    const headBob = moving ? Math.sin(this.playerWalkPhase * 2) * 0.032 : 0;

    this.camera.position.set(this.playerX, this.playerY + 1.56 + headBob, this.playerZ);
    this.camera.rotation.y = this.playerYaw - Math.PI;
    this.camera.rotation.x = this.playerPitch + this.recoilAmt * 0.16;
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

  private animatePickups(dt: number) {
    const t = this.clock.elapsedTime;
    for (const [id, group] of this.itemMeshes) {
      if (this.collectedItems.has(id)) {
        if (group.visible) group.visible = false;
        continue;
      }
      const dy = Math.abs(group.position.y - this.playerY);
      if (dy > 6.5 || Math.hypot(group.position.x - this.playerX, group.position.z - this.playerZ) > 26) {
        if (group.visible) group.visible = false;
        continue;
      }
      if (!group.visible) group.visible = true;
      const spinner = this.itemSpinners.get(id);
      if (spinner) {
        spinner.rotation.y += dt * 1.4;
        spinner.position.y = 0.22 + Math.sin(t * 2.4 + id.length) * 0.035;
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
      const room = ROOMS.find((r) => r.id === item.roomId)!;
      if (
        Math.abs(room.floorY - this.playerY) < 2.2 &&
        Math.hypot(item.x - this.playerX, item.z - this.playerZ) < 2.05
      ) {
        nextPrompt = item.type === 'note' ? `[E] Read ${item.name}` : `[E] Pick up ${item.name}`;
        break;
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
            } else if (door.lockedByPuzzle && !this.solvedPuzzles.has(door.lockedByPuzzle)) {
              nextPrompt =
                door.lockedByPuzzle === 'radio_relay_puzzle'
                  ? `[E] Inspect ${door.label} — Locked (Tune Convoy Radio)`
                  : `[E] Inspect ${door.label} — Sealed by 4F Reactor`;
            } else if (door.requiredKey) {
              const keyName = KEY_LABELS[door.requiredKey];
              nextPrompt = this.keysOwned.has(door.requiredKey)
                ? `[E] Unlock ${door.label} (${keyName})`
                : `[E] Inspect ${door.label} — Locked (${keyName})`;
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
        objectiveText: 'Search the West Study for a Combat Knife & Ethan’s Ops File, then check Under-Stair Archive for a 9mm Pistol.',
      };
    }
    if (!this.keysOwned.has('armor_key')) {
      return {
        missionTitle: 'MISSION 01 · MANOR INFILTRATION',
        objectiveText: 'Search 1F East Corridor for the Armor Key and Horology ledger to track Maya’s kidnappers.',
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
        objectiveText: 'Unlock 1F North Gallery, descend to B1 Morgue, and defeat Specimen T-02 "Morpheus" for the Tower Passcard.',
      };
    }
    if (!this.keysOwned.has('garden_key')) {
      return {
        missionTitle: 'MISSION 03 · INTO THE BLIZZARD',
        objectiveText: 'Solve the 2F Library Grandfather Clock puzzle to unseal the East Door into the snowbound valley.',
      };
    }
    if (!this.solvedPuzzles.has('radio_relay_puzzle')) {
      return {
        missionTitle: 'MISSION 03 · SNOW VILLAGE CONVOY',
        objectiveText: 'Follow the South Village Trail to the Crashed Rescue Convoy, recover the Cipher Note, and tune the Field Radio to unseal Frozen Mill.',
      };
    }
    if (!this.keysOwned.has('power_fuse')) {
      return {
        missionTitle: 'MISSION 04 · FROZEN VALLEY & CHAPEL',
        objectiveText: 'Loot supplies in Frozen Mill Barn & Frozen Overlook, grab the Shotgun in Armory, and defeat the Old Chapel Boss for the Power Fuse.',
      };
    }
    if (!this.towerPowerOn) {
      return {
        missionTitle: 'MISSION 05 · TOWER POWER GRID',
        objectiveText: 'Unlock the 5F Bio-Research Tower with the Passcard, ascend to 2F Power Grid, and install the Power Fuse.',
      };
    }
    if (!this.keysOwned.has('vault_keycard')) {
      return {
        missionTitle: 'MISSION 05 · TOWER ARCHIVE',
        objectiveText: 'Ascend to Tower 3F Archive and align the Three Beasts Crest Shrine for the 4F Vault Keycard.',
      };
    }
    if (!this.solvedPuzzles.has('reactor_valve_puzzle')) {
      return {
        missionTitle: 'MISSION 05 · BIO-REACTOR',
        objectiveText: 'Unlock Tower 4F Bio-Reactor and calibrate the Pressure Console to unseal Maya’s 5F Rooftop Extraction.',
      };
    }
    return {
      missionTitle: 'FINAL MISSION · RESCUE MAYA',
      objectiveText: 'Defeat Apex Tyrant T-04 on the snow-swept 5F Rooftop Helipad and ignite the Extraction Flare to evacuate with Maya!',
    };
  }

  public getSnapshot(): GameHudSnapshot {
    const room = getRoomAt(this.playerX, this.playerY, this.playerZ);
    const currentFloor = getFloorAtY(this.playerY, this.playerX, this.playerZ);
    const mission = this.computeMission();
    return {
      phase: this.phase,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      exhausted: this.exhausted,
      equippedWeapon: this.equippedWeapon,
      ownedWeapons: WEAPON_ORDER.filter((w) => this.ownedWeapons.has(w)),
      pistolMag: this.pistolMag,
      pistolMaxMag: this.pistolMaxMag,
      pistolReserve: this.pistolReserve,
      shotgunMag: this.shotgunMag,
      shotgunMaxMag: this.shotgunMaxMag,
      shotgunReserve: this.shotgunReserve,
      grenadesCount: this.grenadesCount,
      molotovsCount: this.molotovsCount,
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
      missionTitle: mission.missionTitle,
      objectiveText: mission.objectiveText,
      muted: soundEngine.isMuted(),
      pointerLocked: this.pointerLocked,
      hitConfirm: this.hitConfirmTimer > 0,
    };
  }

  private emitHudSnapshot(force: boolean) {
    if (!force && this.elapsedSeconds - this.lastHudEmit <= 0.16) {
      return;
    }
    const boss = this.getActiveBossInfo();
    const sig = `${this.phase}|${Math.round(this.hp)}|${Math.round(this.stamina)}|${this.exhausted ? 1 : 0}|${Math.round(this.playerX * 2)}|${Math.round(this.playerZ * 2)}|${Math.round(this.playerYaw * 12)}|${this.isAiming() ? 1 : 0}|${this.reloading ? 1 : 0}|${boss ? `${boss.name}:${boss.hp}` : ''}|${this.kills}|${this.promptText ?? ''}|${this.toastText ?? ''}`;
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
