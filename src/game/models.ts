import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ContainerDef, DoorDef, ItemDef, MerchantDef, MonsterKind, PropDef, SurvivorDef, WeaponId } from './types';
import { CorpsePose, CorpseRole, WorldGoreData } from './goreWorld';
import { getLeonCharacterTextures, ProceduralTextureSet } from './textures';

const _sharedMats = new Map<string, THREE.Material>();
function getSharedMat<T extends THREE.Material>(key: string, factory: () => T): T {
  let mat = _sharedMats.get(key) as T | undefined;
  if (!mat) {
    mat = factory();
    _sharedMats.set(key, mat);
  }
  return mat;
}

function mergeGeoList(geos: THREE.BufferGeometry[], forceNonIndexed = false): THREE.BufferGeometry {
  const prepared = geos.map((src) => {
    const g = forceNonIndexed && src.index !== null ? src.toNonIndexed() : src;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    return g;
  });
  const merged = mergeGeometries(prepared, false);
  for (const g of prepared) g.dispose();
  for (const g of geos) {
    if (!prepared.includes(g)) g.dispose();
  }
  return merged ?? new THREE.BufferGeometry();
}

function roughenOrganicGeo(geo: THREE.BufferGeometry, amp: number, seed = 1): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 19.7 + y * 13.3 + seed * 3.1) * Math.cos(z * 17.1 - y * 9.4);
    const n2 = Math.sin(y * 27.3 - z * 21.7 + seed * 7.3) * 0.5;
    const d = (n1 + n2) * amp;
    const r = Math.hypot(x, z);
    if (r > 0.005) {
      pos.setX(i, x + (x / r) * d);
      pos.setZ(i, z + (z / r) * d);
    }
    pos.setY(i, y + Math.cos(x * 23.1 + z * 19.9 + seed) * amp * 0.45);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedForearmAndHand(
  side: -1 | 1,
  pose: 'grip' | 'cradle',
  sleeveMat: THREE.Material,
  skinMat: THREE.Material,
  gloveMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const sleeveGeos: THREE.BufferGeometry[] = [];
  const forearm = new THREE.CylinderGeometry(0.036, 0.052, 0.30, 12);
  forearm.rotateX(Math.PI / 2 + 0.24);
  forearm.rotateY(-side * 0.1);
  forearm.translate(side * 0.028, -0.095, 0.165);
  sleeveGeos.push(forearm);

  const cuff = new THREE.CylinderGeometry(0.041, 0.043, 0.032, 12);
  cuff.rotateX(Math.PI / 2 + 0.22);
  cuff.translate(side * 0.008, -0.055, 0.042);
  sleeveGeos.push(cuff);

  const fold = new THREE.TorusGeometry(0.044, 0.008, 6, 12);
  fold.rotateX(0.24);
  fold.translate(side * 0.02, -0.075, 0.105);
  sleeveGeos.push(fold);
  g.add(new THREE.Mesh(mergeGeoList(sleeveGeos), sleeveMat));

  const wrist = new THREE.CylinderGeometry(0.031, 0.035, 0.042, 10);
  wrist.rotateX(Math.PI / 2 + 0.16);
  wrist.translate(0, -0.045, 0.02);
  g.add(new THREE.Mesh(wrist, skinMat));

  const gloveGeos: THREE.BufferGeometry[] = [];
  const palm = new THREE.SphereGeometry(0.042, 10, 8);
  if (pose === 'cradle') {
    palm.scale(0.92, 0.65, 1.15);
    palm.translate(0, -0.046, -0.012);
  } else {
    palm.scale(0.84, 0.76, 1.12);
    palm.translate(0, -0.036, -0.005);
  }
  gloveGeos.push(palm);

  for (let f = 0; f < 4; f++) {
    const fx = (f - 1.5) * 0.019 * -side;
    if (pose === 'cradle') {
      const finger = new THREE.CapsuleGeometry(0.0088, 0.036, 4, 6);
      finger.rotateX(Math.PI / 3.2);
      finger.rotateZ(side * 0.25);
      finger.translate(fx * 0.8 + side * 0.012, -0.028, -0.042);
      gloveGeos.push(finger);
    } else {
      const prox = new THREE.CapsuleGeometry(0.0085, 0.024, 4, 6);
      prox.rotateZ((side * Math.PI) / 2.6);
      prox.rotateY(side * 0.25);
      prox.translate(-side * 0.024, -0.042 + f * 0.003, -0.022 - f * 0.014);
      gloveGeos.push(prox);
    }
  }

  const thumb = new THREE.CapsuleGeometry(0.01, 0.028, 4, 6);
  thumb.rotateX(Math.PI / 2.8);
  thumb.rotateZ(-side * 0.45);
  thumb.translate(-side * 0.026, -0.018, -0.02);
  gloveGeos.push(thumb);
  g.add(new THREE.Mesh(mergeGeoList(gloveGeos), gloveMat));

  return g;
}

export interface FirstPersonWeaponRig {
  root: THREE.Group;
  gunPivot: THREE.Group;
  slideMesh: THREE.Mesh;
  muzzleFlash: THREE.Mesh;
  gunLight: THREE.PointLight;
  flameMesh: THREE.Mesh;
  groups: Record<WeaponId, THREE.Group>;
}

export function createFirstPersonWeaponRig(): FirstPersonWeaponRig {
  const root = new THREE.Group();
  root.visible = false;
  const gunPivot = new THREE.Group();
  gunPivot.position.set(0.24, -0.22, -0.44);
  root.add(gunPivot);

  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1a2634, roughness: 0.86, metalness: 0.04, envMapIntensity: 0.22 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb78b72, roughness: 0.72, metalness: 0.02, envMapIntensity: 0.2 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.88, metalness: 0.04, envMapIntensity: 0.22 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1d232b, roughness: 0.54, metalness: 0.55, envMapIntensity: 0.35 });
  const slideMat = new THREE.MeshStandardMaterial({
    color: 0x353e4a,
    roughness: 0.44,
    metalness: 0.68,
    envMapIntensity: 0.42,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa6b5,
    roughness: 0.42,
    metalness: 0.72,
    envMapIntensity: 0.45,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2614, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.2 });
  const sightMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.4,
  });

  // 1. COMBAT KNIFE
  const knifeGroup = buildSculptedForearmAndHand(1, 'grip', sleeveMat, skinMat, gloveMat);
  const kGripPts = [
    new THREE.Vector2(0.015, -0.065),
    new THREE.Vector2(0.019, -0.04),
    new THREE.Vector2(0.016, -0.015),
    new THREE.Vector2(0.02, 0.01),
    new THREE.Vector2(0.017, 0.035),
    new THREE.Vector2(0.019, 0.06),
  ];
  const kHandle = new THREE.Mesh(new THREE.LatheGeometry(kGripPts, 12), frameMat);
  kHandle.position.set(0, -0.01, -0.025);
  kHandle.rotation.x = 0.32;

  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.032, -0.006);
  guardShape.quadraticCurveTo(0, -0.012, 0.032, -0.006);
  guardShape.lineTo(0.032, 0.006);
  guardShape.quadraticCurveTo(0, 0.002, -0.032, 0.006);
  guardShape.closePath();
  const kGuardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  kGuardGeo.center();
  const kGuard = new THREE.Mesh(kGuardGeo, steelMat);
  kGuard.position.set(0, 0.052, -0.048);
  kGuard.rotation.set(Math.PI / 2 + 0.3, 0, 0);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(0.028, 0);
  bladeShape.lineTo(0.028, 0.13);
  bladeShape.quadraticCurveTo(0.022, 0.17, 0.006, 0.2);
  bladeShape.lineTo(0, 0.155);
  bladeShape.closePath();
  const kBladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.004,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  kBladeGeo.rotateY(Math.PI / 2);
  kBladeGeo.translate(-0.002, 0.055, -0.04);
  const kBlade = new THREE.Mesh(kBladeGeo, steelMat);
  kBlade.rotation.x = 0.25;

  const kFuller = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.095, 3, 6), frameMat);
  kFuller.position.set(0, 0.14, -0.088);
  kFuller.rotation.x = 0.25;
  knifeGroup.add(kHandle, kGuard, kBlade, kFuller);
  gunPivot.add(knifeGroup);

  // 2. 9MM TACTICAL PISTOL
  const pistolGroup = buildSculptedForearmAndHand(1, 'grip', sleeveMat, skinMat, gloveMat);
  const pFrameShape = new THREE.Shape();
  pFrameShape.moveTo(-0.02, -0.09);
  pFrameShape.lineTo(0.022, -0.09);
  pFrameShape.lineTo(0.032, 0.005);
  pFrameShape.lineTo(0.155, 0.005);
  pFrameShape.lineTo(0.16, 0.032);
  pFrameShape.lineTo(-0.05, 0.032);
  pFrameShape.quadraticCurveTo(-0.028, 0.01, -0.02, -0.09);
  const pFrameGeo = new THREE.ExtrudeGeometry(pFrameShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  pFrameGeo.rotateY(Math.PI / 2);
  pFrameGeo.translate(-0.015, 0.0, -0.01);
  const pFrame = new THREE.Mesh(pFrameGeo, frameMat);

  const pGuard = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12, Math.PI * 1.15), frameMat);
  pGuard.rotation.y = Math.PI / 2;
  pGuard.rotation.z = -Math.PI * 0.85;
  pGuard.position.set(0, -0.005, -0.055);

  const slideShape = new THREE.Shape();
  slideShape.moveTo(-0.017, 0);
  slideShape.lineTo(0.017, 0);
  slideShape.lineTo(0.017, 0.028);
  slideShape.lineTo(0.011, 0.036);
  slideShape.lineTo(-0.011, 0.036);
  slideShape.lineTo(-0.017, 0.028);
  slideShape.closePath();
  const slideGeo = new THREE.ExtrudeGeometry(slideShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  slideGeo.translate(0, -0.018, -0.12);
  const slideMesh = new THREE.Mesh(slideGeo, slideMat);
  slideMesh.position.set(0, 0.048, -0.05);

  const ejectPort = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.014, 0.05), steelMat);
  ejectPort.position.set(0.002, 0.054, -0.055);
  const muzzleHole = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 10), new THREE.MeshBasicMaterial({ color: 0x050507 }));
  muzzleHole.rotation.x = Math.PI / 2;
  muzzleHole.position.set(0, 0.048, -0.172);
  const rearSightL = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.006, 3, 6), sightMat);
  rearSightL.position.set(-0.01, 0.072, 0.055);
  const rearSightR = rearSightL.clone();
  rearSightR.position.x = 0.01;
  const frontSight = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.007, 3, 6), sightMat);
  frontSight.position.set(0, 0.073, -0.155);
  pistolGroup.add(pFrame, pGuard, slideMesh, ejectPort, muzzleHole, rearSightL, rearSightR, frontSight);
  gunPivot.add(pistolGroup);

  // 3. 12G PUMP SHOTGUN
  const shotgunGroup = buildSculptedForearmAndHand(1, 'grip', sleeveMat, skinMat, gloveMat);
  const stockShape = new THREE.Shape();
  stockShape.moveTo(0, -0.02);
  stockShape.quadraticCurveTo(0.07, -0.01, 0.14, 0.02);
  stockShape.lineTo(0.14, -0.055);
  stockShape.quadraticCurveTo(0.06, -0.045, 0.01, -0.08);
  stockShape.closePath();
  const sStockGeo = new THREE.ExtrudeGeometry(stockShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  sStockGeo.rotateY(-Math.PI / 2);
  sStockGeo.translate(0.018, 0.0, 0.01);
  const sStock = new THREE.Mesh(sStockGeo, woodMat);

  const sRec = new THREE.Mesh(new THREE.CapsuleGeometry(0.029, 0.19, 4, 10), frameMat);
  sRec.rotation.x = Math.PI / 2;
  sRec.scale.set(0.88, 1.0, 1.05);
  sRec.position.set(0, 0.024, -0.06);
  const sPort = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.048, 3, 8), steelMat);
  sPort.rotation.x = Math.PI / 2;
  sPort.position.set(0.014, 0.028, -0.06);
  const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.56, 12), slideMat);
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.046, -0.36);
  const sTube = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.48, 12), frameMat);
  sTube.rotation.x = Math.PI / 2;
  sTube.position.set(0, 0.016, -0.32);

  const pumpPts = [
    new THREE.Vector2(0.021, -0.09),
    new THREE.Vector2(0.027, -0.07),
    new THREE.Vector2(0.024, -0.05),
    new THREE.Vector2(0.028, -0.03),
    new THREE.Vector2(0.024, -0.01),
    new THREE.Vector2(0.028, 0.01),
    new THREE.Vector2(0.024, 0.03),
    new THREE.Vector2(0.028, 0.05),
    new THREE.Vector2(0.024, 0.07),
    new THREE.Vector2(0.021, 0.09),
  ];
  const sPump = new THREE.Mesh(new THREE.LatheGeometry(pumpPts, 12), woodMat);
  sPump.rotation.x = Math.PI / 2;
  sPump.position.set(0, 0.012, -0.28);
  const sClamp = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 10), steelMat);
  sClamp.scale.set(0.75, 1.15, 1);
  sClamp.position.set(0, 0.031, -0.54);
  const sSight = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), sightMat);
  sSight.position.set(0, 0.066, -0.61);
  shotgunGroup.add(sStock, sRec, sPort, sBarrel, sTube, sPump, sClamp, sSight);
  gunPivot.add(shotgunGroup);

  // 4. .357 MAGNUM REVOLVER (Walnut grip, fluted 6-shot cylinder, long vented-rib steel barrel)
  const revolverGroup = buildSculptedForearmAndHand(1, 'grip', sleeveMat, skinMat, gloveMat);
  const rGripShape = new THREE.Shape();
  rGripShape.moveTo(-0.022, -0.095);
  rGripShape.quadraticCurveTo(-0.01, -0.04, 0.005, 0.018);
  rGripShape.lineTo(0.038, 0.012);
  rGripShape.quadraticCurveTo(0.025, -0.045, 0.02, -0.092);
  rGripShape.closePath();
  const rGripGeo = new THREE.ExtrudeGeometry(rGripShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  rGripGeo.rotateY(Math.PI / 2);
  rGripGeo.translate(-0.014, 0.0, -0.01);
  const rGrip = new THREE.Mesh(rGripGeo, woodMat);

  const rFrame = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.075, 4, 10), steelMat);
  rFrame.rotation.x = Math.PI / 2;
  rFrame.scale.set(0.72, 1.0, 1.35);
  rFrame.position.set(0, 0.036, -0.045);

  const rCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.056, 12), steelMat);
  rCyl.rotation.x = Math.PI / 2;
  rCyl.position.set(0, 0.046, -0.065);

  const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 8), steelMat);
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, 0.054, -0.21);

  const rUnderlug = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.22), slideMat);
  rUnderlug.position.set(0, 0.034, -0.20);

  const rGuard = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), frameMat);
  rGuard.rotation.y = Math.PI / 2;
  rGuard.position.set(0, -0.004, -0.055);

  const rSight = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.008, 3, 6), sightMat);
  rSight.position.set(0, 0.074, -0.31);
  revolverGroup.add(rGrip, rFrame, rCyl, rBarrel, rUnderlug, rGuard, rSight);
  gunPivot.add(revolverGroup);

  // 5. BOLT-ACTION SNIPER RIFLE (Walnut rifle stock, fluted long barrel + brake, scope)
  const sniperGroup = buildSculptedForearmAndHand(1, 'grip', sleeveMat, skinMat, gloveMat);
  const snStockShape = new THREE.Shape();
  snStockShape.moveTo(0.18, -0.07);
  snStockShape.lineTo(-0.34, -0.015);
  snStockShape.lineTo(-0.34, 0.022);
  snStockShape.lineTo(0.02, 0.022);
  snStockShape.quadraticCurveTo(0.10, 0.028, 0.18, 0.01);
  snStockShape.closePath();
  const snStockGeo = new THREE.ExtrudeGeometry(snStockShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  snStockGeo.rotateY(Math.PI / 2);
  snStockGeo.translate(-0.019, 0.0, 0.02);
  const snStock = new THREE.Mesh(snStockGeo, woodMat);

  const snRec = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.022, 0.24, 12), frameMat);
  snRec.rotation.x = Math.PI / 2;
  snRec.position.set(0, 0.036, -0.06);

  const snBolt = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.038, 3, 6), steelMat);
  snBolt.rotation.z = Math.PI / 2.6;
  snBolt.position.set(0.028, 0.036, -0.02);
  const snKnob = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), steelMat);
  snKnob.position.set(0.048, 0.024, -0.02);

  const snBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.64, 12), slideMat);
  snBarrel.rotation.x = Math.PI / 2;
  snBarrel.position.set(0, 0.04, -0.48);

  const snBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.065, 10), frameMat);
  snBrake.rotation.x = Math.PI / 2;
  snBrake.position.set(0, 0.04, -0.80);

  const snScopePts = [
    new THREE.Vector2(0.024, -0.14),
    new THREE.Vector2(0.024, -0.10),
    new THREE.Vector2(0.017, -0.08),
    new THREE.Vector2(0.017, 0.06),
    new THREE.Vector2(0.026, 0.09),
    new THREE.Vector2(0.026, 0.14),
  ];
  const snScope = new THREE.Mesh(new THREE.LatheGeometry(snScopePts, 14), frameMat);
  snScope.rotation.x = Math.PI / 2;
  snScope.position.set(0, 0.088, -0.08);

  const snLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.022, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, emissive: 0x0ea5e9, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.85 })
  );
  snLens.position.set(0, 0.088, 0.061);
  sniperGroup.add(snStock, snRec, snBolt, snKnob, snBarrel, snBrake, snScope, snLens);
  gunPivot.add(sniperGroup);

  // 6. M67 FRAG GRENADE
  const grenadeGroup = buildSculptedForearmAndHand(1, 'cradle', sleeveMat, skinMat, gloveMat);
  const gLathe = [
    new THREE.Vector2(0, -0.058),
    new THREE.Vector2(0.038, -0.048),
    new THREE.Vector2(0.056, -0.02),
    new THREE.Vector2(0.058, 0.0),
    new THREE.Vector2(0.054, 0.024),
    new THREE.Vector2(0.036, 0.048),
    new THREE.Vector2(0.018, 0.058),
  ];
  const gBody = new THREE.Mesh(
    new THREE.LatheGeometry(gLathe, 14),
    new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.62, metalness: 0.35 })
  );
  gBody.position.set(0, 0.01, -0.02);
  const gFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.032, 10), steelMat);
  gFuse.position.set(0, 0.072, -0.02);
  const gLever = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.048, 3, 6), steelMat);
  gLever.rotation.z = -0.25;
  gLever.position.set(0.032, 0.046, -0.02);
  const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0028, 6, 12), steelMat);
  gRing.position.set(-0.024, 0.072, -0.02);
  grenadeGroup.add(gBody, gFuse, gLever, gRing);
  gunPivot.add(grenadeGroup);

  // 7. MOLOTOV COCKTAIL
  const molotovGroup = buildSculptedForearmAndHand(1, 'cradle', sleeveMat, skinMat, gloveMat);
  const mPts = [
    new THREE.Vector2(0, -0.08),
    new THREE.Vector2(0.044, -0.078),
    new THREE.Vector2(0.045, 0.01),
    new THREE.Vector2(0.036, 0.055),
    new THREE.Vector2(0.019, 0.085),
    new THREE.Vector2(0.017, 0.135),
    new THREE.Vector2(0.021, 0.145),
    new THREE.Vector2(0.015, 0.145),
  ];
  const mBottle = new THREE.Mesh(
    new THREE.LatheGeometry(mPts, 14),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.88 })
  );
  mBottle.position.set(0, 0.02, -0.03);
  const mRag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.022, 0.068, 8),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.95 })
  );
  mRag.rotation.z = 0.14;
  mRag.position.set(0.004, 0.18, -0.03);
  const flameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.03, 0.085, 8),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 })
  );
  flameMesh.position.set(0.006, 0.23, -0.03);
  molotovGroup.add(mBottle, mRag, flameMesh);
  gunPivot.add(molotovGroup);

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.19, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd27d, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.rotation.x = -Math.PI / 2;
  muzzleFlash.position.set(0, 0.045, -0.27);
  muzzleFlash.visible = false;
  gunPivot.add(muzzleFlash);

  const gunLight = new THREE.PointLight(0xffb84d, 0, 7, 2);
  gunLight.position.set(0, 0.08, -0.3);
  gunPivot.add(gunLight);

  const groups: Record<WeaponId, THREE.Group> = {
    knife: knifeGroup,
    pistol: pistolGroup,
    shotgun: shotgunGroup,
    revolver: revolverGroup,
    sniper: sniperGroup,
    grenade: grenadeGroup,
    molotov: molotovGroup,
  };

  Object.values(groups).forEach((grp) => {
    grp.visible = false;
  });

  return { root, gunPivot, slideMesh, muzzleFlash, gunLight, flameMesh, groups };
}

export interface ZombieRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  eyeMat?: THREE.MeshStandardMaterial;
}

export interface DoorRig {
  group: THREE.Group;
  pivot: THREE.Group;
  handlePivot: THREE.Group;
  unlockKeyGroup: THREE.Group;
  statusGemMat: THREE.MeshStandardMaterial;
  currentAngle: number;
  targetAngle: number;
  handleTurnTimer: number;
  unlockKeyTimer: number;
}

export interface ContainerRig {
  group: THREE.Group;
  leftDoorPivot?: THREE.Group;
  rightDoorPivot?: THREE.Group;
  drawerPivot?: THREE.Group;
  currentOpen: number;
  targetOpen: number;
}

const _contactShadowGeoCache = new Map<number, THREE.BufferGeometry>();

export function createContactShadow(tex: THREE.CanvasTexture, radius = 0.6): THREE.Mesh {
  const rKey = Math.round(radius * 100);
  let geo = _contactShadowGeoCache.get(rKey);
  if (!geo) {
    geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    _contactShadowGeoCache.set(rKey, geo);
  }
  const mat = getSharedMat(`contact_shadow_${tex.uuid}`, () =>
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.02;
  return mesh;
}

interface ZombieGeoSet {
  isCrawler: boolean;
  torsoBody: THREE.BufferGeometry;
  torsoBlood: THREE.BufferGeometry;
  torsoExtra?: THREE.BufferGeometry;
  torsoArmor?: THREE.BufferGeometry;
  headMain: THREE.BufferGeometry;
  headSocket: THREE.BufferGeometry;
  headEyes: THREE.BufferGeometry;
  headTeeth?: THREE.BufferGeometry;
  headExtra?: THREE.BufferGeometry;
  leftArmSleeve: THREE.BufferGeometry;
  leftArmSkin: THREE.BufferGeometry;
  leftArmClaw: THREE.BufferGeometry;
  rightArmSleeve: THREE.BufferGeometry;
  rightArmSkin: THREE.BufferGeometry;
  rightArmClaw: THREE.BufferGeometry;
  axeIron?: THREE.BufferGeometry;
  axeBlood?: THREE.BufferGeometry;
  leftLegPants: THREE.BufferGeometry;
  leftLegBoot: THREE.BufferGeometry;
  rightLegPants: THREE.BufferGeometry;
  rightLegBoot: THREE.BufferGeometry;
}

const _zombieGeoCache = new Map<MonsterKind, ZombieGeoSet>();

function getZombieGeoSet(kind: MonsterKind): ZombieGeoSet {
  const cached = _zombieGeoCache.get(kind);
  if (cached) return cached;

  const isBossLike =
    kind === 'brute' ||
    kind === 'executioner' ||
    kind === 'tyrant' ||
    kind === 'ossuary_lord' ||
    kind === 'matriarch' ||
    kind === 'tall_lady' ||
    kind === 'miranda' ||
    kind === 'warden' ||
    kind === 'leviathan';
  const scale =
    kind === 'tall_lady'
      ? 1.66
      : kind === 'miranda'
        ? 1.46
        : kind === 'tyrant'
          ? 1.52
          : kind === 'ossuary_lord' || kind === 'leviathan'
            ? 1.48
            : kind === 'warden'
              ? 1.44
              : kind === 'executioner'
                ? 1.42
                : kind === 'matriarch'
                  ? 1.34
                  : kind === 'brute'
                    ? 1.32
                    : kind === 'crimson'
                      ? 1.05
                      : kind === 'spitter'
                        ? 1.04
                        : 1.0;

  if (kind === 'crawler') {
    const bodyGeos: THREE.BufferGeometry[] = [];
    const rib = new THREE.CapsuleGeometry(0.18, 0.38, 6, 12);
    rib.rotateX(Math.PI / 2);
    rib.scale(1.18, 0.78, 1.0);
    rib.translate(0, 0.25, 0.04);
    bodyGeos.push(rib);

    const hump = new THREE.SphereGeometry(0.19, 10, 8);
    hump.scale(1.12, 0.72, 0.85);
    hump.translate(0, 0.29, 0.18);
    bodyGeos.push(hump);

    const pelvis = new THREE.SphereGeometry(0.15, 8, 6);
    pelvis.scale(1.05, 0.75, 0.9);
    pelvis.translate(0, 0.22, -0.25);
    bodyGeos.push(pelvis);

    const bloodGeos: THREE.BufferGeometry[] = [];
    for (let v = 0; v < 5; v++) {
      const vert = new THREE.SphereGeometry(0.042, 6, 6);
      vert.scale(0.8, 1.2, 1.0);
      vert.translate(0, 0.37 - v * 0.014, 0.18 - v * 0.11);
      bloodGeos.push(vert);
    }
    const wound = new THREE.SphereGeometry(0.13, 8, 6);
    wound.scale(1.1, 0.35, 1.6);
    wound.translate(0, 0.34, -0.02);
    bloodGeos.push(wound);

    const headMainGeos: THREE.BufferGeometry[] = [];
    const cranium = new THREE.SphereGeometry(0.115, 10, 8);
    cranium.scale(0.92, 0.85, 1.15);
    cranium.translate(0, 0.03, -0.02);
    headMainGeos.push(cranium);

    const brow = new THREE.CapsuleGeometry(0.028, 0.09, 4, 6);
    brow.rotateZ(Math.PI / 2);
    brow.translate(0, 0.055, 0.085);
    headMainGeos.push(brow);

    const jaw = new THREE.CapsuleGeometry(0.055, 0.06, 4, 8);
    jaw.rotateX(Math.PI / 2.2);
    jaw.scale(0.92, 0.65, 1.0);
    jaw.translate(0, -0.052, 0.04);
    headMainGeos.push(jaw);

    const socketGeos: THREE.BufferGeometry[] = [];
    const eyeGeos: THREE.BufferGeometry[] = [];
    const teethGeos: THREE.BufferGeometry[] = [];
    for (const sx of [-1, 1]) {
      const sock = new THREE.SphereGeometry(0.03, 6, 6);
      sock.translate(sx * 0.048, 0.025, 0.095);
      socketGeos.push(sock);
      const eye = new THREE.SphereGeometry(0.017, 6, 6);
      eye.translate(sx * 0.048, 0.025, 0.115);
      eyeGeos.push(eye);
      const fang = new THREE.ConeGeometry(0.01, 0.028, 5);
      fang.rotateX(Math.PI);
      fang.translate(sx * 0.028, -0.022, 0.1);
      teethGeos.push(fang);
    }

    const buildCrawlLimbGeo = (side: -1 | 1) => {
      const skinGeos: THREE.BufferGeometry[] = [];
      const upper = new THREE.CapsuleGeometry(0.048, 0.18, 4, 8);
      upper.rotateZ(side * -0.45);
      upper.rotateX(Math.PI / 2.6);
      upper.translate(side * 0.05, -0.02, 0.11);
      skinGeos.push(upper);

      const lower = new THREE.CapsuleGeometry(0.036, 0.19, 4, 8);
      lower.rotateX(0.35);
      lower.translate(side * 0.09, -0.1, 0.24);
      skinGeos.push(lower);

      const clawGeos: THREE.BufferGeometry[] = [];
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.ConeGeometry(0.011, 0.06, 5);
        claw.rotateX(Math.PI / 2.1);
        claw.translate(side * 0.09 + c * 0.022, -0.18, 0.31);
        clawGeos.push(claw);
      }
      return { skin: mergeGeoList(skinGeos), claw: mergeGeoList(clawGeos) };
    };

    const la = buildCrawlLimbGeo(-1);
    const ra = buildCrawlLimbGeo(1);

    const set: ZombieGeoSet = {
      isCrawler: true,
      torsoBody: mergeGeoList(bodyGeos),
      torsoBlood: mergeGeoList(bloodGeos),
      headMain: mergeGeoList(headMainGeos),
      headSocket: mergeGeoList(socketGeos),
      headEyes: mergeGeoList(eyeGeos),
      headTeeth: mergeGeoList(teethGeos),
      leftArmSleeve: new THREE.BufferGeometry(),
      leftArmSkin: la.skin,
      leftArmClaw: la.claw,
      rightArmSleeve: new THREE.BufferGeometry(),
      rightArmSkin: ra.skin,
      rightArmClaw: ra.claw,
      leftLegPants: la.skin.clone(),
      leftLegBoot: la.claw.clone(),
      rightLegPants: ra.skin.clone(),
      rightLegBoot: ra.claw.clone(),
    };
    _zombieGeoCache.set(kind, set);
    return set;
  }

  // ==================== SCULPTED UPRIGHT MONSTERS ====================
  const bodyGeos: THREE.BufferGeometry[] = [];
  const bloodGeos: THREE.BufferGeometry[] = [];
  const extraGeos: THREE.BufferGeometry[] = [];
  const armorGeos: THREE.BufferGeometry[] = [];

  const torsoW = (isBossLike ? 1.32 : 1.0) * scale;
  // Ribcage & muscular hunched chest (organic non-Roblox taper)
  const chest = new THREE.SphereGeometry(0.205 * torsoW, 14, 12);
  chest.scale(1.12, 1.36, 0.78);
  chest.rotateX(0.22);
  chest.translate(0, 1.15 * scale, 0.04 * scale);
  bodyGeos.push(chest);

  // Broad shoulder & hunched trapezius yoke
  const yoke = new THREE.CapsuleGeometry(0.095 * scale, 0.36 * torsoW, 6, 10);
  yoke.rotateZ(Math.PI / 2);
  yoke.translate(0, 1.31 * scale, 0.04 * scale);
  bodyGeos.push(yoke);

  // Narrow gaunt waist & tattered asymmetrical coat hem
  const waist = new THREE.CylinderGeometry(0.135 * torsoW, 0.172 * torsoW, 0.3 * scale, 12);
  waist.scale(1.05, 1.0, 0.78);
  waist.translate(0, 0.89 * scale, 0);
  bodyGeos.push(waist);

  const coatHem = new THREE.CylinderGeometry(0.175 * torsoW, 0.225 * torsoW, 0.24 * scale, 12, 2);
  coatHem.scale(1.06, 1.0, 0.84);
  coatHem.translate(0, 0.76 * scale, -0.01 * scale);
  bodyGeos.push(coatHem);

  // Dorsal spine vertebrae bumps
  for (let v = 0; v < 5; v++) {
    const vert = new THREE.SphereGeometry(0.036 * scale, 6, 6);
    vert.translate(0, (0.99 + v * 0.075) * scale, (-0.125 - v * 0.008) * torsoW);
    bodyGeos.push(vert);
  }

  // Torn chest flesh & curved exposed ribs
  const wound = new THREE.SphereGeometry(0.12 * scale, 8, 6);
  wound.scale(0.95, 1.25, 0.38);
  wound.translate(0.03 * scale, 1.11 * scale, 0.13 * torsoW);
  bloodGeos.push(wound);
  for (let r = 0; r < 3; r++) {
    const ribArc = new THREE.TorusGeometry(0.085 * scale, 0.012 * scale, 5, 10, Math.PI * 0.75);
    ribArc.rotateX(Math.PI / 2.2);
    ribArc.rotateZ(-0.2);
    ribArc.translate(0.02 * scale, (1.06 + r * 0.05) * scale, 0.1 * torsoW);
    bloodGeos.push(ribArc);
  }

  if (kind === 'spitter') {
    for (const [px, py, pz, pr] of [
      [-0.17, 1.32, 0.06, 0.11],
      [-0.22, 1.23, 0.02, 0.085],
      [0.16, 1.19, 0.12, 0.1],
      [0.09, 1.35, -0.06, 0.09],
    ]) {
      const sac = new THREE.SphereGeometry(pr, 8, 8);
      sac.scale(1.0, 1.15, 0.95);
      sac.translate(px, py, pz);
      extraGeos.push(sac);
    }
  }

  if (kind === 'brute' || kind === 'tyrant' || kind === 'ossuary_lord') {
    const tumor = new THREE.SphereGeometry(0.19 * scale, 10, 8);
    tumor.scale(1.1, 1.2, 1.0);
    tumor.translate(-0.26 * scale, 1.35 * scale, 0.01);
    bodyGeos.push(tumor);

    const core = new THREE.CapsuleGeometry(0.085 * scale, 0.18 * scale, 4, 8);
    core.rotateZ(-0.35);
    core.translate(0.16 * scale, 1.16 * scale, 0.16 * scale);
    extraGeos.push(core);

    const pauldron = new THREE.SphereGeometry(0.21 * scale, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
    pauldron.rotateZ(0.55);
    pauldron.translate(-0.31 * scale, 1.36 * scale, 0.02);
    armorGeos.push(pauldron);
  }

  if (kind === 'ossuary_lord') {
    for (const sx of [-1, 1]) {
      const spike = new THREE.ConeGeometry(0.055 * scale, 0.28 * scale, 7);
      spike.rotateZ(sx * -0.55);
      spike.translate(sx * 0.29 * scale, 1.48 * scale, 0);
      armorGeos.push(spike);
    }
  } else if (kind === 'matriarch') {
    const gownPts = [
      new THREE.Vector2(0.14 * scale, 0.90 * scale),
      new THREE.Vector2(0.22 * scale, 0.65 * scale),
      new THREE.Vector2(0.30 * scale, 0.32 * scale),
      new THREE.Vector2(0.36 * scale, 0.02 * scale),
    ];
    const gown = new THREE.LatheGeometry(gownPts, 14);
    bodyGeos.push(gown);
    const collar = new THREE.TorusGeometry(0.17 * scale, 0.032 * scale, 6, 12, Math.PI * 1.15);
    collar.rotateX(Math.PI / 2.6);
    collar.rotateZ(Math.PI);
    collar.translate(0, 1.42 * scale, -0.05 * scale);
    bodyGeos.push(collar);
  } else if (kind === 'tall_lady') {
    // Tall aristocratic cream pleated gown + dark waist corset + fur stole shoulders
    const gownPts = [
      new THREE.Vector2(0.10 * scale, 0.96 * scale),
      new THREE.Vector2(0.16 * scale, 0.80 * scale),
      new THREE.Vector2(0.26 * scale, 0.45 * scale),
      new THREE.Vector2(0.35 * scale, 0.02 * scale),
    ];
    const gown = new THREE.LatheGeometry(gownPts, 16);
    bodyGeos.push(gown);
    const corset = new THREE.CylinderGeometry(0.125 * scale, 0.145 * scale, 0.28 * scale, 12);
    corset.scale(1.05, 1.0, 0.78);
    corset.translate(0, 0.96 * scale, 0);
    armorGeos.push(corset);
    const brooch = new THREE.SphereGeometry(0.042 * scale, 8, 8);
    brooch.translate(0, 1.24 * scale, 0.16 * scale);
    extraGeos.push(brooch);
  } else if (kind === 'miranda') {
    // Mother Miranda ritual feathered cloak & arched obsidian wing blades + chest halo core
    const robePts = [
      new THREE.Vector2(0.14 * scale, 0.92 * scale),
      new THREE.Vector2(0.23 * scale, 0.58 * scale),
      new THREE.Vector2(0.34 * scale, 0.18 * scale),
      new THREE.Vector2(0.40 * scale, 0.02 * scale),
    ];
    const robe = new THREE.LatheGeometry(robePts, 14);
    bodyGeos.push(robe);
    const core = new THREE.OctahedronGeometry(0.095 * scale, 1);
    core.translate(0, 1.15 * scale, 0.16 * scale);
    extraGeos.push(core);
    for (const sx of [-1, 1]) {
      for (let w = 0; w < 3; w++) {
        const wing = new THREE.ConeGeometry(0.09 * scale, (0.95 - w * 0.14) * scale, 5);
        wing.scale(0.32, 1.0, 1.35);
        wing.rotateZ(sx * (-0.52 - w * 0.34));
        wing.rotateX(-0.28);
        wing.translate(sx * (0.42 + w * 0.14) * scale, (1.42 - w * 0.14) * scale, -0.22 * scale);
        armorGeos.push(wing);
      }
    }
  } else if (kind === 'warden') {
    // Quarry Warden Ironjaw: riveted iron boiler-plate cuirass + spiked pauldrons + glowing furnace chest core
    const chestPlate = new THREE.BoxGeometry(0.46 * scale, 0.42 * scale, 0.3 * scale);
    chestPlate.translate(0, 1.16 * scale, 0.02 * scale);
    armorGeos.push(chestPlate);
    for (const sx of [-1, 1]) {
      const pauldron = new THREE.SphereGeometry(0.18 * scale, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
      pauldron.rotateZ(sx * -0.45);
      pauldron.translate(sx * 0.3 * scale, 1.34 * scale, 0.02 * scale);
      armorGeos.push(pauldron);
      const spike = new THREE.ConeGeometry(0.04 * scale, 0.2 * scale, 6);
      spike.rotateZ(sx * -0.45);
      spike.translate(sx * 0.34 * scale, 1.48 * scale, 0.02 * scale);
      armorGeos.push(spike);
    }
    const furnace = new THREE.CylinderGeometry(0.085 * scale, 0.085 * scale, 0.12 * scale, 10);
    furnace.rotateX(Math.PI / 2);
    furnace.translate(0, 1.14 * scale, 0.17 * scale);
    extraGeos.push(furnace);
  } else if (kind === 'leviathan') {
    // Sewer Leviathan: bloated amphibious back shell + serrated dorsal fins + bioluminescent cyst clusters
    const carapace = new THREE.SphereGeometry(0.28 * scale, 12, 10);
    carapace.scale(1.05, 1.35, 0.92);
    carapace.translate(0, 1.16 * scale, -0.08 * scale);
    armorGeos.push(carapace);
    for (let f = 0; f < 4; f++) {
      const fin = new THREE.ConeGeometry(0.065 * scale, (0.34 - f * 0.04) * scale, 4);
      fin.scale(0.32, 1.0, 1.3);
      fin.rotateX(-0.52);
      fin.translate(0, (1.42 - f * 0.16) * scale, (-0.22 - f * 0.03) * scale);
      armorGeos.push(fin);
    }
    for (const [cx, cy, cz, cr] of [
      [-0.14, 1.24, 0.14, 0.07],
      [0.16, 1.18, 0.13, 0.08],
      [0.02, 1.02, 0.17, 0.065],
    ]) {
      const cyst = new THREE.SphereGeometry(cr * scale, 8, 8);
      cyst.translate(cx * scale, cy * scale, cz * scale);
      extraGeos.push(cyst);
    }
  }

  // Sculpted Anatomical Head
  const headMainGeos: THREE.BufferGeometry[] = [];
  const socketGeos: THREE.BufferGeometry[] = [];
  const eyeGeos: THREE.BufferGeometry[] = [];
  const teethGeos: THREE.BufferGeometry[] = [];
  const headExtraGeos: THREE.BufferGeometry[] = [];

  const neck = new THREE.CylinderGeometry(0.052 * scale, 0.076 * scale, 0.15 * scale, 10);
  neck.rotateX(0.32);
  neck.translate(0, -0.065 * scale, -0.025 * scale);
  headMainGeos.push(neck);

  const cranium = new THREE.SphereGeometry(0.108 * scale, 14, 12);
  cranium.scale(0.84, 1.06, 1.05);
  cranium.translate(0, 0.048 * scale, 0);
  headMainGeos.push(cranium);

  const brow = new THREE.CapsuleGeometry(0.024 * scale, 0.084 * scale, 4, 8);
  brow.rotateZ(Math.PI / 2);
  brow.translate(0, 0.068 * scale, 0.088 * scale);
  headMainGeos.push(brow);

  const nose = new THREE.ConeGeometry(0.018 * scale, 0.046 * scale, 5);
  nose.rotateX(Math.PI / 2.2);
  nose.translate(0, 0.022 * scale, 0.108 * scale);
  headMainGeos.push(nose);

  // Slack, slightly crooked undead jawbone
  const jaw = new THREE.SphereGeometry(0.068 * scale, 10, 8);
  jaw.scale(0.76, 0.84, 1.02);
  jaw.rotateZ(kind === 'zombie' || kind === 'crimson' ? 0.08 : 0);
  jaw.translate(0, -0.052 * scale, 0.034 * scale);
  headMainGeos.push(jaw);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.SphereGeometry(0.038 * scale, 8, 8);
    cheek.scale(0.82, 0.9, 1.1);
    cheek.translate(sx * 0.062 * scale, 0.016 * scale, 0.066 * scale);
    headMainGeos.push(cheek);

    const sock = new THREE.SphereGeometry(0.031 * scale, 8, 8);
    sock.translate(sx * 0.042 * scale, 0.038 * scale, 0.086 * scale);
    socketGeos.push(sock);

    const eye = new THREE.SphereGeometry(0.013 * scale, 6, 6);
    eye.translate(sx * 0.042 * scale, 0.038 * scale, 0.101 * scale);
    eyeGeos.push(eye);
  }

  // Dark mouth cavity
  const mouth = new THREE.SphereGeometry(0.036 * scale, 8, 6);
  mouth.scale(1.05, 0.72, 0.85);
  mouth.translate(0, -0.03 * scale, 0.082 * scale);
  socketGeos.push(mouth);

  if (kind === 'crimson' || kind === 'brute' || kind === 'tyrant') {
    for (let t = -2; t <= 2; t++) {
      const fang = new THREE.ConeGeometry(0.008 * scale, 0.022 * scale, 5);
      fang.rotateX(Math.PI);
      fang.translate(t * 0.014 * scale, -0.018 * scale, 0.098 * scale);
      teethGeos.push(fang);
    }
  }

  if (kind === 'executioner') {
    const hoodPts = [
      new THREE.Vector2(0.0, 0.36 * scale),
      new THREE.Vector2(0.05 * scale, 0.27 * scale),
      new THREE.Vector2(0.11 * scale, 0.16 * scale),
      new THREE.Vector2(0.145 * scale, 0.04 * scale),
      new THREE.Vector2(0.165 * scale, -0.08 * scale),
      new THREE.Vector2(0.22 * scale, -0.14 * scale),
    ];
    const hood = new THREE.LatheGeometry(hoodPts, 10);
    hood.translate(0, 0.02 * scale, -0.01 * scale);
    headExtraGeos.push(hood);
  } else if (kind === 'tyrant' || kind === 'ossuary_lord') {
    for (const sx of [-1, 1]) {
      const hornA = new THREE.ConeGeometry(0.038 * scale * 0.72, 0.18 * scale * 0.72, 7);
      hornA.rotateZ(sx * -0.45);
      hornA.rotateX(-0.2);
      hornA.translate(sx * 0.09, 0.18, 0.02);
      headExtraGeos.push(hornA);

      const hornB = new THREE.ConeGeometry(0.022 * scale * 0.72, 0.14 * scale * 0.72, 6);
      hornB.rotateZ(sx * -0.2);
      hornB.rotateX(-0.55);
      hornB.translate(sx * 0.135, 0.27, -0.03);
      headExtraGeos.push(hornB);
    }
  } else if (kind === 'matriarch') {
    const brim = new THREE.TorusGeometry(0.11 * scale, 0.015 * scale, 6, 12);
    brim.rotateX(Math.PI / 2.1);
    brim.translate(0, 0.13 * scale, 0);
    headExtraGeos.push(brim);
    for (let i = -2; i <= 2; i++) {
      const spire = new THREE.ConeGeometry(0.016 * scale, (0.14 - Math.abs(i) * 0.02) * scale, 5);
      spire.translate(i * 0.04 * scale, 0.20 * scale, 0.04 * scale);
      headExtraGeos.push(spire);
    }
  } else if (kind === 'tall_lady') {
    // Iconic wide-brimmed dark gothic sunhat tilted over porcelain face
    const hatCrown = new THREE.CylinderGeometry(0.11 * scale, 0.125 * scale, 0.10 * scale, 14);
    hatCrown.rotateX(0.12);
    hatCrown.translate(0, 0.175 * scale, -0.01 * scale);
    headExtraGeos.push(hatCrown);
    const hatBrim = new THREE.CylinderGeometry(0.36 * scale, 0.38 * scale, 0.018 * scale, 20);
    hatBrim.rotateX(0.14);
    hatBrim.rotateZ(-0.08);
    hatBrim.translate(0, 0.135 * scale, 0.01 * scale);
    headExtraGeos.push(hatBrim);
  } else if (kind === 'miranda') {
    // Mother Miranda six-rayed golden/ritual halo crown & crescent mask horns
    const halo = new THREE.TorusGeometry(0.26 * scale, 0.018 * scale, 6, 18);
    halo.translate(0, 0.12 * scale, -0.08 * scale);
    headExtraGeos.push(halo);
    for (let r = 0; r < 6; r++) {
      const ang = (r * Math.PI * 2) / 6;
      const ray = new THREE.ConeGeometry(0.018 * scale, 0.18 * scale, 5);
      ray.rotateZ(ang - Math.PI / 2);
      ray.translate(Math.cos(ang) * 0.32 * scale, 0.12 * scale + Math.sin(ang) * 0.32 * scale, -0.08 * scale);
      headExtraGeos.push(ray);
    }
  } else if (kind === 'warden') {
    // Riveted Iron Mining Helmet + Cracked Headlamp Cage
    const dome = new THREE.SphereGeometry(0.145 * scale, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
    dome.translate(0, 0.07 * scale, 0);
    headExtraGeos.push(dome);
    const brim = new THREE.CylinderGeometry(0.165 * scale, 0.175 * scale, 0.025 * scale, 12);
    brim.translate(0, 0.068 * scale, 0.015 * scale);
    headExtraGeos.push(brim);
    const lampBox = new THREE.CylinderGeometry(0.036 * scale, 0.04 * scale, 0.06 * scale, 8);
    lampBox.rotateX(Math.PI / 2);
    lampBox.translate(0, 0.125 * scale, 0.125 * scale);
    headExtraGeos.push(lampBox);
  } else if (kind === 'leviathan') {
    // Amphibious Crest Fin & Lower Tusks
    const crest = new THREE.ConeGeometry(0.055 * scale, 0.24 * scale, 4);
    crest.scale(0.32, 1.0, 1.5);
    crest.rotateX(-0.35);
    crest.translate(0, 0.16 * scale, -0.02 * scale);
    headExtraGeos.push(crest);
    for (let t = -2; t <= 2; t++) {
      const fang = new THREE.ConeGeometry(0.011 * scale, 0.036 * scale, 5);
      fang.translate(t * 0.02 * scale, -0.04 * scale, 0.105 * scale);
      teethGeos.push(fang);
    }
  }

  // Sculpted Arms (deltoid shoulder + tattered sleeve + forearm + clawed hand)
  const buildArmGeos = (side: -1 | 1) => {
    const sleeveGeos: THREE.BufferGeometry[] = [];
    const skinGeos: THREE.BufferGeometry[] = [];
    const clawGeos: THREE.BufferGeometry[] = [];

    const shoulder = new THREE.SphereGeometry(0.072 * scale, 8, 6);
    sleeveGeos.push(shoulder);

    const upper = new THREE.CapsuleGeometry(0.054 * scale, 0.18 * scale, 4, 8);
    upper.translate(0, -0.13 * scale, 0);
    sleeveGeos.push(upper);

    const forearm = new THREE.CapsuleGeometry(0.044 * scale, 0.18 * scale, 4, 8);
    forearm.rotateX(-0.18);
    forearm.translate(0, -0.32 * scale, 0.03 * scale);
    skinGeos.push(forearm);

    const palm = new THREE.SphereGeometry(0.044 * scale, 6, 6);
    palm.scale(0.85, 1.15, 0.72);
    palm.translate(0, -0.45 * scale, 0.055 * scale);
    skinGeos.push(palm);

    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.CapsuleGeometry(0.01 * scale, 0.042 * scale, 3, 5);
      finger.rotateX(0.35);
      finger.translate(f * 0.018 * scale, -0.5 * scale, 0.068 * scale);
      clawGeos.push(finger);

      const clawLen = kind === 'tall_lady' ? 0.145 * scale : 0.035 * scale;
      const tip = new THREE.ConeGeometry(0.009 * scale, clawLen, 5);
      tip.rotateX(Math.PI + 0.35);
      tip.translate(f * 0.018 * scale, (-0.52 - (kind === 'tall_lady' ? 0.055 : 0)) * scale, (0.08 + (kind === 'tall_lady' ? 0.03 : 0)) * scale);
      clawGeos.push(tip);
    }

    const thumb = new THREE.CapsuleGeometry(0.011 * scale, 0.032 * scale, 3, 5);
    thumb.rotateZ(side * 0.7);
    thumb.translate(-side * 0.032 * scale, -0.47 * scale, 0.072 * scale);
    clawGeos.push(thumb);

    return {
      sleeve: mergeGeoList(sleeveGeos),
      skin: mergeGeoList(skinGeos),
      claw: mergeGeoList(clawGeos),
    };
  };

  const leftA = buildArmGeos(-1);
  const rightA = buildArmGeos(1);

  // Giant forged butcher axe for Executioner
  let axeIron: THREE.BufferGeometry | undefined;
  let axeBlood: THREE.BufferGeometry | undefined;
  if (kind === 'executioner') {
    const axeIronGeos: THREE.BufferGeometry[] = [];
    const haft = new THREE.CylinderGeometry(0.032, 0.036, 1.48, 8);
    haft.rotateX(Math.PI / 2.4);
    haft.translate(0, -0.52, 0.35);
    axeIronGeos.push(haft);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.14);
    bladeShape.lineTo(0.28, -0.26);
    bladeShape.quadraticCurveTo(0.38, 0, 0.28, 0.26);
    bladeShape.lineTo(0, 0.14);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    bladeGeo.rotateY(Math.PI / 2);
    bladeGeo.translate(-0.02, -0.78, 0.85);
    axeIronGeos.push(bladeGeo);
    axeIron = mergeGeoList(axeIronGeos, true);

    const edgeShape = new THREE.Shape();
    edgeShape.moveTo(0.24, -0.24);
    edgeShape.lineTo(0.31, -0.27);
    edgeShape.quadraticCurveTo(0.41, 0, 0.31, 0.27);
    edgeShape.lineTo(0.24, 0.24);
    edgeShape.quadraticCurveTo(0.32, 0, 0.24, -0.24);
    const edgeGeo = new THREE.ExtrudeGeometry(edgeShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1,
    });
    edgeGeo.rotateY(Math.PI / 2);
    edgeGeo.translate(-0.022, -0.78, 0.85);
    axeBlood = edgeGeo;
  } else if (kind === 'warden') {
    // Heavy Industrial Quarry Pick-Maul
    const ironGeos: THREE.BufferGeometry[] = [];
    const haft = new THREE.CylinderGeometry(0.034, 0.038, 1.54, 8);
    haft.rotateX(Math.PI / 2.35);
    haft.translate(0, -0.52, 0.36);
    ironGeos.push(haft);
    const maulHead = new THREE.BoxGeometry(0.14, 0.18, 0.44);
    maulHead.translate(0, -0.78, 0.88);
    ironGeos.push(maulHead);
    const pickSpike = new THREE.ConeGeometry(0.055, 0.32, 6);
    pickSpike.rotateX(Math.PI / 2);
    pickSpike.translate(0, -0.78, 1.18);
    ironGeos.push(pickSpike);
    axeIron = mergeGeoList(ironGeos, true);
    const tipBlood = new THREE.ConeGeometry(0.046, 0.18, 6);
    tipBlood.rotateX(Math.PI / 2);
    tipBlood.translate(0, -0.78, 1.24);
    axeBlood = tipBlood;
  }

  // Sculpted Legs (thigh + knee + calf + boot)
  const buildLegGeos = () => {
    const pantsGeos: THREE.BufferGeometry[] = [];
    const thigh = new THREE.CapsuleGeometry(0.08 * scale, 0.24 * scale, 4, 8);
    thigh.translate(0, -0.2 * scale, 0);
    pantsGeos.push(thigh);

    const knee = new THREE.SphereGeometry(0.068 * scale, 6, 6);
    knee.translate(0, -0.37 * scale, 0.015 * scale);
    pantsGeos.push(knee);

    const calf = new THREE.CapsuleGeometry(0.062 * scale, 0.24 * scale, 4, 8);
    calf.translate(0, -0.54 * scale, -0.01 * scale);
    pantsGeos.push(calf);

    const bootGeos: THREE.BufferGeometry[] = [];
    const ankle = new THREE.CylinderGeometry(0.056 * scale, 0.062 * scale, 0.1 * scale, 8);
    ankle.translate(0, -0.7 * scale, 0);
    bootGeos.push(ankle);

    const foot = new THREE.CapsuleGeometry(0.058 * scale, 0.13 * scale, 4, 8);
    foot.rotateX(Math.PI / 2);
    foot.scale(1.0, 0.72, 1.0);
    foot.translate(0, -0.755 * scale, 0.055 * scale);
    bootGeos.push(foot);

    return { pants: mergeGeoList(pantsGeos), boot: mergeGeoList(bootGeos) };
  };

  const legL = buildLegGeos();
  const legR = buildLegGeos();

  const torsoMerged = mergeGeoList(bodyGeos);
  const headMerged = mergeGeoList(headMainGeos);
  const isElegantBoss = kind === 'tall_lady' || kind === 'miranda' || kind === 'matriarch';
  if (!isElegantBoss) {
    roughenOrganicGeo(torsoMerged, 0.014 * scale, 11);
    roughenOrganicGeo(headMerged, 0.0055 * scale, 23);
    roughenOrganicGeo(leftA.sleeve, 0.008 * scale, 31);
    roughenOrganicGeo(rightA.sleeve, 0.008 * scale, 47);
  }

  const set: ZombieGeoSet = {
    isCrawler: false,
    torsoBody: torsoMerged,
    torsoBlood: mergeGeoList(bloodGeos),
    torsoExtra: extraGeos.length ? mergeGeoList(extraGeos) : undefined,
    torsoArmor: armorGeos.length ? mergeGeoList(armorGeos) : undefined,
    headMain: headMerged,
    headSocket: mergeGeoList(socketGeos),
    headEyes: mergeGeoList(eyeGeos),
    headTeeth: teethGeos.length ? mergeGeoList(teethGeos) : undefined,
    headExtra: headExtraGeos.length ? mergeGeoList(headExtraGeos) : undefined,
    leftArmSleeve: leftA.sleeve,
    leftArmSkin: leftA.skin,
    leftArmClaw: leftA.claw,
    rightArmSleeve: rightA.sleeve,
    rightArmSkin: rightA.skin,
    rightArmClaw: rightA.claw,
    axeIron,
    axeBlood,
    leftLegPants: legL.pants,
    leftLegBoot: legL.boot,
    rightLegPants: legR.pants,
    rightLegBoot: legR.boot,
  };
  _zombieGeoCache.set(kind, set);
  return set;
}

export function createZombieModel(
  kind: MonsterKind,
  shadowTex: THREE.CanvasTexture
): ZombieRig {
  const isBossLike =
    kind === 'brute' ||
    kind === 'executioner' ||
    kind === 'tyrant' ||
    kind === 'ossuary_lord' ||
    kind === 'matriarch' ||
    kind === 'tall_lady' ||
    kind === 'miranda' ||
    kind === 'warden' ||
    kind === 'leviathan';
  const scale =
    kind === 'tall_lady'
      ? 1.66
      : kind === 'miranda'
        ? 1.46
        : kind === 'tyrant'
          ? 1.52
          : kind === 'ossuary_lord' || kind === 'leviathan'
            ? 1.48
            : kind === 'warden'
              ? 1.44
              : kind === 'executioner'
                ? 1.42
                : kind === 'matriarch'
                  ? 1.34
                  : kind === 'brute'
                    ? 1.32
                    : kind === 'crimson'
                      ? 1.05
                      : kind === 'spitter'
                        ? 1.04
                        : 1.0;

  const group = new THREE.Group();
  group.add(createContactShadow(shadowTex, (kind === 'crawler' ? 0.65 : 0.55) * scale));

  const coatHex =
    kind === 'tall_lady'
      ? 0xd6cfc2
      : kind === 'miranda'
        ? 0x161218
        : kind === 'warden'
          ? 0x2a241e
          : kind === 'leviathan'
            ? 0x162b2b
            : kind === 'tyrant'
              ? 0x1b2420
              : kind === 'ossuary_lord'
                ? 0x26211c
                : kind === 'matriarch'
                  ? 0x450a14
                  : kind === 'executioner'
                    ? 0x261214
                    : kind === 'brute'
                      ? 0x222926
                      : kind === 'spitter'
                        ? 0x213626
                        : kind === 'crimson'
                          ? 0x5c191b
                          : kind === 'crawler'
                            ? 0x3b2a26
                            : 0x383d33;
  const skinHex =
    kind === 'tall_lady'
      ? 0xd9d2cc
      : kind === 'miranda'
        ? 0xc4b8a6
        : kind === 'warden'
          ? 0x6b5a50
          : kind === 'leviathan'
            ? 0x3e6261
            : kind === 'tyrant'
              ? 0x4b5c50
              : kind === 'ossuary_lord'
                ? 0x8f8572
                : kind === 'matriarch'
                  ? 0xb5a8a3
                  : kind === 'executioner'
                    ? 0x564642
                    : kind === 'spitter'
                      ? 0x4b704e
                      : kind === 'brute'
                        ? 0x5c6b5f
                        : kind === 'crimson'
                          ? 0x7b4949
                          : 0x677363;
  const eyeHex =
    kind === 'tall_lady'
      ? 0xfbbf24
      : kind === 'miranda'
        ? 0xfef08a
        : kind === 'warden'
          ? 0xfb923c
          : kind === 'leviathan'
            ? 0x22d3ee
            : kind === 'tyrant'
              ? 0xf97316
              : kind === 'ossuary_lord'
                ? 0xf59e0b
                : kind === 'matriarch'
                  ? 0xe11d48
                  : kind === 'executioner'
                    ? 0xef4444
                    : kind === 'spitter' || kind === 'brute'
                      ? 0x4cff8f
                      : kind === 'crawler'
                        ? 0xfacc15
                        : kind === 'crimson'
                          ? 0xff3b3b
                          : 0xd9e8b8;

  const bodyMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.08 });
  const skinMat = getSharedMat(`z_skin_${kind}`, () =>
    new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.90, metalness: 0.0, envMapIntensity: 0.08 })
  );
  const pantsMat = getSharedMat('z_pants', () =>
    new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.08 })
  );
  const bootMat = getSharedMat('z_boot', () =>
    new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.90, metalness: 0.02, envMapIntensity: 0.08 })
  );
  const bloodMat = getSharedMat('z_blood', () =>
    new THREE.MeshStandardMaterial({ color: 0x5c0a0c, roughness: 0.68, metalness: 0.0, envMapIntensity: 0.08 })
  );
  const socketMat = getSharedMat('z_socket', () =>
    new THREE.MeshStandardMaterial({ color: 0x120809, roughness: 0.98, metalness: 0 })
  );
  const teethMat = getSharedMat('z_teeth', () =>
    new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.74, metalness: 0.0 })
  );
  const ironMat = getSharedMat('z_iron', () =>
    new THREE.MeshStandardMaterial({ color: 0x3b4450, roughness: 0.72, metalness: 0.35, envMapIntensity: 0.14 })
  );
  const eyeMat = isBossLike
    ? new THREE.MeshStandardMaterial({
        color: eyeHex,
        emissive: eyeHex,
        emissiveIntensity: 0.45,
        roughness: 0.42,
        metalness: 0.0,
      })
    : getSharedMat(`z_eye_real_${eyeHex}`, () =>
        new THREE.MeshStandardMaterial({
          color: eyeHex,
          emissive: eyeHex,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          metalness: 0.0,
        })
      );

  const geoSet = getZombieGeoSet(kind);

  // Torso meshes
  group.add(new THREE.Mesh(geoSet.torsoBody, bodyMat));
  if (kind !== 'tall_lady') {
    group.add(new THREE.Mesh(geoSet.torsoBlood, bloodMat));
  }
  if (geoSet.torsoExtra) {
    const extraMat =
      kind === 'spitter'
        ? getSharedMat('z_toxic', () =>
            new THREE.MeshStandardMaterial({
              color: 0x3b8f55,
              emissive: 0x14532d,
              emissiveIntensity: 0.62,
              roughness: 0.35,
            })
          )
        : kind === 'leviathan'
          ? getSharedMat('z_lev_cyst', () =>
              new THREE.MeshStandardMaterial({
                color: 0x06b6d4,
                emissive: 0x0891b2,
                emissiveIntensity: 0.75,
                roughness: 0.32,
              })
            )
          : getSharedMat(`z_bio_${kind === 'tyrant' || kind === 'warden' ? 0xf97316 : kind === 'miranda' || kind === 'tall_lady' ? 0xf59e0b : 0x2cff8a}`, () => {
              const c = kind === 'tyrant' || kind === 'warden' ? 0xea580c : kind === 'miranda' || kind === 'tall_lady' ? 0xd97706 : 0x22c55e;
              return new THREE.MeshStandardMaterial({
                color: c,
                emissive: c,
                emissiveIntensity: 0.62,
                roughness: 0.36,
              });
            });
    group.add(new THREE.Mesh(geoSet.torsoExtra, extraMat));
  }
  if (geoSet.torsoArmor) {
    const armorMat =
      kind === 'tall_lady'
        ? getSharedMat('z_tall_corset', () => new THREE.MeshStandardMaterial({ color: 0x141214, roughness: 0.72, metalness: 0.12 }))
        : kind === 'miranda'
          ? getSharedMat('z_miranda_wings', () => new THREE.MeshStandardMaterial({ color: 0x100d13, roughness: 0.55, metalness: 0.25 }))
          : ironMat;
    group.add(new THREE.Mesh(geoSet.torsoArmor, armorMat));
  }

  // Head group
  const head = new THREE.Group();
  if (geoSet.isCrawler) {
    head.position.set(0, 0.3, 0.44);
  } else {
    head.position.set(0, 1.46 * scale, 0.08 * scale);
  }
  head.add(new THREE.Mesh(geoSet.headMain, kind === 'executioner' ? bloodMat : skinMat));
  head.add(new THREE.Mesh(geoSet.headSocket, socketMat));
  head.add(new THREE.Mesh(geoSet.headEyes, eyeMat));
  if (geoSet.headTeeth) head.add(new THREE.Mesh(geoSet.headTeeth, teethMat));
  if (geoSet.headExtra) {
    const hMat =
      kind === 'executioner'
        ? getSharedMat('z_exec_hood', () =>
            new THREE.MeshStandardMaterial({ color: 0x3b0b0e, roughness: 0.85, side: THREE.DoubleSide })
          )
        : kind === 'tall_lady'
          ? getSharedMat('z_tall_hat', () =>
              new THREE.MeshStandardMaterial({ color: 0x141316, roughness: 0.82 })
            )
          : kind === 'miranda'
            ? getSharedMat('z_miranda_halo', () =>
                new THREE.MeshStandardMaterial({ color: 0xc2983b, emissive: 0x78350f, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.72 })
              )
            : ironMat;
    head.add(new THREE.Mesh(geoSet.headExtra, hMat));
  }
  group.add(head);

  if (geoSet.isCrawler) {
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.26, 0.24, 0.24);
    leftArm.add(new THREE.Mesh(geoSet.leftArmSkin, skinMat), new THREE.Mesh(geoSet.leftArmClaw, bloodMat));

    const rightArm = new THREE.Group();
    rightArm.position.set(0.26, 0.24, 0.24);
    rightArm.add(new THREE.Mesh(geoSet.rightArmSkin, skinMat), new THREE.Mesh(geoSet.rightArmClaw, bloodMat));

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 0.2, -0.32);
    leftLeg.add(new THREE.Mesh(geoSet.leftLegPants, skinMat), new THREE.Mesh(geoSet.leftLegBoot, bloodMat));

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.22, 0.2, -0.32);
    rightLeg.add(new THREE.Mesh(geoSet.rightLegPants, skinMat), new THREE.Mesh(geoSet.rightLegBoot, bloodMat));

    group.add(leftArm, rightArm, leftLeg, rightLeg);
    return { group, leftLeg, rightLeg, leftArm, rightArm, head, bodyMat };
  }

  // Upright Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14 * scale, 0.8 * scale, 0);
  leftLeg.add(new THREE.Mesh(geoSet.leftLegPants, pantsMat), new THREE.Mesh(geoSet.leftLegBoot, bootMat));

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14 * scale, 0.8 * scale, 0);
  rightLeg.add(new THREE.Mesh(geoSet.rightLegPants, pantsMat), new THREE.Mesh(geoSet.rightLegBoot, bootMat));
  group.add(leftLeg, rightLeg);

  // Upright Arms
  const clawMat =
    kind === 'tall_lady'
      ? getSharedMat('z_tall_claws', () =>
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.82 })
        )
      : bloodMat;
  const armOffset = (isBossLike ? 0.36 : 0.28) * scale;
  const leftArm = new THREE.Group();
  leftArm.position.set(-armOffset, 1.3 * scale, 0.04 * scale);
  leftArm.rotation.x = -Math.PI / 2.3;
  leftArm.add(
    new THREE.Mesh(geoSet.leftArmSleeve, bodyMat),
    new THREE.Mesh(geoSet.leftArmSkin, skinMat),
    new THREE.Mesh(geoSet.leftArmClaw, clawMat)
  );

  const rightArm = new THREE.Group();
  rightArm.position.set(armOffset, 1.3 * scale, 0.04 * scale);
  rightArm.rotation.x = -Math.PI / 2.3;
  rightArm.add(
    new THREE.Mesh(geoSet.rightArmSleeve, bodyMat),
    new THREE.Mesh(geoSet.rightArmSkin, skinMat),
    new THREE.Mesh(geoSet.rightArmClaw, clawMat)
  );
  if (geoSet.axeIron && geoSet.axeBlood) {
    rightArm.add(new THREE.Mesh(geoSet.axeIron, ironMat), new THREE.Mesh(geoSet.axeBlood, bloodMat));
  }

  group.add(leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm, head, bodyMat, eyeMat };
}

export function createDoorAssembly(door: DoorDef, unlocked: boolean): DoorRig {
  const group = new THREE.Group();
  group.position.set(door.x, door.y, door.z);
  if (door.axis === 'z') {
    group.rotation.y = Math.PI / 2;
  }

  const isSteel = Boolean(
    door.isExitGate ||
      door.requiresPower ||
      door.lockedByPuzzle ||
      door.floor === 'B1' ||
      door.floor === '3F' ||
      door.floor === '4F' ||
      door.floor === '5F' ||
      door.roomB === 'armory_shed'
  );
  const styleKey = isSteel ? 'steel' : 'wood';
  const frameMat = getSharedMat(`door_frame_${styleKey}`, () =>
    new THREE.MeshStandardMaterial({
      color: isSteel ? 0x26323a : 0x2c1b12,
      roughness: isSteel ? 0.78 : 0.90,
      metalness: isSteel ? 0.24 : 0.0,
      envMapIntensity: 0.1,
    })
  );
  const leafMat = getSharedMat(`door_leaf_${styleKey}`, () =>
    new THREE.MeshStandardMaterial({
      color: isSteel ? 0x334450 : 0x472818,
      roughness: isSteel ? 0.76 : 0.88,
      metalness: isSteel ? 0.22 : 0.0,
      envMapIntensity: 0.1,
    })
  );
  const brassMat = getSharedMat('door_brass', () =>
    new THREE.MeshStandardMaterial({
      color: 0xa6803b,
      roughness: 0.62,
      metalness: 0.45,
      envMapIntensity: 0.18,
    })
  );

  const w = door.width;
  const h = 2.8;
  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.48), frameMat);
  leftJamb.position.set(-w / 2 + 0.06, h / 2, 0);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.48), frameMat);
  rightJamb.position.set(w / 2 - 0.06, h / 2, 0);
  const header = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.22, 0.52), frameMat);
  header.position.set(0, h, 0);
  group.add(leftJamb, rightJamb, header);

  const pivot = new THREE.Group();
  pivot.position.set(-w / 2 + 0.15, 0, 0);
  const leafW = w - 0.3;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, h - 0.1, 0.14), leafMat);
  leaf.position.set(leafW / 2, (h - 0.1) / 2, 0);
  leaf.receiveShadow = true;
  pivot.add(leaf);

  const trimMat = getSharedMat(`door_trim_${styleKey}`, () =>
    new THREE.MeshStandardMaterial({
      color: isSteel ? 0x1f2a33 : 0x2a160c,
      roughness: isSteel ? 0.68 : 0.84,
      metalness: isSteel ? 0.4 : 0.04,
      envMapIntensity: 0.22,
    })
  );
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.68, 0.75, 0.16), trimMat);
  topPanel.position.set(leafW / 2, 1.98, 0);
  const botPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.68, 0.65, 0.16), trimMat);
  botPanel.position.set(leafW / 2, 0.62, 0);
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.165), brassMat);
  lockPlate.position.set(leafW - 0.2, 1.06, 0);
  pivot.add(topPanel, botPanel, lockPlate);

  // Realistic low-profile rotating lever handle on front and back + brass unlock key
  const handlePivot = new THREE.Group();
  handlePivot.position.set(leafW - 0.19, 1.06, 0);
  const leverGeo = new THREE.BoxGeometry(0.11, 0.022, 0.028);
  const handleFront = new THREE.Mesh(leverGeo, brassMat);
  handleFront.position.set(-0.045, 0, 0.095);
  const handleBack = new THREE.Mesh(leverGeo, brassMat);
  handleBack.position.set(-0.045, 0, -0.095);
  handlePivot.add(handleFront, handleBack);
  pivot.add(handlePivot);

  const unlockKeyGroup = new THREE.Group();
  unlockKeyGroup.position.set(leafW - 0.2, 0.99, 0.115);
  const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 6, 12), brassMat);
  keyBow.position.z = 0.055;
  const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.075, 8), brassMat);
  keyShaft.rotation.x = Math.PI / 2;
  keyShaft.position.z = 0.015;
  const keyTooth = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.014, 0.016), brassMat);
  keyTooth.position.set(0, -0.008, -0.015);
  unlockKeyGroup.add(keyBow, keyShaft, keyTooth);
  unlockKeyGroup.visible = false;
  pivot.add(unlockKeyGroup);

  const gemColor = door.isExitGate ? (unlocked ? 0x22c55e : 0xef4444) : unlocked ? 0x3b82f6 : 0xef4444;
  const statusGemMat = getSharedMat(`door_gem_${gemColor}`, () =>
    new THREE.MeshStandardMaterial({
      color: gemColor,
      emissive: gemColor,
      emissiveIntensity: 1.0,
      roughness: 0.4,
    })
  );

  group.add(pivot);

  return {
    group,
    pivot,
    handlePivot,
    unlockKeyGroup,
    statusGemMat,
    currentAngle: 0,
    targetAngle: 0,
    handleTurnTimer: 0,
    unlockKeyTimer: 0,
  };
}

/**
 * Subtle Resident Evil pickup meshes — NO giant bright floor rings spoiling items from across rooms.
 */
export function createItemPickupModel(item: ItemDef): THREE.Group {
  const group = new THREE.Group();

  const glintColor =
    item.type === 'key' || item.type === 'lei'
      ? 0xd97706
      : item.type === 'weapon'
        ? 0x38bdf8
        : item.type === 'grenade' || item.type === 'molotov' || item.type === 'shotgun_ammo' || item.type === 'revolver_ammo' || item.type === 'sniper_ammo'
          ? 0xef4444
          : item.type === 'green_herb' || item.type === 'first_aid'
            ? 0x16a34a
            : item.type === 'ammo'
              ? 0x0284c7
              : 0x94a3b8;

  if (item.type !== 'note') {
    const glintMat = getSharedMat(`glint_${glintColor}`, () =>
      new THREE.MeshBasicMaterial({ color: glintColor, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), glintMat);
    glint.rotation.x = -Math.PI / 2;
    glint.position.y = 0.015;
    group.add(glint);
  }

  const spinner = new THREE.Group();
  spinner.position.y = item.type === 'note' ? 0.014 : item.tableHeight != null ? 0.12 : 0.22;
  spinner.name = 'spinner';

  if (item.type === 'weapon') {
    const steelMat = getSharedMat('item_w_steel', () => new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.72, envMapIntensity: 0.35 }));
    const darkMat = getSharedMat('item_w_dark', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.45, envMapIntensity: 0.3 }));
    const woodMat = getSharedMat('item_w_wood', () => new THREE.MeshStandardMaterial({ color: 0x5c2e14, roughness: 0.78 }));
    if (item.weaponId === 'knife') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 10), darkMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.x = -0.09;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.068, 0.026), steelMat);
      guard.position.x = -0.015;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.24, 4), steelMat);
      blade.rotation.z = -Math.PI / 2;
      blade.scale.set(0.35, 1, 1);
      blade.position.x = 0.11;
      spinner.add(handle, guard, blade);
    } else if (item.weaponId === 'shotgun') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.068, 0.042), woodMat);
      stock.position.set(-0.2, -0.01, 0);
      stock.rotation.z = 0.12;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.16, 4, 8), darkMat);
      body.rotation.z = Math.PI / 2;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.48, 10), steelMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.22, 0.02, 0);
      spinner.add(stock, body, barrel);
    } else if (item.weaponId === 'revolver') {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.12, 8), woodMat);
      grip.position.set(-0.08, -0.045, 0);
      grip.rotation.z = 0.35;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.065, 10), steelMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(0.0, 0.025, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.24, 8), steelMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.14, 0.035, 0);
      spinner.add(grip, cyl, barrel);
    } else if (item.weaponId === 'sniper') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.042), woodMat);
      stock.position.set(-0.14, -0.01, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.017, 0.64, 10), steelMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.24, 0.025, 0);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 10), darkMat);
      scope.rotation.z = Math.PI / 2;
      scope.position.set(0.02, 0.072, 0);
      spinner.add(stock, barrel, scope);
    } else {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.11, 0.034), darkMat);
      grip.position.set(-0.06, -0.04, 0);
      grip.rotation.z = 0.25;
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.046, 0.036), steelMat);
      slide.position.set(0.02, 0.03, 0);
      spinner.add(grip, slide);
    }
  } else if (
    item.type === 'shotgun_ammo' ||
    item.type === 'revolver_ammo' ||
    item.type === 'sniper_ammo' ||
    item.type === 'ammo'
  ) {
    const color =
      item.type === 'shotgun_ammo'
        ? 0x7f1d1d
        : item.type === 'revolver_ammo'
          ? 0x713f12
          : item.type === 'sniper_ammo'
            ? 0x1e3a2f
            : 0x1e3a5f;
    const boxMat = getSharedMat(`item_ammo_box_${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.68, metalness: 0.18 }));
    const brassMat = getSharedMat('item_ammo_brass', () => new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.65 }));
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.14), boxMat);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.216, 0.028, 0.146), brassMat);
    stripe.position.y = 0.022;
    spinner.add(box, stripe);
  } else if (item.type === 'lei') {
    const sackMat = getSharedMat('item_lei_sack', () => new THREE.MeshStandardMaterial({ color: 0x4b2f1a, roughness: 0.88 }));
    const coinMat = getSharedMat('item_lei_coin', () => new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.78 }));
    const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), sackMat);
    pouch.scale.set(1.0, 1.15, 0.9);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 10), coinMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.y = 0.075;
    const coinA = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10), coinMat);
    coinA.position.set(0.075, -0.055, 0.045);
    spinner.add(pouch, tie, coinA);
  } else if (item.type === 'grenade') {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 8),
      getSharedMat('item_frag_body', () => new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.65, metalness: 0.35 }))
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.03, 0.042, 8),
      getSharedMat('item_frag_cap', () => new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.7 }))
    );
    cap.position.y = 0.095;
    spinner.add(body, cap);
  } else if (item.type === 'molotov') {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.058, 0.19, 10),
      getSharedMat('item_mol_bottle', () => new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, transparent: true, opacity: 0.9 }))
    );
    const rag = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.022, 0.075, 8),
      getSharedMat('item_mol_rag', () => new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.92 }))
    );
    rag.position.y = 0.125;
    spinner.add(bottle, rag);
  } else if (item.type === 'key') {
    const isCard = item.keyId === 'tower_passcard' || item.keyId === 'vault_keycard';
    const isFuse = item.keyId === 'power_fuse';
    if (isFuse) {
      const capMat = getSharedMat('item_fuse_cap', () => new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4, metalness: 0.72 }));
      const glassMat = getSharedMat('item_fuse_glass', () => new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.65,
        roughness: 0.3,
      }));
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 10), glassMat);
      body.rotation.z = Math.PI / 2;
      const capA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 10), capMat);
      capA.rotation.z = Math.PI / 2;
      capA.position.x = -0.14;
      const capB = capA.clone();
      capB.position.x = 0.14;
      spinner.add(body, capA, capB);
    } else if (
      item.keyId === 'tower_passcard' ||
      item.keyId === 'vault_keycard' ||
      item.keyId === 'dam_keycard' ||
      item.keyId === 'metro_pass' ||
      item.keyId === 'ubcs_override' ||
      item.keyId === 'nest_level1' ||
      item.keyId === 'nest_omega_key' ||
      item.keyId === 'master_evac_cipher'
    ) {
      const cardMat = getSharedMat('item_card', () => new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.25,
        roughness: 0.4,
        metalness: 0.4,
      }));
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.02), cardMat);
      const stripeHex =
        item.keyId === 'vault_keycard' || item.keyId === 'master_evac_cipher'
          ? 0xf59e0b
          : item.keyId === 'nest_omega_key' || item.keyId === 'ubcs_override'
            ? 0xef4444
            : item.keyId === 'nest_level1' || item.keyId === 'metro_pass'
              ? 0x10b981
              : 0x38bdf8;
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.285, 0.04, 0.024),
        getSharedMat(`item_card_stripe_${item.keyId}`, () => new THREE.MeshStandardMaterial({
          color: stripeHex,
          emissive: stripeHex,
          emissiveIntensity: 0.55,
        }))
      );
      stripe.position.y = 0.035;
      spinner.add(card, stripe);
    } else {
      const keyHex =
        item.keyId === 'crest_key' || item.keyId === 'castle_sigil' || item.keyId === 'monastery_crest'
          ? 0xb91c1c
          : item.keyId === 'garden_key' || item.keyId === 'catacomb_key'
            ? 0x15803d
            : item.keyId === 'shed_key' || item.keyId === 'castle_key' || item.keyId === 'clocktower_gear'
              ? 0xeab308
              : item.keyId === 'rooftop_key' || item.keyId === 'spire_key' || item.keyId === 'lighthouse_key' || item.keyId === 'cable_car_token'
                ? 0x38bdf8
                : item.keyId === 'carnival_ticket'
                  ? 0xc026d3
                  : 0xd97706;
      const keyMat = getSharedMat(`item_key_${keyHex}`, () => new THREE.MeshStandardMaterial({
        color: keyHex,
        emissive: keyHex,
        emissiveIntensity: 0.22,
        roughness: 0.36,
        metalness: 0.72,
      }));
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12), keyMat);
      bow.position.y = 0.09;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8), keyMat);
      shaft.position.y = -0.05;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 0.02), keyMat);
      tooth.position.set(0.035, -0.12, 0);
      spinner.add(bow, shaft, tooth);
    }
  } else if (item.type === 'green_herb') {
    const potMat = getSharedMat('item_herb_pot', () => new THREE.MeshStandardMaterial({ color: 0x5c321d, roughness: 0.88 }));
    const leafMat = getSharedMat('item_herb_leaf', () => new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x14532d,
      emissiveIntensity: 0.22,
      roughness: 0.65,
    }));
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.13, 10), potMat);
    pot.position.y = -0.065;
    spinner.add(pot);
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.19, 6), leafMat);
      leaf.rotation.z = 0.45;
      leaf.rotation.y = (i * Math.PI * 2) / 4;
      leaf.position.set(Math.cos((i * Math.PI * 2) / 4) * 0.04, 0.06, Math.sin((i * Math.PI * 2) / 4) * 0.04);
      spinner.add(leaf);
    }
  } else if (item.type === 'first_aid') {
    const canMat = getSharedMat('item_aid_can', () => new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.45 }));
    const bandMat = getSharedMat('item_aid_band', () => new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x14532d, emissiveIntensity: 0.3 }));
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.23, 12), canMat);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.095, 12), bandMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.058, 0.055, 12), bandMat);
    cap.position.y = 0.145;
    spinner.add(body, band, cap);
  } else {
    // Realistic note / folded parchment dossier lying flat on the table surface
    const paperMat = getSharedMat('item_note_paper', () => new THREE.MeshStandardMaterial({
      color: 0xe7dec8,
      emissive: 0x3b3526,
      emissiveIntensity: 0.16,
      roughness: 0.9,
    }));
    const inkMat = getSharedMat('item_note_ink', () => new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.95 }));
    const sealMat = getSharedMat('item_note_seal', () => new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.52 }));
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.31), paperMat);
    sheet.rotation.y = 0.18;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.01, 10), sealMat);
    seal.position.set(0.055, 0.009, 0.09);
    const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.003, 0.012), inkMat);
    line1.position.set(0, 0.008, -0.06);
    line1.rotation.y = 0.18;
    const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.003, 0.012), inkMat);
    line2.position.set(-0.01, 0.008, 0);
    line2.rotation.y = 0.18;
    spinner.add(sheet, seal, line1, line2);
  }

  group.add(spinner);
  return group;
}

function buildTurnedWoodLeg(height: number, maxR: number, mat: THREE.Material): THREE.Mesh {
  const pts = [
    new THREE.Vector2(maxR * 0.65, 0),
    new THREE.Vector2(maxR * 0.85, height * 0.12),
    new THREE.Vector2(maxR * 0.45, height * 0.25),
    new THREE.Vector2(maxR * 0.72, height * 0.52),
    new THREE.Vector2(maxR * 0.55, height * 0.76),
    new THREE.Vector2(maxR * 0.92, height * 0.9),
    new THREE.Vector2(maxR * 0.85, height),
  ];
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 10), mat);
}

export function createPropModel(
  prop: PropDef,
  textures: ProceduralTextureSet,
  _isSoftwareGl: boolean,
  paintingIdx = 0
): THREE.Group {
  const g = new THREE.Group();
  const darkWood = getSharedMat(`prop_oakWood_${textures.oakWood.uuid}`, () =>
    new THREE.MeshStandardMaterial({
      map: textures.oakWood,
      normalMap: textures.oakWoodNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.oakWoodRough,
      roughness: 0.90,
      metalness: 0.0,
      envMapIntensity: 0.08,
    })
  );
  const trimWood = getSharedMat('prop_trimWood', () => new THREE.MeshStandardMaterial({ color: 0x26150b, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.08 }));
  const marbleMat = getSharedMat('prop_marble', () => new THREE.MeshStandardMaterial({ color: 0x706d65, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.09 }));
  const graniteMat = getSharedMat('prop_granite', () => new THREE.MeshStandardMaterial({ color: 0x373c42, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.08 }));
  const steelMat = getSharedMat('prop_steel', () => new THREE.MeshStandardMaterial({ color: 0x2d3742, roughness: 0.76, metalness: 0.28, envMapIntensity: 0.14 }));
  const brassMat = getSharedMat('prop_brass', () => new THREE.MeshStandardMaterial({ color: 0x9e7a36, roughness: 0.62, metalness: 0.45, envMapIntensity: 0.16 }));

  if (prop.kind === 'pillar') {
    const pillarH = prop.collider?.height ?? 4.2;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.36, 8), marbleMat);
    plinth.position.y = 0.18;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.35, pillarH - 0.68, 14), marbleMat);
    shaft.position.y = 0.36 + (pillarH - 0.68) / 2;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 6, 14), marbleMat);
    torus.rotation.x = Math.PI / 2;
    torus.position.y = 0.38;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.34, 8), marbleMat);
    cap.position.y = pillarH - 0.17;
    g.add(plinth, torus, shaft, cap);
  } else if (prop.kind === 'staircase') {
    const runnerMat = getSharedMat('prop_stair_runner', () => new THREE.MeshStandardMaterial({ color: 0x5c1116, roughness: 0.92 }));
    const steps = 14;
    const startZ = 2.3;
    const endZ = -2.3;
    const stepD = (startZ - endZ) / steps;
    const stepH = 4.4 / steps;
    for (let i = 0; i < steps; i++) {
      const h = (i + 1) * stepH;
      const sz = startZ - (i + 0.5) * stepD;
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.8, h, stepD + 0.02), darkWood);
      step.position.set(0, h / 2, sz);
      step.receiveShadow = true;
      g.add(step);
      const rug = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, stepD + 0.03), runnerMat);
      rug.position.set(0, h + 0.01, sz);
      g.add(rug);
    }
    for (const bx of [-1.45, 1.45]) {
      const postBot = buildTurnedWoodLeg(1.2, 0.11, trimWood);
      postBot.position.set(bx, 0, startZ);
      const postTop = buildTurnedWoodLeg(1.2, 0.11, trimWood);
      postTop.position.set(bx, 4.4, endZ);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.45, 8), trimWood);
      rail.rotation.x = Math.PI / 2 + Math.atan2(4.4, startZ - endZ);
      rail.position.set(bx, 2.2 + 0.95, 0);
      g.add(postBot, postTop, rail);
    }
  } else if (prop.kind === 'cottage_staircase') {
    const steps = 14;
    const startZ = -3.0;
    const endZ = 3.0;
    const stepD = (endZ - startZ) / steps;
    const stepH = 3.8 / steps;
    for (let i = 0; i < steps; i++) {
      const h = (i + 1) * stepH;
      const sz = startZ + (i + 0.5) * stepD;
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, stepH + 0.04, stepD + 0.04), darkWood);
      step.position.set(0, h - stepH / 2, sz);
      step.receiveShadow = true;
      g.add(step);
    }
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 7.1, 8), trimWood);
    rail.position.set(1.15, 1.9 + 0.85, 0);
    rail.rotation.x = Math.PI / 2 - Math.atan2(3.8, 6.0);
    g.add(rail);
  } else if (prop.kind === 'pew') {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 0.54), darkWood);
    bench.position.y = 0.45;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 0.08), darkWood);
    back.position.set(0, 0.78, -0.22);
    back.rotation.x = -0.08;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.46, 8), trimWood);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(0, 1.12, -0.25);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.58), trimWood);
    armL.position.set(-1.14, 0.36, 0);
    const armR = armL.clone();
    armR.position.x = 1.14;
    g.add(bench, back, cap, armL, armR);
  } else if (prop.kind === 'altar') {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.94, 1.1), graniteMat);
    stone.position.y = 0.47;
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.06, 1.14),
      new THREE.MeshStandardMaterial({ color: 0x6b1116, roughness: 0.9 })
    );
    cloth.position.y = 0.95;
    const crossV = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8), brassMat);
    crossV.position.set(0, 1.56, -0.35);
    const crossH = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 8), brassMat);
    crossH.rotation.z = Math.PI / 2;
    crossH.position.set(0, 1.76, -0.35);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.4 });
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.28, 8), candleMat);
    c1.position.set(-0.85, 1.12, 0.2);
    const c2 = c1.clone();
    c2.position.x = 0.85;
    g.add(stone, cloth, crossV, crossH, c1, c2);
  } else if (prop.kind === 'planter') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 1.15), darkWood);
    box.position.y = 0.275;
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.1, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.95 })
    );
    soil.position.y = 0.54;
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x14331d, roughness: 0.88 });
    for (let i = -0.6; i <= 0.61; i += 0.6) {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), bushMat);
      bush.position.set(i, 0.82, 0);
      g.add(bush);
    }
    g.add(box, soil);
  } else if (prop.kind === 'fountain') {
    const outerBasin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.55, 20), graniteMat);
    outerBasin.position.y = 0.275;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.95, 1.95, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0x0b2530, roughness: 0.45, metalness: 0.12, envMapIntensity: 0.14 })
    );
    water.position.y = 0.52;
    const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.2, 14), graniteMat);
    ped1.position.y = 0.95;
    const midBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.55, 0.35, 16), graniteMat);
    midBowl.position.y = 1.65;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 12), graniteMat);
    spire.position.y = 2.35;
    g.add(outerBasin, water, ped1, midBowl, spire);
  } else if (prop.kind === 'gravestone') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.48), graniteMat);
    base.position.y = 0.11;
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 12, 1, false, 0, Math.PI), graniteMat);
    slab.rotation.x = Math.PI / 2;
    slab.position.set(0, 0.9, -0.1);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.8, 0.2), graniteMat);
    body.position.y = 0.52;
    const crossV = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.48, 8), graniteMat);
    crossV.position.y = 1.48;
    const crossH = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.36, 8), graniteMat);
    crossH.rotation.z = Math.PI / 2;
    crossH.position.y = 1.54;
    g.add(base, body, slab, crossV, crossH);
  } else if (prop.kind === 'mausoleum') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.3, 2.2), graniteMat);
    plinth.position.y = 0.15;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.6, 2.0), graniteMat);
    leftWall.position.set(-1.9, 1.45, 0);
    const rightWall = leftWall.clone();
    rightWall.position.x = 1.9;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 0.4), graniteMat);
    backWall.position.set(0, 1.45, -0.8);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 4), graniteMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.35;
    g.add(plinth, leftWall, rightWall, backWall, roof);
  } else if (prop.kind === 'grandfather_clock') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.45, 0.56), trimWood);
    base.position.y = 0.225;
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.42, 0.44), darkWood);
    trunk.position.y = 1.15;
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.65, 8), trimWood);
    hood.position.y = 2.15;
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16),
      getSharedMat('prop_clock_dial', () => new THREE.MeshStandardMaterial({ color: 0xe7dec8, emissive: 0x92400e, emissiveIntensity: 0.35 }))
    );
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 2.15, 0.25);
    const pendulum = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), brassMat);
    pendulum.rotation.x = Math.PI / 2;
    pendulum.position.set(0, 1.0, 0.24);
    g.add(base, trunk, hood, dial, pendulum);
  } else if (prop.kind === 'breaker_panel') {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.75), steelMat);
    cab.position.y = 1.05;
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10),
      getSharedMat('prop_breaker_beacon', () => new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.4 }))
    );
    beacon.rotation.x = Math.PI / 2;
    beacon.position.set(0, 1.75, 0.4);
    const lever = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 4, 8), brassMat);
    lever.position.set(0.42, 1.25, 0.42);
    g.add(cab, beacon, lever);
  } else if (prop.kind === 'puzzle_shrine') {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 1.15, 12), marbleMat);
    plinth.position.y = 0.575;
    const dialPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.55, 0.14),
      getSharedMat('prop_shrine_panel', () => new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.65, metalness: 0.25 }))
    );
    dialPanel.position.set(0, 1.38, 0);
    dialPanel.rotation.x = -0.35;
    for (let i = -1; i <= 1; i++) {
      const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), brassMat);
      crest.rotation.x = Math.PI / 2 - 0.35;
      crest.position.set(i * 0.26, 1.4, 0.07);
      g.add(crest);
    }
    g.add(plinth, dialPanel);
  } else if (prop.kind === 'morgue_table') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.85), steelMat);
    slab.position.y = 0.82;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.8, 12), steelMat);
    base.position.y = 0.4;
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.03, 0.65),
      getSharedMat('prop_morgue_tray', () => new THREE.MeshStandardMaterial({ color: 0x3f0d12, roughness: 0.55, metalness: 0.2 }))
    );
    tray.position.y = 0.87;
    g.add(slab, base, tray);
  } else if (prop.kind === 'blood_pool') {
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.8),
      getSharedMat(`prop_blood_pool_${textures.bloodPool.uuid}`, () =>
        new THREE.MeshStandardMaterial({
          map: textures.bloodPool,
          transparent: true,
          depthWrite: false,
          roughness: 0.78,
          metalness: 0.0,
          envMapIntensity: 0.06,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.y = 0.03;
    g.add(decal);
  } else if (prop.kind === 'wood_table') {
    // Realistic carved oak side/reading table (top surface at y = 0.80)
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.84), darkWood);
    top.position.y = 0.765;
    top.castShadow = true;
    top.receiveShadow = true;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.72), trimWood);
    apron.position.y = 0.69;
    g.add(top, apron);
    for (const lx of [-0.5, 0.5]) {
      for (const lz of [-0.32, 0.32]) {
        const leg = buildTurnedWoodLeg(0.73, 0.048, trimWood);
        leg.position.set(lx, 0, lz);
        g.add(leg);
      }
    }
  } else if (prop.kind === 'throne') {
    // Countess Vera's Gothic Carved Oak & Crimson Velvet High Throne
    const velvetMat = getSharedMat('prop_throne_velvet', () => new THREE.MeshStandardMaterial({ color: 0x6b0f1a, roughness: 0.82 }));
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.16, 8), graniteMat);
    dais.position.y = 0.08;
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.86), trimWood);
    seatBase.position.y = 0.37;
    const cushion = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 4, 8), velvetMat);
    cushion.rotation.z = Math.PI / 2;
    cushion.scale.set(0.55, 1, 1.3);
    cushion.position.y = 0.58;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.65, 0.14), trimWood);
    back.position.set(0, 1.38, -0.36);
    const backVelvet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.35, 0.06), velvetMat);
    backVelvet.position.set(0, 1.35, -0.28);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 6), brassMat);
    crown.position.set(0, 2.45, -0.36);
    for (const sx of [-0.52, 0.52]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.72, 4, 8), trimWood);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(sx, 0.82, 0.02);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), brassMat);
      finial.position.set(sx, 2.25, -0.36);
      g.add(arm, finial);
    }
    g.add(dais, seatBase, cushion, back, backVelvet, crown);
  } else if (prop.kind === 'typewriter_desk') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.05), darkWood);
    top.position.y = 0.82;
    top.castShadow = true;
    top.receiveShadow = true;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 0.9), trimWood);
    apron.position.y = 0.72;
    g.add(top, apron);
    for (const lx of [-0.9, 0.9]) {
      for (const lz of [-0.4, 0.4]) {
        const leg = buildTurnedWoodLeg(0.78, 0.055, trimWood);
        leg.position.set(lx, 0, lz);
        g.add(leg);
      }
    }
    const twBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.22, 4, 8), steelMat);
    twBody.rotation.z = Math.PI / 2;
    twBody.scale.set(0.6, 1, 1.1);
    twBody.position.set(-0.28, 0.92, 0);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 10), brassMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(-0.28, 1.03, -0.08);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.04, 12), brassMat);
    lampBase.position.set(0.72, 0.88, -0.22);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), brassMat);
    lampStem.position.set(0.72, 1.02, -0.22);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.15, 12),
      getSharedMat('prop_desk_lamp', () => new THREE.MeshStandardMaterial({ color: 0x166534, emissive: 0x22c55e, emissiveIntensity: 0.45 }))
    );
    lampShade.position.set(0.72, 1.16, -0.22);
    g.add(twBody, roller, lampBase, lampStem, lampShade);
  } else if (prop.kind === 'bookcase') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.55, 0.58), darkWood);
    frame.position.y = 1.275;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.14, 0.66), trimWood);
    crown.position.y = 2.58;
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 0.62), trimWood);
    base.position.y = 0.08;
    g.add(frame, crown, base);
    const bookColors = [0x6e1f24, 0x1f3a52, 0x2f4d2d, 0x6b4f26];
    for (let s = 0; s < 3; s++) {
      const col = bookColors[s % bookColors.length];
      const row = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.36, 0.42),
        getSharedMat(`prop_book_${col}`, () => new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 }))
      );
      row.position.set(0, 0.65 + s * 0.72, 0.12);
      g.add(row);
    }
  } else if (prop.kind === 'armchair') {
    const leather = getSharedMat('prop_leather', () => new THREE.MeshStandardMaterial({ color: 0x561b1e, roughness: 0.68 }));
    const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.34, 4, 8), leather);
    seat.rotation.z = Math.PI / 2;
    seat.scale.set(0.7, 1, 1.15);
    seat.position.y = 0.34;
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.4, 4, 8), leather);
    back.rotation.z = Math.PI / 2;
    back.scale.set(1.2, 1, 0.5);
    back.position.set(0, 0.68, -0.3);
    for (const sx of [-0.42, 0.42]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.48, 4, 8), leather);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(sx, 0.52, -0.02);
      const legF = buildTurnedWoodLeg(0.24, 0.04, trimWood);
      legF.position.set(sx * 0.8, 0, 0.25);
      const legB = buildTurnedWoodLeg(0.24, 0.04, trimWood);
      legB.position.set(sx * 0.8, 0, -0.28);
      g.add(arm, legF, legB);
    }
    g.add(seat, back);
  } else if (prop.kind === 'banquet_table') {
    const cloth = getSharedMat('prop_banquet_cloth', () => new THREE.MeshStandardMaterial({ color: 0x4b151a, roughness: 0.88 }));
    const top = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 1.35), darkWood);
    top.position.y = 0.79;
    top.castShadow = true;
    top.receiveShadow = true;
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.015, 0.55), cloth);
    runner.position.y = 0.848;
    for (const lx of [-1.65, 1.65]) {
      for (const lz of [-0.48, 0.48]) {
        const leg = buildTurnedWoodLeg(0.75, 0.065, trimWood);
        leg.position.set(lx, 0, lz);
        g.add(leg);
      }
    }
    const candela = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.11, 0.34, 10), brassMat);
    candela.position.set(0.85, 1.02, 0);
    g.add(top, runner, candela);
  } else if (prop.kind === 'fireplace') {
    const mantle = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 0.75), marbleMat);
    mantle.position.y = 0.9;
    const hearth = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 0.5),
      getSharedMat('prop_hearth', () => new THREE.MeshStandardMaterial({ color: 0x100c0a, emissive: 0x9a3412, emissiveIntensity: 0.45 }))
    );
    hearth.position.set(0, 0.5, 0.18);
    g.add(mantle, hearth);
  } else if (prop.kind === 'crate') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.92), darkWood);
    box.position.y = 0.36;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.98), trimWood);
    lid.position.y = 0.69;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.95), steelMat);
    band.position.y = 0.36;
    g.add(box, lid, band);
  } else if (prop.kind === 'locker') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.7), steelMat);
    body.position.y = 1.1;
    const vent = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.12, 0.72),
      getSharedMat('prop_locker_vent', () => new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.78 }))
    );
    vent.position.y = 1.85;
    g.add(body, vent);
  } else if (prop.kind === 'pedestal') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.0, 12), marbleMat);
    base.position.y = 0.5;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.5, 0.1, 12), marbleMat);
    rim.position.y = 1.01;
    const velvet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0x6b141a, roughness: 0.9 })
    );
    velvet.position.y = 1.06;
    g.add(base, rim, velvet);
  } else if (prop.kind === 'painting') {
    const pIdx = paintingIdx % textures.paintings.length;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.75, 0.08), brassMat);
    frame.position.y = 2.0;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.55),
      getSharedMat(`prop_painting_${pIdx}_${textures.paintings[pIdx].uuid}`, () =>
        new THREE.MeshStandardMaterial({
          map: textures.paintings[pIdx],
          roughness: 0.65,
        })
      )
    );
    art.position.set(0, 2.0, 0.045);
    g.add(frame, art);
  } else if (prop.kind === 'bio_tube') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.35, 16), steelMat);
    base.position.y = 0.175;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.56, 0.35, 16), steelMat);
    cap.position.y = 2.8;
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 1.6, 12),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 1.1,
        roughness: 0.3,
      })
    );
    core.position.y = 1.5;
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x86efac,
      roughness: 0.42,
      metalness: 0.05,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      envMapIntensity: 0.25,
    });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.3, 18), glassMat);
    tube.position.y = 1.5;
    tube.renderOrder = 2;
    g.add(base, core, tube, cap);
  } else if (prop.kind === 'terminal') {
    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.7), steelMat);
    consoleBox.position.y = 0.575;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.48, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      })
    );
    screen.position.set(0, 1.38, -0.1);
    screen.rotation.x = -0.25;
    g.add(consoleBox, screen);
  } else if (prop.kind === 'helipad_beacon') {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.3, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x2b333b, roughness: 0.7, metalness: 0.3 })
    );
    pad.position.y = 0.04;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 1.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    const flare = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.75, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.2 })
    );
    flare.position.y = 0.38;
    g.add(pad, ring, flare);
  } else if (prop.kind === 'shutter') {
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 0.18), steelMat);
    shutter.position.y = 1.5;
    g.add(shutter);
  } else if (prop.kind === 'corpse_guard') {
    // Fallen tactical convoy operative / manor guard in a blood pool (within horror limits)
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.9),
      getSharedMat(`prop_blood_pool_${textures.bloodPool.uuid}`, () =>
        new THREE.MeshStandardMaterial({
          map: textures.bloodPool,
          transparent: true,
          depthWrite: false,
          roughness: 0.65,
          metalness: 0.02,
          envMapIntensity: 0.18,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.025;
    const gearMat = getSharedMat('corpse_gear', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, envMapIntensity: 0.2 }));
    const vestMat = getSharedMat('corpse_vest', () => new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.84, metalness: 0.12, envMapIntensity: 0.2 }));
    const skinMat = getSharedMat('corpse_skin', () => new THREE.MeshStandardMaterial({ color: 0x6b5c54, roughness: 0.86, envMapIntensity: 0.2 }));
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.36, 5, 10), vestMat);
    torso.rotation.x = Math.PI / 2;
    torso.scale.set(1.05, 1.0, 0.62);
    torso.position.set(0, 0.15, 0.06);
    torso.rotation.z = -0.12;
    const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), gearMat);
    shoulderL.position.set(-0.24, 0.14, 0.28);
    const shoulderR = shoulderL.clone();
    shoulderR.position.x = 0.24;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 8), skinMat);
    head.scale.set(0.9, 1.05, 1.0);
    head.position.set(-0.06, 0.16, 0.54);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.58), gearMat);
    helmet.position.set(-0.22, 0.11, 0.78);
    helmet.rotation.z = 0.7;
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.54, 4, 7), gearMat);
    legL.rotation.x = Math.PI / 2;
    legL.rotation.z = 0.22;
    legL.position.set(-0.17, 0.1, -0.56);
    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.52, 4, 7), gearMat);
    legR.rotation.x = Math.PI / 2;
    legR.rotation.z = -0.15;
    legR.position.set(0.19, 0.1, -0.54);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.44, 4, 6), gearMat);
    armL.rotation.x = Math.PI / 2;
    armL.rotation.z = 0.75;
    armL.position.set(-0.42, 0.09, 0.26);
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.42, 4, 6), gearMat);
    armR.rotation.x = Math.PI / 2;
    armR.rotation.z = -0.58;
    armR.position.set(0.4, 0.09, 0.22);
    const strobe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8),
      getSharedMat('corpse_strobe', () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xef4444, emissiveIntensity: 1.5 }))
    );
    strobe.rotation.x = Math.PI / 2;
    strobe.position.set(0.55, 0.05, 0.48);
    g.add(pool, torso, shoulderL, shoulderR, head, helmet, legL, legR, armL, armR, strobe);
  } else if (prop.kind === 'rescue_truck') {
    // Crashed snow-covered rescue convoy 4x4 truck
    const oliveMat = getSharedMat('prop_truck_olive', () => new THREE.MeshStandardMaterial({ color: 0x263129, roughness: 0.86, metalness: 0.08, envMapIntensity: 0.1 }));
    const snowCapMat = getSharedMat('prop_truck_snow', () => new THREE.MeshStandardMaterial({ color: 0xd0dce8, roughness: 0.95, envMapIntensity: 0.08 }));
    const tireMat = getSharedMat('prop_truck_tire', () => new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.96, envMapIntensity: 0.06 }));
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 4.7), oliveMat);
    chassis.position.y = 0.68;
    chassis.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.05, 1.85), oliveMat);
    cab.position.set(0, 1.42, 0.95);
    cab.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.55, 1.15), oliveMat);
    hood.position.set(0, 1.12, 2.05);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.25, 2.35), getSharedMat('prop_truck_cargo', () => new THREE.MeshStandardMaterial({ color: 0x333c35, roughness: 0.92, envMapIntensity: 0.08 })));
    cargo.position.set(0, 1.48, -1.05);
    const cabSnow = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.1, 1.75), snowCapMat);
    cabSnow.position.set(0, 1.98, 0.95);
    const cargoSnow = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 2.28), snowCapMat);
    cargoSnow.position.set(0, 2.14, -1.05);
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.55, 0.08),
      getSharedMat('prop_truck_glass', () => new THREE.MeshStandardMaterial({ color: 0x1a2432, roughness: 0.42, metalness: 0.2, envMapIntensity: 0.18 }))
    );
    windshield.position.set(0, 1.54, 1.88);
    windshield.rotation.x = -0.18;
    const hazardMat = getSharedMat('prop_truck_hazard', () => new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.5 }));
    const headL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), hazardMat);
    headL.rotation.x = Math.PI / 2;
    headL.position.set(-0.68, 0.95, 2.64);
    const headR = headL.clone();
    headR.position.x = 0.68;
    for (const [wx, wz] of [
      [-1.08, 1.55],
      [1.08, 1.55],
      [-1.08, -1.45],
      [1.08, -1.45],
    ]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.34, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.45, wz);
      g.add(tire);
    }
    g.add(chassis, cab, hood, cargo, cabSnow, cargoSnow, windshield, headL, headR);
  } else if (prop.kind === 'radio_terminal') {
    // Rugged convoy emergency field radio crate & telescoping antenna
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x2c362c, roughness: 0.62, metalness: 0.25 });
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.72), caseMat);
    crate.position.y = 0.39;
    crate.castShadow = true;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.58), steelMat);
    deck.position.y = 0.88;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.28, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.4 })
    );
    screen.position.set(-0.18, 1.05, -0.1);
    screen.rotation.x = -0.35;
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), brassMat);
    dial.position.set(0.24, 1.01, 0.06);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.85, 8), steelMat);
    mast.position.set(0.38, 1.85, -0.22);
    const beaconTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.9 })
    );
    beaconTip.position.set(0.38, 2.78, -0.22);
    g.add(crate, deck, screen, dial, mast, beaconTip);
  } else if (prop.kind === 'village_shrine') {
    // RE8 snow-capped wooden winter village shrine
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 1.05), graniteMat);
    plinth.position.y = 0.225;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.45, 0.58), darkWood);
    post.position.y = 1.15;
    post.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.68, 4), darkWood);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 2.15;
    const roofSnow = new THREE.Mesh(
      new THREE.ConeGeometry(1.06, 0.28, 4),
      new THREE.MeshStandardMaterial({ color: 0xdce7f3, roughness: 0.88 })
    );
    roofSnow.rotation.y = Math.PI / 4;
    roofSnow.position.y = 2.34;
    const lantern = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.34, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 1.5 })
    );
    lantern.position.set(0, 1.38, 0.36);
    g.add(plinth, post, roof, roofSnow, lantern);
  } else if (prop.kind === 'pond_water') {
    // Dark freezing forest pond with natural stone rim, reeds, and animated waterNormal sheen
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.2, 0.24, 24),
      graniteMat
    );
    basin.position.y = 0.06;
    const waterMat = getSharedMat(`prop_pond_water_${textures.waterNormal.uuid}`, () =>
      new THREE.MeshStandardMaterial({
        color: 0x0c2430,
        normalMap: textures.waterNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.36,
        metalness: 0.18,
        envMapIntensity: 0.22,
      })
    );
    const surface = new THREE.Mesh(new THREE.CircleGeometry(5.35, 24), waterMat);
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.19;
    g.add(basin, surface);
    const reedMat = getSharedMat('prop_pond_reed', () => new THREE.MeshStandardMaterial({ color: 0x364d2b, roughness: 0.9 }));
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16 + (i % 3) * 0.1;
      const rr = 5.25 + (i % 2) * 0.28;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36 + (i % 3) * 0.12, 0), graniteMat);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.position.set(Math.cos(ang) * rr, 0.16, Math.sin(ang) * rr);
      g.add(rock);
      if (i % 2 === 0) {
        const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.05, 5), reedMat);
        reed.position.set(Math.cos(ang + 0.08) * (rr - 0.15), 0.55, Math.sin(ang + 0.08) * (rr - 0.15));
        reed.rotation.z = (i % 4 - 1.5) * 0.08;
        g.add(reed);
      }
    }
  } else if (prop.kind === 'wooden_dock') {
    for (const px of [-1.25, 0, 1.25]) {
      for (const pz of [-0.7, 0.7]) {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.9, 8), trimWood);
        piling.position.set(px, 0.35, pz);
        g.add(piling);
      }
    }
    for (let p = -6; p <= 6; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 1.85), darkWood);
      plank.position.set(p * 0.27, 0.42, 0);
      plank.receiveShadow = true;
      g.add(plank);
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.25, 8), trimWood);
    post.position.set(1.45, 0.72, 0.78);
    const lan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.07, 0.18, 6),
      getSharedMat('prop_dock_lantern', () => new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 1.8 }))
    );
    lan.position.set(1.45, 1.38, 0.78);
    g.add(post, lan);
  } else if (prop.kind === 'chimney_hearth') {
    const brickMat = getSharedMat(`prop_chimney_brick_${textures.castleWall.uuid}`, () =>
      new THREE.MeshStandardMaterial({
        map: textures.castleWall,
        normalMap: textures.castleNormal,
        roughness: 0.9,
      })
    );
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.4, 1.05), brickMat);
    leftPillar.position.set(-0.92, 1.2, 0);
    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 0.92;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.28), brickMat);
    backWall.position.set(0, 1.2, -0.4);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.05), brickMat);
    hood.position.set(0, 3.2, 0);
    const flueVoid = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 2.1, 0.62),
      getSharedMat('prop_flue_void', () => new THREE.MeshBasicMaterial({ color: 0x050507 }))
    );
    flueVoid.position.set(0, 1.05, -0.04);
    g.add(leftPillar, rightPillar, backWall, hood, flueVoid);
    for (let r = 0; r < 6; r++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 6), steelMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, 0.35 + r * 0.42, -0.18);
      g.add(rung);
    }
  } else if (prop.kind === 'rpd_statue') {
    // Classic RE2 R.P.D. Main Hall Goddess Marble Statue on octagonal stepped dais
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.25, 0.36, 8), marbleMat);
    dais.position.y = 0.18;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.45, 1.65), marbleMat);
    plinth.position.y = 1.05;
    plinth.castShadow = true;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.08), brassMat);
    plaque.position.set(0, 1.08, 0.84);
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.65, 12), marbleMat);
    robe.position.y = 2.6;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 6, 10), marbleMat);
    torso.position.y = 3.55;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), marbleMat);
    head.position.y = 4.02;
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.48, 4, 8), marbleMat);
    arm.rotation.z = 0.65;
    arm.position.set(0.34, 3.68, 0.14);
    const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.36, 10), marbleMat);
    pitcher.position.set(0.56, 3.88, 0.22);
    g.add(dais, plinth, plaque, robe, torso, head, arm, pitcher);
  } else if (prop.kind === 'police_car') {
    const bodyMat = getSharedMat('prop_rpd_car_white', () => new THREE.MeshStandardMaterial({ color: 0xb0bac4, roughness: 0.78, metalness: 0.1, envMapIntensity: 0.12 }));
    const blackMat = getSharedMat('prop_rpd_car_black', () => new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.84, metalness: 0.12, envMapIntensity: 0.1 }));
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.56, 4.45), blackMat);
    chassis.position.y = 0.56;
    chassis.castShadow = true;
    const doors = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.52, 1.8), bodyMat);
    doors.position.y = 0.58;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.58, 1.95), bodyMat);
    cabin.position.set(0, 1.12, -0.1);
    const lightBarL = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.14, 0.22),
      getSharedMat('prop_rpd_red', () => new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5 }))
    );
    lightBarL.position.set(-0.34, 1.48, -0.05);
    const lightBarR = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.14, 0.22),
      getSharedMat('prop_rpd_blue', () => new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.5 }))
    );
    lightBarR.position.set(0.34, 1.48, -0.05);
    for (const [wx, wz] of [[-0.96, 1.38], [0.96, 1.38], [-0.96, -1.38], [0.96, -1.38]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12), blackMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.34, wz);
      g.add(wheel);
    }
    g.add(chassis, doors, cabin, lightBarL, lightBarR);
  } else if (prop.kind === 'hospital_bed') {
    const sheetMat = getSharedMat('prop_hosp_sheet', () => new THREE.MeshStandardMaterial({ color: 0xb6c2cc, roughness: 0.92, envMapIntensity: 0.08 }));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.1, 2.05), steelMat);
    frame.position.y = 0.52;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 1.95), sheetMat);
    mattress.position.y = 0.66;
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.34), sheetMat);
    pillow.position.set(0, 0.8, -0.72);
    const headRail = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 0.06), steelMat);
    headRail.position.set(0, 0.86, -1.0);
    for (const [lx, lz] of [[-0.48, -0.95], [0.48, -0.95], [-0.48, 0.95], [0.48, 0.95]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.52, 6), steelMat);
      leg.position.set(lx, 0.26, lz);
      g.add(leg);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 6), steelMat);
    pole.position.set(0.68, 0.92, -0.75);
    g.add(frame, mattress, pillow, headRail, pole);
  } else if (prop.kind === 'train_car') {
    // Vintage Armored Snow-Rail Locomotive & Passenger Coach
    const engineMat = getSharedMat('prop_train_body', () => new THREE.MeshStandardMaterial({ color: 0x1b2832, roughness: 0.78, metalness: 0.24, envMapIntensity: 0.12 }));
    const coachMat = getSharedMat('prop_train_coach', () => new THREE.MeshStandardMaterial({ color: 0x451a1d, roughness: 0.82, metalness: 0.1, envMapIntensity: 0.1 }));
    const railMat = getSharedMat('prop_train_rail', () => new THREE.MeshStandardMaterial({ color: 0x3b4654, roughness: 0.7, metalness: 0.45, envMapIntensity: 0.15 }));
    for (const rz of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.12, 0.12), railMat);
      rail.position.set(0, 0.06, rz);
      g.add(rail);
    }
    for (let t = -11; t <= 11; t += 1.1) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 2.5), trimWood);
      tie.position.set(t, 0.04, 0);
      g.add(tie);
    }
    // Locomotive body
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 5.2, 14), engineMat);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(3.2, 1.85, 0);
    boiler.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.7, 2.4), engineMat);
    cab.position.set(-0.6, 2.15, 0);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 1.1, 10), steelMat);
    stack.position.set(4.8, 3.1, 0);
    const headLamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.2, 10),
      getSharedMat('prop_train_lamp', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 2.2 }))
    );
    headLamp.rotation.z = Math.PI / 2;
    headLamp.position.set(5.85, 2.15, 0);
    // Passenger railcar coupled behind
    const coach = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.65, 2.45), coachMat);
    coach.position.set(-6.0, 2.1, 0);
    coach.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.25, 2.6), engineMat);
    roof.position.set(-6.0, 3.45, 0);
    for (let wx = -8.6; wx <= -3.4; wx += 1.3) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.72, 2.52),
        getSharedMat('prop_train_win', () => new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xb45309, emissiveIntensity: 0.7 }))
      );
      win.position.set(wx, 2.35, 0);
      g.add(win);
    }
    for (const wx of [-8.4, -3.8, 0.2, 4.4]) {
      for (const wz of [-1.02, 1.02]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 12), railMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.5, wz);
        g.add(wheel);
      }
    }
    g.add(boiler, cab, stack, headLamp, coach, roof);
  } else if (prop.kind === 'collapsed_roof') {
    const beam1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.26), trimWood);
    beam1.position.set(0, 1.45, 0);
    beam1.rotation.z = -0.58;
    const beam2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 0.24), trimWood);
    beam2.position.set(0.4, 1.1, 0.9);
    beam2.rotation.z = -0.45;
    beam2.rotation.y = 0.25;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.6), darkWood);
    slab.position.set(0.1, 1.28, 0);
    slab.rotation.z = -0.52;
    const rubble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), graniteMat);
    rubble.scale.set(1.5, 0.55, 1.2);
    rubble.position.set(-1.1, 0.25, 0.4);
    g.add(beam1, beam2, slab, rubble);
  } else if (prop.kind === 'street_lamp') {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 4.4, 8), steelMat);
    post.position.y = 2.2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), steelMat);
    arm.position.set(0.38, 4.25, 0);
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.3, 8),
      getSharedMat('prop_street_bulb', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 2.0 }))
    );
    bulb.position.set(0.75, 4.08, 0);
    g.add(post, arm, bulb);
  } else if (prop.kind === 'sofa') {
    const velvetMat = getSharedMat('prop_sofa_velvet', () => new THREE.MeshStandardMaterial({ color: 0x4a161b, roughness: 0.92, envMapIntensity: 0.08 }));
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.88), trimWood);
    base.position.y = 0.22;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 0.76), velvetMat);
    seat.position.set(0, 0.42, 0.04);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.56, 0.2), velvetMat);
    back.position.set(0, 0.72, -0.34);
    for (const sx of [-0.96, 0.96]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.86), velvetMat);
      arm.position.set(sx, 0.52, 0);
      g.add(arm);
    }
    g.add(base, seat, back);
  } else if (prop.kind === 'grand_piano') {
    const ebonyMat = getSharedMat('prop_piano_ebony', () => new THREE.MeshStandardMaterial({ color: 0x141214, roughness: 0.72, metalness: 0.05, envMapIntensity: 0.14 }));
    const ivoryMat = getSharedMat('prop_piano_ivory', () => new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.85, envMapIntensity: 0.08 }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 1.85), ebonyMat);
    body.position.y = 0.86;
    const keybed = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.36), ivoryMat);
    keybed.position.set(0, 0.78, 0.96);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.75), ebonyMat);
    lid.position.set(0, 1.24, -0.04);
    lid.rotation.z = -0.32;
    const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), brassMat);
    propStick.position.set(0.55, 1.15, -0.1);
    for (const [lx, lz] of [[-0.64, 0.78], [0.64, 0.78], [0, -0.78]]) {
      const leg = buildTurnedWoodLeg(0.7, 0.055, ebonyMat);
      leg.position.set(lx, 0, lz);
      g.add(leg);
    }
    g.add(body, keybed, lid, propStick);
  } else if (prop.kind === 'operating_table') {
    const padMat = getSharedMat('prop_op_pad', () => new THREE.MeshStandardMaterial({ color: 0x20353a, roughness: 0.82, envMapIntensity: 0.1 }));
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.74, 12), steelMat);
    ped.position.y = 0.37;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 2.05), steelMat);
    deck.position.y = 0.78;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 1.94), padMat);
    pad.position.y = 0.86;
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), steelMat);
    lampArm.position.set(-0.55, 1.4, -0.6);
    const lampDome = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 12), steelMat);
    lampDome.position.set(-0.1, 2.05, -0.2);
    lampDome.rotation.z = -0.35;
    g.add(ped, deck, pad, lampArm, lampDome);
  } else if (prop.kind === 'curtain_screen') {
    const fabricMat = getSharedMat('prop_hosp_curtain', () => new THREE.MeshStandardMaterial({ color: 0x5c7270, roughness: 0.94, envMapIntensity: 0.06 }));
    for (const sx of [-0.75, 0.75]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.85, 8), steelMat);
      post.position.set(sx, 0.925, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.42), steelMat);
      foot.position.set(sx, 0.02, 0);
      g.add(post, foot);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.56, 8), steelMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 1.82;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.48, 0.04), fabricMat);
    cloth.position.y = 1.04;
    g.add(bar, cloth);
  } else if (prop.kind === 'medicine_cabinet') {
    const whiteSteel = getSharedMat('prop_med_steel', () => new THREE.MeshStandardMaterial({ color: 0x9aa6ae, roughness: 0.78, metalness: 0.14, envMapIntensity: 0.1 }));
    const glassMat = getSharedMat('prop_med_glass', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.5, transparent: true, opacity: 0.35, envMapIntensity: 0.12 }));
    const crossMat = getSharedMat('prop_med_cross', () => new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.95, 0.5), whiteSteel);
    body.position.y = 0.975;
    const windowPane = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.82, 0.04), glassMat);
    windowPane.position.set(0, 1.42, 0.25);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.04), crossMat);
    crossV.position.set(0, 0.56, 0.26);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.04), crossMat);
    crossH.position.set(0, 0.56, 0.26);
    g.add(body, windowPane, crossV, crossH);
  } else if (prop.kind === 'waiting_bench') {
    const vinylMat = getSharedMat('prop_bench_vinyl', () => new THREE.MeshStandardMaterial({ color: 0x263540, roughness: 0.86, envMapIntensity: 0.08 }));
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.1), steelMat);
    rail.position.y = 0.34;
    for (const lx of [-0.88, 0.88]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.44), steelMat);
      leg.position.set(lx, 0.17, 0);
      g.add(leg);
    }
    for (const sx of [-0.7, 0, 0.7]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.46), vinylMat);
      seat.position.set(sx, 0.42, 0.04);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.07), vinylMat);
      back.position.set(sx, 0.68, -0.18);
      g.add(seat, back);
    }
    g.add(rail);
  } else if (prop.kind === 'ticket_counter') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 0.72), darkWood);
    base.position.y = 0.525;
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.08, 0.82), marbleMat);
    top.position.y = 1.08;
    for (const px of [-1.45, -0.5, 0.5, 1.45]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8), brassMat);
      post.position.set(px, 1.62, 0.3);
      g.add(post);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 0.22), trimWood);
    header.position.set(0, 2.18, 0.3);
    g.add(base, top, header);
  } else if (prop.kind === 'wardrobe') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.2, 0.66), darkWood);
    body.position.y = 1.1;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.74), trimWood);
    crown.position.y = 2.24;
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.92, 0.04), trimWood);
    doorL.position.set(-0.34, 1.1, 0.34);
    const doorR = doorL.clone();
    doorR.position.x = 0.34;
    const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), brassMat);
    knobL.position.set(-0.08, 1.05, 0.37);
    const knobR = knobL.clone();
    knobR.position.x = 0.08;
    g.add(body, crown, doorL, doorR, knobL, knobR);
  } else if (prop.kind === 'dining_chair') {
    const cushionMat = getSharedMat('prop_chair_cushion', () => new THREE.MeshStandardMaterial({ color: 0x4d171c, roughness: 0.9, envMapIntensity: 0.06 }));
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.46), cushionMat);
    seat.position.y = 0.46;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.48), trimWood);
    frame.position.y = 0.41;
    const backL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 6), trimWood);
    backL.position.set(-0.21, 0.72, -0.2);
    const backR = backL.clone();
    backR.position.x = 0.21;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.05), darkWood);
    rail.position.set(0, 0.88, -0.2);
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.4, 6), trimWood);
      leg.position.set(lx, 0.2, lz);
      g.add(leg);
    }
    g.add(seat, frame, backL, backR, rail);
  } else if (prop.kind === 'market_stall') {
    const clothMat = getSharedMat('prop_stall_cloth', () => new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.95, envMapIntensity: 0.06 }));
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.88), darkWood);
    counter.position.y = 0.425;
    for (const px of [-1.05, 1.05]) {
      for (const pz of [-0.38, 0.38]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.25, 6), trimWood);
        post.position.set(px, 1.125, pz);
        g.add(post);
      }
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 1.15), clothMat);
    canopy.position.set(0, 2.28, 0);
    canopy.rotation.x = 0.14;
    const sack1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), clothMat);
    sack1.scale.set(1.0, 0.75, 1.2);
    sack1.position.set(-0.55, 0.98, 0);
    g.add(counter, canopy, sack1);
  } else if (prop.kind === 'stone_well') {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.85, 14), graniteMat);
    rim.position.y = 0.425;
    const roofL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 6), trimWood);
    roofL.position.set(-0.82, 1.55, 0);
    const roofR = roofL.clone();
    roofR.position.x = 0.82;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.8, 4), darkWood);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 2.6;
    const snow = new THREE.Mesh(new THREE.ConeGeometry(1.38, 0.25, 4), getSharedMat('prop_well_snow', () => new THREE.MeshStandardMaterial({ color: 0xcbd8e6, roughness: 0.95 })));
    snow.rotation.y = Math.PI / 4;
    snow.position.y = 2.78;
    g.add(rim, roofL, roofR, cap, snow);
  } else if (prop.kind === 'forge_anvil') {
    const block = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.56, 10), trimWood);
    block.position.y = 0.28;
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.24), steelMat);
    waist.position.y = 0.68;
    const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.28), steelMat);
    anvilTop.position.y = 0.85;
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), steelMat);
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(0.45, 0.84, 0);
    g.add(block, waist, anvilTop, horn);
  } else if (prop.kind === 'wooden_bed') {
    const blanketMat = getSharedMat('prop_bed_blanket', () => new THREE.MeshStandardMaterial({ color: 0x3b2824, roughness: 0.94, envMapIntensity: 0.06 }));
    const sheetMat = getSharedMat('prop_hosp_sheet', () => new THREE.MeshStandardMaterial({ color: 0xb6c2cc, roughness: 0.92, envMapIntensity: 0.08 }));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.26, 2.1), darkWood);
    frame.position.y = 0.34;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 1.96), sheetMat);
    mattress.position.y = 0.55;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.24, 1.32), blanketMat);
    blanket.position.set(0, 0.56, 0.32);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.34), sheetMat);
    pillow.position.set(0, 0.72, -0.72);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.95, 0.08), trimWood);
    headboard.position.set(0, 0.68, -1.02);
    g.add(frame, mattress, blanket, pillow, headboard);
  } else if (prop.kind === 'office_desk') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 0.84), darkWood);
    top.position.y = 0.76;
    const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.76), trimWood);
    pedL.position.set(-0.56, 0.36, 0);
    const pedR = pedL.clone();
    pedR.position.x = 0.56;
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.06), steelMat);
    monitor.position.set(0.25, 0.96, -0.15);
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.3), getSharedMat('prop_paper_stack', () => new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.94 })));
    stack.position.set(-0.4, 0.84, 0.05);
    g.add(top, pedL, pedR, monitor, stack);
  } else if (prop.kind === 'bookshelf_tall') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.6, 0.48), trimWood);
    body.position.y = 1.3;
    const bookColors = [0x581c1c, 0x1e3a5f, 0x264027, 0x5c4020];
    for (let s = 0; s < 4; s++) {
      const books = new THREE.Mesh(
        new THREE.BoxGeometry(1.66, 0.34, 0.36),
        getSharedMat(`prop_book_${bookColors[s % 4]}`, () => new THREE.MeshStandardMaterial({ color: bookColors[s % 4], roughness: 0.9 }))
      );
      books.position.set(0, 0.45 + s * 0.58, 0.1);
      g.add(books);
    }
    g.add(body);
  } else if (prop.kind === 'chandelier_stand') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 10), brassMat);
    base.position.y = 0.07;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.55, 8), brassMat);
    stem.position.y = 0.84;
    const arms = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), brassMat);
    arms.position.y = 1.62;
    const flameMat = getSharedMat('prop_stand_flame', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
    for (const cx of [-0.28, 0, 0.28]) {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.18, 6), flameMat);
      candle.position.set(cx, 1.72, 0);
      g.add(candle);
    }
    g.add(base, stem, arms);
  } else if (prop.kind === 'boat_wreck') {
    const hullMat = getSharedMat('prop_boat_hull', () => new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.92, envMapIntensity: 0.06 }));
    const keel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 4.2), hullMat);
    keel.position.y = 0.24;
    keel.rotation.z = 0.22;
    const gunwaleL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 4.0), darkWood);
    gunwaleL.position.set(-0.72, 0.48, 0);
    gunwaleL.rotation.z = 0.34;
    const gunwaleR = gunwaleL.clone();
    gunwaleR.position.set(0.72, 0.68, 0);
    gunwaleR.rotation.z = -0.14;
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.84, 1.4, 4), hullMat);
    prow.rotation.x = Math.PI / 2;
    prow.rotation.z = Math.PI / 4;
    prow.position.set(0, 0.44, 2.55);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.42), trimWood);
    bench.position.set(0, 0.46, 0.5);
    bench.rotation.z = 0.22;
    g.add(keel, gunwaleL, gunwaleR, prow, bench);
  } else if (prop.kind === 'mine_cart') {
    const ironRust = getSharedMat('prop_mine_rust', () => new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.84, metalness: 0.32, envMapIntensity: 0.12 }));
    const oreMat = getSharedMat('prop_mine_ore', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 }));
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.85), trimWood);
    chassis.position.y = 0.32;
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 1.72), ironRust);
    tub.position.y = 0.68;
    const ore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), oreMat);
    ore.scale.set(1.05, 0.5, 1.35);
    ore.position.set(0, 0.96, 0);
    for (const wx of [-0.54, 0.54]) {
      for (const wz of [-0.55, 0.55]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 10), steelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.18, wz);
        g.add(wheel);
      }
    }
    g.add(chassis, tub, ore);
  } else if (prop.kind === 'sewer_valve_wheel') {
    const valveRed = getSharedMat('prop_valve_red', () => new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.62, metalness: 0.35, envMapIntensity: 0.12 }));
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.45, 12), steelMat);
    pipe.position.y = 0.725;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12), steelMat);
    collar.position.y = 1.1;
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), valveRed);
    wheelRim.position.set(0, 1.15, 0.26);
    const spokeA = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), valveRed);
    spokeA.position.set(0, 1.15, 0.26);
    const spokeB = spokeA.clone();
    spokeB.rotation.z = Math.PI / 2;
    g.add(pipe, collar, wheelRim, spokeA, spokeB);
  } else if (prop.kind === 'gas_pump') {
    const pumpRed = getSharedMat('prop_pump_red', () => new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65, metalness: 0.25, envMapIntensity: 0.14 }));
    const meterMat = getSharedMat('prop_pump_meter', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.55 }));
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.62), graniteMat);
    plinth.position.y = 0.09;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.52, 0.46), pumpRed);
    body.position.y = 0.94;
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.48), meterMat);
    face.position.y = 1.32;
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), meterMat);
    crown.position.y = 1.88;
    const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.12), steelMat);
    nozzle.position.set(0.38, 1.12, 0);
    g.add(plinth, body, face, crown, nozzle);
  } else if (prop.kind === 'diner_booth') {
    const vinylRed = getSharedMat('prop_diner_vinyl', () => new THREE.MeshStandardMaterial({ color: 0x6b181d, roughness: 0.78, envMapIntensity: 0.1 }));
    const formica = getSharedMat('prop_diner_formica', () => new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.72, envMapIntensity: 0.1 }));
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.85), formica);
    tableTop.position.y = 0.78;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.76, 10), steelMat);
    ped.position.y = 0.38;
    for (const sz of [-0.62, 0.62]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 0.46), vinylRed);
      seat.position.set(0, 0.38, sz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.64, 0.14), vinylRed);
      back.position.set(0, 0.74, sz + Math.sign(sz) * 0.18);
      g.add(seat, back);
    }
    g.add(tableTop, ped);
  } else if (prop.kind === 'jukebox') {
    const neonMat = getSharedMat('prop_juke_neon', () => new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xea580c, emissiveIntensity: 1.3 }));
    const tubeMat = getSharedMat('prop_juke_tube', () => new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.8 }));
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.24, 0.62), darkWood);
    base.position.y = 0.62;
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.62, 14, 1, false, 0, Math.PI), neonMat);
    arch.rotation.x = Math.PI / 2;
    arch.rotation.z = Math.PI / 2;
    arch.position.y = 1.24;
    const grill = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.64, 0.05), brassMat);
    grill.position.set(0, 0.72, 0.31);
    const pillL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8), tubeMat);
    pillL.position.set(-0.41, 0.68, 0.31);
    const pillR = pillL.clone();
    pillR.position.x = 0.41;
    g.add(base, arch, grill, pillL, pillR);
  } else if (prop.kind === 'wooden_barrel') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.88, 12), darkWood);
    body.position.y = 0.44;
    for (const hy of [0.14, 0.44, 0.74]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(hy === 0.44 ? 0.325 : 0.31, 0.018, 6, 12), steelMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = hy;
      g.add(hoop);
    }
    g.add(body);
  } else if (prop.kind === 'lab_incubator') {
    const bioGlass = getSharedMat('prop_lab_glass', () =>
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.3, transparent: true, opacity: 0.48 })
    );
    const podMat = getSharedMat('prop_lab_pod', () =>
      new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.72 })
    );
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.6, 0.36, 14), steelMat);
    plinth.position.y = 0.18;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.28, 14), steelMat);
    cap.position.y = 2.46;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.98, 16), bioGlass);
    glass.position.y = 1.35;
    const specimen = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.82, 6, 10), podMat);
    specimen.position.y = 1.38;
    g.add(plinth, cap, glass, specimen);
  } else if (prop.kind === 'boiler_furnace') {
    const fireMat = getSharedMat('prop_boiler_fire', () => new THREE.MeshStandardMaterial({ color: 0xfdba74, emissive: 0xea580c, emissiveIntensity: 1.5 }));
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 1.95, 14), steelMat);
    drum.position.y = 0.98;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.65, 10), steelMat);
    chimney.position.set(0, 2.55, -0.2);
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.08), fireMat);
    grate.position.set(0, 0.56, 0.68);
    g.add(drum, chimney, grate);
  } else if (prop.kind === 'curio_cabinet') {
    const glassMat = getSharedMat('prop_med_glass', () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.5, transparent: true, opacity: 0.35, envMapIntensity: 0.12 }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.05, 0.52), trimWood);
    body.position.y = 1.025;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.52, 0.04), glassMat);
    pane.position.set(0, 1.12, 0.25);
    const urn = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.06, 0), new THREE.Vector2(0.12, 0.14), new THREE.Vector2(0.05, 0.26)], 10), brassMat);
    urn.position.set(-0.22, 1.05, 0);
    g.add(body, pane, urn);
  } else if (prop.kind === 'xray_lightbox') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.88, 0.14), steelMat);
    frame.position.y = 1.48;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.74, 0.04),
      getSharedMat('prop_xray_glow', () => new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x60a5fa, emissiveIntensity: 0.9 }))
    );
    screen.position.set(0, 1.48, 0.07);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.02), getSharedMat('prop_xray_ink', () => new THREE.MeshStandardMaterial({ color: 0x1e293b })));
    rib.position.set(-0.22, 1.48, 0.095);
    g.add(frame, screen, rib);
  } else if (prop.kind === 'lantern_post') {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 2.35, 8), trimWood);
    post.position.y = 1.175;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.055, 0.055), steelMat);
    arm.position.set(0.2, 2.28, 0);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.085, 0.24, 6),
      getSharedMat('prop_lantern_glow', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.8 }))
    );
    glass.position.set(0.38, 2.08, 0);
    g.add(post, arm, glass);
  } else if (prop.kind === 'rug_runner') {
    const carpetMat = getSharedMat('prop_rug_crimson', () =>
      new THREE.MeshStandardMaterial({
        color: 0x4b1218,
        roughness: 0.96,
        envMapIntensity: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const goldMat = getSharedMat('prop_rug_gold', () =>
      new THREE.MeshStandardMaterial({
        color: 0x856426,
        roughness: 0.9,
        envMapIntensity: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 4.6), carpetMat);
    rug.position.y = 0.018;
    const border = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.022, 4.3), goldMat);
    border.position.y = 0.021;
    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.024, 4.05), carpetMat);
    inner.position.y = 0.024;
    g.add(rug, border, inner);
  } else if (prop.kind === 'piano_stool') {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.09, 14), darkWood);
    seat.position.y = 0.52;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.45, 10), brassMat);
    stem.position.y = 0.28;
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.28), trimWood);
      foot.rotation.y = ang;
      foot.position.set(Math.sin(ang) * 0.14, 0.035, Math.cos(ang) * 0.14);
      g.add(foot);
    }
    g.add(seat, stem);
  } else if (prop.kind === 'filing_cabinet') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.38, 0.64), steelMat);
    body.position.y = 0.69;
    for (let d = 0; d < 4; d++) {
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.27, 0.04), steelMat);
      face.position.set(0, 0.22 + d * 0.31, 0.32);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), brassMat);
      pull.position.set(0, 0.22 + d * 0.31, 0.35);
      g.add(face, pull);
    }
    g.add(body);
  } else if (prop.kind === 'forklift') {
    const yellowMat = getSharedMat('prop_forklift_yellow', () => new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.76, metalness: 0.18, envMapIntensity: 0.12 }));
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.85), yellowMat);
    hull.position.set(0, 0.54, -0.15);
    const cageL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 6), steelMat);
    cageL.position.set(-0.48, 1.48, -0.1);
    const cageR = cageL.clone();
    cageR.position.x = 0.48;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 1.0), steelMat);
    roof.position.set(0, 2.08, -0.1);
    const mastL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.95, 0.12), steelMat);
    mastL.position.set(-0.36, 1.05, 0.88);
    const mastR = mastL.clone();
    mastR.position.x = 0.36;
    for (const fx of [-0.3, 0.3]) {
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.045, 1.05), steelMat);
      fork.position.set(fx, 0.18, 1.38);
      g.add(fork);
    }
    g.add(hull, cageL, cageR, roof, mastL, mastR);
  } else if (prop.kind === 'gun_rack') {
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.75, 0.12), trimWood);
    back.position.set(0, 0.92, -0.14);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.42), darkWood);
    base.position.set(0, 0.07, 0);
    for (const gx of [-0.42, -0.14, 0.14, 0.42]) {
      const rifle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.08, 8), steelMat);
      rifle.position.set(gx, 0.85, -0.02);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.09), darkWood);
      stock.position.set(gx, 0.32, -0.02);
      g.add(rifle, stock);
    }
    g.add(back, base);
  } else if (prop.kind === 'sandbag_barricade') {
    const bagMat = getSharedMat('prop_sandbag', () => new THREE.MeshStandardMaterial({ color: 0x6b604e, roughness: 0.95, envMapIntensity: 0.05 }));
    for (let row = 0; row < 3; row++) {
      const cols = row === 2 ? 2 : 3;
      const startX = -(cols - 1) * 0.42;
      for (let c = 0; c < cols; c++) {
        const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 4, 8), bagMat);
        bag.rotation.z = Math.PI / 2;
        bag.scale.set(0.7, 1.0, 1.35);
        bag.position.set(startX + c * 0.84, 0.14 + row * 0.22, (row % 2 === 0 ? 0 : 0.04));
        g.add(bag);
      }
    }
  } else if (prop.kind === 'dumpster') {
    const greenSteel = getSharedMat('prop_dumpster_green', () => new THREE.MeshStandardMaterial({ color: 0x1e3528, roughness: 0.86, metalness: 0.22, envMapIntensity: 0.1 }));
    const lidMat = getSharedMat('prop_dumpster_lid', () => new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.9 }));
    const bin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.08, 1.12), greenSteel);
    bin.position.y = 0.58;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 1.2), greenSteel);
    rim.position.y = 1.12;
    const lidL = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 1.14), lidMat);
    lidL.position.set(-0.46, 1.2, -0.02);
    lidL.rotation.x = -0.08;
    const lidR = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 1.14), lidMat);
    lidR.position.set(0.46, 1.22, -0.04);
    lidR.rotation.x = -0.18;
    g.add(bin, rim, lidL, lidR);
  } else if (prop.kind === 'wheelchair') {
    const leatherDark = getSharedMat('prop_wc_leather', () => new THREE.MeshStandardMaterial({ color: 0x1f1918, roughness: 0.86 }));
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), leatherDark);
    seat.position.set(0, 0.5, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.06), leatherDark);
    back.position.set(0, 0.8, -0.22);
    for (const sx of [-0.28, 0.28]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 6, 14), steelMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(sx, 0.3, -0.04);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.42), steelMat);
      arm.position.set(sx * 0.92, 0.72, -0.02);
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 8), steelMat);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(sx * 0.82, 0.08, 0.24);
      g.add(wheel, arm, caster);
    }
    g.add(seat, back);
  } else if (prop.kind === 'iv_stand') {
    const bagMat = getSharedMat('prop_iv_bag', () => new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.2, roughness: 0.35, transparent: true, opacity: 0.82 }));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.06, 10), steelMat);
    base.position.y = 0.03;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.85, 8), steelMat);
    pole.position.y = 0.95;
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), steelMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.y = 1.86;
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.06), bagMat);
    bag.position.set(0.16, 1.68, 0);
    g.add(base, pole, crossBar, bag);
  } else if (prop.kind === 'vending_machine') {
    const bodyMat = getSharedMat('prop_vend_body', () => new THREE.MeshStandardMaterial({ color: 0x6b1d24, roughness: 0.65, metalness: 0.2 }));
    const frontMat = getSharedMat('prop_vend_glow', () => new THREE.MeshStandardMaterial({ color: 0xfff7ed, emissive: 0xd97706, emissiveIntensity: 0.55 }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.98, 0.78), bodyMat);
    body.position.y = 0.99;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.18, 0.04), frontMat);
    panel.position.set(-0.08, 1.24, 0.39);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.06), steelMat);
    tray.position.set(-0.08, 0.34, 0.39);
    g.add(body, panel, tray);
  } else if (prop.kind === 'candlestick_stand') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.1, 10), brassMat);
    base.position.y = 0.05;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 1.25, 8), brassMat);
    stem.position.y = 0.68;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 12), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.32;
    const flameMat = getSharedMat('prop_stand_flame', () => new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.18, 6), flameMat);
      c.position.set(Math.cos(a) * 0.24, 1.42, Math.sin(a) * 0.24);
      g.add(c);
    }
    g.add(base, stem, ring);
  } else if (prop.kind === 'statue_bust') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.05, 0.66), marbleMat);
    plinth.position.y = 0.525;
    const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.22, 4, 8), marbleMat);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.y = 1.22;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), marbleMat);
    head.scale.set(0.85, 1.15, 0.95);
    head.position.y = 1.54;
    g.add(plinth, shoulders, head);
  } else if (prop.kind === 'ammo_crate') {
    const oliveMat = getSharedMat('prop_ammo_olive', () => new THREE.MeshStandardMaterial({ color: 0x2e3b29, roughness: 0.78, metalness: 0.14 }));
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.56), oliveMat);
    box.position.y = 0.21;
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), brassMat);
    latch.position.set(-0.24, 0.34, 0.29);
    const latchR = latch.clone();
    latchR.position.x = 0.24;
    g.add(box, latch, latchR);
  }

  g.position.set(prop.x, 0, prop.z);
  if (prop.rotY) g.rotation.y = prop.rotY;
  return g;
}

export interface MultiFloorShaftConfig {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  landSize: number;
  floors: ReadonlyArray<{ y: number; end: 'north' | 'south' }>;
}

/**
 * Reusable merged multi-floor switchback staircase for 9-10 floor Hospital, Station, and Tall Lady Villa.
 * Even/odd floors alternate North and South landings, ascending in West lane and descending/ascending in East lane.
 */
export function createMultiFloorStaircase(
  config: MultiFloorShaftConfig,
  floorMat: THREE.Material,
  stepMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const railMat = getSharedMat('multi_stair_rail', () =>
    new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.72, metalness: 0.35, envMapIntensity: 0.14 })
  );

  const floorGeos: THREE.BufferGeometry[] = [];
  const stepGeos: THREE.BufferGeometry[] = [];
  const railGeos: THREE.BufferGeometry[] = [];

  const w = config.xMax - config.xMin;
  const cx = (config.xMin + config.xMax) / 2;
  const xWest = config.xMin + w * 0.25;
  const xEast = config.xMin + w * 0.75;
  const flightZMin = config.zMin + config.landSize;
  const flightZMax = config.zMax - config.landSize;
  const spanZ = Math.abs(flightZMax - flightZMin);

  for (const f of config.floors) {
    const lz = f.end === 'north' ? config.zMin + config.landSize / 2 : config.zMax - config.landSize / 2;
    const slab = new THREE.BoxGeometry(w, 0.2, config.landSize);
    slab.translate(cx, f.y - 0.1, lz);
    floorGeos.push(slab);
  }

  for (let idx = 0; idx < config.floors.length - 1; idx++) {
    const f0 = config.floors[idx];
    const f1 = config.floors[idx + 1];
    const goingNorth = f0.end === 'south';
    const xCenter = idx % 2 === 0 ? xWest : xEast;
    const railX = idx % 2 === 0 ? config.xMin + 0.18 : config.xMax - 0.18;
    const zStart = goingNorth ? flightZMax : flightZMin;
    const zEnd = goingNorth ? flightZMin : flightZMax;
    const rise = f1.y - f0.y;
    const steps = 16;
    const stepD = spanZ / steps;
    const stepH = rise / steps;
    const dir = Math.sign(zEnd - zStart);

    for (let s = 0; s < steps; s++) {
      const sy = f0.y + (s + 0.5) * stepH;
      const sz = zStart + dir * (s + 0.5) * stepD;
      const tread = new THREE.BoxGeometry(w * 0.45, stepH + 0.05, stepD + 0.05);
      tread.translate(xCenter, sy, sz);
      stepGeos.push(tread);
    }

    const diag = Math.hypot(spanZ, rise);
    const rail = new THREE.BoxGeometry(0.08, 0.08, diag);
    rail.rotateX(dir > 0 ? -Math.atan2(rise, spanZ) : Math.atan2(rise, spanZ));
    rail.translate(railX, (f0.y + f1.y) / 2 + 0.94, (zStart + zEnd) / 2);
    railGeos.push(rail);
  }

  const fMerged = mergeGeometries(floorGeos, false);
  const sMerged = mergeGeometries(stepGeos, false);
  const rMerged = mergeGeometries(railGeos, false);
  for (const geo of floorGeos) geo.dispose();
  for (const geo of stepGeos) geo.dispose();
  for (const geo of railGeos) geo.dispose();

  if (fMerged) {
    const m = new THREE.Mesh(fMerged, floorMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (sMerged) {
    const m = new THREE.Mesh(sMerged, stepMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (rMerged) {
    g.add(new THREE.Mesh(rMerged, railMat));
  }
  return g;
}

/**
 * 5-Floor Switchback Steel Staircase Core (x: 67..73, z: -16..6, y: 0..16)
 */
export function createTowerStaircase(grateMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const steelMat = getSharedMat('tower_stair_steel', () =>
    new THREE.MeshStandardMaterial({ color: 0x232d37, roughness: 0.62, metalness: 0.48, envMapIntensity: 0.28 })
  );
  const railMat = getSharedMat('tower_stair_rail', () =>
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.56, metalness: 0.55, envMapIntensity: 0.3 })
  );

  const grateGeos: THREE.BufferGeometry[] = [];
  const steelGeos: THREE.BufferGeometry[] = [];
  const railGeos: THREE.BufferGeometry[] = [];

  for (const ly of [0, 8.0, 16.0]) {
    const slab = new THREE.BoxGeometry(6.0, 0.2, 3.0);
    slab.translate(70.0, ly - 0.1, 4.5);
    grateGeos.push(slab);
  }
  for (const ly of [4.0, 12.0]) {
    const slab = new THREE.BoxGeometry(6.0, 0.2, 9.0);
    slab.translate(70.0, ly - 0.1, -11.5);
    grateGeos.push(slab);
  }

  const buildFlight = (xCenter: number, yStart: number, zStart: number, zEnd: number) => {
    const steps = 18;
    const stepD = Math.abs(zEnd - zStart) / steps;
    const stepH = 4.0 / steps;
    const dir = Math.sign(zEnd - zStart);
    for (let i = 0; i < steps; i++) {
      const y = yStart + (i + 0.5) * stepH;
      const z = zStart + dir * (i + 0.5) * stepD;
      const tread = new THREE.BoxGeometry(2.75, stepH + 0.04, stepD + 0.05);
      tread.translate(xCenter, y, z);
      steelGeos.push(tread);
    }
    const rail = new THREE.BoxGeometry(0.08, 0.08, 10.8);
    rail.rotateX(dir > 0 ? -Math.atan2(4.0, 10.0) : Math.atan2(4.0, 10.0));
    rail.translate(xCenter < 70.1 ? 67.35 : 72.75, yStart + 2.95, -2.0);
    railGeos.push(rail);
  };

  buildFlight(68.55, 0, 3.0, -7.0);
  buildFlight(71.55, 4.0, -7.0, 3.0);
  buildFlight(68.55, 8.0, 3.0, -7.0);
  buildFlight(71.55, 12.0, -7.0, 3.0);

  const grateMerged = mergeGeometries(grateGeos, false);
  const steelMerged = mergeGeometries(steelGeos, false);
  const railMerged = mergeGeometries(railGeos, false);
  for (const geo of grateGeos) geo.dispose();
  for (const geo of steelGeos) geo.dispose();
  for (const geo of railGeos) geo.dispose();

  if (grateMerged) {
    const m = new THREE.Mesh(grateMerged, grateMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (steelMerged) {
    const m = new THREE.Mesh(steelMerged, steelMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (railMerged) {
    g.add(new THREE.Mesh(railMerged, railMat));
  }

  return g;
}

export function createPineTree(seed: number): THREE.Group {
  const g = new THREE.Group();
  const s = 0.85 + (seed % 5) * 0.08;
  const trunkMat = getSharedMat('pine_trunk', () => new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.95 }));
  const foliageMat = getSharedMat('pine_foliage', () => new THREE.MeshStandardMaterial({ color: 0x0e1f15, roughness: 0.88 }));
  const snowMat = getSharedMat('pine_snow', () => new THREE.MeshStandardMaterial({ color: 0xdbe7f4, roughness: 0.9 }));

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 2.2 * s, 6), trunkMat);
  trunk.position.y = 1.1 * s;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45 * s, 2.6 * s, 6), foliageMat);
  c1.position.y = 2.8 * s;
  const s1 = new THREE.Mesh(new THREE.ConeGeometry(1.32 * s, 1.05 * s, 6), snowMat);
  s1.position.y = 3.55 * s;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.1 * s, 2.2 * s, 6), foliageMat);
  c2.position.y = 4.2 * s;
  const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.95 * s, 1.15 * s, 6), snowMat);
  s2.position.y = 4.78 * s;
  g.add(trunk, c1, s1, c2, s2);
  return g;
}

export function createMergedPineForest(coords: ReadonlyArray<[number, number]>, yBase = -0.08): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = getSharedMat('pine_trunk', () => new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.95 }));
  const foliageMat = getSharedMat('pine_foliage', () => new THREE.MeshStandardMaterial({ color: 0x0e1f15, roughness: 0.88 }));
  const snowMat = getSharedMat('pine_snow', () => new THREE.MeshStandardMaterial({ color: 0xdbe7f4, roughness: 0.9 }));

  const trunkGeos: THREE.BufferGeometry[] = [];
  const foliageGeos: THREE.BufferGeometry[] = [];
  const snowGeos: THREE.BufferGeometry[] = [];

  coords.forEach(([tx, tz], seed) => {
    const s = 0.85 + (seed % 5) * 0.08;
    const trunk = new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 2.2 * s, 6);
    trunk.translate(tx, yBase + 1.1 * s, tz);
    trunkGeos.push(trunk);

    const c1 = new THREE.ConeGeometry(1.45 * s, 2.6 * s, 6);
    c1.translate(tx, yBase + 2.8 * s, tz);
    foliageGeos.push(c1);

    const s1 = new THREE.ConeGeometry(1.32 * s, 1.05 * s, 6);
    s1.translate(tx, yBase + 3.55 * s, tz);
    snowGeos.push(s1);

    const c2 = new THREE.ConeGeometry(1.1 * s, 2.2 * s, 6);
    c2.translate(tx, yBase + 4.2 * s, tz);
    foliageGeos.push(c2);

    const s2 = new THREE.ConeGeometry(0.95 * s, 1.15 * s, 6);
    s2.translate(tx, yBase + 4.78 * s, tz);
    snowGeos.push(s2);
  });

  const tMerged = mergeGeometries(trunkGeos, false);
  const fMerged = mergeGeometries(foliageGeos, false);
  const sMerged = mergeGeometries(snowGeos, false);
  for (const geo of trunkGeos) geo.dispose();
  for (const geo of foliageGeos) geo.dispose();
  for (const geo of snowGeos) geo.dispose();

  if (tMerged) {
    const m = new THREE.Mesh(tMerged, trunkMat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  if (fMerged) {
    const m = new THREE.Mesh(fMerged, foliageMat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  if (sMerged) {
    const m = new THREE.Mesh(sMerged, snowMat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }

  return g;
}

export function createCeilingFixture(
  kind: 'chandelier' | 'lamp' | 'beacon' | 'lantern',
  colorHex: number,
  perInstanceBulb = false
): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const brassMat = getSharedMat('fix_brass', () => new THREE.MeshStandardMaterial({ color: 0x9b742c, roughness: 0.52, metalness: 0.62 }));
  const ironMat = getSharedMat('fix_iron', () => new THREE.MeshStandardMaterial({ color: 0x1a222d, roughness: 0.64, metalness: 0.54 }));
  const makeBulbMat = () =>
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.8,
      roughness: 0.25,
    });
  const bulbMat = perInstanceBulb ? makeBulbMat() : getSharedMat(`fix_bulb_${colorHex}`, makeBulbMat);

  if (kind === 'chandelier') {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.8, 6), brassMat);
    chain.position.y = 0.9;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.048, 6, 14), brassMat);
    ring.rotation.x = Math.PI / 2;
    g.add(chain, ring);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.24, 6), bulbMat);
      candle.position.set(Math.cos(ang) * 0.72, 0.14, Math.sin(ang) * 0.72);
      g.add(candle);
    }
  } else if (kind === 'beacon') {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 10), ironMat);
    housing.position.y = 0.14;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMat);
    g.add(housing, dome);
  } else if (kind === 'lantern') {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 6), ironMat);
    post.position.y = 0.22;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.26, 6), bulbMat);
    g.add(post, glass);
  } else {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.8, 6), ironMat);
    cord.position.y = 0.45;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 10), ironMat);
    shade.position.y = 0.08;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bulbMat);
    bulb.position.y = -0.02;
    g.add(cord, shade, bulb);
  }

  return { group: g, bulbMat };
}

export function createContainerModel(
  container: ContainerDef,
  textures: ProceduralTextureSet
): ContainerRig {
  const group = new THREE.Group();
  const oakMat = getSharedMat(`prop_oakWood_${textures.oakWood.uuid}`, () =>
    new THREE.MeshStandardMaterial({
      map: textures.oakWood,
      normalMap: textures.oakWoodNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.oakWoodRough,
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.2,
    })
  );
  const trimMat = getSharedMat('prop_trimWood', () =>
    new THREE.MeshStandardMaterial({ color: 0x26150b, roughness: 0.84, metalness: 0.03, envMapIntensity: 0.2 })
  );
  const interiorMat = getSharedMat('cont_interior', () =>
    new THREE.MeshStandardMaterial({ color: 0x170e09, roughness: 0.92, envMapIntensity: 0.14 })
  );
  const brassMat = getSharedMat('prop_brass', () =>
    new THREE.MeshStandardMaterial({ color: 0xb38b3e, roughness: 0.48, metalness: 0.65, envMapIntensity: 0.36 })
  );

  let leftDoorPivot: THREE.Group | undefined;
  let rightDoorPivot: THREE.Group | undefined;
  let drawerPivot: THREE.Group | undefined;

  if (container.kind === 'cupboard') {
    for (const lx of [-0.52, 0.52]) {
      for (const lz of [-0.24, 0.24]) {
        const foot = buildTurnedWoodLeg(0.14, 0.045, trimMat);
        foot.position.set(lx, 0, lz);
        group.add(foot);
      }
    }

    const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.07, 0.66), oakMat);
    bottom.position.y = 0.175;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.7), oakMat);
    top.position.y = 1.84;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 0.74), trimMat);
    crown.position.y = 1.91;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.62, 0.06), interiorMat);
    back.position.set(0, 1.0, -0.29);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.62, 0.64), oakMat);
    sideL.position.set(-0.58, 1.0, 0);
    const sideR = sideL.clone();
    sideR.position.x = 0.58;
    const midShelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.56), oakMat);
    midShelf.position.set(0, 0.895, -0.02);
    midShelf.receiveShadow = true;
    group.add(bottom, top, crown, back, sideL, sideR, midShelf);

    leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-0.54, 0.21, 0.3);
    const doorW = 0.53;
    const doorH = 1.58;
    const leafL = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.045), oakMat);
    leafL.position.set(doorW / 2, doorH / 2, 0);
    leafL.castShadow = true;
    const panelL = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.7, doorH * 0.72, 0.055), trimMat);
    panelL.position.set(doorW / 2, doorH / 2, 0.005);
    const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), brassMat);
    knobL.position.set(doorW - 0.07, 0.76, 0.036);
    leftDoorPivot.add(leafL, panelL, knobL);

    rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(0.54, 0.21, 0.3);
    const leafR = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.045), oakMat);
    leafR.position.set(-doorW / 2, doorH / 2, 0);
    leafR.castShadow = true;
    const panelR = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.7, doorH * 0.72, 0.055), trimMat);
    panelR.position.set(-doorW / 2, doorH / 2, 0.005);
    const knobR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), brassMat);
    knobR.position.set(-(doorW - 0.07), 0.76, 0.036);
    rightDoorPivot.add(leafR, panelR, knobR);

    group.add(leftDoorPivot, rightDoorPivot);
  } else {
    // Drawer chest with turned feet, lower fixed drawers, and sliding top drawer tray
    for (const lx of [-0.52, 0.52]) {
      for (const lz of [-0.24, 0.24]) {
        const foot = buildTurnedWoodLeg(0.14, 0.045, trimMat);
        foot.position.set(lx, 0, lz);
        group.add(foot);
      }
    }

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.54, 0.64), oakMat);
    lowerBody.position.y = 0.41;
    lowerBody.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.07, 0.68), trimMat);
    top.position.y = 0.995;
    top.receiveShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.28, 0.05), interiorMat);
    back.position.set(0, 0.82, -0.295);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.62), oakMat);
    sideL.position.set(-0.58, 0.82, 0);
    const sideR = sideL.clone();
    sideR.position.x = 0.58;
    group.add(lowerBody, top, back, sideL, sideR);

    for (const dy of [0.28, 0.53]) {
      const face = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.2, 0.035), trimMat);
      face.position.set(0, dy, 0.325);
      group.add(face);
      for (const hx of [-0.26, 0.26]) {
        const pull = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 10, Math.PI), brassMat);
        pull.rotation.z = Math.PI;
        pull.position.set(hx, dy, 0.352);
        group.add(pull);
      }
    }

    drawerPivot = new THREE.Group();
    const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.03, 0.52), interiorMat);
    trayFloor.position.set(0, 0.805, 0.01);
    const trayFront = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.21, 0.04), trimMat);
    trayFront.position.set(0, 0.83, 0.325);
    const trayBack = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 0.03), interiorMat);
    trayBack.position.set(0, 0.85, -0.24);
    const traySideL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.54), interiorMat);
    traySideL.position.set(-0.51, 0.85, 0.02);
    const traySideR = traySideL.clone();
    traySideR.position.x = 0.51;
    drawerPivot.add(trayFloor, trayFront, trayBack, traySideL, traySideR);
    for (const hx of [-0.26, 0.26]) {
      const pull = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 10, Math.PI), brassMat);
      pull.rotation.z = Math.PI;
      pull.position.set(hx, 0.83, 0.355);
      drawerPivot.add(pull);
    }
    group.add(drawerPivot);
  }

  group.position.set(container.x, 0, container.z);
  if (container.rotY) group.rotation.y = container.rotY;

  return {
    group,
    leftDoorPivot,
    rightDoorPivot,
    drawerPivot,
    currentOpen: 0,
    targetOpen: 0,
  };
}

export function createMerchantModel(
  merchant: MerchantDef,
  textures: ProceduralTextureSet
): THREE.Group {
  const group = new THREE.Group();
  const oakMat = getSharedMat(`prop_oakWood_${textures.oakWood.uuid}`, () =>
    new THREE.MeshStandardMaterial({
      map: textures.oakWood,
      normalMap: textures.oakWoodNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.oakWoodRough,
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.2,
    })
  );
  const trimMat = getSharedMat('prop_trimWood', () =>
    new THREE.MeshStandardMaterial({ color: 0x26150b, roughness: 0.84, metalness: 0.03, envMapIntensity: 0.2 })
  );
  const awningMat = getSharedMat('merch_awning', () =>
    new THREE.MeshStandardMaterial({ color: 0x5c181d, roughness: 0.9, side: THREE.DoubleSide })
  );
  const coatMat = getSharedMat('merch_coat', () =>
    new THREE.MeshStandardMaterial({ color: 0x1b1a1c, roughness: 0.92 })
  );
  const shawlMat = getSharedMat('merch_shawl', () =>
    new THREE.MeshStandardMaterial({ color: 0x38201e, roughness: 0.88 })
  );
  const skinMat = getSharedMat('merch_skin', () =>
    new THREE.MeshStandardMaterial({ color: 0x6c5b53, roughness: 0.82 })
  );
  const ironMat = getSharedMat('merch_iron', () =>
    new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.6, metalness: 0.55 })
  );
  const brassMat = getSharedMat('prop_brass', () =>
    new THREE.MeshStandardMaterial({ color: 0xb38b3e, roughness: 0.48, metalness: 0.65, envMapIntensity: 0.36 })
  );
  const flameMat = getSharedMat('merch_flame', () =>
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 2.2 })
  );

  // Wooden Merchant Wagon Counter
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.05), trimMat);
  bed.position.set(0, 0.38, 0.05);
  const counterFront = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.54, 0.44), oakMat);
  counterFront.position.set(0, 0.68, 0.32);
  counterFront.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.06, 0.54), trimMat);
  counterTop.position.set(0, 0.97, 0.32);
  group.add(bed, counterFront, counterTop);

  // Spoked Cart Wheels
  for (const wx of [-1.12, 1.12]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16), trimMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(wx, 0.38, 0.05);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), ironMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.38, 0.05);
    group.add(rim, hub);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 6), trimMat);
      spoke.rotation.x = (s * Math.PI) / 4;
      spoke.position.set(wx, 0.38, 0.05);
      group.add(spoke);
    }
  }

  // Timber Canopy Posts & Pitched Awning
  for (const px of [-1.02, 1.02]) {
    for (const pz of [-0.42, 0.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 2.05, 8), trimMat);
      post.position.set(px, 1.4, pz);
      group.add(post);
    }
  }
  const awningLeft = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.04, 1.24), awningMat);
  awningLeft.position.set(-0.56, 2.48, 0.04);
  awningLeft.rotation.z = 0.22;
  const awningRight = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.04, 1.24), awningMat);
  awningRight.position.set(0.56, 2.48, 0.04);
  awningRight.rotation.z = -0.22;
  group.add(awningLeft, awningRight);

  // Hanging Brass Lantern
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.28), ironMat);
  arm.position.set(1.02, 2.05, 0.62);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6), ironMat);
  chain.position.set(1.02, 1.94, 0.72);
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.18, 6), flameMat);
  lanternBody.position.set(1.02, 1.78, 0.72);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 6), brassMat);
  lanternCap.position.set(1.02, 1.9, 0.72);
  group.add(arm, chain, lanternBody, lanternCap);

  // Goods on Counter (Tonic bottle, Brass scale/case, Ammo box)
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.22), oakMat);
  crate.position.set(-0.68, 1.08, 0.32);
  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 0.2, 10),
    getSharedMat('merch_tonic', () => new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25, transparent: true, opacity: 0.85 }))
  );
  bottle.position.set(0.65, 1.1, 0.34);
  const coinTray = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.03, 12), brassMat);
  coinTray.position.set(0.35, 1.015, 0.35);
  group.add(crate, bottle, coinTray);

  // Sculpted Hooded Merchant NPC standing behind the counter (z = -0.18)
  const npc = new THREE.Group();
  npc.position.set(0, 0.44, -0.18);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.05, 12), coatMat);
  robe.position.y = 0.52;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.28, 5, 10), shawlMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(0.75, 1.0, 0.85);
  shoulders.position.y = 1.04;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.055, 6, 12), shawlMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.18;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.34, 10), coatMat);
  hood.position.set(0, 1.38, -0.02);
  hood.rotation.x = 0.25;
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), skinMat);
  face.scale.set(0.88, 1.05, 0.92);
  face.position.set(0, 1.31, 0.04);
  const eyeMat = getSharedMat('merch_eye', () => new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), eyeMat);
  eyeL.position.set(-0.04, 1.33, 0.145);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.04;
  for (const sx of [-0.24, 0.24]) {
    const armNpc = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 4, 8), coatMat);
    armNpc.rotation.x = -Math.PI / 3.2;
    armNpc.position.set(sx, 0.82, 0.18);
    npc.add(armNpc);
  }
  npc.add(robe, shoulders, collar, hood, face, eyeL, eyeR);
  group.add(npc);

  group.position.set(merchant.x, 0, merchant.z);
  if (merchant.rotY) group.rotation.y = merchant.rotY;
  return group;
}

/**
 * 6-Floor Ashwood Castle Switchback Stone Staircase (x: 44..50, z: -74..-44, y: -8.0..12.6)
 */
export function createCastleStaircase(
  castleFloorMat: THREE.Material,
  stoneMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const railMat = getSharedMat('castle_stair_rail', () =>
    new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.56, metalness: 0.55, envMapIntensity: 0.28 })
  );

  const floorGeos: THREE.BufferGeometry[] = [];
  const stepGeos: THREE.BufferGeometry[] = [];
  const railGeos: THREE.BufferGeometry[] = [];

  // South landings (x: 44..50, z: -50..-44) at B2 (-8.0), 1F (0.0), 3F (8.4)
  for (const ly of [-8.0, 0.0, 8.4]) {
    const slab = new THREE.BoxGeometry(6.0, 0.22, 6.0);
    slab.translate(47.0, ly - 0.11, -47.0);
    floorGeos.push(slab);
  }
  // North landings (x: 44..50, z: -74..-64) at B1 (-4.0), 2F (4.2), 4F (12.6)
  for (const ly of [-4.0, 4.2, 12.6]) {
    const slab = new THREE.BoxGeometry(6.0, 0.22, 10.0);
    slab.translate(47.0, ly - 0.11, -69.0);
    floorGeos.push(slab);
  }

  const buildFlight = (
    xCenter: number,
    yStart: number,
    yEnd: number,
    zStart: number,
    zEnd: number,
    railX: number
  ) => {
    const steps = 20;
    const spanZ = Math.abs(zEnd - zStart);
    const stepD = spanZ / steps;
    const rise = yEnd - yStart;
    const stepH = rise / steps;
    const dir = Math.sign(zEnd - zStart);

    for (let i = 0; i < steps; i++) {
      const y = yStart + (i + 0.5) * stepH;
      const z = zStart + dir * (i + 0.5) * stepD;
      const tread = new THREE.BoxGeometry(2.75, stepH + 0.06, stepD + 0.06);
      tread.translate(xCenter, y, z);
      stepGeos.push(tread);
    }

    const diag = Math.hypot(spanZ, rise);
    const rail = new THREE.BoxGeometry(0.09, 0.09, diag);
    rail.rotateX(dir > 0 ? -Math.atan2(rise, spanZ) : Math.atan2(rise, spanZ));
    rail.translate(railX, (yStart + yEnd) / 2 + 0.96, (zStart + zEnd) / 2);
    railGeos.push(rail);
  };

  // West Lane (x: 45.55, South -50 -> North -64): B2->B1, 1F->2F, 3F->4F
  buildFlight(45.55, -8.0, -4.0, -50.0, -64.0, 44.22);
  buildFlight(45.55, 0.0, 4.2, -50.0, -64.0, 44.22);
  buildFlight(45.55, 8.4, 12.6, -50.0, -64.0, 44.22);

  // East Lane (x: 48.55, North -64 -> South -50): B1->1F, 2F->3F
  buildFlight(48.55, -4.0, 0.0, -64.0, -50.0, 49.78);
  buildFlight(48.55, 4.2, 8.4, -64.0, -50.0, 49.78);

  // Edge guard rails on terminal ends without connecting East flights (B2 south & 4F north)
  const b2Guard = new THREE.BoxGeometry(2.9, 1.0, 0.08);
  b2Guard.translate(48.5, -7.5, -50.0);
  railGeos.push(b2Guard);
  const f4Guard = new THREE.BoxGeometry(2.9, 1.0, 0.08);
  f4Guard.translate(48.5, 13.1, -64.0);
  railGeos.push(f4Guard);

  const fMerged = mergeGeometries(floorGeos, false);
  const sMerged = mergeGeometries(stepGeos, false);
  const rMerged = mergeGeometries(railGeos, false);
  for (const geo of floorGeos) geo.dispose();
  for (const geo of stepGeos) geo.dispose();
  for (const geo of railGeos) geo.dispose();

  if (fMerged) {
    const m = new THREE.Mesh(fMerged, castleFloorMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (sMerged) {
    const m = new THREE.Mesh(sMerged, stoneMat);
    m.receiveShadow = true;
    g.add(m);
  }
  if (rMerged) {
    g.add(new THREE.Mesh(rMerged, railMat));
  }

  return g;
}

export interface PlayerCharacterRig {
  group: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  gunHold: THREE.Group;
  muzzleFlash: THREE.Mesh;
  flashLensMat: THREE.MeshStandardMaterial;
  weaponMeshes: Record<WeaponId, THREE.Group>;
  backWeaponMeshes: Partial<Record<WeaponId, THREE.Group>>;
  holsterMeshes: Partial<Record<WeaponId, THREE.Group>>;
}

/**
 * Third-person Leon S. Kennedy articulated survival-horror rig (RE4 shearling leather flight jacket,
 * parted blonde-brown curtain hair, sculpted cheekbones & jawline, chest harness, drop-leg holster,
 * back-slung long weapons, and detailed hand weapons)
 */
export function createPlayerCharacterModel(): PlayerCharacterRig {
  const group = new THREE.Group();
  const lt = getLeonCharacterTextures();

  // Lifelike RE4 Leon S. Kennedy PBR Materials (distressed leather, wool shearling, pores/stubble skin, hair strands, twill fabric)
  const coatMat = getSharedMat('p3_leon_jacket_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lt.leatherMap,
      bumpMap: lt.leatherBump,
      bumpScale: 0.014,
      roughness: 0.72,
      metalness: 0.03,
      envMapIntensity: 0.16,
    })
  );
  const coatSeamMat = getSharedMat('p3_leon_jacket_seam_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xa68976,
      map: lt.leatherMap,
      bumpMap: lt.leatherBump,
      bumpScale: 0.012,
      roughness: 0.80,
      metalness: 0.02,
      envMapIntensity: 0.12,
    })
  );
  const shearlingMat = getSharedMat('p3_leon_shearling_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lt.shearlingMap,
      bumpMap: lt.shearlingBump,
      bumpScale: 0.022,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.10,
    })
  );
  const sweaterMat = getSharedMat('p3_leon_shirt_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0x16202e,
      bumpMap: lt.fabricBump,
      bumpScale: 0.008,
      roughness: 0.90,
      metalness: 0.0,
      envMapIntensity: 0.10,
    })
  );
  const pantsMat = getSharedMat('p3_leon_pants_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lt.fabricMap,
      bumpMap: lt.fabricBump,
      bumpScale: 0.011,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.10,
    })
  );
  const pocketMat = getSharedMat('p3_leon_pocket_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xc2c8d0,
      map: lt.fabricMap,
      bumpMap: lt.fabricBump,
      bumpScale: 0.01,
      roughness: 0.90,
      metalness: 0.0,
      envMapIntensity: 0.09,
    })
  );
  const leatherMat = getSharedMat('p3_leather_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0x1a130e,
      bumpMap: lt.leatherBump,
      bumpScale: 0.012,
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.14,
    })
  );
  const bootMat = getSharedMat('p3_boot_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0x121317,
      bumpMap: lt.leatherBump,
      bumpScale: 0.014,
      roughness: 0.76,
      metalness: 0.04,
      envMapIntensity: 0.14,
    })
  );
  const gloveMat = getSharedMat('p3_glove_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0x17181d,
      bumpMap: lt.leatherBump,
      bumpScale: 0.01,
      roughness: 0.80,
      metalness: 0.03,
      envMapIntensity: 0.12,
    })
  );
  const skinMat = getSharedMat('p3_leon_skin_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lt.skinMap,
      bumpMap: lt.skinBump,
      bumpScale: 0.0045,
      roughness: 0.62,
      metalness: 0.0,
      envMapIntensity: 0.12,
    })
  );
  const skinShadowMat = getSharedMat('p3_leon_skin_shadow_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xdfb9a8,
      map: lt.skinMap,
      bumpMap: lt.skinBump,
      bumpScale: 0.0045,
      roughness: 0.68,
      metalness: 0.0,
      envMapIntensity: 0.08,
    })
  );
  const lipMat = getSharedMat('p3_leon_lips_v4', () =>
    new THREE.MeshStandardMaterial({ color: 0xa26658, roughness: 0.56, metalness: 0.0, envMapIntensity: 0.10 })
  );
  const hairMat = getSharedMat('p3_leon_hair_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lt.hairMap,
      bumpMap: lt.hairBump,
      bumpScale: 0.012,
      roughness: 0.74,
      metalness: 0.02,
      envMapIntensity: 0.14,
    })
  );
  const hairDarkMat = getSharedMat('p3_leon_hair_dark_v4', () =>
    new THREE.MeshStandardMaterial({
      color: 0xc2a88c,
      map: lt.hairMap,
      bumpMap: lt.hairBump,
      bumpScale: 0.012,
      roughness: 0.78,
      metalness: 0.01,
      envMapIntensity: 0.10,
    })
  );
  const scleraMat = getSharedMat('p3_leon_sclera_v4', () =>
    new THREE.MeshStandardMaterial({ color: 0xe6e1da, roughness: 0.22, metalness: 0.0, envMapIntensity: 0.24 })
  );
  const eyeIrisMat = getSharedMat('p3_leon_eye_v4', () =>
    new THREE.MeshStandardMaterial({ color: 0x2b5070, roughness: 0.14, metalness: 0.05, envMapIntensity: 0.35 })
  );
  const pupilMat = getSharedMat('p3_leon_pupil_v4', () =>
    new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.08 })
  );
  const brassMat = getSharedMat('p3_brass_v3', () =>
    new THREE.MeshStandardMaterial({ color: 0x9e7a36, roughness: 0.48, metalness: 0.58, envMapIntensity: 0.24 })
  );
  const steelMat = getSharedMat('p3_steel_v3', () =>
    new THREE.MeshStandardMaterial({ color: 0x626d7c, roughness: 0.48, metalness: 0.55, envMapIntensity: 0.24 })
  );
  const woodMat = getSharedMat('p3_wood_v3', () =>
    new THREE.MeshStandardMaterial({ color: 0x4b2917, roughness: 0.85, metalness: 0.0, envMapIntensity: 0.10 })
  );
  const flashLensMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xffe6ad,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  // Pelvis root at y = 0.90 (anatomical hip center)
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.90;
  group.add(pelvis);

  const hipGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.125, -0.105),
      new THREE.Vector2(0.144, -0.045),
      new THREE.Vector2(0.146, 0.025),
      new THREE.Vector2(0.135, 0.085),
    ],
    22
  );
  hipGeo.scale(1.10, 1.0, 0.72);
  const hipMesh = new THREE.Mesh(hipGeo, pantsMat);
  pelvis.add(hipMesh);

  // Utility leather belt, brass buckle, tactical ammo pouches & rear knife scabbard
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.147, 0.149, 0.046, 22), leatherMat);
  belt.scale.set(1.10, 1.0, 0.74);
  belt.position.y = 0.052;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.040, 0.022), brassMat);
  buckle.position.set(0, 0.052, 0.114);
  const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.086, 0.048), leatherMat);
  pouchL.position.set(-0.158, 0.026, 0.028);
  const pouchFlapL = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.028, 0.052), coatSeamMat);
  pouchFlapL.position.set(-0.158, 0.056, 0.03);
  const pouchBack = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.068, 0.048), leatherMat);
  pouchBack.position.set(0.045, 0.032, -0.118);
  const beltRadio = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.082, 0.034), bootMat);
  beltRadio.position.set(-0.085, 0.04, -0.114);
  pelvis.add(belt, buckle, pouchL, pouchFlapL, pouchBack, beltRadio);

  // Fitted RE4 leather flight jacket waist hem + dense wool shearling lining
  const jacketHem = new THREE.Mesh(new THREE.CylinderGeometry(0.149, 0.154, 0.092, 22), coatMat);
  jacketHem.scale.set(1.12, 1.0, 0.75);
  jacketHem.position.y = 0.08;
  const shearlingTrim = new THREE.Mesh(new THREE.TorusGeometry(0.143, 0.013, 8, 22), shearlingMat);
  shearlingTrim.rotation.x = Math.PI / 2;
  shearlingTrim.scale.set(1.13, 0.77, 1.0);
  shearlingTrim.position.y = 0.032;
  pelvis.add(jacketHem, shearlingTrim);

  // Articulated Spine / Upper Torso (athletic tailored bomber silhouette + stitched seams & central zip)
  const spine = new THREE.Group();
  spine.position.y = 0.06;
  pelvis.add(spine);

  const torsoPts = [
    new THREE.Vector2(0.130, 0.0),
    new THREE.Vector2(0.139, 0.11),
    new THREE.Vector2(0.166, 0.27),
    new THREE.Vector2(0.184, 0.43),
    new THREE.Vector2(0.158, 0.515),
    new THREE.Vector2(0.070, 0.562),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 24);
  torsoGeo.scale(1.15, 1.0, 0.69);
  const torsoMesh = new THREE.Mesh(torsoGeo, coatMat);
  spine.add(torsoMesh);

  // Sculpted Trapezius Slope & Deltoid Bridges so shoulders flow naturally into arms
  for (const sx of [-1, 1]) {
    const trapBridge = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), coatMat);
    trapBridge.scale.set(1.15, 0.72, 0.86);
    trapBridge.position.set(sx * 0.125, 0.495, -0.004);
    const deltoidCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), coatMat);
    deltoidCap.scale.set(0.92, 1.04, 0.92);
    deltoidCap.position.set(sx * 0.205, 0.456, 0.0);
    const panelSeam = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.38, 0.011), coatSeamMat);
    panelSeam.position.set(sx * 0.103, 0.24, 0.097);
    panelSeam.rotation.z = sx * -0.09;
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.017, 0.056), coatSeamMat);
    ep.position.set(sx * 0.155, 0.526, 0.005);
    ep.rotation.z = sx * -0.26;
    const epSnap = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 10), brassMat);
    epSnap.position.set(sx * 0.122, 0.534, 0.008);
    spine.add(trapBridge, deltoidCap, panelSeam, ep, epSnap);
  }

  // Jacket structural seams & heavy brass zipper placket
  const zipTrack = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.27, 0.014), steelMat);
  zipTrack.position.set(0, 0.15, 0.114);
  const zipPull = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.026, 0.015), brassMat);
  zipPull.position.set(0, 0.27, 0.121);
  const zipPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.014), coatSeamMat);
  zipPlacket.position.set(-0.012, 0.15, 0.110);
  spine.add(zipTrack, zipPull, zipPlacket);

  // Navy compression henley V-insert + plush layered shearling fleece collar & lapels
  const undershirt = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.075, 0.27, 16), sweaterMat);
  undershirt.scale.set(1.0, 1.0, 0.58);
  undershirt.position.set(0, 0.395, 0.086);
  const henleyPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.135, 0.012), leatherMat);
  henleyPlacket.position.set(0, 0.425, 0.125);
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.25, 0.034), shearlingMat);
  lapelL.position.set(-0.072, 0.395, 0.116);
  lapelL.rotation.set(-0.06, 0.2, -0.25);
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.25, 0.034), shearlingMat);
  lapelR.position.set(0.072, 0.395, 0.116);
  lapelR.rotation.set(-0.06, -0.2, 0.25);

  const collarArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.094, 0.116, 0.12, 22, 1, true, Math.PI * 0.24, Math.PI * 1.52),
    shearlingMat
  );
  collarArc.position.set(0, 0.542, -0.012);
  collarArc.rotation.y = Math.PI * 0.5;
  collarArc.rotation.x = -0.08;
  const collarRoll = new THREE.Mesh(
    new THREE.TorusGeometry(0.104, 0.021, 10, 22, Math.PI * 1.48),
    shearlingMat
  );
  collarRoll.rotation.set(Math.PI / 2 - 0.1, 0, Math.PI * 0.78);
  collarRoll.position.set(0, 0.588, -0.015);
  spine.add(undershirt, henleyPlacket, lapelL, lapelR, collarArc, collarRoll);

  // Twin Shoulder Holster Harness + D.S.O. Shoulder Radio & Tactical Chest Flashlight
  const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.46, 0.275), leatherMat);
  strapL.position.set(-0.086, 0.31, 0);
  strapL.rotation.z = 0.34;
  const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.46, 0.275), leatherMat);
  strapR.position.set(0.086, 0.31, 0);
  strapR.rotation.z = -0.34;
  const chestBridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.016), leatherMat);
  chestBridge.position.set(0, 0.27, 0.122);
  const chestBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.028, 0.02), brassMat);
  chestBuckle.position.set(0, 0.27, 0.126);
  const radioBody = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.068, 0.026), bootMat);
  radioBody.position.set(0.132, 0.455, 0.104);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.08, 6), bootMat);
  radioAnt.position.set(0.142, 0.515, 0.104);
  const harnessRingL = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 10), brassMat);
  harnessRingL.position.set(-0.145, 0.44, 0.100);
  const flashBody = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.105, 12), steelMat);
  flashBody.rotation.x = Math.PI / 2;
  flashBody.position.set(-0.146, 0.44, 0.114);
  const flashBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.02, 0.02, 12), bootMat);
  flashBezel.rotation.x = Math.PI / 2;
  flashBezel.position.set(-0.146, 0.44, 0.160);
  const flashLens = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), flashLensMat);
  flashLens.position.set(-0.146, 0.44, 0.171);
  spine.add(strapL, strapR, chestBridge, chestBuckle, radioBody, radioAnt, harnessRingL, flashBody, flashBezel, flashLens);

  // Back Weapon Sling Mount (shows unequipped owned long weapons hanging diagonally across Leon's back)
  const backMount = new THREE.Group();
  backMount.position.set(0.02, 0.28, -0.140);
  backMount.rotation.z = -0.46;
  spine.add(backMount);

  const backSling = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.52, 0.013), leatherMat);
  backSling.position.set(0, 0, 0.01);
  backMount.add(backSling);

  // Lifelike Anatomical Neck, Facial Structure & Detailed RE4 Curtain Hair
  const head = new THREE.Group();
  head.position.set(0, 0.584, 0.012);
  spine.add(head);

  const neckPts = [
    new THREE.Vector2(0.058, -0.055),
    new THREE.Vector2(0.048, -0.01),
    new THREE.Vector2(0.044, 0.048),
  ];
  const neck = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 20), skinShadowMat);
  neck.scale.set(0.92, 1.0, 1.00);
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.097, 28, 22), skinMat);
  cranium.scale.set(0.83, 1.06, 0.98);
  cranium.position.set(0, 0.104, -0.002);

  // Tapered anatomical mandible jawline + chin cleft + subtle Adam's apple contour
  const jawContour = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.021, 0.013),
        new THREE.Vector2(0.044, 0.028),
        new THREE.Vector2(0.063, 0.054),
        new THREE.Vector2(0.069, 0.088),
        new THREE.Vector2(0.061, 0.108),
      ],
      24
    ),
    skinMat
  );
  jawContour.scale.set(1.03, 1.0, 0.90);
  jawContour.position.set(0, 0.005, 0.023);

  const chinTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), skinMat);
  chinTip.scale.set(0.92, 0.78, 1.02);
  chinTip.position.set(0, 0.025, 0.070);

  // Sculpted Nasal Bridge, Nasal Tip, Alar Wings & Nostril Shadows
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.0076, 0.032, 6, 10), skinMat);
  noseBridge.rotation.x = -0.25;
  noseBridge.position.set(0, 0.091, 0.088);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.010, 14, 10), skinMat);
  noseTip.scale.set(0.88, 0.82, 1.08);
  noseTip.position.set(0, 0.073, 0.097);
  const noseShadow = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), skinShadowMat);
  noseShadow.scale.set(1.25, 0.42, 0.78);
  noseShadow.position.set(0, 0.067, 0.091);

  // Natural Lips & Mouth Seam
  const upperLip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0038, 0.023, 5, 10), lipMat);
  upperLip.rotation.z = Math.PI / 2;
  upperLip.position.set(0, 0.050, 0.085);
  const lowerLip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.017, 5, 10), lipMat);
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, 0.044, 0.083);
  const mouthSeam = new THREE.Mesh(new THREE.CapsuleGeometry(0.0014, 0.025, 3, 6), hairDarkMat);
  mouthSeam.rotation.z = Math.PI / 2;
  mouthSeam.position.set(0, 0.047, 0.086);

  const browRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.010, 0.064, 5, 12), skinMat);
  browRidge.rotation.z = Math.PI / 2;
  browRidge.position.set(0, 0.114, 0.080);

  head.add(cranium, jawContour, chinTip, noseBridge, noseTip, noseShadow, upperLip, lowerLip, mouthSeam, browRidge);

  for (const sx of [-1, 1]) {
    const cheekBone = new THREE.Mesh(new THREE.SphereGeometry(0.030, 14, 12), skinMat);
    cheekBone.scale.set(0.74, 0.82, 0.96);
    cheekBone.position.set(sx * 0.047, 0.076, 0.060);

    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 10, 8), skinShadowMat);
    eyeSocket.scale.set(1.12, 0.72, 0.5);
    eyeSocket.position.set(sx * 0.029, 0.101, 0.079);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0108, 12, 10), scleraMat);
    sclera.scale.set(1.06, 0.72, 0.65);
    sclera.position.set(sx * 0.029, 0.101, 0.082);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 12, 10), eyeIrisMat);
    iris.position.set(sx * 0.029, 0.101, 0.088);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0031, 8, 8), pupilMat);
    pupil.position.set(sx * 0.029, 0.101, 0.092);

    const upperLid = new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, 0.018, 4, 8), skinShadowMat);
    upperLid.rotation.z = Math.PI / 2 + sx * -0.07;
    upperLid.position.set(sx * 0.029, 0.107, 0.086);

    const lowerLid = new THREE.Mesh(new THREE.CapsuleGeometry(0.0020, 0.016, 4, 8), skinShadowMat);
    lowerLid.rotation.z = Math.PI / 2 + sx * 0.05;
    lowerLid.position.set(sx * 0.029, 0.095, 0.085);

    const eyebrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0034, 0.026, 4, 8), hairDarkMat);
    eyebrow.rotation.z = Math.PI / 2 + sx * -0.11;
    eyebrow.position.set(sx * 0.030, 0.117, 0.086);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.020, 12, 10), skinMat);
    ear.scale.set(0.32, 0.98, 0.68);
    ear.position.set(sx * 0.083, 0.091, -0.006);
    const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0042, 6, 12), skinShadowMat);
    earRim.rotation.y = Math.PI / 2;
    earRim.position.set(sx * 0.084, 0.091, -0.006);

    const nostrilWing = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 8, 6), skinMat);
    nostrilWing.position.set(sx * 0.0082, 0.071, 0.091);

    head.add(cheekBone, eyeSocket, sclera, iris, pupil, upperLid, lowerLid, eyebrow, ear, earRim, nostrilWing);
  }

  // Iconic RE4 Leon S. Kennedy Asymmetrical 60/40 Layered Curtain Hair (richer strand texture, temples & nape)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.107, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.59),
    hairMat
  );
  hairCrown.scale.set(0.88, 1.06, 1.04);
  hairCrown.rotation.x = -0.22;
  hairCrown.position.set(0, 0.112, -0.012);

  const hairBack = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.065, -0.064),
        new THREE.Vector2(0.086, -0.015),
        new THREE.Vector2(0.094, 0.042),
        new THREE.Vector2(0.090, 0.074),
      ],
      20
    ),
    hairDarkMat
  );
  hairBack.scale.set(0.92, 1.0, 0.74);
  hairBack.position.set(0, 0.072, -0.047);
  head.add(hairCrown, hairBack);

  const buildSweptHairStrand = (
    len: number,
    rad: number,
    px: number,
    py: number,
    pz: number,
    rx: number,
    ry: number,
    rz: number,
    mat: THREE.Material
  ) => {
    const pts = [
      new THREE.Vector2(0.001, -len * 0.5),
      new THREE.Vector2(rad * 0.72, -len * 0.22),
      new THREE.Vector2(rad, 0.05 * len),
      new THREE.Vector2(rad * 0.82, len * 0.34),
      new THREE.Vector2(0.001, len * 0.5),
    ];
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 10), mat);
    m.scale.set(1.25, 1.0, 0.40);
    m.rotation.set(rx, ry, rz);
    m.position.set(px, py, pz);
    head.add(m);
  };

  // Classic RE4 60/40 Curtain Fringe + layered temple & occipital strands
  buildSweptHairStrand(0.128, 0.024, -0.048, 0.145, 0.074, 0.78, 0.26, 0.48, hairMat);
  buildSweptHairStrand(0.116, 0.021, -0.032, 0.131, 0.086, 0.62, 0.18, 0.36, hairMat);
  buildSweptHairStrand(0.105, 0.020, -0.070, 0.128, 0.050, 0.55, 0.44, 0.28, hairDarkMat);
  buildSweptHairStrand(0.092, 0.017, -0.078, 0.102, 0.022, 0.32, 0.62, 0.12, hairDarkMat);
  buildSweptHairStrand(0.122, 0.023, 0.049, 0.147, 0.072, 0.80, -0.26, -0.42, hairMat);
  buildSweptHairStrand(0.110, 0.020, 0.035, 0.127, 0.086, 0.58, -0.22, -0.34, hairMat);
  buildSweptHairStrand(0.098, 0.019, 0.072, 0.130, 0.046, 0.52, -0.44, -0.26, hairDarkMat);
  buildSweptHairStrand(0.092, 0.017, 0.078, 0.102, 0.022, 0.32, -0.62, -0.12, hairDarkMat);
  buildSweptHairStrand(0.092, 0.022, -0.015, 0.175, 0.062, 1.08, 0.14, 0.34, hairMat);
  buildSweptHairStrand(0.088, 0.021, 0.018, 0.176, 0.060, 1.08, -0.16, -0.32, hairMat);
  buildSweptHairStrand(0.094, 0.024, 0, 0.185, 0.014, 1.38, 0, 0.08, hairMat);
  buildSweptHairStrand(0.090, 0.019, -0.062, 0.082, -0.056, -0.24, 0.4, 0.24, hairDarkMat);
  buildSweptHairStrand(0.090, 0.019, 0.062, 0.082, -0.056, -0.24, -0.4, -0.24, hairDarkMat);
  buildSweptHairStrand(0.086, 0.019, -0.028, 0.074, -0.074, -0.18, 0.15, 0.08, hairDarkMat);
  buildSweptHairStrand(0.086, 0.019, 0.028, 0.074, -0.074, -0.18, -0.15, -0.08, hairDarkMat);

  // Articulated 2-Segment Arms (LatheGeometry Sleeves -> Shearling Cuff -> Sculpted 5-Finger Tactical Gloved Hand)
  const buildArm = (sx: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.222, 0.455, 0);

    const upperSleeveGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.046, -0.27),
        new THREE.Vector2(0.052, -0.18),
        new THREE.Vector2(0.060, -0.08),
        new THREE.Vector2(0.062, 0.0),
        new THREE.Vector2(0.036, 0.052),
      ],
      16
    );
    upperSleeveGeo.scale(0.95, 1.0, 0.98);
    const upperSleeve = new THREE.Mesh(upperSleeveGeo, coatMat);
    const shoulderSeam = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.0055, 6, 14), coatSeamMat);
    shoulderSeam.rotation.y = Math.PI / 2;
    shoulderSeam.position.set(-sx * 0.018, 0.0, 0);
    arm.add(upperSleeve, shoulderSeam);

    const forearm = new THREE.Group();
    forearm.position.y = -0.27;
    arm.add(forearm);

    const elbowFold = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), coatMat);
    const lowerSleeveGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.036, -0.235),
        new THREE.Vector2(0.040, -0.16),
        new THREE.Vector2(0.047, -0.07),
        new THREE.Vector2(0.045, 0.0),
      ],
      16
    );
    const lowerSleeve = new THREE.Mesh(lowerSleeveGeo, coatMat);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0095, 8, 14), shearlingMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.225;
    const wristStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.022, 12), leatherMat);
    wristStrap.position.y = -0.242;

    // Articulated Contoured 5-Finger Tactical Gloved Hand
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.264, 0.008);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), gloveMat);
    palm.scale.set(0.92, 1.08, 0.56);
    const knuckleGuard = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.038, 4, 8), bootMat);
    knuckleGuard.rotation.z = Math.PI / 2;
    knuckleGuard.position.set(0, -0.024, 0.01);
    handGroup.add(palm, knuckleGuard);

    for (let f = 0; f < 4; f++) {
      const fx = (f - 1.5) * 0.0108 * -sx;
      const prox = new THREE.Mesh(new THREE.CapsuleGeometry(0.0052, 0.022, 4, 8), gloveMat);
      prox.position.set(fx, -0.038, 0.008);
      prox.rotation.x = 0.42;
      const dist = new THREE.Mesh(new THREE.CapsuleGeometry(0.0044, 0.018, 4, 8), gloveMat);
      dist.position.set(fx, -0.052, 0.02);
      dist.rotation.x = 1.05;
      handGroup.add(prox, dist);
    }

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0062, 0.024, 4, 8), gloveMat);
    thumb.rotation.set(0.62, 0, sx * -0.45);
    thumb.position.set(-sx * 0.024, -0.008, 0.018);
    handGroup.add(thumb);

    forearm.add(elbowFold, lowerSleeve, cuff, wristStrap, handGroup);
    return { arm, forearm };
  };

  const { arm: leftArm, forearm: leftForearm } = buildArm(-1);
  const { arm: rightArm, forearm: rightForearm } = buildArm(1);
  spine.add(leftArm, rightArm);

  // Detailed 3rd-Person World Weapon Models attached to Right Hand
  const gunHold = new THREE.Group();
  gunHold.position.set(0, -0.265, 0.022);
  rightForearm.add(gunHold);

  const buildWeaponMesh = (id: WeaponId): THREE.Group => {
    const wg = new THREE.Group();
    if (id === 'knife') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.11, 8), leatherMat);
      handle.rotation.x = Math.PI / 2;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.014, 0.012), steelMat);
      guard.position.z = 0.06;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.18, 4), steelMat);
      blade.scale.set(0.35, 1.0, 1.0);
      blade.rotation.x = Math.PI / 2;
      blade.position.z = 0.15;
      wg.add(handle, guard, blade);
    } else if (id === 'pistol') {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.095, 0.042), leatherMat);
      grip.position.set(0, -0.025, -0.01);
      grip.rotation.x = -0.22;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.19), leatherMat);
      frame.position.set(0, 0.022, 0.06);
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.21), steelMat);
      slide.position.set(0, 0.044, 0.062);
      wg.add(grip, frame, slide);
    } else if (id === 'revolver') {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.105, 0.044), woodMat);
      grip.position.set(0, -0.03, -0.015);
      grip.rotation.x = -0.3;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.062, 10), steelMat);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.set(0, 0.036, 0.05);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 10), steelMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.045, 0.17);
      wg.add(grip, cyl, barrel);
    } else if (id === 'shotgun') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.072, 0.26), woodMat);
      stock.position.set(0, -0.005, -0.10);
      stock.rotation.x = 0.08;
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.06, 0.22), bootMat);
      receiver.position.set(0, 0.02, 0.1);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.56, 10), steelMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.038, 0.36);
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10), woodMat);
      pump.rotation.x = Math.PI / 2;
      pump.position.set(0, 0.01, 0.34);
      wg.add(stock, receiver, barrel, pump);
    } else if (id === 'sniper') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.068, 0.34), woodMat);
      stock.position.set(0, 0.0, -0.06);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.68, 10), steelMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.034, 0.36);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 10), bootMat);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.074, 0.12);
      wg.add(stock, barrel, scope);
    } else if (id === 'grenade') {
      const frag = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), sweaterMat);
      frag.position.set(0, 0.01, 0.02);
      wg.add(frag);
    } else {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.16, 10), woodMat);
      bottle.position.set(0, 0.04, 0.02);
      wg.add(bottle);
    }
    return wg;
  };

  const makeWeaponGroup = (id: WeaponId): THREE.Group => {
    const wg = buildWeaponMesh(id);
    wg.visible = false;
    gunHold.add(wg);
    return wg;
  };

  const weaponMeshes: Record<WeaponId, THREE.Group> = {
    knife: makeWeaponGroup('knife'),
    pistol: makeWeaponGroup('pistol'),
    shotgun: makeWeaponGroup('shotgun'),
    revolver: makeWeaponGroup('revolver'),
    sniper: makeWeaponGroup('sniper'),
    grenade: makeWeaponGroup('grenade'),
    molotov: makeWeaponGroup('molotov'),
  };

  // Back-slung visible weapons (shotgun, sniper, knife) hanging on Leon's back sling
  const makeBackWeapon = (id: 'shotgun' | 'sniper' | 'knife', xOff: number, yOff: number, zRot = 0): THREE.Group => {
    const wg = buildWeaponMesh(id);
    wg.rotation.set(Math.PI / 2, 0, zRot);
    wg.position.set(xOff, yOff, -0.025);
    wg.visible = false;
    backMount.add(wg);
    return wg;
  };
  const backWeaponMeshes: Partial<Record<WeaponId, THREE.Group>> = {
    shotgun: makeBackWeapon('shotgun', -0.025, -0.12, 0.06),
    sniper: makeBackWeapon('sniper', 0.035, -0.10, -0.06),
    knife: makeBackWeapon('knife', -0.09, -0.18, 0.35),
  };

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.22, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.rotation.x = Math.PI / 2;
  muzzleFlash.position.set(0, 0.04, 0.38);
  muzzleFlash.visible = false;
  gunHold.add(muzzleFlash);

  const holsterMeshes: Partial<Record<WeaponId, THREE.Group>> = {};

  // Articulated 2-Segment Legs (LatheGeometry Trousers -> Knee Pad + Straps -> Calf -> Laced Combat Boot)
  const buildLeg = (sx: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(sx * 0.102, -0.02, 0);

    const thighGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.056, -0.42),
        new THREE.Vector2(0.065, -0.28),
        new THREE.Vector2(0.077, -0.12),
        new THREE.Vector2(0.081, 0.0),
      ],
      16
    );
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.092), pocketMat);
    cargoPocket.position.set(sx * 0.067, -0.22, 0.005);
    leg.add(thigh, cargoPocket);

    // Drop-leg leather tactical holster on right thigh (displays unequipped Pistol / Revolver)
    if (sx === 1) {
      const legStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.070, 0.038, 16), leatherMat);
      legStrap.position.y = -0.18;
      const holster = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.088), leatherMat);
      holster.position.set(0.075, -0.17, 0.01);
      holster.rotation.z = -0.06;
      leg.add(legStrap, holster);

      const hPistol = buildWeaponMesh('pistol');
      hPistol.scale.setScalar(0.86);
      hPistol.rotation.set(Math.PI / 2.2, 0, 0);
      hPistol.position.set(0.087, -0.13, 0.02);
      hPistol.visible = false;
      leg.add(hPistol);
      holsterMeshes.pistol = hPistol;

      const hRev = buildWeaponMesh('revolver');
      hRev.scale.setScalar(0.84);
      hRev.rotation.set(Math.PI / 2.2, 0, 0);
      hRev.position.set(0.089, -0.12, 0.025);
      hRev.visible = false;
      leg.add(hRev);
      holsterMeshes.revolver = hRev;
    }

    const shin = new THREE.Group();
    shin.position.y = -0.42;
    leg.add(shin);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), bootMat);
    kneePad.scale.set(0.95, 1.05, 0.65);
    kneePad.position.set(0, 0.0, 0.034);
    const kneeStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.056, 0.022, 14), leatherMat);
    kneeStrap.position.set(0, -0.015, 0);
    const calfGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.044, -0.30),
        new THREE.Vector2(0.050, -0.20),
        new THREE.Vector2(0.061, -0.09),
        new THREE.Vector2(0.055, 0.0),
      ],
      16
    );
    const calf = new THREE.Mesh(calfGeo, pantsMat);

    // Multi-part Tactical Combat Boot (padded cuff, laced vamp, heel counter, treaded outsole, toe cap)
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.047, 0.14, 14), bootMat);
    bootShaft.position.y = -0.34;
    const bootCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 8, 14), leatherMat);
    bootCuff.rotation.x = Math.PI / 2;
    bootCuff.position.y = -0.275;
    const bootVamp = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.068, 0.16), bootMat);
    bootVamp.position.set(0, -0.412, 0.024);
    const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), bootMat);
    bootToe.scale.set(0.96, 0.72, 1.18);
    bootToe.position.set(0, -0.418, 0.104);
    const bootLacePanel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.075, 0.016), leatherMat);
    bootLacePanel.rotation.x = -0.32;
    bootLacePanel.position.set(0, -0.355, 0.052);
    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.024, 0.215), leatherMat);
    bootSole.position.set(0, -0.45, 0.042);

    shin.add(kneePad, kneeStrap, calf, bootShaft, bootCuff, bootVamp, bootToe, bootLacePanel, bootSole);
    return { leg, shin };
  };

  const { leg: leftLeg, shin: leftShin } = buildLeg(-1);
  const { leg: rightLeg, shin: rightShin } = buildLeg(1);
  pelvis.add(leftLeg, rightLeg);

  // Subtle floor contact shadow disc beneath Leon so he feels firmly grounded in 3rd-person
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 16),
    getSharedMat('p3_leon_shadow_v4', () =>
      new THREE.MeshBasicMaterial({ color: 0x020305, transparent: true, opacity: 0.48, depthWrite: false })
    )
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.018;
  group.add(contactShadow);

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && obj !== muzzleFlash && obj !== flashLens && obj !== contactShadow) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    group,
    pelvis,
    spine,
    head,
    leftArm,
    leftForearm,
    rightArm,
    rightForearm,
    leftLeg,
    leftShin,
    rightLeg,
    rightShin,
    gunHold,
    muzzleFlash,
    flashLensMat,
    weaponMeshes,
    backWeaponMeshes,
    holsterMeshes,
  };
}

/**
 * Generates instanced floor moss patches, wild weeds, and hanging ivy vines across outdoor/ruin zones
 */
export function createVegetationCluster(
  textures: ProceduralTextureSet,
  mossBoxes: ReadonlyArray<{ x: number; y: number; z: number; s: number; rotY: number }>,
  weedSpots: ReadonlyArray<{ x: number; y: number; z: number; s: number; rotY: number }>,
  vineSpots: ReadonlyArray<{ x: number; y: number; z: number; len: number; rotY: number }>
): THREE.Group {
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  if (mossBoxes.length > 0) {
    const mossGeo = new THREE.CircleGeometry(0.9, 8);
    mossGeo.rotateX(-Math.PI / 2);
    const mossMat = getSharedMat(`veg_moss_${textures.mossVine.uuid}`, () =>
      new THREE.MeshStandardMaterial({
        map: textures.mossVine,
        normalMap: textures.mossNormal,
        color: 0x3b582c,
        roughness: 0.94,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const mossInst = new THREE.InstancedMesh(mossGeo, mossMat, mossBoxes.length);
    mossBoxes.forEach((m, idx) => {
      dummy.position.set(m.x, m.y + 0.015, m.z);
      dummy.rotation.set(0, m.rotY, 0);
      dummy.scale.set(m.s, 1, m.s * 0.82);
      dummy.updateMatrix();
      mossInst.setMatrixAt(idx, dummy.matrix);
    });
    mossInst.instanceMatrix.needsUpdate = true;
    mossInst.computeBoundingSphere();
    g.add(mossInst);
  }

  if (weedSpots.length > 0) {
    // 3 crossed grass/weed blades merged into one tuft geometry
    const bladeA = new THREE.ConeGeometry(0.08, 0.56, 4);
    bladeA.translate(0, 0.28, 0);
    const bladeB = new THREE.ConeGeometry(0.07, 0.48, 4);
    bladeB.rotateZ(0.28);
    bladeB.translate(0.11, 0.24, 0.04);
    const bladeC = new THREE.ConeGeometry(0.065, 0.44, 4);
    bladeC.rotateX(-0.26);
    bladeC.translate(-0.08, 0.22, -0.09);
    const tuftGeo = mergeGeoList([bladeA, bladeB, bladeC]);
    const weedMat = getSharedMat('veg_weed_mat', () =>
      new THREE.MeshStandardMaterial({ color: 0x2d4a22, roughness: 0.9, envMapIntensity: 0.15 })
    );
    const weedInst = new THREE.InstancedMesh(tuftGeo, weedMat, weedSpots.length);
    weedSpots.forEach((w, idx) => {
      dummy.position.set(w.x, w.y, w.z);
      dummy.rotation.set(0, w.rotY, 0);
      dummy.scale.set(w.s, w.s, w.s);
      dummy.updateMatrix();
      weedInst.setMatrixAt(idx, dummy.matrix);
    });
    weedInst.instanceMatrix.needsUpdate = true;
    weedInst.computeBoundingSphere();
    g.add(weedInst);
  }

  if (vineSpots.length > 0) {
    const vineGeo = new THREE.CylinderGeometry(0.028, 0.016, 1.0, 5);
    vineGeo.translate(0, -0.5, 0);
    const vineMat = getSharedMat(`veg_vine_${textures.mossVine.uuid}`, () =>
      new THREE.MeshStandardMaterial({
        map: textures.mossVine,
        color: 0x223b1b,
        roughness: 0.92,
      })
    );
    const vineInst = new THREE.InstancedMesh(vineGeo, vineMat, vineSpots.length);
    vineSpots.forEach((v, idx) => {
      dummy.position.set(v.x, v.y, v.z);
      dummy.rotation.set(0, v.rotY, 0);
      dummy.scale.set(1, v.len, 1);
      dummy.updateMatrix();
      vineInst.setMatrixAt(idx, dummy.matrix);
    });
    vineInst.instanceMatrix.needsUpdate = true;
    vineInst.computeBoundingSphere();
    g.add(vineInst);
  }

  return g;
}

export function createSurvivorModel(def: SurvivorDef): THREE.Group {
  const g = new THREE.Group();
  const paletteMap: Record<
    SurvivorDef['appearance'],
    { coat: number; shirt: number; pants: number; hair: number; skin: number; prop: 'lantern' | 'clipboard' | 'wrench' | 'none' }
  > = {
    soldier: { coat: 0x2f3b28, shirt: 0x1e293b, pants: 0x1c2128, hair: 0x2a1d17, skin: 0xc29378, prop: 'lantern' },
    priest: { coat: 0x1c1917, shirt: 0xe5e7eb, pants: 0x18181b, hair: 0x71717a, skin: 0xb98c74, prop: 'none' },
    captain: { coat: 0x1e3a4c, shirt: 0x334155, pants: 0x111827, hair: 0x221b18, skin: 0xb78469, prop: 'clipboard' },
    smuggler: { coat: 0x4b3624, shirt: 0x262626, pants: 0x1c1917, hair: 0x451a03, skin: 0xb58266, prop: 'lantern' },
    officer: { coat: 0x1d2d44, shirt: 0x3b4d6b, pants: 0x0f172a, hair: 0x332218, skin: 0xc5957b, prop: 'clipboard' },
    engineer: { coat: 0x365314, shirt: 0x262626, pants: 0x1c1917, hair: 0x292524, skin: 0xb58266, prop: 'wrench' },
    nurse: { coat: 0xd1d5db, shirt: 0x0f766e, pants: 0x1e293b, hair: 0x452c1e, skin: 0xc89a82, prop: 'clipboard' },
    worker: { coat: 0x78350f, shirt: 0x1f2937, pants: 0x171717, hair: 0x292524, skin: 0xc5957b, prop: 'wrench' },
    waitress: { coat: 0x7f1d1d, shirt: 0xf1f5f9, pants: 0x1f242c, hair: 0x573b26, skin: 0xcb9d84, prop: 'none' },
  };
  const pal = paletteMap[def.appearance];

  const coatMat = new THREE.MeshStandardMaterial({ color: pal.coat, roughness: 0.9, envMapIntensity: 0.08 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: pal.shirt, roughness: 0.92, envMapIntensity: 0.08 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pal.pants, roughness: 0.94, envMapIntensity: 0.08 });
  const skinMat = new THREE.MeshStandardMaterial({ color: pal.skin, roughness: 0.8, envMapIntensity: 0.08 });
  const hairMat = new THREE.MeshStandardMaterial({ color: pal.hair, roughness: 0.9, envMapIntensity: 0.06 });
  const bootMat = getSharedMat('surv_boot', () => new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.88 }));
  const eyeMat = getSharedMat('surv_eye', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));

  const torso = new THREE.Group();
  torso.position.y = 0.92;
  g.add(torso);

  for (const sx of [-0.1, 0.1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.68, 4, 10), pantsMat);
    leg.position.set(sx, 0.44, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.2), bootMat);
    boot.position.set(sx, 0.05, 0.03);
    g.add(leg, boot);
  }

  const jacket = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.14, -0.08),
        new THREE.Vector2(0.16, 0.14),
        new THREE.Vector2(0.18, 0.38),
        new THREE.Vector2(0.14, 0.52),
        new THREE.Vector2(0.06, 0.56),
      ],
      16
    ),
    coatMat
  );
  jacket.scale.set(1.12, 1.0, 0.72);
  torso.add(jacket);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.18, 12), shirtMat);
  collar.position.set(0, 0.44, 0.06);
  torso.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 0.6, 0.01);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.08, 10), skinMat);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), skinMat);
  skull.scale.set(0.86, 1.04, 0.96);
  skull.position.y = 0.1;
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.06, 0.085), skinMat);
  jaw.position.set(0, 0.055, 0.025);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.106, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
  hair.scale.set(0.9, 1.05, 1.02);
  hair.rotation.x = -0.2;
  hair.position.set(0, 0.108, -0.01);
  head.add(neck, skull, jaw, hair);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), eyeMat);
    eye.position.set(sx * 0.032, 0.105, 0.088);
    head.add(eye);
  }

  const armL = new THREE.Group();
  armL.position.set(-0.21, 0.46, 0);
  const sleeveL = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.4, 4, 10), coatMat);
  sleeveL.position.y = -0.2;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skinMat);
  handL.position.y = -0.44;
  armL.add(sleeveL, handL);

  const armR = new THREE.Group();
  armR.position.set(0.21, 0.46, 0);
  const sleeveR = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.4, 4, 10), coatMat);
  sleeveR.position.y = -0.2;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skinMat);
  handR.position.y = -0.44;
  armR.add(sleeveR, handR);

  if (pal.prop === 'lantern') {
    armR.rotation.x = -0.42;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.5 })
    );
    glass.position.set(0, -0.52, 0.06);
    armR.add(glass);
  } else if (pal.prop === 'clipboard') {
    armR.rotation.x = -0.48;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.26), getSharedMat('surv_clip', () => new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 })));
    board.position.set(-0.04, -0.46, 0.12);
    armR.add(board);
  } else if (pal.prop === 'wrench') {
    armR.rotation.x = -0.35;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.34), getSharedMat('surv_steel', () => new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.4 })));
    bar.position.set(0, -0.44, 0.14);
    armR.add(bar);
  }

  torso.add(armL, armR);
  g.userData.animRefs = { head, torso, armL, armR };
  g.position.set(def.x, 0, def.z);
  g.rotation.y = def.rotY ?? 0;
  return g;
}

export function createBossProjectileMesh(kind: 'acid' | 'crimson' | 'spore'): THREE.Group {
  const g = new THREE.Group();
  const color = kind === 'acid' ? 0x22d3ee : kind === 'crimson' ? 0xef4444 : 0xf59e0b;
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 1),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.8,
      roughness: 0.25,
    })
  );
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 10, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.34 })
  );
  g.add(core, halo);
  return g;
}

export function createWorldGoreMeshes(textures: ProceduralTextureSet, gore: WorldGoreData): THREE.Group {
  const root = new THREE.Group();
  root.name = 'WorldGoreGroup';

  const SECTOR_SIZE = 55;
  const MAX_VERTS = 42000;

  type GeoBucket = {
    mat: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    geos: THREE.BufferGeometry[];
    vertCount: number;
  };
  const buckets = new Map<string, GeoBucket>();
  const chunkCounter = new Map<string, number>();

  const pushBucketGeo = (
    wx: number,
    wz: number,
    mat: THREE.Material,
    castShadow: boolean,
    receiveShadow: boolean,
    renderOrder: number,
    srcGeo: THREE.BufferGeometry
  ) => {
    const g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo;
    if (srcGeo.index) srcGeo.dispose();

    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    for (const attr of Object.keys(g.attributes)) {
      if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
        g.deleteAttribute(attr);
      }
    }

    const sx = Math.floor(wx / SECTOR_SIZE);
    const sz = Math.floor(wz / SECTOR_SIZE);
    const baseKey = `${sx},${sz}|${mat.uuid}|${castShadow ? 1 : 0}|${receiveShadow ? 1 : 0}|${renderOrder}`;
    let cIdx = chunkCounter.get(baseKey) ?? 0;
    let key = `${baseKey}|${cIdx}`;
    let b = buckets.get(key);
    const vCount = g.attributes.position.count;
    if (b && b.vertCount + vCount > MAX_VERTS) {
      cIdx++;
      chunkCounter.set(baseKey, cIdx);
      key = `${baseKey}|${cIdx}`;
      b = undefined;
    }
    if (!b) {
      b = { mat, castShadow, receiveShadow, renderOrder, geos: [], vertCount: 0 };
      buckets.set(key, b);
    }
    b.geos.push(g);
    b.vertCount += vCount;
  };

  // Shared anatomical & attire materials
  const skinMat = getSharedMat(
    'gore_cadaver_skin',
    () => new THREE.MeshStandardMaterial({ color: 0x8e968c, roughness: 0.80, metalness: 0.02 })
  );
  const hairMat = getSharedMat(
    'gore_cadaver_hair',
    () => new THREE.MeshStandardMaterial({ color: 0x1b1613, roughness: 0.88 })
  );
  const gearMat = getSharedMat(
    'gore_cadaver_gear',
    () => new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.72, metalness: 0.1 })
  );
  const woundMat = getSharedMat(
    'gore_cadaver_wound',
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x4b080a,
        map: textures.bloodSplatter,
        bumpMap: textures.bloodSplatter,
        bumpScale: 0.018,
        roughness: 0.36,
        metalness: 0.08,
      })
  );

  const roleTorsoMat: Record<CorpseRole, THREE.Material> = {
    officer: getSharedMat(
      'gore_torso_officer',
      () => new THREE.MeshStandardMaterial({ color: 0x1e2c40, roughness: 0.84, metalness: 0.04 })
    ),
    scientist: getSharedMat(
      'gore_torso_scientist',
      () => new THREE.MeshStandardMaterial({ color: 0xbac2c8, roughness: 0.86, metalness: 0.02 })
    ),
    civilian: getSharedMat(
      'gore_torso_civilian',
      () => new THREE.MeshStandardMaterial({ color: 0x4c3a32, roughness: 0.88 })
    ),
    villager: getSharedMat(
      'gore_torso_villager',
      () => new THREE.MeshStandardMaterial({ color: 0x382e24, roughness: 0.90 })
    ),
    soldier: getSharedMat(
      'gore_torso_soldier',
      () => new THREE.MeshStandardMaterial({ color: 0x2f3b2a, roughness: 0.82, metalness: 0.06 })
    ),
  };

  const rolePantsMat: Record<CorpseRole, THREE.Material> = {
    officer: getSharedMat(
      'gore_pants_officer',
      () => new THREE.MeshStandardMaterial({ color: 0x161f2c, roughness: 0.86 })
    ),
    scientist: getSharedMat(
      'gore_pants_scientist',
      () => new THREE.MeshStandardMaterial({ color: 0x4f6170, roughness: 0.88 })
    ),
    civilian: getSharedMat(
      'gore_pants_civilian',
      () => new THREE.MeshStandardMaterial({ color: 0x27313d, roughness: 0.90 })
    ),
    villager: getSharedMat(
      'gore_pants_villager',
      () => new THREE.MeshStandardMaterial({ color: 0x262018, roughness: 0.92 })
    ),
    soldier: getSharedMat(
      'gore_pants_soldier',
      () => new THREE.MeshStandardMaterial({ color: 0x232920, roughness: 0.86 })
    ),
  };

  type TemplatePiece = { geo: THREE.BufferGeometry; mat: THREE.Material; castShadow: boolean };
  const templates = new Map<string, TemplatePiece[]>();

  const xf = (
    geo: THREE.BufferGeometry,
    sx: number,
    sy: number,
    sz: number,
    rx: number,
    ry: number,
    rz: number,
    tx: number,
    ty: number,
    tz: number
  ): THREE.BufferGeometry => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (geo.index) geo.dispose();
    g.scale(sx, sy, sz);
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
    m.setPosition(tx, ty, tz);
    g.applyMatrix4(m);
    return g;
  };

  const roles: CorpseRole[] = ['officer', 'scientist', 'civilian', 'villager', 'soldier'];
  const poses: CorpsePose[] = [0, 1, 2, 3];

  for (const role of roles) {
    const tMat = roleTorsoMat[role];
    const pMat = rolePantsMat[role];
    for (const pose of poses) {
      const pieces: TemplatePiece[] = [];
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material, castShadow = true) => {
        pieces.push({ geo, mat, castShadow });
      };

      if (pose === 0) {
        // Pose 0: Face-down prone sprawl
        add(xf(new THREE.CapsuleGeometry(0.145, 0.30, 2, 7), 1.12, 1.0, 0.72, Math.PI / 2, 0, 0, 0, 0.115, 0.05), tMat);
        add(xf(new THREE.CapsuleGeometry(0.125, 0.12, 2, 7), 1.08, 1.0, 0.74, Math.PI / 2, 0, 0, 0, 0.105, -0.22), pMat);
        if (role === 'officer' || role === 'soldier') {
          add(xf(new THREE.BoxGeometry(0.28, 0.14, 0.32), 1, 1, 1, 0, 0, 0, 0, 0.155, 0.08), gearMat);
        }
        // Bloodied back/shoulder trauma
        add(xf(new THREE.SphereGeometry(0.11, 6, 5), 1.15, 0.35, 1.35, 0, 0.25, 0, -0.02, 0.205, 0.07), woundMat, false);

        // Head turned right resting on cheek
        add(xf(new THREE.SphereGeometry(0.092, 7, 6), 0.88, 0.96, 1.02, 0, 0.65, 0.2, 0.02, 0.096, 0.38), skinMat);
        if (role === 'soldier') {
          add(xf(new THREE.SphereGeometry(0.105, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58), 1, 1, 1, -0.25, 0.65, 0, 0.01, 0.108, 0.38), gearMat);
        } else {
          add(xf(new THREE.SphereGeometry(0.098, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.56), 0.92, 0.98, 1.04, -0.35, 0.65, 0.15, 0.01, 0.102, 0.375), hairMat);
        }

        // Left arm reaching forward/bent
        add(xf(new THREE.CapsuleGeometry(0.045, 0.22, 2, 6), 1, 1, 1, Math.PI / 2 - 0.06, -0.45, 0, -0.24, 0.07, 0.24), tMat);
        add(xf(new THREE.CapsuleGeometry(0.036, 0.20, 2, 6), 1, 1, 1, Math.PI / 2, 0.32, 0, -0.26, 0.045, 0.45), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, 0.3, 0, -0.21, 0.03, 0.57), skinMat, false);

        // Right arm flung outward/back
        add(xf(new THREE.CapsuleGeometry(0.045, 0.22, 2, 6), 1, 1, 1, Math.PI / 2, 1.15, 0, 0.26, 0.065, 0.06), tMat);
        add(xf(new THREE.CapsuleGeometry(0.036, 0.20, 2, 6), 1, 1, 1, Math.PI / 2, 2.05, 0, 0.42, 0.045, -0.08), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, 2.0, 0, 0.49, 0.03, -0.17), skinMat, false);

        // Left leg straight
        add(xf(new THREE.CapsuleGeometry(0.068, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, -0.12, 0, -0.11, 0.074, -0.42), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, -0.18, 0, -0.15, 0.058, -0.74), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.082, 0.16), 1, 1, 1, 0, -0.3, 0.35, -0.18, 0.05, -0.94), gearMat);

        // Right leg bent outward at knee
        add(xf(new THREE.CapsuleGeometry(0.068, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, 0.52, 0, 0.18, 0.074, -0.39), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.24, 2, 6), 1, 1, 1, Math.PI / 2, -0.38, 0, 0.21, 0.058, -0.68), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.082, 0.16), 1, 1, 1, 0, -0.5, -0.3, 0.13, 0.05, -0.86), gearMat);
      } else if (pose === 1) {
        // Pose 1: Face-up supine collapse with open chest trauma
        add(xf(new THREE.CapsuleGeometry(0.145, 0.30, 2, 7), 1.14, 1.0, 0.72, Math.PI / 2, 0, 0, 0, 0.115, 0.05), tMat);
        add(xf(new THREE.CapsuleGeometry(0.125, 0.12, 2, 7), 1.10, 1.0, 0.74, Math.PI / 2, 0, 0, 0, 0.105, -0.22), pMat);
        add(xf(new THREE.SphereGeometry(0.12, 6, 5), 1.15, 0.35, 1.4, 0, -0.18, 0, 0.01, 0.212, 0.06), woundMat, false);

        add(xf(new THREE.SphereGeometry(0.092, 7, 6), 0.88, 0.96, 1.02, -0.25, -0.32, 0, -0.01, 0.096, 0.38), skinMat);
        if (role === 'soldier') {
          add(xf(new THREE.SphereGeometry(0.105, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.56), 1, 1, 1, -1.7, -0.32, 0, -0.02, 0.096, 0.40), gearMat);
        } else {
          add(xf(new THREE.SphereGeometry(0.098, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), 0.92, 0.98, 1.02, -1.65, -0.32, 0, -0.01, 0.095, 0.39), hairMat);
        }

        // Arms splayed wide
        add(xf(new THREE.CapsuleGeometry(0.044, 0.22, 2, 6), 1, 1, 1, Math.PI / 2, -1.05, 0, -0.28, 0.068, 0.12), tMat);
        add(xf(new THREE.CapsuleGeometry(0.036, 0.21, 2, 6), 1, 1, 1, Math.PI / 2, -1.35, 0, -0.49, 0.044, 0.18), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, -1.35, 0, -0.61, 0.03, 0.20), skinMat, false);

        add(xf(new THREE.CapsuleGeometry(0.044, 0.22, 2, 6), 1, 1, 1, Math.PI / 2, 0.72, 0, 0.24, 0.068, 0.06), tMat);
        add(xf(new THREE.CapsuleGeometry(0.036, 0.20, 2, 6), 1, 1, 1, Math.PI / 2, 0.25, 0, 0.32, 0.046, -0.14), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, 0.25, 0, 0.34, 0.03, -0.26), skinMat, false);

        // Left leg partly bent up at knee
        add(xf(new THREE.CapsuleGeometry(0.068, 0.24, 2, 6), 1, 1, 1, Math.PI / 2 - 0.36, -0.25, 0, -0.13, 0.115, -0.40), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.25, 2, 6), 1, 1, 1, Math.PI / 2 + 0.42, -0.18, 0, -0.18, 0.112, -0.66), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.085, 0.16), 1, 1, 1, 0, -0.2, 0, -0.20, 0.045, -0.83), gearMat);

        // Right leg splayed flat
        add(xf(new THREE.CapsuleGeometry(0.068, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, 0.24, 0, 0.13, 0.072, -0.42), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, 0.28, 0, 0.20, 0.058, -0.73), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.085, 0.16), 1, 1, 1, -0.25, 0.45, 0, 0.25, 0.06, -0.92), gearMat);
      } else if (pose === 2) {
        // Pose 2: Curled side/fetal collapse
        add(xf(new THREE.CapsuleGeometry(0.14, 0.29, 2, 7), 0.82, 1.0, 1.06, Math.PI / 2, 0.15, 0.42, 0, 0.13, 0.04), tMat);
        add(xf(new THREE.CapsuleGeometry(0.125, 0.12, 2, 7), 0.84, 1.0, 1.05, Math.PI / 2, 0.1, 0.35, -0.04, 0.115, -0.21), pMat);
        add(xf(new THREE.SphereGeometry(0.105, 6, 5), 0.55, 1.1, 1.25, 0, 0.2, 0.2, 0.09, 0.16, 0.02), woundMat, false);

        add(xf(new THREE.SphereGeometry(0.092, 7, 6), 0.9, 0.95, 1.02, 0.25, 0.85, 0, 0.08, 0.10, 0.32), skinMat);
        if (role === 'soldier') {
          add(xf(new THREE.SphereGeometry(0.104, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.56), 1, 1, 1, -0.2, 0.85, 0.35, 0.09, 0.105, 0.32), gearMat);
        } else {
          add(xf(new THREE.SphereGeometry(0.098, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), 0.92, 0.98, 1.02, -0.25, 0.85, 0.35, 0.08, 0.103, 0.32), hairMat);
        }

        // Left arm curled under head/chest
        add(xf(new THREE.CapsuleGeometry(0.042, 0.20, 2, 6), 1, 1, 1, Math.PI / 2, 0.65, 0, 0.14, 0.052, 0.18), tMat);
        add(xf(new THREE.CapsuleGeometry(0.034, 0.18, 2, 6), 1, 1, 1, Math.PI / 2, 1.25, 0, 0.26, 0.04, 0.28), skinMat);

        // Right arm draped forward over flank
        add(xf(new THREE.CapsuleGeometry(0.044, 0.20, 2, 6), 1, 1, 1, Math.PI / 2 + 0.3, 0.55, 0, 0.16, 0.125, 0.12), tMat);
        add(xf(new THREE.CapsuleGeometry(0.035, 0.19, 2, 6), 1, 1, 1, Math.PI / 2, 0.95, 0, 0.29, 0.045, 0.16), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, 0.95, 0, 0.38, 0.03, 0.20), skinMat, false);

        // Knees drawn toward side
        add(xf(new THREE.CapsuleGeometry(0.066, 0.24, 2, 6), 1, 1, 1, Math.PI / 2, 0.82, 0, 0.12, 0.082, -0.28), pMat);
        add(xf(new THREE.CapsuleGeometry(0.050, 0.24, 2, 6), 1, 1, 1, Math.PI / 2, -0.45, 0, 0.18, 0.062, -0.52), pMat);
        add(xf(new THREE.BoxGeometry(0.09, 0.082, 0.15), 1, 1, 1, 0, -0.5, 0.4, 0.10, 0.05, -0.71), gearMat);

        add(xf(new THREE.CapsuleGeometry(0.064, 0.23, 2, 6), 1, 1, 1, Math.PI / 2 + 0.12, 0.92, 0, 0.14, 0.135, -0.24), pMat);
        add(xf(new THREE.CapsuleGeometry(0.050, 0.23, 2, 6), 1, 1, 1, Math.PI / 2, -0.35, 0, 0.21, 0.095, -0.47), pMat);
        add(xf(new THREE.BoxGeometry(0.09, 0.082, 0.15), 1, 1, 1, 0, -0.35, 0.3, 0.15, 0.06, -0.66), gearMat);
      } else {
        // Pose 3: Twisted desperation collapse (one arm reaching forward, one knee raised)
        add(xf(new THREE.CapsuleGeometry(0.145, 0.30, 2, 7), 1.10, 1.0, 0.74, Math.PI / 2, -0.14, 0.18, 0, 0.12, 0.05), tMat);
        add(xf(new THREE.CapsuleGeometry(0.125, 0.12, 2, 7), 1.08, 1.0, 0.76, Math.PI / 2, 0.06, -0.1, 0, 0.108, -0.22), pMat);
        add(xf(new THREE.SphereGeometry(0.115, 6, 5), 1.1, 0.35, 1.3, 0, 0.1, 0, 0.03, 0.205, 0.11), woundMat, false);

        add(xf(new THREE.SphereGeometry(0.092, 7, 6), 0.88, 0.96, 1.02, 0.1, -0.75, 0, -0.04, 0.098, 0.38), skinMat);
        if (role === 'soldier') {
          add(xf(new THREE.SphereGeometry(0.105, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58), 1, 1, 1, -0.45, -0.75, 0, -0.04, 0.106, 0.38), gearMat);
        } else {
          add(xf(new THREE.SphereGeometry(0.098, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.56), 0.92, 0.98, 1.02, -0.45, -0.75, 0, -0.04, 0.103, 0.38), hairMat);
        }

        // Left arm outstretched forward reaching
        add(xf(new THREE.CapsuleGeometry(0.044, 0.23, 2, 6), 1, 1, 1, Math.PI / 2, -0.18, 0, -0.19, 0.072, 0.28), tMat);
        add(xf(new THREE.CapsuleGeometry(0.035, 0.22, 2, 6), 1, 1, 1, Math.PI / 2, -0.06, 0, -0.24, 0.044, 0.53), skinMat);
        add(xf(new THREE.SphereGeometry(0.034, 6, 5), 0.85, 0.55, 1.15, 0, -0.06, 0, -0.25, 0.03, 0.67), skinMat, false);

        // Right arm bent behind torso
        add(xf(new THREE.CapsuleGeometry(0.044, 0.20, 2, 6), 1, 1, 1, Math.PI / 2, 2.3, 0, 0.22, 0.068, 0.02), tMat);
        add(xf(new THREE.CapsuleGeometry(0.035, 0.19, 2, 6), 1, 1, 1, Math.PI / 2, 2.85, 0, 0.28, 0.046, -0.18), skinMat);

        // Left leg limp
        add(xf(new THREE.CapsuleGeometry(0.068, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, -0.26, 0, -0.12, 0.074, -0.41), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.26, 2, 6), 1, 1, 1, Math.PI / 2, -0.34, 0, -0.22, 0.058, -0.72), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.082, 0.16), 1, 1, 1, 0, -0.45, 0.25, -0.28, 0.05, -0.90), gearMat);

        // Right leg buckled up at knee
        add(xf(new THREE.CapsuleGeometry(0.068, 0.23, 2, 6), 1, 1, 1, Math.PI / 2 - 0.55, 0.22, 0, 0.13, 0.135, -0.37), pMat);
        add(xf(new THREE.CapsuleGeometry(0.052, 0.24, 2, 6), 1, 1, 1, Math.PI / 2 + 0.65, 0.16, 0, 0.18, 0.13, -0.58), pMat);
        add(xf(new THREE.BoxGeometry(0.095, 0.085, 0.16), 1, 1, 1, 0, 0.18, 0, 0.20, 0.045, -0.72), gearMat);
      }

      templates.set(`${role}_${pose}`, pieces);
    }
  }

  // Instantiate all 500 corpses into spatial 55m sectors
  const mat4 = new THREE.Matrix4();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const scaleVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const posVec = new THREE.Vector3();

  for (let i = 0; i < gore.corpses.length; i++) {
    const c = gore.corpses[i];
    const tpl = templates.get(`${c.role}_${c.pose}`);
    if (!tpl) continue;
    const s = 0.94 + ((i * 37) % 13) * 0.01;
    posVec.set(c.x, c.y, c.z);
    euler.set(0, c.rotY, 0, 'YXZ');
    quat.setFromEuler(euler);
    scaleVec.set(s, s, s);
    mat4.compose(posVec, quat, scaleVec);

    for (const piece of tpl) {
      const g = piece.geo.clone();
      g.applyMatrix4(mat4);
      pushBucketGeo(c.x, c.z, piece.mat, piece.castShadow, true, 0, g);
    }
  }

  // Dispose temporary corpse templates
  for (const tpl of templates.values()) {
    for (const p of tpl) p.geo.dispose();
  }

  // Blood decals (pools, drag smears & vertical wall blood splatters)
  const bloodPoolMat = getSharedMat(
    'gore_world_blood_pool',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.bloodPool,
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
        roughness: 0.34,
        metalness: 0.06,
        envMapIntensity: 0.14,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide,
      })
  );
  const bloodSplatterMat = getSharedMat(
    'gore_world_blood_splatter',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.bloodSplatter,
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
        roughness: 0.40,
        metalness: 0.05,
        envMapIntensity: 0.14,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide,
      })
  );

  const unitPlane = new THREE.PlaneGeometry(1, 1);
  const unitPlaneNonIdx = unitPlane.toNonIndexed();
  unitPlane.dispose();

  for (const d of gore.decals) {
    posVec.set(d.x, d.y, d.z);
    euler.set(d.rotX, d.rotY, d.rotZ, 'YXZ');
    quat.setFromEuler(euler);
    scaleVec.set(d.scaleX, d.scaleZ, 1);
    mat4.compose(posVec, quat, scaleVec);

    const g = unitPlaneNonIdx.clone();
    g.applyMatrix4(mat4);
    const mat = d.kind === 'pool' ? bloodPoolMat : bloodSplatterMat;
    pushBucketGeo(d.x, d.z, mat, false, true, 2, g);
  }
  unitPlaneNonIdx.dispose();

  for (const bucket of buckets.values()) {
    const merged = mergeGeometries(bucket.geos, false);
    for (const geo of bucket.geos) geo.dispose();
    if (merged) {
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, bucket.mat);
      mesh.castShadow = bucket.castShadow;
      mesh.receiveShadow = bucket.receiveShadow;
      mesh.renderOrder = bucket.renderOrder;
      root.add(mesh);
    }
  }

  return root;
}



