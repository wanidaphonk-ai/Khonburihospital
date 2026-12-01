import * as THREE from 'three';
import { LocationId } from '../data/campusLocations';
import { FIRE_EXTINGUISHERS } from '../data/fireExtinguishers';
import { ProceduralTextureSet } from './proceduralTextures';

export interface MovingVehicle {
  group: THREE.Group;
  direction: 1 | -1;
  speed: number;
  laneZ: number;
  limitX: number;
}

export interface BuiltCampusScene {
  clickableTargets: THREE.Object3D[];
  movingVehicles: MovingVehicle[];
  extinguisherGroup: THREE.Group;
  starsPoints: THREE.Points;
  moonMesh: THREE.Mesh;
  sunDiscMesh: THREE.Mesh;
  updateNightLights: (nightFactor: number, sunsetFactor: number) => void;
  dispose: () => void;
}

function tagClickable(obj: THREE.Object3D, locationId: LocationId, targets: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh || (child as THREE.Sprite).isSprite) {
      child.userData.locationId = locationId;
      targets.push(child);
    }
  });
}

function createLowPolyCar(
  bodyColor: number,
  options: {
    headlightMat: THREE.MeshStandardMaterial;
    taillightMat: THREE.MeshStandardMaterial;
    glassMat: THREE.MeshStandardMaterial;
    wheelMat: THREE.MeshStandardMaterial;
    hubMat: THREE.MeshStandardMaterial;
    isAmbulance?: boolean;
  },
): THREE.Group {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.35,
    metalness: 0.15,
  });

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(options.isAmbulance ? 2.4 : 1.9, 0.5, 1.05),
    bodyMat,
  );
  chassis.position.y = 0.44;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  car.add(chassis);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(options.isAmbulance ? 1.7 : 1.05, 0.48, 0.9),
    options.isAmbulance ? bodyMat : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
  );
  cabin.position.set(options.isAmbulance ? -0.15 : -0.08, 0.88, 0);
  cabin.castShadow = true;
  car.add(cabin);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(options.isAmbulance ? 0.75 : 0.92, 0.32, 0.92),
    options.glassMat,
  );
  windshield.position.set(options.isAmbulance ? 0.32 : -0.06, 0.87, 0);
  car.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10);
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.16, 8);
  hubGeo.rotateX(Math.PI / 2);

  const wheelPositions: [number, number, number][] = [
    [-0.58, 0.22, 0.52],
    [0.58, 0.22, 0.52],
    [-0.58, 0.22, -0.52],
    [0.58, 0.22, -0.52],
  ];
  for (const [wx, wy, wz] of wheelPositions) {
    const wheel = new THREE.Mesh(wheelGeo, options.wheelMat);
    wheel.position.set(wx, wy, wz);
    wheel.castShadow = true;
    car.add(wheel);

    const hub = new THREE.Mesh(hubGeo, options.hubMat);
    hub.position.set(wx, wy, wz);
    car.add(hub);
  }

  const lightGeo = new THREE.BoxGeometry(0.08, 0.12, 0.2);
  for (const lz of [-0.3, 0.3]) {
    const hl = new THREE.Mesh(lightGeo, options.headlightMat);
    hl.position.set(options.isAmbulance ? 1.2 : 0.96, 0.46, lz);
    car.add(hl);

    const tl = new THREE.Mesh(lightGeo, options.taillightMat);
    tl.position.set(options.isAmbulance ? -1.2 : -0.96, 0.46, lz);
    car.add(tl);
  }

  if (options.isAmbulance) {
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.13, 1.07), stripeMat);
    stripe.position.y = 0.48;
    car.add(stripe);

    const siren = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.13, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: new THREE.Color(0xef4444),
        emissiveIntensity: 0.6,
        roughness: 0.2,
      }),
    );
    siren.position.set(0.32, 1.18, 0);
    car.add(siren);
  }

  return car;
}

function createLampPost(
  poleMat: THREE.MeshStandardMaterial,
  bulbMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const lamp = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.32, 8), poleMat);
  base.position.y = 0.16;
  base.castShadow = true;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8), poleMat);
  pole.position.y = 1.85;
  pole.castShadow = true;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.07), poleMat);
  arm.position.set(0.26, 3.48, 0);
  lamp.add(arm);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.15, 6), poleMat);
  cap.position.set(0.5, 3.44, 0);
  lamp.add(cap);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), bulbMat);
  bulb.position.set(0.5, 3.3, 0);
  lamp.add(bulb);

  return lamp;
}

export function buildCampusScene(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltCampusScene {
  const clickableTargets: THREE.Object3D[] = [];
  const movingVehicles: MovingVehicle[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };

  // Shared Low-Poly Materials
  const grassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.92 }));
  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6bcb77, roughness: 0.9, flatShading: true }));
  const driveAsphaltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.86, metalness: 0.04 }));
  const pathMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1e8d8, roughness: 0.85 }));
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.05 }));
  const wallCreamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.78 }));
  const wallTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.65 }));
  const wallSkyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.72 }));
  const wallPinkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.75 }));
  const wallPeachMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.78 }));
  const roofTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, flatShading: true }));
  const roofBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.52, flatShading: true }));
  const roofCoralMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, flatShading: true }));
  const roofTerracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5, flatShading: true }));
  const roofMintMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.55, flatShading: true }));
  const roofRoseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.55, flatShading: true }));
  const roofRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55, flatShading: true }));
  const roofSlateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, flatShading: true }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 }));
  const waterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.16, metalness: 0.1 }));
  const pondDeepMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25 }));

  // Night-reactive materials
  const windowLitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: new THREE.Color(0xffd166),
      emissiveIntensity: 0.05,
      roughness: 0.18,
      metalness: 0.25,
    }),
  );
  const shopWindowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: new THREE.Color(0xffb703),
      emissiveIntensity: 0.08,
      roughness: 0.2,
      metalness: 0.15,
    }),
  );
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: 0.08,
      roughness: 0.25,
    }),
  );
  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: new THREE.Color(0xfef08a),
      emissiveIntensity: 0.15,
      roughness: 0.2,
    }),
  );
  const taillightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.15,
      roughness: 0.2,
    }),
  );
  const signFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, metalness: 0.1 }));

  const makeSignMat = (tex: THREE.CanvasTexture) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.07,
        roughness: 0.45,
      }),
    );

  const mainSignMat = makeSignMat(textures.mainSign);
  const opdSignMat = makeSignMat(textures.opdSign);
  const ariSignMat = makeSignMat(textures.ariSign);
  const ancSignMat = makeSignMat(textures.ancSign);
  const thaiMedSignMat = makeSignMat(textures.thaiMedSign);
  const ptSignMat = makeSignMat(textures.ptSign);
  const dentalSignMat = makeSignMat(textures.dentalSign);
  const pharmacySignMat = makeSignMat(textures.pharmacySign);
  const xraySignMat = makeSignMat(textures.xraySign);
  const labSignMat = makeSignMat(textures.labSign);
  const cafeSignMat = makeSignMat(textures.cafeSign);
  const ncdSignMat = makeSignMat(textures.ncdSign);
  const erSignMat = makeSignMat(textures.erSign);
  const prayerSignMat = makeSignMat(textures.prayerSign);
  const phasukSignMat = makeSignMat(textures.phasukSign);
  const sangthianSignMat = makeSignMat(textures.sangthianSign);
  const luangphoSignMat = makeSignMat(textures.luangphoSign);
  const orSignMat = makeSignMat(textures.orSign);
  const shopSignMat = makeSignMat(textures.shopSign);
  const waterSignMat = makeSignMat(textures.waterSign);
  const backup1SignMat = makeSignMat(textures.backup1Sign);
  const backup2SignMat = makeSignMat(textures.backup2Sign);
  const parking4SignMat = makeSignMat(textures.parking4Sign);
  const generalWasteSignMat = makeSignMat(textures.generalWasteSign);
  const infectiousWasteSignMat = makeSignMat(textures.infectiousWasteSign);
  const danSawanSignMat = makeSignMat(textures.danSawanSign);
  const medicalGasesSignMat = makeSignMat(textures.medicalGasesSign);
  const garageSignMat = makeSignMat(textures.garageSign);
  const workshopSignMat = makeSignMat(textures.workshopSign);
  const supplyLaundrySignMat = makeSignMat(textures.supplyLaundrySign);
  const highwaySignMat = makeSignMat(textures.highwaySign);

  // Helper to construct a clean low-poly 3-part pitched building
  const createBlockBuilding = (
    w: number,
    h: number,
    d: number,
    wallMat: THREE.Material,
    roofMat: THREE.Material,
    withWindows = true,
  ) => {
    const grp = new THREE.Group();
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.5, 0.28, d + 0.5)), curbMat);
    plinth.position.y = 0.14;
    plinth.receiveShadow = true;
    grp.add(plinth);

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.y = 0.28 + h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    const roofRadius = Math.max(w, d) * 0.72;
    const roofGeo = trackGeo(new THREE.ConeGeometry(roofRadius, 1.65, 4));
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    roof.position.y = 0.28 + h + 0.8;
    roof.castShadow = true;
    grp.add(roof);

    if (withWindows) {
      const cols = Math.max(1, Math.floor(w / 2.6));
      const rows = h > 4.2 ? 2 : 1;
      const wGeo = trackGeo(new THREE.BoxGeometry(1.0, 0.8, 0.14));
      for (let r = 0; r < rows; r++) {
        const wy = 0.28 + (h / (rows + 1)) * (r + 1);
        for (let c = 0; c < cols; c++) {
          const wx = -((cols - 1) * 1.9) / 2 + c * 1.9;
          const wf = new THREE.Mesh(wGeo, windowLitMat);
          wf.position.set(wx, wy, d / 2 + 0.04);
          grp.add(wf);

          const wb = new THREE.Mesh(wGeo, windowLitMat);
          wb.position.set(wx, wy, -d / 2 - 0.04);
          grp.add(wb);
        }
      }
    }
    return grp;
  };

  // =========================================================
  // 1. TERRAIN, COMPOUND BOUNDARY & DRIVEWAY ROAD NETWORK
  // =========================================================
  const terrainGroup = new THREE.Group();
  const baseGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(260, 260)), grassMat);
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.receiveShadow = true;
  terrainGroup.add(baseGround);

  // Main hospital compound concrete/lawn base matching PDF rectangle
  const campusBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(76, 0.06, 72)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })),
  );
  campusBase.position.set(0, 0.03, -7);
  campusBase.receiveShadow = true;
  terrainGroup.add(campusBase);

  // Rolling distant countryside hills
  const hillPositions: [number, number, number, number, number][] = [
    [-68, 0, -64, 22, 11],
    [-25, 0, -76, 26, 13],
    [25, 0, -76, 26, 12],
    [68, 0, -64, 22, 10],
    [-76, 0, -10, 20, 8.5],
    [76, 0, -10, 20, 8.5],
    [-72, 0, 60, 17, 6.5],
    [72, 0, 60, 17, 6.5],
  ];
  for (const [hx, hy, hz, r, h] of hillPositions) {
    const hill = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(r, h, 7)), hillMat);
    hill.position.set(hx, hy + h * 0.42, hz);
    hill.rotation.y = (hx + hz) * 0.2;
    hill.receiveShadow = true;
    terrainGroup.add(hill);
  }

  // Internal Compound Roads matching the PDF layout
  const roadStrips: [number, number, number, number][] = [
    [0, 21.8, 62, 3.2], // Front circulation lane (Ambulance lane in front of ER/OPD)
    [-28, 1.5, 2.8, 41], // West perimeter internal road (near ร้านค้า/ประปา/คลังพัสดุ)
    [-33.5, -20.5, 11, 2.6], // 3-way junction road branching left into housing Zone 1-3
    [-31.2, -29.0, 2.4, 19], // West residential Zone 1-2 access lane
    [27.5, 1.5, 2.8, 41], // East perimeter internal road (near ลานจอด 3/ห้องผ่าตัด/ลานจอด 4)
    [0, -20.5, 62, 3.0], // Divider road between Main Hospital and Residential Zone 1-3 / Sports Field
    [-10, -2, 2.2, 36], // Central N-S internal corridor road
  ];
  for (const [rx, rz, rw, rd] of roadStrips) {
    const rMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rw, 0.07, rd)), driveAsphaltMat);
    rMesh.position.set(rx, 0.04, rz);
    rMesh.receiveShadow = true;
    terrainGroup.add(rMesh);
  }

  // Covered walkways around Prayer Hall & Central Courtyard
  const walkways: [number, number, number, number][] = [
    [7.5, 10.5, 26, 2.2],
    [7.5, -4.5, 24, 2.2],
    [-3.2, 3, 2.2, 16],
    [16.5, 3, 2.2, 16],
  ];
  for (const [wx, wz, ww, wd] of walkways) {
    const walk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ww, 0.1, wd)), pathMat);
    walk.position.set(wx, 0.06, wz);
    walk.receiveShadow = true;
    terrainGroup.add(walk);
  }

  // Compound perimeter wall (matching black border of main compound in PDF)
  const fenceWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 }));
  const fenceTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 }));
  const wallSegs: [number, number, number, number][] = [
    [-29.5, 1.0, 0.35, 39], // West wall
    [29.5, 1.0, 0.35, 39], // East wall
    [0, -19.0, 59, 0.35], // North divider wall
  ];
  for (const [fx, fz, fw, fd] of wallSegs) {
    const w = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fw, 1.05, fd)), fenceWallMat);
    w.position.set(fx, 0.525, fz);
    w.castShadow = true;
    terrainGroup.add(w);

    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fw + 0.08, 0.14, fd + 0.08)), fenceTrimMat);
    trim.position.set(fx, 1.1, fz);
    terrainGroup.add(trim);
  }
  scene.add(terrainGroup);

  // =========================================================
  // 2. SOUTH FRONT: HIGHWAY 2071, GATE, GUARDHOUSE, PARKING 1 & 2
  // =========================================================
  const roadGroup = new THREE.Group();
  roadGroup.position.set(0, 0, 32);

  const mainRoadMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(160, 0.08, 7.4)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.road, roughness: 0.82 })),
  );
  mainRoadMesh.position.y = 0.04;
  mainRoadMesh.receiveShadow = true;
  roadGroup.add(mainRoadMesh);

  for (const sz of [-4.1, 4.1]) {
    const sw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(160, 0.14, 1.0)), curbMat);
    sw.position.set(0, 0.07, sz);
    roadGroup.add(sw);
  }

  const hwPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 3.4, 6)), darkMetalMat);
  hwPole.position.set(-16, 1.7, -4.4);
  roadGroup.add(hwPole);
  const hwBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.35, 0.2)), signFrameMat);
  hwBoard.position.set(-16, 3.4, -4.4);
  roadGroup.add(hwBoard);
  const hwFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2, 1.2)), highwaySignMat);
  hwFace.position.set(-16, 3.4, -4.28);
  roadGroup.add(hwFace);

  const roadCar1 = createLowPolyCar(0x38bdf8, {
    headlightMat,
    taillightMat,
    glassMat: windowLitMat,
    wheelMat: darkMetalMat,
    hubMat: curbMat,
  });
  roadCar1.position.set(-28, 0.08, 1.8);
  roadGroup.add(roadCar1);
  movingVehicles.push({ group: roadCar1, direction: 1, speed: 5.5, laneZ: 1.8, limitX: 62 });

  const roadCar2 = createLowPolyCar(0xfbbf24, {
    headlightMat,
    taillightMat,
    glassMat: windowLitMat,
    wheelMat: darkMetalMat,
    hubMat: curbMat,
  });
  roadCar2.position.set(24, 0.08, -1.8);
  roadCar2.rotation.y = Math.PI;
  roadGroup.add(roadCar2);
  movingVehicles.push({ group: roadCar2, direction: -1, speed: 4.8, laneZ: -1.8, limitX: 62 });

  tagClickable(roadGroup, 'road', clickableTargets);
  scene.add(roadGroup);

  // Gate, ป้อมยาม, ทางออก 1 & 2, Monument Sign
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 24.5);

  // Exit 1 (West) & Exit 2 (East) driveway aprons
  for (const ex of [-24, 25]) {
    const exitLane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.07, 7.6)), driveAsphaltMat);
    exitLane.position.set(ex, 0.035, 1.8);
    gateGroup.add(exitLane);
  }

  // ป้อมยาม (Guardhouse)
  const guardhouse = createBlockBuilding(2.4, 2.2, 2.2, wallTealMat, roofCoralMat, true);
  guardhouse.position.set(6.5, 0, -0.5);
  gateGroup.add(guardhouse);

  // Monument Sign "โรงพยาบาลครบุรี" + Green Muster Point Plaza
  const musterPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.2, 2.4, 0.18, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })),
  );
  musterPad.position.set(-1.5, 0.09, 0.5);
  gateGroup.add(musterPad);

  const signPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 0.9, 1.3)), curbMat);
  signPlinth.position.set(0.5, 0.45, 2.4);
  gateGroup.add(signPlinth);
  const mainSignBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 2.35, 0.4)), signFrameMat);
  mainSignBoard.position.set(0.5, 2.05, 2.4);
  mainSignBoard.castShadow = true;
  gateGroup.add(mainSignBoard);
  const mainSignFaceF = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.9, 2.1)), mainSignMat);
  mainSignFaceF.position.set(0.5, 2.05, 2.61);
  gateGroup.add(mainSignFaceF);
  const mainSignFaceB = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.9, 2.1)), mainSignMat);
  mainSignFaceB.position.set(0.5, 2.05, 2.19);
  mainSignFaceB.rotation.y = Math.PI;
  gateGroup.add(mainSignFaceB);

  tagClickable(gateGroup, 'gate', clickableTargets);
  scene.add(gateGroup);

  // ลานจอด 1 (Front-Left) & ลานจอด 2 (Front-Right)
  const parking12Group = new THREE.Group();
  const carColors = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0x10b981, 0xa855f7, 0xf97316, 0xec4899];
  const makeParkingStrip = (cx: number, cz: number, w: number, d: number, cars: number) => {
    const pad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.08, d)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.parkingLot, roughness: 0.85 })),
    );
    pad.position.set(cx, 0.04, cz);
    pad.receiveShadow = true;
    parking12Group.add(pad);

    for (let i = 0; i < cars; i++) {
      const car = createLowPolyCar(carColors[(i + Math.abs(cx)) % carColors.length], {
        headlightMat,
        taillightMat,
        glassMat: windowLitMat,
        wheelMat: darkMetalMat,
        hubMat: curbMat,
      });
      car.position.set(cx - (w * 0.35) + i * ((w * 0.7) / Math.max(1, cars - 1)), 0.08, cz);
      car.rotation.y = Math.PI / 2;
      parking12Group.add(car);
    }
  };
  makeParkingStrip(-12.5, 25.5, 13, 4.6, 4); // ลานจอด 1
  makeParkingStrip(15.5, 25.5, 13, 4.6, 4); // ลานจอด 2
  tagClickable(parking12Group, 'parking12', clickableTargets);
  scene.add(parking12Group);

  // =========================================================
  // 3. FRONT HOSPITAL ROW (ER, ห้องบัตร, OPD, ARI, ฝากครรภ์, แผนไทย, กายภาพ, ร้านค้า, ลานจอด 3)
  // =========================================================
  // 1) ร้านค้ารพ. (Front-Left corner)
  const shopGroup = new THREE.Group();
  const shopBldg = createBlockBuilding(4.8, 3.0, 4.6, wallCreamMat, roofMintMat, true);
  shopBldg.position.set(-33.5, 0, 17.5);
  shopGroup.add(shopBldg);

  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.0, 0.14, 1.5)),
      i % 2 === 0 ? roofCoralMat : wallCreamMat,
    );
    slat.position.set(-35.0 + i * 1.0, 2.5, 20.2);
    slat.rotation.x = 0.25;
    shopGroup.add(slat);
  }
  const shopSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.1)), shopSignMat);
  shopSign.position.set(-33.5, 3.8, 19.9);
  shopGroup.add(shopSign);

  tagClickable(shopGroup, 'shop', clickableTargets);
  scene.add(shopGroup);

  // 2) ประปา (Separate location North of ร้านค้ารพ.)
  const waterGroup = new THREE.Group();
  const waterBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.3, 3.8)), curbMat);
  waterBase.position.set(-33.5, 0.15, 12.2);
  waterGroup.add(waterBase);

  const waterTower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.0, 1.3, 4.4, 8)), wallSkyMat);
  waterTower.position.set(-33.5, 2.5, 12.2);
  waterTower.castShadow = true;
  waterGroup.add(waterTower);

  const waterCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.35, 0.95, 8)), roofBlueMat);
  waterCap.position.set(-33.5, 5.15, 12.2);
  waterCap.castShadow = true;
  waterGroup.add(waterCap);

  const waterSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 0.95)), waterSignMat);
  waterSign.position.set(-33.5, 3.2, 13.7);
  waterGroup.add(waterSign);

  tagClickable(waterGroup, 'water_supply', clickableTargets);
  scene.add(waterGroup);

  // 3) สำรองไฟ 2 (โซนซ้าย North of ประปา)
  const backup2Mat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.65 }));
  const backup2RoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5, flatShading: true }));

  const backup2Group = new THREE.Group();
  const backup2 = createBlockBuilding(3.4, 2.5, 3.2, backup2Mat, backup2RoofMat, false);
  backup2.position.set(-33.5, 0, 7.2);
  backup2Group.add(backup2);

  const backup2Sign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 0.95)), backup2SignMat);
  backup2Sign.position.set(-33.5, 2.6, 8.95);
  backup2Group.add(backup2Sign);

  tagClickable(backup2Group, 'backup_power_2', clickableTargets);
  scene.add(backup2Group);

  // 4) สำรองไฟ 2 (ตรง 3 แยกทางที่จะไปบ้านพัก)
  const backup2JunctionGroup = new THREE.Group();
  const backup2JunctionBldg = createBlockBuilding(3.6, 2.6, 3.2, backup2Mat, backup2RoofMat, false);
  backup2JunctionBldg.position.set(-34.2, 0, -19.5);
  backup2JunctionGroup.add(backup2JunctionBldg);

  const backup2JuncSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 1.0)), backup2SignMat);
  backup2JuncSign.position.set(-34.2, 2.7, -17.75);
  backup2JunctionGroup.add(backup2JuncSign);

  tagClickable(backup2JunctionGroup, 'backup_power_2_junction', clickableTargets);
  scene.add(backup2JunctionGroup);

  // ER & ห้องบัตร (Front-Left inside compound)
  const erGroup = new THREE.Group();
  const erBldg = createBlockBuilding(7.5, 3.6, 5.2, wallCreamMat, roofRedMat, true);
  erBldg.position.set(-22.5, 0, 16.5);
  erGroup.add(erBldg);

  const cardBldg = createBlockBuilding(4.2, 3.4, 5.0, wallCreamMat, roofTealMat, true);
  cardBldg.position.set(-16.2, 0, 16.5);
  erGroup.add(cardBldg);

  const erSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2, 1.2)), erSignMat);
  erSign.position.set(-22.5, 4.2, 19.2);
  erGroup.add(erSign);

  // Ambulance parked in front of ER (matches PDF ambulance icon!)
  const ambulance = createLowPolyCar(0xffffff, {
    headlightMat,
    taillightMat,
    glassMat: windowLitMat,
    wheelMat: darkMetalMat,
    hubMat: curbMat,
    isAmbulance: true,
  });
  ambulance.position.set(-22.5, 0.08, 20.6);
  erGroup.add(ambulance);

  tagClickable(erGroup, 'er', clickableTargets);
  scene.add(erGroup);

  // OPD (Front Center-Left)
  const opdGroup = new THREE.Group();
  const opdBldg = createBlockBuilding(8.2, 4.2, 5.4, wallTealMat, roofTealMat, true);
  opdBldg.position.set(-9.2, 0, 16.5);
  opdGroup.add(opdBldg);
  const opdSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 1.25)), opdSignMat);
  opdSign.position.set(-9.2, 4.8, 19.35);
  opdGroup.add(opdSign);
  tagClickable(opdGroup, 'opd', clickableTargets);
  scene.add(opdGroup);

  // ARI Clinic (Front Center)
  const ariGroup = new THREE.Group();
  const ariClinicBldg = createBlockBuilding(4.8, 3.5, 5.0, wallCreamMat, roofMintMat, true);
  ariClinicBldg.position.set(-2.2, 0, 16.5);
  ariGroup.add(ariClinicBldg);
  const ariSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.05)), ariSignMat);
  ariSign.position.set(-2.2, 4.1, 19.15);
  ariGroup.add(ariSign);
  tagClickable(ariGroup, 'ari_clinic', clickableTargets);
  scene.add(ariGroup);

  // ฝากครรภ์ฯ & ปฐมภูมิ (Front Center-Right)
  const ancGroup = new THREE.Group();
  const ancBldg = createBlockBuilding(6.2, 3.5, 5.0, wallPinkMat, roofCoralMat, true);
  ancBldg.position.set(3.8, 0, 16.5);
  ancGroup.add(ancBldg);
  const ancSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.0, 1.1)), ancSignMat);
  ancSign.position.set(3.8, 4.1, 19.15);
  ancGroup.add(ancSign);
  tagClickable(ancGroup, 'anc', clickableTargets);
  scene.add(ancGroup);

  // แผนไทย (Front Right)
  const thaiMedGroup = new THREE.Group();
  const thaiMedBldg = createBlockBuilding(5.2, 3.4, 4.8, wallPeachMat, roofTerracottaMat, true);
  thaiMedBldg.position.set(11.5, 0, 16.5);
  thaiMedGroup.add(thaiMedBldg);
  const thaiMedSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.05)), thaiMedSignMat);
  thaiMedSign.position.set(11.5, 4.0, 19.05);
  thaiMedGroup.add(thaiMedSign);
  tagClickable(thaiMedGroup, 'thai_med', clickableTargets);
  scene.add(thaiMedGroup);

  // กายภาพบำบัด (Front Far Right)
  const ptGroup = new THREE.Group();
  const ptBldg = createBlockBuilding(6.2, 3.4, 4.8, wallSkyMat, roofBlueMat, true);
  ptBldg.position.set(18.0, 0, 16.5);
  ptGroup.add(ptBldg);
  const ptSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.0, 1.05)), ptSignMat);
  ptSign.position.set(18.0, 4.0, 19.05);
  ptGroup.add(ptSign);
  tagClickable(ptGroup, 'physical_therapy', clickableTargets);
  scene.add(ptGroup);

  // ทันตกรรม (Behind แผนไทย/กายภาพ)
  const dentalGroup = new THREE.Group();
  const dentalBldg = createBlockBuilding(7.2, 3.6, 5.0, wallCreamMat, roofTealMat, true);
  dentalBldg.position.set(17.5, 0, 9.2);
  dentalGroup.add(dentalBldg);
  const dentalSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2, 1.1)), dentalSignMat);
  dentalSign.position.set(17.5, 4.2, 11.85);
  dentalGroup.add(dentalSign);
  tagClickable(dentalGroup, 'dental', clickableTargets);
  scene.add(dentalGroup);

  // ลานจอด 3 (Front-Right outside east wall)
  const parking3Group = new THREE.Group();
  const p3Pad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.2, 0.08, 9.0)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.parkingLot, roughness: 0.85 })),
  );
  p3Pad.position.set(33.5, 0.04, 16.5);
  p3Pad.receiveShadow = true;
  parking3Group.add(p3Pad);
  for (let i = 0; i < 3; i++) {
    const c = createLowPolyCar(carColors[(i + 2) % carColors.length], {
      headlightMat,
      taillightMat,
      glassMat: windowLitMat,
      wheelMat: darkMetalMat,
      hubMat: curbMat,
    });
    c.position.set(33.5, 0.08, 13.5 + i * 3.0);
    parking3Group.add(c);
  }
  tagClickable(parking3Group, 'parking3', clickableTargets);
  scene.add(parking3Group);

  // =========================================================
  // 4. CENTRAL CLINICAL, PRAYER HALL & OR/DELIVERY
  // =========================================================
  // 1) ห้องยา
  const pharmacyGroup = new THREE.Group();
  const pharmacyBldg = createBlockBuilding(5.2, 3.5, 5.6, wallCreamMat, roofMintMat, true);
  pharmacyBldg.position.set(-22.5, 0, 9.5);
  pharmacyGroup.add(pharmacyBldg);
  const pharmacySign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.05)), pharmacySignMat);
  pharmacySign.position.set(-22.5, 4.1, 12.45);
  pharmacyGroup.add(pharmacySign);
  tagClickable(pharmacyGroup, 'pharmacy', clickableTargets);
  scene.add(pharmacyGroup);

  // 2) X-ray (IT/Server/ห้องประกัน)
  const xrayGroup = new THREE.Group();
  const xrayItBldg = createBlockBuilding(4.8, 3.8, 11.5, wallSkyMat, roofBlueMat, true);
  xrayItBldg.position.set(-15.5, 0, 7.2);
  xrayGroup.add(xrayItBldg);
  const xraySign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.05)), xraySignMat);
  xraySign.position.set(-15.5, 4.4, 13.1);
  xrayGroup.add(xraySign);
  tagClickable(xrayGroup, 'xray', clickableTargets);
  scene.add(xrayGroup);

  // 3) LAB (South section of center clinical strip)
  const labGroup = new THREE.Group();
  const labBldg = createBlockBuilding(5.4, 3.6, 3.8, wallCreamMat, roofTealMat, true);
  labBldg.position.set(-7.5, 0, 10.9);
  labGroup.add(labBldg);
  const labSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 0.95)), labSignMat);
  labSign.position.set(-7.5, 4.1, 12.95);
  labGroup.add(labSign);
  tagClickable(labGroup, 'lab', clickableTargets);
  scene.add(labGroup);

  // 4) ร้านกาแฟ (Middle section of center clinical strip)
  const cafeGroup = new THREE.Group();
  const cafeBldg = createBlockBuilding(5.4, 3.3, 3.2, wallPeachMat, roofCoralMat, true);
  cafeBldg.position.set(-7.5, 0, 6.8);
  cafeGroup.add(cafeBldg);
  const cafeSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 0.95)), cafeSignMat);
  cafeSign.position.set(-4.65, 3.2, 6.8);
  cafeSign.rotation.y = Math.PI / 2;
  cafeGroup.add(cafeSign);
  tagClickable(cafeGroup, 'cafe', clickableTargets);
  scene.add(cafeGroup);

  // 5) NCD (North section of center clinical strip)
  const ncdGroup = new THREE.Group();
  const ncdBldg = createBlockBuilding(5.4, 3.6, 3.8, wallSkyMat, roofBlueMat, true);
  ncdBldg.position.set(-7.5, 0, 2.7);
  ncdGroup.add(ncdBldg);
  const ncdSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 0.95)), ncdSignMat);
  ncdSign.position.set(-4.65, 3.4, 2.7);
  ncdSign.rotation.y = Math.PI / 2;
  ncdGroup.add(ncdSign);
  tagClickable(ncdGroup, 'ncd', clickableTargets);
  scene.add(ncdGroup);

  // หอสวดมนต์ (Iconic Octagonal Orange-Terracotta Pavilion in Center Courtyard!)
  const prayerGroup = new THREE.Group();
  prayerGroup.position.set(7.5, 0, 1.5);

  const prayerPlinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.6, 6.0, 0.45, 8)), curbMat);
  prayerPlinth.position.y = 0.225;
  prayerPlinth.receiveShadow = true;
  prayerGroup.add(prayerPlinth);

  const prayerWall = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.8, 4.8, 3.4, 8)), wallCreamMat);
  prayerWall.position.y = 2.15;
  prayerWall.castShadow = true;
  prayerGroup.add(prayerWall);

  // Tiered 2-stage octagonal terracotta-orange Thai roof
  const prayerRoof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(6.0, 2.4, 8)), roofCoralMat);
  prayerRoof1.position.y = 5.0;
  prayerRoof1.castShadow = true;
  prayerGroup.add(prayerRoof1);

  const prayerRoof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.4, 1.8, 8)), roofTerracottaMat);
  prayerRoof2.position.y = 6.2;
  prayerRoof2.castShadow = true;
  prayerGroup.add(prayerRoof2);

  const prayerSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.0, 1.15)), prayerSignMat);
  prayerSign.position.set(0, 3.2, 4.9);
  prayerGroup.add(prayerSign);

  tagClickable(prayerGroup, 'prayer_hall', clickableTargets);
  scene.add(prayerGroup);

  // ห้องผ่าตัด & ห้องคลอด (Right of หอสวดมนต์)
  const orGroup = new THREE.Group();
  const orBldg = createBlockBuilding(10.2, 4.0, 7.6, wallCreamMat, roofRoseMat, true);
  orBldg.position.set(20.5, 0, 1.0);
  orGroup.add(orBldg);

  const orSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.8, 1.3)), orSignMat);
  orSign.position.set(20.5, 4.7, 4.9);
  orGroup.add(orSign);

  tagClickable(orGroup, 'or_delivery', clickableTargets);
  scene.add(orGroup);

  // ตึกจักษุธรรม (ชั้น 2) & สุขภาพจิต (Left-Center)
  const jaksuthamGroup = new THREE.Group();
  const jakBldg = createBlockBuilding(5.6, 4.6, 4.6, wallCreamMat, roofBlueMat, true);
  jakBldg.position.set(-22.5, 0, 1.8);
  jaksuthamGroup.add(jakBldg);

  const mentalBldg = createBlockBuilding(4.8, 3.4, 4.2, wallTealMat, roofTealMat, true);
  mentalBldg.position.set(-15.5, 0, 0.2);
  jaksuthamGroup.add(mentalBldg);

  tagClickable(jaksuthamGroup, 'jaksutham_mental', clickableTargets);
  scene.add(jaksuthamGroup);

  // ตึกหลวงพ่อคูณ
  const lpGroup = new THREE.Group();
  const lpBldg = createBlockBuilding(6.8, 4.8, 5.2, wallCreamMat, roofTealMat, true);
  lpBldg.position.set(-15.5, 0, -5.2);
  lpGroup.add(lpBldg);

  const lpSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.6, 1.25)), luangphoSignMat);
  lpSign.position.set(-15.5, 5.3, -2.5);
  lpGroup.add(lpSign);

  tagClickable(lpGroup, 'luang_pho_khun', clickableTargets);
  scene.add(lpGroup);

  // =========================================================
  // 5. UPPER WARDS, PARKING 4 & SUPPORT BUILDINGS
  // =========================================================
  // ตึกทางเดินหายใจ (ARI) + ตึกแสงเทียน (ชาย)
  const sangthianGroup = new THREE.Group();
  const ariBldg = createBlockBuilding(6.2, 3.6, 4.4, wallPeachMat, roofCoralMat, true);
  ariBldg.position.set(-6.8, 0, -5.8);
  sangthianGroup.add(ariBldg);

  const sangBldg = createBlockBuilding(6.6, 4.8, 7.6, wallSkyMat, roofBlueMat, true);
  sangBldg.position.set(-6.8, 0, -13.2);
  sangthianGroup.add(sangBldg);

  const sangSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.8, 1.3)), sangthianSignMat);
  sangSign.position.set(-6.8, 5.4, -9.3);
  sangthianGroup.add(sangSign);

  tagClickable(sangthianGroup, 'sangthian_ari', clickableTargets);
  scene.add(sangthianGroup);

  // ตึกพาสุข (หญิง)*2 (Long 2-story East-West ward building)
  const phasukGroup = new THREE.Group();
  const phasukBldg = createBlockBuilding(19.0, 5.4, 5.4, wallPinkMat, roofRoseMat, true);
  phasukBldg.position.set(14.5, 0, -8.5);
  phasukGroup.add(phasukBldg);

  const phasukSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 1.4)), phasukSignMat);
  phasukSign.position.set(14.5, 5.9, -5.7);
  phasukGroup.add(phasukSign);

  tagClickable(phasukGroup, 'phasuk', clickableTargets);
  scene.add(phasukGroup);

  // ลานจอด 4 (North of ตึกพาสุข)
  const parking4Group = new THREE.Group();
  const p4Pad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(18.5, 0.08, 7.6)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.parkingLot, roughness: 0.85 })),
  );
  p4Pad.position.set(15.2, 0.04, -15.2);
  p4Pad.receiveShadow = true;
  parking4Group.add(p4Pad);

  for (let i = 0; i < 6; i++) {
    const c = createLowPolyCar(carColors[i % carColors.length], {
      headlightMat,
      taillightMat,
      glassMat: windowLitMat,
      wheelMat: darkMetalMat,
      hubMat: curbMat,
    });
    c.position.set(8.2 + i * 2.8, 0.08, -15.2);
    c.rotation.y = Math.PI / 2;
    parking4Group.add(c);
  }

  const p4Sign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.0, 1.15)), parking4SignMat);
  p4Sign.position.set(15.2, 2.6, -11.3);
  parking4Group.add(p4Sign);

  tagClickable(parking4Group, 'parking4', clickableTargets);
  scene.add(parking4Group);

  // สำรองไฟ 1 (Right beside ลานจอด 4 as its own distinct building)
  const backup1Group = new THREE.Group();
  const backup1 = createBlockBuilding(3.8, 2.7, 3.6, backup2Mat, roofMintMat, false);
  backup1.position.set(1.5, 0, -15.8);
  backup1Group.add(backup1);

  const backup1Sign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.6, 1.05)), backup1SignMat);
  backup1Sign.position.set(1.5, 2.85, -13.85);
  backup1Group.add(backup1Sign);

  tagClickable(backup1Group, 'backup_power_1', clickableTargets);
  scene.add(backup1Group);

  // คลังพัสดุ, โรงครัว, เครื่องกรองน้ำ (Upper Left)
  const supplyLeftGroup = new THREE.Group();
  const warehouse = createBlockBuilding(6.8, 3.6, 6.2, wallCreamMat, roofSlateMat, true);
  warehouse.position.set(-23.5, 0, -14.0);
  supplyLeftGroup.add(warehouse);

  const kitchen = createBlockBuilding(4.8, 3.0, 4.4, wallPeachMat, roofCoralMat, true);
  kitchen.position.set(-14.5, 0, -11.5);
  supplyLeftGroup.add(kitchen);

  const filterUnit = createBlockBuilding(3.2, 2.4, 3.0, wallSkyMat, roofBlueMat, false);
  filterUnit.position.set(-14.5, 0, -16.4);
  supplyLeftGroup.add(filterUnit);

  tagClickable(supplyLeftGroup, 'supply_kitchen_warehouse', clickableTargets);
  scene.add(supplyLeftGroup);

  // East Utility Strip: Separated clickable buildings with signs
  // 1) ห้องขยะทั่วไป (หลังคาเขียว)
  const generalWasteGroup = new THREE.Group();
  const generalWasteBldg = createBlockBuilding(3.4, 2.8, 2.8, curbMat, roofMintMat, false);
  generalWasteBldg.position.set(32.5, 0, -14.5);
  generalWasteGroup.add(generalWasteBldg);
  const generalWasteSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.3, 0.95)), generalWasteSignMat);
  generalWasteSign.position.set(30.7, 2.5, -14.5);
  generalWasteSign.rotation.y = -Math.PI / 2;
  generalWasteGroup.add(generalWasteSign);
  tagClickable(generalWasteGroup, 'general_waste', clickableTargets);
  scene.add(generalWasteGroup);

  // 2) ห้องขยะติดเชื้อ (หลังคาแดง)
  const infectiousWasteGroup = new THREE.Group();
  const infectiousWasteBldg = createBlockBuilding(3.4, 2.8, 2.8, wallPeachMat, roofRedMat, false);
  infectiousWasteBldg.position.set(32.5, 0, -9.5);
  infectiousWasteGroup.add(infectiousWasteBldg);
  const infectiousWasteSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.3, 0.95)), infectiousWasteSignMat);
  infectiousWasteSign.position.set(30.7, 2.5, -9.5);
  infectiousWasteSign.rotation.y = -Math.PI / 2;
  infectiousWasteGroup.add(infectiousWasteSign);
  tagClickable(infectiousWasteGroup, 'infectious_waste', clickableTargets);
  scene.add(infectiousWasteGroup);

  // 3) แดนสวรรค์ (หลังคาเทา)
  const danSawanGroup = new THREE.Group();
  const danSawanBldg = createBlockBuilding(3.4, 2.8, 3.8, wallCreamMat, roofSlateMat, false);
  danSawanBldg.position.set(32.5, 0, -2.5);
  danSawanGroup.add(danSawanBldg);
  const danSawanSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.5, 1.0)), danSawanSignMat);
  danSawanSign.position.set(30.7, 2.5, -2.5);
  danSawanSign.rotation.y = -Math.PI / 2;
  danSawanGroup.add(danSawanSign);
  tagClickable(danSawanGroup, 'dan_sawan', clickableTargets);
  scene.add(danSawanGroup);

  // 4) Medical Gases (หลังคาฟ้าข้างลานจอด 3)
  const medicalGasesGroup = new THREE.Group();
  const medicalGasesBldg = createBlockBuilding(3.4, 2.8, 3.4, wallSkyMat, roofBlueMat, false);
  medicalGasesBldg.position.set(32.5, 0, 9.5);
  medicalGasesGroup.add(medicalGasesBldg);
  for (const tz of [8.7, 10.3]) {
    const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 2.1, 8)), curbMat);
    tank.position.set(30.4, 1.05, tz);
    tank.castShadow = true;
    medicalGasesGroup.add(tank);
  }
  const medicalGasesSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.6, 1.0)), medicalGasesSignMat);
  medicalGasesSign.position.set(32.5, 2.6, 11.35);
  medicalGasesGroup.add(medicalGasesSign);
  tagClickable(medicalGasesGroup, 'medical_gases', clickableTargets);
  scene.add(medicalGasesGroup);

  // =========================================================
  // 6. NORTH BACK ZONE: โซนบ้านพัก 1-3, แฟลต 1-3, ซัพพลาย, สนามกีฬา, บ่อบำบัดน้ำเสีย
  // =========================================================
  const housingGroup = new THREE.Group();

  // Houses in Zones 1, 2, 3 (matching orange houses in PDF!)
  const houseCoords: [number, number, number, number][] = [
    // Zone 1 (Far left & top)
    [-34.5, -26.5, 3.2, 4.6],
    [-34.5, -33.5, 3.2, 4.6],
    [-26.5, -34.5, 4.6, 3.0],
    [-16.5, -35.8, 4.6, 3.0],
    // Zone 2
    [-26.5, -28.0, 4.8, 2.8],
    [-26.5, -31.5, 4.8, 2.8],
    [-19.5, -29.8, 3.2, 4.6],
    // Zone 3
    [-26.5, -37.6, 4.8, 2.8],
    [-16.5, -31.0, 3.2, 4.8],
    [-11.5, -30.5, 3.4, 5.4],
  ];
  for (const [hx, hz, hw, hd] of houseCoords) {
    const house = createBlockBuilding(hw, 2.6, hd, wallPeachMat, roofCoralMat, true);
    house.position.set(hx, 0, hz);
    housingGroup.add(house);
  }

  // แฟลต 1, แฟลต 2, แฟลต 3 (Larger 2-story orange staff flats)
  const flatSpecs: [number, number, number, number][] = [
    [-4.5, -37.2, 8.2, 3.2], // แฟลต 3
    [-4.5, -33.0, 8.2, 3.2], // แฟลต 1
    [-6.2, -27.0, 3.4, 7.6], // แฟลต 2
  ];
  for (const [fx, fz, fw, fd] of flatSpecs) {
    const flat = createBlockBuilding(fw, 4.6, fd, wallPeachMat, roofTerracottaMat, true);
    flat.position.set(fx, 0, fz);
    housingGroup.add(flat);
  }

  tagClickable(housingGroup, 'housing_flats', clickableTargets);
  scene.add(housingGroup);

  // Separated Grey-Roofed Service Buildings (โรงรถ, โรงช่าง, ซัพพลาย&ซักฟอก)
  const garageGroup = new THREE.Group();
  const garageBldg = createBlockBuilding(5.0, 2.8, 3.2, wallCreamMat, roofSlateMat, true);
  garageBldg.position.set(-26.5, 0, -22.8);
  garageGroup.add(garageBldg);
  const garageSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.0)), garageSignMat);
  garageSign.position.set(-26.5, 3.1, -21.05);
  garageGroup.add(garageSign);
  tagClickable(garageGroup, 'garage', clickableTargets);
  scene.add(garageGroup);

  const workshopGroup = new THREE.Group();
  const workshopBldg = createBlockBuilding(4.8, 2.8, 3.2, wallCreamMat, roofSlateMat, true);
  workshopBldg.position.set(-19.5, 0, -22.8);
  workshopGroup.add(workshopBldg);
  const workshopSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.0)), workshopSignMat);
  workshopSign.position.set(-19.5, 3.1, -21.05);
  workshopGroup.add(workshopSign);
  tagClickable(workshopGroup, 'workshop', clickableTargets);
  scene.add(workshopGroup);

  const supplyLaundryGroup = new THREE.Group();
  const supplyLaundryBldg = createBlockBuilding(8.2, 2.8, 3.2, wallCreamMat, roofSlateMat, true);
  supplyLaundryBldg.position.set(-10.5, 0, -22.8);
  supplyLaundryGroup.add(supplyLaundryBldg);
  const supplyLaundrySign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.6, 1.1)), supplyLaundrySignMat);
  supplyLaundrySign.position.set(-10.5, 3.2, -21.05);
  supplyLaundryGroup.add(supplyLaundrySign);
  tagClickable(supplyLaundryGroup, 'supply_laundry', clickableTargets);
  scene.add(supplyLaundryGroup);

  // สนามกีฬา & สระน้ำ (North-Center)
  const sportsGroup = new THREE.Group();
  const field = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(12.5, 0.14, 7.2)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 })),
  );
  field.position.set(8.0, 0.07, -25.0);
  field.receiveShadow = true;
  sportsGroup.add(field);

  // Field boundary white lines
  const fieldLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.02, 6.3)), wallCreamMat);
  fieldLine.position.set(8.0, 0.15, -25.0);
  sportsGroup.add(fieldLine);
  const fieldInner = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(11.2, 0.03, 5.9)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 })),
  );
  fieldInner.position.set(8.0, 0.155, -25.0);
  sportsGroup.add(fieldInner);

  // Blue circular pond north of sports field (matching big blue circle in PDF!)
  const pondRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.4, 4.8, 0.25, 20)), curbMat);
  pondRim.position.set(8.0, 0.125, -33.2);
  sportsGroup.add(pondRim);
  const pondWater = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.0, 4.0, 0.28, 20)), waterMat);
  pondWater.position.set(8.0, 0.14, -33.2);
  sportsGroup.add(pondWater);

  tagClickable(sportsGroup, 'sports_field', clickableTargets);
  scene.add(sportsGroup);

  // โซนบ่อบำบัดน้ำเสีย (North-East corner: บ่อปรับเสถียร 1-2, บ่อผึ่ง, บ่อคลุมผ้าใบ, ปั๊มน้ำ)
  const wastewaterGroup = new THREE.Group();
  const ponds: [number, number, number, number, THREE.Material][] = [
    [28.5, -36.5, 8.5, 4.6, pondDeepMat], // บ่อคลุมผ้าใบ
    [28.5, -30.5, 8.5, 4.4, waterMat], // บ่อผึ่ง
    [28.5, -24.8, 6.2, 3.0, waterMat], // บ่อปรับเสถียร 2
    [28.5, -21.2, 6.2, 3.0, waterMat], // บ่อปรับเสถียร 1
  ];
  for (const [px, pz, pw, pd, mat] of ponds) {
    const rim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pw + 0.6, 0.3, pd + 0.6)), curbMat);
    rim.position.set(px, 0.15, pz);
    wastewaterGroup.add(rim);

    const w = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pw, 0.34, pd)), mat);
    w.position.set(px, 0.16, pz);
    wastewaterGroup.add(w);
  }
  const pumpRoom = createBlockBuilding(3.2, 2.2, 2.8, wallCreamMat, roofSlateMat, false);
  pumpRoom.position.set(22.5, 0, -25.5);
  wastewaterGroup.add(pumpRoom);

  tagClickable(wastewaterGroup, 'wastewater', clickableTargets);
  scene.add(wastewaterGroup);

  // =========================================================
  // 7. INSTANCED LOW-POLY TREES AROUND PERIMETER & COURTYARDS
  // =========================================================
  const treeCoords: [number, number][] = [
    [-33.5, 22.5],
    [-28.5, 23.0],
    [28.5, 23.0],
    [35.5, 23.0],
    [-36.5, 36.5],
    [-18.0, 36.5],
    [0.0, 36.5],
    [18.0, 36.5],
    [36.5, 36.5],
    [2.0, 4.0],
    [2.0, -1.5],
    [-28.5, -18.5],
    [-38.5, -8.0],
    [-38.5, -24.0],
    [-38.5, -38.0],
    [16.0, -25.0],
    [16.0, -34.0],
    [37.5, -12.0],
    [37.5, 4.0],
    [37.5, -28.0],
    [-18.0, -42.5],
    [0.0, -42.5],
    [18.0, -42.5],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 1.6, 6));
  trunkGeo.translate(0, 0.8, 0);
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }));

  const crownGeo1 = trackGeo(new THREE.ConeGeometry(1.5, 2.2, 6));
  crownGeo1.translate(0, 2.2, 0);
  const crownGeo2 = trackGeo(new THREE.ConeGeometry(1.1, 1.7, 6));
  crownGeo2.translate(0, 3.3, 0);
  const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }));

  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const crown1Inst = new THREE.InstancedMesh(crownGeo1, crownMat, treeCoords.length);
  const crown2Inst = new THREE.InstancedMesh(crownGeo2, crownMat, treeCoords.length);
  trunksInst.castShadow = true;
  crown1Inst.castShadow = true;
  crown2Inst.castShadow = true;

  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color(0x22c55e),
    new THREE.Color(0x16a34a),
    new THREE.Color(0x4ade80),
    new THREE.Color(0x10b981),
  ];
  treeCoords.forEach(([tx, tz], idx) => {
    const scale = 0.86 + ((idx * 37) % 100) / 350;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.y = idx * 0.85;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(idx, dummy.matrix);
    crown1Inst.setMatrixAt(idx, dummy.matrix);
    crown2Inst.setMatrixAt(idx, dummy.matrix);

    const tint = palette[idx % palette.length];
    crown1Inst.setColorAt(idx, tint);
    crown2Inst.setColorAt(idx, tint.clone().offsetHSL(0, 0, 0.05));
  });
  trunksInst.instanceMatrix.needsUpdate = true;
  crown1Inst.instanceMatrix.needsUpdate = true;
  crown2Inst.instanceMatrix.needsUpdate = true;
  if (crown1Inst.instanceColor) crown1Inst.instanceColor.needsUpdate = true;
  if (crown2Inst.instanceColor) crown2Inst.instanceColor.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crown1Inst.computeBoundingSphere();
  crown2Inst.computeBoundingSphere();
  scene.add(trunksInst, crown1Inst, crown2Inst);

  // =========================================================
  // 8. STREETLAMPS & NIGHT POINT LIGHTS
  // =========================================================
  const lampPositions: [number, number, number][] = [
    [-32, 27.8, Math.PI / 2],
    [-16, 27.8, Math.PI / 2],
    [0, 27.8, Math.PI / 2],
    [16, 27.8, Math.PI / 2],
    [32, 27.8, Math.PI / 2],
    [-20, 20.5, 0],
    [0, 20.5, 0],
    [16, 20.5, 0],
    [1.5, 4.5, 0],
    [14.5, -11.5, Math.PI],
    [-10, -19.8, 0],
    [8.0, -21.0, 0],
  ];
  for (const [lx, lz, rotY] of lampPositions) {
    const lamp = createLampPost(darkMetalMat, lampBulbMat);
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rotY;
    scene.add(lamp);
  }

  const nightPointLights: { light: THREE.PointLight; maxIntensity: number }[] = [];
  const lightConfigs: [number, number, number, number, number, number][] = [
    [-6, 6, 17, 0xffd166, 28, 30], // Front OPD & ER glow
    [8, 6, 2, 0xffb703, 24, 26], // Prayer Hall & OR courtyard glow
    [14.5, 6, -12, 0xfef08a, 24, 26], // Phasuk & Parking 4 glow
    [-18, 5, -28, 0xffd166, 24, 22], // Housing Zone 1-3 glow
    [-20, 5, 28, 0xfbbf24, 20, 24], // Front Highway West
    [20, 5, 28, 0xfbbf24, 20, 24], // Front Highway East
  ];
  for (const [x, y, z, col, dist, maxI] of lightConfigs) {
    const pt = new THREE.PointLight(col, 0, dist, 1.5);
    pt.position.set(x, y, z);
    if (isSoftwareGl) pt.distance = dist * 1.15;
    scene.add(pt);
    nightPointLights.push({ light: pt, maxIntensity: maxI });
  }

  // =========================================================
  // 9. CELESTIAL BODIES (SUN, MOON & STARFIELD)
  // =========================================================
  const sunDiscMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.8, 12, 10)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  sunDiscMesh.position.set(38, 42, -55);
  scene.add(sunDiscMesh);

  const moonMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.4, 12, 10)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0 })),
  );
  moonMesh.position.set(-38, 38, -55);
  scene.add(moonMesh);

  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 7919) % 360) * (Math.PI / 180);
    const phi = 0.15 + (((i * 3571) % 100) / 100) * 1.15;
    const rad = 105;
    starPositions[i * 3] = rad * Math.cos(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = rad * Math.sin(phi) + 10;
    starPositions[i * 3 + 2] = rad * Math.cos(phi) * Math.sin(theta);
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({ color: 0xfef9c3, size: 1.0, transparent: true, opacity: 0, fog: false }),
  );
  const starsPoints = new THREE.Points(starGeo, starMat);
  scene.add(starsPoints);

  // =========================================================
  // 10. FIRE EXTINGUISHER STATIONS + FLOATING BADGE SIGNS
  // =========================================================
  const extinguisherGroup = new THREE.Group();
  const fePadGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.6, 0.14, 12));
  const feTankGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 1.05, 10));
  const feCapGeo = trackGeo(new THREE.SphereGeometry(0.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2));
  const feValveGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.34));
  const fePoleGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 1.0, 6));

  const feRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.15 }),
  );
  const feGreenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.15 }),
  );
  const fePadRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef2f2,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.28,
      roughness: 0.45,
    }),
  );
  const fePadGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0fdf4,
      emissive: new THREE.Color(0x22c55e),
      emissiveIntensity: 0.28,
      roughness: 0.45,
    }),
  );
  const feBeaconRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 0.45,
      roughness: 0.2,
    }),
  );
  const feBeaconGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: new THREE.Color(0x22c55e),
      emissiveIntensity: 0.45,
      roughness: 0.2,
    }),
  );

  const feRedSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: textures.extinguisherRedBadge,
      transparent: true,
      depthWrite: false,
    }),
  );
  const feGreenSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: textures.extinguisherGreenBadge,
      transparent: true,
      depthWrite: false,
    }),
  );

  const tallBuildingIds = new Set<LocationId>([
    'phasuk',
    'sangthian_ari',
    'luang_pho_khun',
    'jaksutham_mental',
    'or_delivery',
    'supply_kitchen_warehouse',
    'housing_flats',
  ]);

  for (const fe of FIRE_EXTINGUISHERS) {
    const station = new THREE.Group();
    station.position.set(fe.pos[0], fe.pos[1], fe.pos[2]);

    const isGreen = fe.type === 'green';
    const tankMat = isGreen ? feGreenMat : feRedMat;
    const padMat = isGreen ? fePadGreenMat : fePadRedMat;
    const signY = tallBuildingIds.has(fe.buildingId) ? 6.6 : 5.2;

    const pad = new THREE.Mesh(fePadGeo, padMat);
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    station.add(pad);

    const tank = new THREE.Mesh(feTankGeo, tankMat);
    tank.position.y = 0.65;
    tank.castShadow = true;
    station.add(tank);

    const cap = new THREE.Mesh(feCapGeo, tankMat);
    cap.position.y = 1.17;
    station.add(cap);

    const valve = new THREE.Mesh(feValveGeo, darkMetalMat);
    valve.position.set(0.05, 1.44, 0);
    station.add(valve);

    const poleHeight = signY - 1.4;
    const pole = new THREE.Mesh(fePoleGeo, darkMetalMat);
    pole.scale.set(1, poleHeight, 1);
    pole.position.y = 0.9 + poleHeight / 2;
    station.add(pole);

    const badge = new THREE.Sprite(isGreen ? feGreenSpriteMat : feRedSpriteMat);
    badge.position.y = signY;
    badge.scale.set(2.35, 2.35, 1);
    badge.renderOrder = 6;
    station.add(badge);

    tagClickable(station, fe.buildingId, clickableTargets);
    extinguisherGroup.add(station);
  }
  scene.add(extinguisherGroup);

  const updateNightLights = (nightFactor: number, sunsetFactor: number) => {
    const glow = THREE.MathUtils.smoothstep(nightFactor, 0.25, 0.85);
    const softWarm = Math.max(glow, sunsetFactor * 0.45);

    windowLitMat.emissiveIntensity = 0.05 + softWarm * 1.65;
    shopWindowMat.emissiveIntensity = 0.08 + softWarm * 1.85;
    lampBulbMat.emissiveIntensity = 0.08 + glow * 2.4;
    headlightMat.emissiveIntensity = 0.15 + glow * 2.2;
    taillightMat.emissiveIntensity = 0.15 + glow * 1.6;
    feBeaconRedMat.emissiveIntensity = 0.45 + glow * 1.45;
    feBeaconGreenMat.emissiveIntensity = 0.45 + glow * 1.45;
    fePadRedMat.emissiveIntensity = 0.18 + glow * 0.65;
    fePadGreenMat.emissiveIntensity = 0.18 + glow * 0.65;

    const signMats = [
      mainSignMat,
      opdSignMat,
      ariSignMat,
      ancSignMat,
      thaiMedSignMat,
      ptSignMat,
      dentalSignMat,
      pharmacySignMat,
      xraySignMat,
      labSignMat,
      cafeSignMat,
      ncdSignMat,
      erSignMat,
      prayerSignMat,
      phasukSignMat,
      sangthianSignMat,
      luangphoSignMat,
      orSignMat,
      shopSignMat,
      waterSignMat,
      backup1SignMat,
      backup2SignMat,
      parking4SignMat,
      generalWasteSignMat,
      infectiousWasteSignMat,
      danSawanSignMat,
      medicalGasesSignMat,
      garageSignMat,
      workshopSignMat,
      supplyLaundrySignMat,
      highwaySignMat,
    ];
    for (const m of signMats) {
      m.emissiveIntensity = 0.07 + glow * 0.72;
    }

    for (const item of nightPointLights) {
      item.light.intensity = glow * item.maxIntensity;
    }

    starMat.opacity = THREE.MathUtils.smoothstep(nightFactor, 0.5, 0.95) * 0.9;
    (moonMesh.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.smoothstep(
      nightFactor,
      0.45,
      0.9,
    );
    sunDiscMesh.visible = nightFactor < 0.75;
    sunDiscMesh.position.y = THREE.MathUtils.lerp(42, 8, Math.min(1, nightFactor * 1.4));
  };

  return {
    clickableTargets,
    movingVehicles,
    extinguisherGroup,
    starsPoints,
    moonMesh,
    sunDiscMesh,
    updateNightLights,
    dispose: () => {
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
    },
  };
}
