import * as THREE from 'three';

export interface PbrTextureMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

export interface ProceduralTextureSet {
  marbleFloor: THREE.CanvasTexture;
  marbleNormal: THREE.DataTexture;
  marbleRough: THREE.DataTexture;

  woodFloor: THREE.CanvasTexture;
  woodNormal: THREE.DataTexture;
  woodRough: THREE.DataTexture;

  grateFloor: THREE.CanvasTexture;
  grateNormal: THREE.DataTexture;
  grateRough: THREE.DataTexture;

  stoneFloor: THREE.CanvasTexture;
  stoneNormal: THREE.DataTexture;
  stoneRough: THREE.DataTexture;

  gardenFloor: THREE.CanvasTexture;
  gardenNormal: THREE.DataTexture;
  gardenRough: THREE.DataTexture;

  manorWall: THREE.CanvasTexture;
  manorNormal: THREE.DataTexture;
  manorRough: THREE.DataTexture;

  labWall: THREE.CanvasTexture;
  labNormal: THREE.DataTexture;
  labRough: THREE.DataTexture;

  towerWall: THREE.CanvasTexture;
  towerNormal: THREE.DataTexture;
  towerRough: THREE.DataTexture;

  hedgeWall: THREE.CanvasTexture;
  hedgeNormal: THREE.DataTexture;

  woodHouseWall: THREE.CanvasTexture;
  woodHouseNormal: THREE.DataTexture;
  woodHouseRough: THREE.DataTexture;

  chapelWall: THREE.CanvasTexture;
  chapelNormal: THREE.DataTexture;
  chapelRough: THREE.DataTexture;

  castleWall: THREE.CanvasTexture;
  castleNormal: THREE.DataTexture;
  castleRough: THREE.DataTexture;

  castleFloor: THREE.CanvasTexture;
  castleFloorNormal: THREE.DataTexture;
  castleFloorRough: THREE.DataTexture;

  oakWood: THREE.CanvasTexture;
  oakWoodNormal: THREE.DataTexture;
  oakWoodRough: THREE.DataTexture;

  asphaltFloor: THREE.CanvasTexture;
  asphaltNormal: THREE.DataTexture;
  asphaltRough: THREE.DataTexture;

  hospitalTile: THREE.CanvasTexture;
  hospitalNormal: THREE.DataTexture;
  hospitalRough: THREE.DataTexture;

  rpdWall: THREE.CanvasTexture;
  rpdNormal: THREE.DataTexture;
  rpdRough: THREE.DataTexture;

  villaWall: THREE.CanvasTexture;
  villaNormal: THREE.DataTexture;
  villaRough: THREE.DataTexture;

  stationWall: THREE.CanvasTexture;
  stationNormal: THREE.DataTexture;
  stationRough: THREE.DataTexture;

  mossVine: THREE.CanvasTexture;
  mossNormal: THREE.DataTexture;

  waterNormal: THREE.DataTexture;

  contactShadow: THREE.CanvasTexture;
  bloodPool: THREE.CanvasTexture;
  bloodSplatter: THREE.CanvasTexture;
  dustParticle: THREE.CanvasTexture;
  snowFlake: THREE.CanvasTexture;
  paintings: THREE.CanvasTexture[];
  dispose: () => void;
}

export interface LeonCharacterTextures {
  skinMap: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  leatherMap: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  shearlingMap: THREE.CanvasTexture;
  shearlingBump: THREE.CanvasTexture;
  hairMap: THREE.CanvasTexture;
  hairBump: THREE.CanvasTexture;
  fabricMap: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function configureColorTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates linear normalMap + roughnessMap (NoColorSpace) from a grayscale height canvas.
 * High height -> smoother/shinier or rougher depending on invertRoughness.
 */
function buildNormalAndRoughness(
  heightCanvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
  strength: number,
  minRough: number,
  maxRough: number,
  invertRoughness = true
): { normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;

  const normalData = new Uint8Array(w * h * 4);
  const roughData = new Uint8Array(w * h * 4);

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const hL = sampleH(x - 1, y);
      const hR = sampleH(x + 1, y);
      const hU = sampleH(x, y - 1);
      const hD = sampleH(x, y + 1);
      const hC = sampleH(x, y);

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);

      normalData[idx] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;

      const t = invertRoughness ? 1 - hC : hC;
      const roughVal = Math.round(THREE.MathUtils.clamp(minRough + t * (maxRough - minRough), 0.05, 1) * 255);
      roughData[idx] = roughVal;
      roughData[idx + 1] = roughVal;
      roughData[idx + 2] = roughVal;
      roughData[idx + 3] = 255;
    }
  }

  const configureData = (buf: Uint8Array): THREE.DataTexture => {
    const tex = new THREE.DataTexture(buf, w, h, THREE.RGBAFormat);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    normalMap: configureData(normalData),
    roughnessMap: configureData(roughData),
  };
}

function addGrimeNoise(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, alpha = 0.08) {
  for (let i = 0; i < count; i++) {
    const x = hash2d(i, 1.3) * w;
    const y = hash2d(i, 7.9) * h;
    const r = 1 + hash2d(i, 13.7) * 5;
    ctx.fillStyle = hash2d(i, 29.1) > 0.5 ? `rgba(0,0,0,${alpha})` : `rgba(255,245,230,${alpha * 0.45})`;
    ctx.fillRect(x, y, r, r);
  }
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 16));

  // 1. Dark Aged Checkered Marble Floor + Height
  const [mCan, mCtx] = makeCanvas(512, 512);
  const [mhCan, mhCtx] = makeCanvas(512, 512);
  mhCtx.fillStyle = '#d8d8d8';
  mhCtx.fillRect(0, 0, 512, 512);
  const tile = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const dark = (x + y) % 2 === 0;
      mCtx.fillStyle = dark ? '#101419' : '#58554d';
      mCtx.fillRect(x * tile, y * tile, tile, tile);
      // Marble veins
      mCtx.strokeStyle = dark ? 'rgba(110, 130, 150, 0.16)' : 'rgba(20, 22, 26, 0.24)';
      mCtx.lineWidth = 2;
      mCtx.beginPath();
      mCtx.moveTo(x * tile + 8, y * tile + ((x * 29 + y * 17) % 90));
      mCtx.bezierCurveTo(
        x * tile + 42,
        y * tile + 34,
        x * tile + 86,
        y * tile + 96,
        x * tile + 122,
        y * tile + 116
      );
      mCtx.stroke();
      // Secondary micro-crack in grout/surface
      mhCtx.strokeStyle = '#909090';
      mhCtx.lineWidth = 1.5;
      mhCtx.stroke();

      // Grout lines recessed in height map
      mCtx.strokeStyle = 'rgba(4,4,6,0.78)';
      mCtx.lineWidth = 4;
      mCtx.strokeRect(x * tile, y * tile, tile, tile);
      mhCtx.strokeStyle = '#262626';
      mhCtx.lineWidth = 5;
      mhCtx.strokeRect(x * tile, y * tile, tile, tile);
    }
  }
  addGrimeNoise(mCtx, 512, 512, 650, 0.06);
  const marbleFloor = configureColorTex(mCan, 4, 4, aniso);
  const { normalMap: marbleNormal, roughnessMap: marbleRough } = buildNormalAndRoughness(
    mhCan, 4, 4, aniso, 3.1, 0.68, 0.96, true
  );

  // 2. Creaking Dark Oak Plank Floor
  const [wCan, wCtx] = makeCanvas(512, 512);
  const [whCan, whCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#190f0a';
  wCtx.fillRect(0, 0, 512, 512);
  whCtx.fillStyle = '#c4c4c4';
  whCtx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const shade = 26 + ((row * 13) % 12);
    wCtx.fillStyle = `rgb(${shade + 12}, ${Math.floor(shade * 0.65)}, ${Math.floor(shade * 0.42)})`;
    wCtx.fillRect(0, row * plankH + 2, 512, plankH - 4);
    whCtx.fillStyle = `rgb(${195 + (row % 3) * 14}, ${195 + (row % 3) * 14}, ${195 + (row % 3) * 14})`;
    whCtx.fillRect(0, row * plankH + 3, 512, plankH - 6);

    for (let g = 0; g < 14; g++) {
      const gy = row * plankH + 6 + ((g * 19 + row * 7) % (plankH - 12));
      wCtx.fillStyle = 'rgba(6, 3, 1, 0.35)';
      wCtx.fillRect(0, gy, 512, 1.5);
      whCtx.fillStyle = 'rgba(130, 130, 130, 0.5)';
      whCtx.fillRect(0, gy, 512, 1.5);
    }
    const jointX = ((row * 173 + 90) % 420) + 40;
    wCtx.fillStyle = '#080402';
    wCtx.fillRect(jointX, row * plankH, 3, plankH);
    wCtx.fillRect(0, row * plankH, 512, 3);
    whCtx.fillStyle = '#222222';
    whCtx.fillRect(jointX, row * plankH, 4, plankH);
    whCtx.fillRect(0, row * plankH, 512, 3);
  }
  addGrimeNoise(wCtx, 512, 512, 420, 0.07);
  const woodFloor = configureColorTex(wCan, 4, 4, aniso);
  const { normalMap: woodNormal, roughnessMap: woodRough } = buildNormalAndRoughness(
    whCan, 4, 4, aniso, 3.3, 0.78, 0.98, true
  );

  // 3. Industrial Bio-Lab Grate
  const [gCan, gCtx] = makeCanvas(256, 256);
  const [ghCan, ghCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#0c1116';
  gCtx.fillRect(0, 0, 256, 256);
  ghCtx.fillStyle = '#202020';
  ghCtx.fillRect(0, 0, 256, 256);
  gCtx.strokeStyle = '#2c3945';
  gCtx.lineWidth = 5;
  ghCtx.strokeStyle = '#e5e5e5';
  ghCtx.lineWidth = 5;
  for (let i = 0; i <= 256; i += 32) {
    gCtx.beginPath(); gCtx.moveTo(i, 0); gCtx.lineTo(i, 256); gCtx.stroke();
    gCtx.beginPath(); gCtx.moveTo(0, i); gCtx.lineTo(256, i); gCtx.stroke();
    ghCtx.beginPath(); ghCtx.moveTo(i, 0); ghCtx.lineTo(i, 256); ghCtx.stroke();
    ghCtx.beginPath(); ghCtx.moveTo(0, i); ghCtx.lineTo(256, i); ghCtx.stroke();
  }
  gCtx.strokeStyle = 'rgba(180, 120, 30, 0.32)';
  gCtx.lineWidth = 6;
  gCtx.strokeRect(3, 3, 250, 250);
  const grateFloor = configureColorTex(gCan, 5, 5, aniso);
  const { normalMap: grateNormal, roughnessMap: grateRough } = buildNormalAndRoughness(
    ghCan, 5, 5, aniso, 3.2, 0.60, 0.92, true
  );

  // 4. Exterior Wet Stone
  const [sCan, sCtx] = makeCanvas(512, 512);
  const [shCan, shCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#111519';
  sCtx.fillRect(0, 0, 512, 512);
  shCtx.fillStyle = '#2c2c2c';
  shCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const v = 22 + ((x * 7 + y * 13) % 10);
      sCtx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 7})`;
      sCtx.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      shCtx.fillStyle = '#c8c8c8';
      shCtx.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
    }
  }
  addGrimeNoise(sCtx, 512, 512, 700, 0.08);
  addGrimeNoise(shCtx, 512, 512, 500, 0.14);
  const stoneFloor = configureColorTex(sCan, 5, 5, aniso);
  const { normalMap: stoneNormal, roughnessMap: stoneRough } = buildNormalAndRoughness(
    shCan, 5, 5, aniso, 3.4, 0.80, 0.99, true
  );

  // 5. Snowbound Frozen Cobblestone & Packed Snowdrifts (RE8 Winter)
  const [gfCan, gfCtx] = makeCanvas(512, 512);
  const [gfhCan, gfhCtx] = makeCanvas(512, 512);
  gfCtx.fillStyle = '#18222d';
  gfCtx.fillRect(0, 0, 512, 512);
  gfhCtx.fillStyle = '#383838';
  gfhCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const ox = (row % 2) * 32;
      const gx = (col * 64 + ox) % 512;
      const gy = row * 64;
      const frostBias = hash2d(col + 3, row + 9);
      const base = 36 + ((row * 11 + col * 7) % 18);
      // Dark frozen stone cobbles
      gfCtx.fillStyle = `rgb(${base}, ${base + 7}, ${base + 16})`;
      gfCtx.fillRect(gx + 3, gy + 3, 58, 58);
      // Packed snow blanket across most cobbles
      if (frostBias > 0.24) {
        const snowAlpha = 0.52 + frostBias * 0.36;
        gfCtx.fillStyle = `rgba(210, 224, 240, ${snowAlpha.toFixed(2)})`;
        gfCtx.fillRect(gx + 1, gy + 1, 61, 61);
        gfCtx.fillStyle = 'rgba(232, 242, 252, 0.45)';
        gfCtx.beginPath();
        gfCtx.ellipse(gx + 32, gy + 32, 24, 18, frostBias * 2, 0, Math.PI * 2);
        gfCtx.fill();
      } else {
        // Icy dark puddle glint (low height + smooth surface when inverted? No, mark puddle height high in heightmap? Wait: buildNormalAndRoughness inverts height so high=smooth)
        gfCtx.fillStyle = 'rgba(42, 66, 92, 0.62)';
        gfCtx.fillRect(gx + 4, gy + 4, 54, 54);
      }
      const hShade = frostBias > 0.24 ? 145 : 242;
      gfhCtx.fillStyle = `rgb(${hShade}, ${hShade}, ${hShade})`;
      gfhCtx.fillRect(gx + 3, gy + 3, 58, 58);
    }
  }
  // Subtle snowdrifts & frozen slush patches
  for (let s = 0; s < 36; s++) {
    const sx = hash2d(s, 4.1) * 512;
    const sy = hash2d(s, 8.7) * 512;
    const rx = 26 + hash2d(s, 14.3) * 44;
    const ry = 14 + hash2d(s, 21.9) * 26;
    gfCtx.fillStyle = 'rgba(222, 234, 246, 0.34)';
    gfCtx.beginPath();
    gfCtx.ellipse(sx, sy, rx, ry, hash2d(s, 31.1), 0, Math.PI * 2);
    gfCtx.fill();
  }
  addGrimeNoise(gfCtx, 512, 512, 480, 0.05);
  const gardenFloor = configureColorTex(gfCan, 6, 6, aniso);
  const { normalMap: gardenNormal, roughnessMap: gardenRough } = buildNormalAndRoughness(
    gfhCan, 6, 6, aniso, 2.6, 0.74, 0.98, true
  );

  // 6. Blood-Aged Victorian Manor Wallpaper + Wood Wainscoting
  const [mwCan, mwCtx] = makeCanvas(512, 512);
  const [mwhCan, mwhCtx] = makeCanvas(512, 512);
  mwCtx.fillStyle = '#200e11';
  mwCtx.fillRect(0, 0, 512, 340);
  mwhCtx.fillStyle = '#9a9a9a';
  mwhCtx.fillRect(0, 0, 512, 340);

  mwCtx.fillStyle = 'rgba(90, 26, 30, 0.42)';
  mwhCtx.fillStyle = '#c8c8c8';
  for (let y = 20; y < 320; y += 48) {
    for (let x = 16; x < 512; x += 48) {
      const px = x + ((y / 48) % 2) * 24;
      mwCtx.beginPath(); mwCtx.arc(px, y, 10, 0, Math.PI * 2); mwCtx.fill();
      mwhCtx.beginPath(); mwhCtx.arc(px, y, 10, 0, Math.PI * 2); mwhCtx.fill();
    }
  }
  // Gold chair rail molding
  mwCtx.fillStyle = '#473018';
  mwCtx.fillRect(0, 332, 512, 20);
  mwhCtx.fillStyle = '#eeeeee';
  mwhCtx.fillRect(0, 332, 512, 20);
  // Lower oak wainscot panels
  mwCtx.fillStyle = '#170c07';
  mwCtx.fillRect(0, 352, 512, 160);
  mwhCtx.fillStyle = '#b4b4b4';
  mwhCtx.fillRect(0, 352, 512, 160);
  mwCtx.strokeStyle = '#070402';
  mwCtx.lineWidth = 4;
  mwhCtx.strokeStyle = '#363636';
  mwhCtx.lineWidth = 6;
  for (let x = 16; x < 512; x += 128) {
    mwCtx.strokeRect(x, 368, 96, 124);
    mwhCtx.strokeRect(x, 368, 96, 124);
  }
  addGrimeNoise(mwCtx, 512, 512, 500, 0.07);
  const manorWall = configureColorTex(mwCan, 2, 1, aniso);
  const { normalMap: manorNormal, roughnessMap: manorRough } = buildNormalAndRoughness(
    mwhCan, 2, 1, aniso, 2.9, 0.80, 0.98, true
  );

  // 7. Subterranean Concrete & Bio-Hazard Tile Wall
  const [lwCan, lwCtx] = makeCanvas(512, 512);
  const [lwhCan, lwhCtx] = makeCanvas(512, 512);
  lwCtx.fillStyle = '#141b21';
  lwCtx.fillRect(0, 0, 512, 512);
  lwhCtx.fillStyle = '#c4c4c4';
  lwhCtx.fillRect(0, 0, 512, 512);
  lwCtx.strokeStyle = '#090d11';
  lwCtx.lineWidth = 3;
  lwhCtx.strokeStyle = '#383838';
  lwhCtx.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) {
    lwCtx.beginPath(); lwCtx.moveTo(0, y); lwCtx.lineTo(512, y); lwCtx.stroke();
    lwhCtx.beginPath(); lwhCtx.moveTo(0, y); lwhCtx.lineTo(512, y); lwhCtx.stroke();
  }
  for (let x = 0; x < 512; x += 128) {
    lwCtx.beginPath(); lwCtx.moveTo(x, 0); lwCtx.lineTo(x, 512); lwCtx.stroke();
    lwhCtx.beginPath(); lwhCtx.moveTo(x, 0); lwhCtx.lineTo(x, 512); lwhCtx.stroke();
  }
  lwCtx.fillStyle = '#5c1417';
  lwCtx.fillRect(0, 310, 512, 14);
  addGrimeNoise(lwCtx, 512, 512, 550, 0.08);
  const labWall = configureColorTex(lwCan, 2, 1, aniso);
  const { normalMap: labNormal, roughnessMap: labRough } = buildNormalAndRoughness(
    lwhCan, 2, 1, aniso, 2.5, 0.72, 0.96, true
  );

  // 8. Bio-Research Tower Steel Bulkhead Wall
  const [twCan, twCtx] = makeCanvas(512, 512);
  const [twhCan, twhCtx] = makeCanvas(512, 512);
  twCtx.fillStyle = '#141c24';
  twCtx.fillRect(0, 0, 512, 512);
  twhCtx.fillStyle = '#707070';
  twhCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) {
    twCtx.fillStyle = '#1c2731';
    twCtx.fillRect(x + 6, 16, 116, 480);
    twhCtx.fillStyle = '#d4d4d4';
    twhCtx.fillRect(x + 6, 16, 116, 480);
    twCtx.strokeStyle = '#090e12';
    twCtx.lineWidth = 4;
    twCtx.strokeRect(x + 6, 16, 116, 480);
    twhCtx.strokeStyle = '#303030';
    twhCtx.lineWidth = 4;
    twhCtx.strokeRect(x + 6, 16, 116, 480);

    twCtx.fillStyle = '#475569';
    twhCtx.fillStyle = '#ffffff';
    for (const [rx, ry] of [
      [x + 14, 24],
      [x + 108, 24],
      [x + 14, 480],
      [x + 108, 480],
    ]) {
      twCtx.fillRect(rx, ry, 6, 6);
      twhCtx.fillRect(rx, ry, 6, 6);
    }
  }
  twCtx.fillStyle = '#92400e';
  twCtx.fillRect(0, 392, 512, 14);
  twCtx.fillStyle = '#0f172a';
  for (let x = -32; x < 544; x += 32) {
    twCtx.beginPath();
    twCtx.moveTo(x, 392);
    twCtx.lineTo(x + 16, 392);
    twCtx.lineTo(x + 6, 406);
    twCtx.lineTo(x - 10, 406);
    twCtx.closePath();
    twCtx.fill();
  }
  addGrimeNoise(twCtx, 512, 512, 400, 0.06);
  const towerWall = configureColorTex(twCan, 2, 1, aniso);
  const { normalMap: towerNormal, roughnessMap: towerRough } = buildNormalAndRoughness(
    twhCan, 2, 1, aniso, 2.8, 0.66, 0.92, true
  );

  // 9. Dark Frosted Winter Hedge Foliage Wall
  const [hwCan, hwCtx] = makeCanvas(256, 256);
  const [hwhCan, hwhCtx] = makeCanvas(256, 256);
  hwCtx.fillStyle = '#0c1c14';
  hwCtx.fillRect(0, 0, 256, 256);
  hwhCtx.fillStyle = '#505050';
  hwhCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 360; i++) {
    const lx = (i * 53) % 256;
    const ly = (i * 97) % 256;
    const g = 28 + (i % 24);
    const r = 6 + (i % 5);
    const frost = ly < 64 && i % 2 === 0;
    hwCtx.fillStyle = frost ? 'rgba(205, 222, 238, 0.85)' : `rgb(14, ${g}, 18)`;
    hwCtx.beginPath(); hwCtx.arc(lx, ly, r, 0, Math.PI * 2); hwCtx.fill();
    const hv = 110 + (i % 120);
    hwhCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hwhCtx.beginPath(); hwhCtx.arc(lx, ly, r, 0, Math.PI * 2); hwhCtx.fill();
  }
  const hedgeWall = configureColorTex(hwCan, 2, 1, aniso);
  const { normalMap: hedgeNormal } = buildNormalAndRoughness(hwhCan, 2, 1, aniso, 3.0, 0.85, 0.98, true);

  // 9b. Weathered Timber Farmhouse Planks
  const [wh2Can, wh2Ctx] = makeCanvas(512, 512);
  const [wh2hCan, wh2hCtx] = makeCanvas(512, 512);
  wh2Ctx.fillStyle = '#18100a';
  wh2Ctx.fillRect(0, 0, 512, 512);
  wh2hCtx.fillStyle = '#404040';
  wh2hCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const shade = 28 + ((row * 17) % 12);
    wh2Ctx.fillStyle = `rgb(${shade + 11}, ${Math.floor(shade * 0.65)}, ${Math.floor(shade * 0.42)})`;
    wh2Ctx.fillRect(0, row * 64 + 3, 512, 58);
    wh2hCtx.fillStyle = `rgb(${180 + (row % 3) * 18}, ${180 + (row % 3) * 18}, ${180 + (row % 3) * 18})`;
    wh2hCtx.fillRect(0, row * 64 + 4, 512, 56);
    wh2Ctx.fillStyle = 'rgba(0,0,0,0.48)';
    wh2Ctx.fillRect(0, row * 64, 512, 3);
  }
  addGrimeNoise(wh2Ctx, 512, 512, 420, 0.08);
  const woodHouseWall = configureColorTex(wh2Can, 2, 1, aniso);
  const { normalMap: woodHouseNormal, roughnessMap: woodHouseRough } = buildNormalAndRoughness(
    wh2hCan, 2, 1, aniso, 2.7, 0.80, 0.98, true
  );

  // 9c. Old Gothic Chapel Ashlar Stone
  const [chCan, chCtx] = makeCanvas(512, 512);
  const [chhCan, chhCtx] = makeCanvas(512, 512);
  chCtx.fillStyle = '#111216';
  chCtx.fillRect(0, 0, 512, 512);
  chhCtx.fillStyle = '#2a2a2a';
  chhCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const ox = (row % 2) * 64;
    for (let col = 0; col < 5; col++) {
      const x = col * 128 - ox;
      const y = row * 64;
      const v = 24 + ((row * 13 + col * 19) % 12);
      chCtx.fillStyle = `rgb(${v}, ${v + 1}, ${v + 5})`;
      chCtx.fillRect(x + 3, y + 3, 122, 58);
      chhCtx.fillStyle = `rgb(${175 + ((row + col) % 4) * 16}, ${175 + ((row + col) % 4) * 16}, ${175 + ((row + col) % 4) * 16})`;
      chhCtx.fillRect(x + 4, y + 4, 120, 56);
    }
  }
  addGrimeNoise(chCtx, 512, 512, 620, 0.09);
  addGrimeNoise(chhCtx, 512, 512, 450, 0.14);
  const chapelWall = configureColorTex(chCan, 2, 1, aniso);
  const { normalMap: chapelNormal, roughnessMap: chapelRough } = buildNormalAndRoughness(
    chhCan, 2, 1, aniso, 3.0, 0.78, 0.98, true
  );

  // 9b. Castle Ashlar Masonry Wall (deep Gothic cut stone with weathered mortar)
  const [cwCan, cwCtx] = makeCanvas(512, 512);
  const [cwhCan, cwhCtx] = makeCanvas(512, 512);
  cwCtx.fillStyle = '#1b1d22';
  cwCtx.fillRect(0, 0, 512, 512);
  cwhCtx.fillStyle = '#1a1a1a';
  cwhCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const ox = (row % 2) * 48;
    for (let col = 0; col < 6; col++) {
      const x = col * 96 - ox;
      const y = row * 64;
      const tone = 30 + Math.floor(hash2d(col + 3, row + 7) * 18);
      const warm = (row + col) % 3 === 0 ? 4 : 0;
      cwCtx.fillStyle = `rgb(${tone + warm}, ${tone}, ${tone + 5})`;
      cwCtx.fillRect(x + 2, y + 2, 92, 60);
      cwCtx.strokeStyle = 'rgba(12, 12, 15, 0.55)';
      cwCtx.lineWidth = 2;
      cwCtx.strokeRect(x + 2.5, y + 2.5, 91, 59);
      const hv = 165 + Math.floor(hash2d(col * 5, row * 3) * 55);
      cwhCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      cwhCtx.fillRect(x + 3, y + 3, 90, 58);
    }
  }
  addGrimeNoise(cwCtx, 512, 512, 750, 0.11);
  addGrimeNoise(cwhCtx, 512, 512, 480, 0.14);
  const castleWall = configureColorTex(cwCan, 2, 1, aniso);
  const { normalMap: castleNormal, roughnessMap: castleRough } = buildNormalAndRoughness(
    cwhCan, 2, 1, aniso, 3.8, 0.82, 0.99, true
  );

  // 9c. Castle Herringbone Slate & Crimson Carpet Border Floor
  const [cfCan, cfCtx] = makeCanvas(512, 512);
  const [cfhCan, cfhCtx] = makeCanvas(512, 512);
  cfCtx.fillStyle = '#151417';
  cfCtx.fillRect(0, 0, 512, 512);
  cfhCtx.fillStyle = '#252525';
  cfhCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 64;
      const y = row * 64;
      const checker = (row + col) % 2 === 0;
      const base = checker ? 28 : 20;
      const jitter = Math.floor(hash2d(col + 11, row + 17) * 8);
      cfCtx.fillStyle = `rgb(${base + jitter + 4}, ${base + jitter}, ${base + jitter + 5})`;
      cfCtx.fillRect(x + 2, y + 2, 60, 60);
      const hv = (checker ? 190 : 168) + Math.floor(hash2d(col, row) * 28);
      cfhCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      cfhCtx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  addGrimeNoise(cfCtx, 512, 512, 600, 0.08);
  const castleFloor = configureColorTex(cfCan, 5, 5, aniso);
  const { normalMap: castleFloorNormal, roughnessMap: castleFloorRough } = buildNormalAndRoughness(
    cfhCan, 5, 5, aniso, 3.0, 0.74, 0.96, true
  );

  // 9d. Carved Oak Furniture Wood (rich dark walnut/oak grain for realistic tables, cupboards, thrones)
  const [okCan, okCtx] = makeCanvas(512, 512);
  const [okhCan, okhCtx] = makeCanvas(512, 512);
  okCtx.fillStyle = '#3a2417';
  okCtx.fillRect(0, 0, 512, 512);
  okhCtx.fillStyle = '#a0a0a0';
  okhCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.07) * 6 + Math.cos(y * 0.19) * 3;
    const tone = Math.floor(42 + Math.sin(y * 0.14 + wave * 0.1) * 14 + hash2d(y, 9) * 10);
    okCtx.fillStyle = `rgb(${tone + 18}, ${Math.floor(tone * 0.68)}, ${Math.floor(tone * 0.42)})`;
    okCtx.fillRect(0, y, 512, 2);
    const hv = 135 + Math.floor(Math.sin(y * 0.16) * 25 + hash2d(y, 3) * 20);
    okhCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
    okhCtx.fillRect(0, y, 512, 2);
  }
  addGrimeNoise(okCtx, 512, 512, 420, 0.06);
  const oakWood = configureColorTex(okCan, 1, 1, aniso);
  const { normalMap: oakWoodNormal, roughnessMap: oakWoodRough } = buildNormalAndRoughness(
    okhCan, 1, 1, aniso, 1.5, 0.76, 0.94, true
  );

  // 9e. Cracked City Asphalt with Snow & Moss Crevices
  const [asCan, asCtx] = makeCanvas(512, 512);
  const [ashCan, ashCtx] = makeCanvas(512, 512);
  asCtx.fillStyle = '#181a1f';
  asCtx.fillRect(0, 0, 512, 512);
  ashCtx.fillStyle = '#888888';
  ashCtx.fillRect(0, 0, 512, 512);
  addGrimeNoise(asCtx, 512, 512, 1600, 0.14);
  addGrimeNoise(ashCtx, 512, 512, 1400, 0.22);
  // Cracks + moss streaks
  for (let i = 0; i < 18; i++) {
    const sx = hash2d(i, 4.1) * 512;
    const sy = hash2d(i, 9.2) * 512;
    asCtx.strokeStyle = i % 3 === 0 ? 'rgba(34, 62, 32, 0.65)' : 'rgba(6, 7, 10, 0.85)';
    asCtx.lineWidth = i % 3 === 0 ? 3.5 : 2;
    asCtx.beginPath();
    asCtx.moveTo(sx, sy);
    asCtx.lineTo(sx + (hash2d(i, 12) - 0.5) * 90, sy + (hash2d(i, 17) - 0.5) * 90);
    asCtx.stroke();
    ashCtx.strokeStyle = '#1d1d1d';
    ashCtx.lineWidth = 3;
    ashCtx.stroke();
  }
  // Subtle damp asphalt patches without mirror-plastic glare
  for (let p = 0; p < 7; p++) {
    const px = 64 + hash2d(p, 51.3) * 384;
    const py = 64 + hash2d(p, 73.7) * 384;
    const rx = 38 + hash2d(p, 91.1) * 56;
    const ry = 24 + hash2d(p, 44.8) * 38;
    const ang = hash2d(p, 19.9) * Math.PI;
    asCtx.fillStyle = 'rgba(12, 16, 22, 0.38)';
    asCtx.beginPath();
    asCtx.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
    asCtx.fill();
    ashCtx.fillStyle = '#a4a4a4';
    ashCtx.beginPath();
    ashCtx.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
    ashCtx.fill();
  }
  const asphaltFloor = configureColorTex(asCan, 4, 4, aniso);
  const { normalMap: asphaltNormal, roughnessMap: asphaltRough } = buildNormalAndRoughness(
    ashCan, 4, 4, aniso, 3.0, 0.72, 0.97, true
  );

  // 9f. St. Jude Memorial Hospital Sterile Tile
  const [htCan, htCtx] = makeCanvas(512, 512);
  const [hthCan, hthCtx] = makeCanvas(512, 512);
  htCtx.fillStyle = '#253132';
  htCtx.fillRect(0, 0, 512, 512);
  hthCtx.fillStyle = '#303030';
  hthCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const even = (row + col) % 2 === 0;
      htCtx.fillStyle = even ? '#596b67' : '#3a4a48';
      htCtx.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
      hthCtx.fillStyle = even ? '#d8d8d8' : '#c6c6c6';
      hthCtx.fillRect(col * 64 + 3, row * 64 + 3, 58, 58);
    }
  }
  addGrimeNoise(htCtx, 512, 512, 540, 0.09);
  const hospitalTile = configureColorTex(htCan, 5, 5, aniso);
  const { normalMap: hospitalNormal, roughnessMap: hospitalRough } = buildNormalAndRoughness(
    hthCan, 5, 5, aniso, 2.0, 0.60, 0.92, true
  );

  // 9g. Raccoon Police Department (R.P.D.) Mahogany Paneling + Marble Trim Wall
  const [rpdCan, rpdCtx] = makeCanvas(512, 512);
  const [rpdhCan, rpdhCtx] = makeCanvas(512, 512);
  rpdCtx.fillStyle = '#333b42';
  rpdCtx.fillRect(0, 0, 512, 260);
  rpdCtx.fillStyle = '#3a2216';
  rpdCtx.fillRect(0, 260, 512, 252);
  rpdhCtx.fillStyle = '#909090';
  rpdhCtx.fillRect(0, 0, 512, 512);
  for (let col = 0; col < 4; col++) {
    rpdCtx.strokeStyle = '#1b0f09';
    rpdCtx.lineWidth = 4;
    rpdCtx.strokeRect(col * 128 + 12, 282, 104, 206);
    rpdhCtx.strokeStyle = '#404040';
    rpdhCtx.lineWidth = 5;
    rpdhCtx.strokeRect(col * 128 + 12, 282, 104, 206);
  }
  rpdCtx.fillStyle = '#4e3926';
  rpdCtx.fillRect(0, 252, 512, 16);
  addGrimeNoise(rpdCtx, 512, 512, 500, 0.08);
  const rpdWall = configureColorTex(rpdCan, 2, 1, aniso);
  const { normalMap: rpdNormal, roughnessMap: rpdRough } = buildNormalAndRoughness(
    rpdhCan, 2, 1, aniso, 2.2, 0.74, 0.96, true
  );

  // 9h. Tall Lady's Villa Ornamental Cream & Gold Plaster Wall
  const [vlCan, vlCtx] = makeCanvas(512, 512);
  const [vlhCan, vlhCtx] = makeCanvas(512, 512);
  vlCtx.fillStyle = '#6c6356';
  vlCtx.fillRect(0, 0, 512, 512);
  vlhCtx.fillStyle = '#a0a0a0';
  vlhCtx.fillRect(0, 0, 512, 512);
  for (let col = 0; col < 4; col++) {
    vlCtx.strokeStyle = '#8b6f3d';
    vlCtx.lineWidth = 4;
    vlCtx.strokeRect(col * 128 + 14, 24, 100, 320);
    vlhCtx.strokeStyle = '#d6d6d6';
    vlhCtx.lineWidth = 5;
    vlhCtx.strokeRect(col * 128 + 14, 24, 100, 320);
  }
  vlCtx.fillStyle = '#2d2320';
  vlCtx.fillRect(0, 380, 512, 132);
  addGrimeNoise(vlCtx, 512, 512, 420, 0.07);
  const villaWall = configureColorTex(vlCan, 2, 1, aniso);
  const { normalMap: villaNormal, roughnessMap: villaRough } = buildNormalAndRoughness(
    vlhCan, 2, 1, aniso, 2.0, 0.74, 0.95, true
  );

  // 9i. Soot-Stained Victorian Train Station Brick Wall
  const [stCan, stCtx] = makeCanvas(512, 512);
  const [sthCan, sthCtx] = makeCanvas(512, 512);
  stCtx.fillStyle = '#181110';
  stCtx.fillRect(0, 0, 512, 512);
  sthCtx.fillStyle = '#222222';
  sthCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) {
    const ox = (row % 2) * 32;
    for (let col = 0; col < 9; col++) {
      const v = Math.floor(38 + hash2d(col * 3, row * 7) * 20);
      stCtx.fillStyle = `rgb(${v + 18}, ${Math.floor(v * 0.72)}, ${Math.floor(v * 0.6)})`;
      stCtx.fillRect(col * 64 - ox + 2, row * 32 + 2, 60, 28);
      const hv = 155 + Math.floor(hash2d(col, row) * 45);
      sthCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      sthCtx.fillRect(col * 64 - ox + 3, row * 32 + 3, 58, 26);
    }
  }
  addGrimeNoise(stCtx, 512, 512, 700, 0.12);
  const stationWall = configureColorTex(stCan, 2, 1, aniso);
  const { normalMap: stationNormal, roughnessMap: stationRough } = buildNormalAndRoughness(
    sthCan, 2, 1, aniso, 3.4, 0.80, 0.99, true
  );

  // 9j. Moss, Lichen & Vine Foliage Texture
  const [mvCan, mvCtx] = makeCanvas(256, 256);
  const [mvhCan, mvhCtx] = makeCanvas(256, 256);
  mvCtx.fillStyle = '#1a2f18';
  mvCtx.fillRect(0, 0, 256, 256);
  mvhCtx.fillStyle = '#707070';
  mvhCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 620; i++) {
    const x = hash2d(i, 2.7) * 256;
    const y = hash2d(i, 6.4) * 256;
    const r = 2 + hash2d(i, 11.1) * 7;
    const g = 38 + Math.floor(hash2d(i, 19.3) * 36);
    mvCtx.fillStyle = `rgb(${Math.floor(g * 0.55)}, ${g}, ${Math.floor(g * 0.42)})`;
    mvCtx.beginPath();
    mvCtx.arc(x, y, r, 0, Math.PI * 2);
    mvCtx.fill();
    const hv = 110 + Math.floor(hash2d(i, 23.1) * 120);
    mvhCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    mvhCtx.beginPath();
    mvhCtx.arc(x, y, r, 0, Math.PI * 2);
    mvhCtx.fill();
  }
  const mossVine = configureColorTex(mvCan, 2, 2, aniso);
  const { normalMap: mossNormal } = buildNormalAndRoughness(mvhCan, 2, 2, aniso, 2.4, 0.8, 0.98, true);

  // 9k. Freezing Pond Ripple Normal Map
  const [wtCan, wtCtx] = makeCanvas(256, 256);
  wtCtx.fillStyle = '#808080';
  wtCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const wave =
        Math.sin(x * 0.14 + Math.cos(y * 0.1) * 1.4) * 38 +
        Math.cos(y * 0.18 + x * 0.06) * 28;
      const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
      wtCtx.fillStyle = `rgb(${v},${v},${v})`;
      wtCtx.fillRect(x, y, 2, 2);
    }
  }
  const { normalMap: waterNormal } = buildNormalAndRoughness(wtCan, 3, 3, aniso, 1.5, 0.1, 0.25, true);

  // 10. Radial Contact Shadow
  const [csCan, csCtx] = makeCanvas(128, 128);
  const grad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.9)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCan);
  contactShadow.needsUpdate = true;

  // 11. Rich 512x512 Organic Arterial Blood Pool Decal
  const [bCan, bCtx] = makeCanvas(512, 512);
  const drawBloodLobe = (cx: number, cy: number, rx: number, ry: number, rot: number, darkAlpha: number) => {
    const grad = bCtx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.12, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, `rgba(110, 8, 12, ${darkAlpha})`);
    grad.addColorStop(0.55, `rgba(74, 4, 7, ${darkAlpha * 0.92})`);
    grad.addColorStop(0.84, `rgba(42, 3, 5, ${darkAlpha * 0.72})`);
    grad.addColorStop(1, 'rgba(20, 0, 0, 0)');
    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.rotate(rot);
    bCtx.scale(rx, ry);
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(0, 0, 1, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  };
  drawBloodLobe(256, 256, 178, 134, 0.35, 0.96);
  drawBloodLobe(218, 224, 108, 72, -0.5, 0.90);
  drawBloodLobe(308, 286, 94, 62, 0.9, 0.88);
  for (let i = 0; i < 34; i++) {
    const ang = hash2d(i, 4.1) * Math.PI * 2;
    const dist = 105 + hash2d(i, 9.3) * 125;
    const rad = 5 + hash2d(i, 17.7) * 20;
    const sx = 256 + Math.cos(ang) * dist;
    const sy = 256 + Math.sin(ang) * dist * 0.85;
    drawBloodLobe(sx, sy, rad * (1 + hash2d(i, 2.2) * 0.8), rad * 0.78, ang, 0.82);
  }
  const bloodPool = new THREE.CanvasTexture(bCan);
  bloodPool.colorSpace = THREE.SRGBColorSpace;
  bloodPool.anisotropy = aniso;
  bloodPool.needsUpdate = true;

  // 11b. Directional Arterial Spray & Drag Smear Blood Splatter Decal
  const [bsCan, bsCtx] = makeCanvas(512, 512);
  for (let s = 0; s < 5; s++) {
    const sy = 155 + s * 46 + (hash2d(s, 3.1) - 0.5) * 18;
    const smear = bsCtx.createLinearGradient(50, sy, 460, sy);
    smear.addColorStop(0, 'rgba(98, 7, 10, 0.88)');
    smear.addColorStop(0.55, 'rgba(72, 4, 7, 0.72)');
    smear.addColorStop(1, 'rgba(32, 2, 3, 0)');
    bsCtx.strokeStyle = smear;
    bsCtx.lineWidth = 18 + (s % 3) * 9;
    bsCtx.lineCap = 'round';
    bsCtx.beginPath();
    bsCtx.moveTo(64 + s * 10, sy);
    bsCtx.bezierCurveTo(185, sy + ((s % 2) * 2 - 1) * 22, 315, sy - ((s % 2) * 2 - 1) * 16, 445 - s * 16, sy + 8);
    bsCtx.stroke();
  }
  for (let d = 0; d < 64; d++) {
    const dx = 40 + hash2d(d, 11.4) * 430;
    const dy = 70 + hash2d(d, 23.8) * 370;
    const r = 3 + hash2d(d, 31.1) * 16;
    bsCtx.fillStyle = `rgba(${78 + Math.round(hash2d(d, 5.5) * 30)}, 5, 8, ${0.55 + hash2d(d, 8.8) * 0.38})`;
    bsCtx.beginPath();
    bsCtx.ellipse(dx, dy, r * 1.45, r * 0.72, (hash2d(d, 19.2) - 0.5) * 0.6, 0, Math.PI * 2);
    bsCtx.fill();
  }
  const bloodSplatter = new THREE.CanvasTexture(bsCan);
  bloodSplatter.colorSpace = THREE.SRGBColorSpace;
  bloodSplatter.anisotropy = aniso;
  bloodSplatter.needsUpdate = true;

  // 12. Atmospheric Dust / Ash Particle Sprite
  const [dCan, dCtx] = makeCanvas(64, 64);
  const dGrad = dCtx.createRadialGradient(32, 32, 2, 32, 32, 28);
  dGrad.addColorStop(0, 'rgba(220, 235, 255, 0.85)');
  dGrad.addColorStop(0.4, 'rgba(180, 210, 240, 0.3)');
  dGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  dCtx.fillStyle = dGrad;
  dCtx.fillRect(0, 0, 64, 64);
  const dustParticle = new THREE.CanvasTexture(dCan);
  dustParticle.needsUpdate = true;

  // 12b. Crisp Winter Snowflake Sprite
  const [sfCan, sfCtx] = makeCanvas(64, 64);
  const sfGrad = sfCtx.createRadialGradient(32, 32, 2, 32, 32, 26);
  sfGrad.addColorStop(0, 'rgba(245, 250, 255, 0.98)');
  sfGrad.addColorStop(0.45, 'rgba(215, 232, 248, 0.62)');
  sfGrad.addColorStop(1, 'rgba(200, 220, 240, 0)');
  sfCtx.fillStyle = sfGrad;
  sfCtx.fillRect(0, 0, 64, 64);
  const snowFlake = new THREE.CanvasTexture(sfCan);
  snowFlake.colorSpace = THREE.SRGBColorSpace;
  snowFlake.needsUpdate = true;

  // 13. Dark Gothic Gallery Paintings
  const palettes = [
    ['#120c11', '#4f181c', '#a37b42'],
    ['#091118', '#1a3842', '#7d9896'],
    ['#11130d', '#333e1f', '#9a8b56'],
    ['#140b10', '#401832', '#9d5b68'],
  ];
  const paintings = palettes.map((pal, idx) => {
    const [pCan, pCtx] = makeCanvas(256, 320);
    const bg = pCtx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(1, pal[1]);
    pCtx.fillStyle = bg;
    pCtx.fillRect(0, 0, 256, 320);
    pCtx.fillStyle = pal[2];
    pCtx.beginPath();
    pCtx.arc(128, 105 + (idx % 2) * 20, 42, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillStyle = '#070507';
    pCtx.beginPath();
    pCtx.moveTo(40, 320);
    pCtx.quadraticCurveTo(128, 150, 216, 320);
    pCtx.fill();
    const tex = new THREE.CanvasTexture(pCan);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  });

  const allTex = [
    marbleFloor, marbleNormal, marbleRough,
    woodFloor, woodNormal, woodRough,
    grateFloor, grateNormal, grateRough,
    stoneFloor, stoneNormal, stoneRough,
    gardenFloor, gardenNormal, gardenRough,
    manorWall, manorNormal, manorRough,
    labWall, labNormal, labRough,
    towerWall, towerNormal, towerRough,
    hedgeWall, hedgeNormal,
    woodHouseWall, woodHouseNormal, woodHouseRough,
    chapelWall, chapelNormal, chapelRough,
    castleWall, castleNormal, castleRough,
    castleFloor, castleFloorNormal, castleFloorRough,
    oakWood, oakWoodNormal, oakWoodRough,
    asphaltFloor, asphaltNormal, asphaltRough,
    hospitalTile, hospitalNormal, hospitalRough,
    rpdWall, rpdNormal, rpdRough,
    villaWall, villaNormal, villaRough,
    stationWall, stationNormal, stationRough,
    mossVine, mossNormal,
    waterNormal,
    contactShadow, bloodPool, bloodSplatter, dustParticle, snowFlake,
    ...paintings,
  ];

  return {
    marbleFloor, marbleNormal, marbleRough,
    woodFloor, woodNormal, woodRough,
    grateFloor, grateNormal, grateRough,
    stoneFloor, stoneNormal, stoneRough,
    gardenFloor, gardenNormal, gardenRough,
    manorWall, manorNormal, manorRough,
    labWall, labNormal, labRough,
    towerWall, towerNormal, towerRough,
    hedgeWall, hedgeNormal,
    woodHouseWall, woodHouseNormal, woodHouseRough,
    chapelWall, chapelNormal, chapelRough,
    castleWall, castleNormal, castleRough,
    castleFloor, castleFloorNormal, castleFloorRough,
    oakWood, oakWoodNormal, oakWoodRough,
    asphaltFloor, asphaltNormal, asphaltRough,
    hospitalTile, hospitalNormal, hospitalRough,
    rpdWall, rpdNormal, rpdRough,
    villaWall, villaNormal, villaRough,
    stationWall, stationNormal, stationRough,
    mossVine, mossNormal,
    waterNormal,
    contactShadow,
    bloodPool,
    bloodSplatter,
    dustParticle,
    snowFlake,
    paintings,
    dispose: () => {
      allTex.forEach((t) => t.dispose());
    },
  };
}

let cachedLeonTex: LeonCharacterTextures | null = null;

export function getLeonCharacterTextures(): LeonCharacterTextures {
  if (cachedLeonTex) return cachedLeonTex;

  const mkTex = (canvas: HTMLCanvasElement, isColor: boolean, rx = 1, ry = 1): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };

  // 1. Realistic Human Skin Albedo + Pore/Stubble Bump
  const [skCan, skCtx] = makeCanvas(256, 256);
  const [skbCan, skbCtx] = makeCanvas(256, 256);
  const skGrad = skCtx.createLinearGradient(0, 0, 0, 256);
  skGrad.addColorStop(0, '#d8a68d');
  skGrad.addColorStop(0.55, '#cf997e');
  skGrad.addColorStop(1, '#bd8972');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, 256, 256);
  skbCtx.fillStyle = '#909090';
  skbCtx.fillRect(0, 0, 256, 256);

  // Subtle subsurface flush & realistic pores + jaw stubble micro-detail
  for (let i = 0; i < 2400; i++) {
    const x = hash2d(i, 1.9) * 256;
    const y = hash2d(i, 5.7) * 256;
    const warm = hash2d(i, 8.3) > 0.45;
    skCtx.fillStyle = warm ? 'rgba(182, 102, 86, 0.08)' : 'rgba(235, 198, 176, 0.06)';
    skCtx.fillRect(x, y, 2, 2);
    skbCtx.fillStyle = warm ? 'rgba(40,40,40,0.22)' : 'rgba(210,210,210,0.18)';
    skbCtx.fillRect(x, y, 1.4, 1.4);
  }
  // Fine lower-jaw 5-o'clock stubble hint
  for (let i = 0; i < 900; i++) {
    const x = hash2d(i, 14.2) * 256;
    const y = 162 + hash2d(i, 22.8) * 92;
    skCtx.fillStyle = 'rgba(58, 42, 34, 0.14)';
    skCtx.fillRect(x, y, 1.3, 1.8);
    skbCtx.fillStyle = 'rgba(230,230,230,0.28)';
    skbCtx.fillRect(x, y, 1.2, 1.6);
  }

  // 2. Distressed Sheepskin Bomber Leather (RE4 Leon Jacket)
  const [ltCan, ltCtx] = makeCanvas(256, 256);
  const [ltbCan, ltbCtx] = makeCanvas(256, 256);
  ltCtx.fillStyle = '#3d2517';
  ltCtx.fillRect(0, 0, 256, 256);
  ltbCtx.fillStyle = '#888888';
  ltbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = hash2d(i, 3.3) * 256;
    const y = hash2d(i, 7.1) * 256;
    const r = 1 + hash2d(i, 11.7) * 3.5;
    const hi = hash2d(i, 19.3) > 0.5;
    ltCtx.fillStyle = hi ? 'rgba(92, 58, 36, 0.16)' : 'rgba(24, 14, 8, 0.2)';
    ltCtx.fillRect(x, y, r, r);
    ltbCtx.fillStyle = hi ? 'rgba(215, 215, 215, 0.25)' : 'rgba(35, 35, 35, 0.28)';
    ltbCtx.fillRect(x, y, r, r);
  }
  // Crease lines & jacket stitching
  ltCtx.strokeStyle = 'rgba(22, 12, 7, 0.42)';
  ltCtx.lineWidth = 2;
  ltbCtx.strokeStyle = 'rgba(28, 28, 28, 0.5)';
  ltbCtx.lineWidth = 2;
  for (let c = 0; c < 14; c++) {
    const y = c * 18 + 6;
    ltCtx.beginPath(); ltCtx.moveTo(0, y); ltCtx.bezierCurveTo(85, y + 5, 170, y - 5, 256, y + 2); ltCtx.stroke();
    ltbCtx.beginPath(); ltbCtx.moveTo(0, y); ltbCtx.bezierCurveTo(85, y + 5, 170, y - 5, 256, y + 2); ltbCtx.stroke();
  }

  // 3. Natural Cream Shearling Wool Collar
  const [shCan, shCtx] = makeCanvas(256, 256);
  const [shbCan, shbCtx] = makeCanvas(256, 256);
  shCtx.fillStyle = '#c8b89b';
  shCtx.fillRect(0, 0, 256, 256);
  shbCtx.fillStyle = '#606060';
  shbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = hash2d(i, 4.4) * 256;
    const y = hash2d(i, 9.9) * 256;
    const rad = 2 + hash2d(i, 15.1) * 5;
    const bright = hash2d(i, 27.6) > 0.42;
    shCtx.fillStyle = bright ? 'rgba(235, 224, 202, 0.28)' : 'rgba(130, 114, 92, 0.24)';
    shCtx.beginPath(); shCtx.arc(x, y, rad, 0, Math.PI * 2); shCtx.fill();
    shbCtx.fillStyle = bright ? 'rgba(235, 235, 235, 0.35)' : 'rgba(30, 30, 30, 0.35)';
    shbCtx.beginPath(); shbCtx.arc(x, y, rad, 0, Math.PI * 2); shbCtx.fill();
  }

  // 4. Layered RE4 Sandy-Chestnut Hair Strands
  const [hrCan, hrCtx] = makeCanvas(256, 256);
  const [hrbCan, hrbCtx] = makeCanvas(256, 256);
  hrCtx.fillStyle = '#6b4e33';
  hrCtx.fillRect(0, 0, 256, 256);
  hrbCtx.fillStyle = '#787878';
  hrbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = hash2d(i, 2.7) * 256;
    const w = 1 + hash2d(i, 6.2) * 2.2;
    const shade = hash2d(i, 12.9);
    hrCtx.fillStyle = shade > 0.68 ? 'rgba(164, 128, 86, 0.48)' : shade > 0.32 ? 'rgba(98, 70, 44, 0.45)' : 'rgba(54, 37, 22, 0.52)';
    hrCtx.fillRect(x, 0, w, 256);
    hrbCtx.fillStyle = shade > 0.5 ? 'rgba(220,220,220,0.4)' : 'rgba(40,40,40,0.4)';
    hrbCtx.fillRect(x, 0, w, 256);
  }

  // 5. Tactical Cargo Ripstop Weave
  const [fbCan, fbCtx] = makeCanvas(256, 256);
  const [fbbCan, fbbCtx] = makeCanvas(256, 256);
  fbCtx.fillStyle = '#1e242c';
  fbCtx.fillRect(0, 0, 256, 256);
  fbbCtx.fillStyle = '#808080';
  fbbCtx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 256; p += 4) {
    fbCtx.fillStyle = 'rgba(255,255,255,0.03)';
    fbCtx.fillRect(p, 0, 1, 256);
    fbCtx.fillRect(0, p, 256, 1);
    fbbCtx.fillStyle = 'rgba(210,210,210,0.28)';
    fbbCtx.fillRect(p, 0, 1, 256);
    fbbCtx.fillRect(0, p, 256, 1);
  }
  addGrimeNoise(fbCtx, 256, 256, 550, 0.06);

  cachedLeonTex = {
    skinMap: mkTex(skCan, true),
    skinBump: mkTex(skbCan, false),
    leatherMap: mkTex(ltCan, true, 2, 2),
    leatherBump: mkTex(ltbCan, false, 2, 2),
    shearlingMap: mkTex(shCan, true, 2, 2),
    shearlingBump: mkTex(shbCan, false, 2, 2),
    hairMap: mkTex(hrCan, true, 2, 1),
    hairBump: mkTex(hrbCan, false, 2, 1),
    fabricMap: mkTex(fbCan, true, 3, 3),
    fabricBump: mkTex(fbbCan, false, 3, 3),
  };
  return cachedLeonTex;
}
