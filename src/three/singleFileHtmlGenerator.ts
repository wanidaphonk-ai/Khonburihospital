import { CAMPUS_LOCATIONS, HOSPITAL_GEO } from '../data/campusLocations';
import { FIRE_EXTINGUISHERS } from '../data/fireExtinguishers';

export function buildStandaloneHtml(): string {
  const locJson = JSON.stringify(
    CAMPUS_LOCATIONS.map((l) => ({
      id: l.id,
      name: l.nameTh,
      zone: l.zoneTh,
      labelPos: l.labelWorldPos ?? null,
      cam: l.cameraPos,
      target: l.cameraTarget,
      primary: Boolean(l.isPrimaryLabel),
    })),
  );
  const feJson = JSON.stringify(
    FIRE_EXTINGUISHERS.map((f) => ({ type: f.type, pos: f.pos })),
  );

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>โรงพยาบาลครบุรี — แผนที่ 3 มิติ (Single HTML)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; font-family: "Noto Sans Thai", system-ui, sans-serif; background: #93d5ff; }
    #canvas-wrap { position: fixed; inset: 0; }
    .hud-panel {
      position: fixed; z-index: 20;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(15, 23, 42, 0.1);
      border-radius: 16px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
      color: #0f172a;
      transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
    }
    body.night .hud-panel {
      background: rgba(15, 23, 42, 0.93);
      border-color: rgba(255, 255, 255, 0.12);
      color: #f8fafc;
    }
    #title-bar { top: 16px; left: 16px; padding: 12px 16px; }
    #title-bar h1 { font-size: 16px; font-weight: 700; line-height: 1.25; display: inline-block; margin-right: 10px; }
    #title-bar a { font-size: 12px; font-weight: 600; color: #047857; text-decoration: none; }
    body.night #title-bar a { color: #7dd3fc; }
    #title-bar a:hover { text-decoration: underline; }
    #title-bar p { font-size: 11px; opacity: 0.72; margin-top: 3px; }
    #left-menu { top: 88px; left: 16px; width: 256px; max-height: calc(100vh - 110px); overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; }
    .menu-title { font-size: 12px; font-weight: 700; opacity: 0.7; padding: 4px 8px; }
    .loc-btn {
      width: 100%; border: 1px solid transparent; background: transparent; color: inherit;
      text-align: left; padding: 7px 10px; border-radius: 10px; font-family: inherit;
      font-size: 12px; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; gap: 1px;
    }
    .loc-btn:hover { background: rgba(16, 185, 129, 0.12); }
    .loc-btn.active { background: #059669; color: #ffffff; }
    .loc-sub { font-size: 10.5px; font-weight: 400; opacity: 0.75; }
    #right-time { top: 16px; right: 16px; width: 216px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
    .time-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; }
    .time-presets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .preset-btn {
      border: 1px solid rgba(148, 163, 184, 0.35); background: transparent; color: inherit;
      border-radius: 8px; padding: 6px 4px; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .preset-btn.active { background: #0284c7; border-color: #0284c7; color: #fff; }
    #time-slider { width: 100%; cursor: pointer; accent-color: #0284c7; }
    #labels-layer { position: fixed; inset: 0; pointer-events: none; z-index: 10; overflow: hidden; }
    .floating-label {
      position: absolute; top: 0; left: 0; pointer-events: auto;
      background: rgba(255, 255, 255, 0.96); color: #0f172a;
      border: 1px solid rgba(15, 23, 42, 0.14); border-radius: 10px;
      padding: 5px 10px; font-family: inherit; font-size: 11px; font-weight: 700;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.16); cursor: pointer; white-space: nowrap;
    }
    body.night .floating-label { background: rgba(15, 23, 42, 0.94); color: #f8fafc; border-color: rgba(255, 255, 255, 0.2); }
    .floating-label.active { background: #059669 !important; color: #ffffff !important; border-color: #10b981 !important; z-index: 15; }
    #hint-bar {
      bottom: 14px; left: 50%; transform: translateX(-50%);
      padding: 8px 16px; font-size: 12px; white-space: nowrap;
    }
    @media (max-width: 768px) {
      #left-menu { width: 195px; top: 82px; }
      #right-time { width: 185px; }
      #hint-bar { display: none; }
    }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.170.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.170.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div id="canvas-wrap"></div>
  <div id="labels-layer"></div>

  <div id="title-bar" class="hud-panel">
    <div>
      <h1>โรงพยาบาลครบุรี</h1>
      <a href="${HOSPITAL_GEO.mapsUrl}" target="_blank" rel="noopener noreferrer">เปิดใน Google Maps ↗</a>
    </div>
    <p>14.527873° N, 102.246791° E · ต.แชะ อ.ครบุรี · ทล.2071</p>
  </div>

  <nav id="left-menu" class="hud-panel" aria-label="เมนูสถานที่">
    <div class="menu-title">อาคารและแผนกตามผัง</div>
  </nav>

  <aside id="right-time" class="hud-panel" aria-label="ปรับเวลากลางวันกลางคืน">
    <div class="time-head">
      <span>เวลาแสงสว่าง</span>
      <span id="time-label">กลางวัน</span>
    </div>
    <input id="time-slider" type="range" min="0" max="1" step="0.01" value="0.08" />
    <div class="time-presets">
      <button class="preset-btn active" data-t="0.08">กลางวัน</button>
      <button class="preset-btn" data-t="0.50">เย็น</button>
      <button class="preset-btn" data-t="0.95">กลางคืน</button>
    </div>
  </aside>

  <div id="hint-bar" class="hud-panel">
    ลากหมุน 360° · เลื่อนลูกกลิ้งเพื่อซูม · คลิกขวาเลื่อนมุมมอง · คลิกป้ายชื่ออาคารเพื่อซูมเข้าดู
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    const LOCATIONS = ${locJson};
    const EXTINGUISHERS = ${feJson};

    const wrap = document.getElementById('canvas-wrap');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93d5ff);
    scene.fog = new THREE.FogExp2(0x93d5ff, 0.0052);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 320);
    camera.position.set(0, 56, 68);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    wrap.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 10;
    controls.maxDistance = 120;
    controls.target.set(0, 1, -4);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x86efac, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff7ed, 1.8);
    sun.position.set(34, 44, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -52; sun.shadow.camera.right = 52;
    sun.shadow.camera.top = 52; sun.shadow.camera.bottom = -52;
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x7dd87d, roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const base = new THREE.Mesh(new THREE.BoxGeometry(76, 0.06, 72), new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 }));
    base.position.set(0, 0.03, -7); base.receiveShadow = true; scene.add(base);

    const winMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0xffd166, emissiveIntensity: 0.05, roughness: 0.2 });
    const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfbbf24, emissiveIntensity: 0.08 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.78 });
    const teal = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.65 });
    const sky = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.72 });
    const pink = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.75 });
    const peach = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.78 });
    const rTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55, flatShading: true });
    const rBlue = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.55, flatShading: true });
    const rCoral = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, flatShading: true });
    const rRose = new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.55, flatShading: true });
    const rRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55, flatShading: true });
    const rMint = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.55, flatShading: true });
    const rSlate = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, flatShading: true });

    function addBlock(x, z, w, h, d, wm, rm) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm);
      b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; scene.add(b);
      const rGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.7, 1.6, 4);
      rGeo.rotateY(Math.PI / 4);
      const r = new THREE.Mesh(rGeo, rm);
      r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      r.position.set(x, h + 0.8, z); r.castShadow = true; scene.add(r);
      const wn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, h * 0.35, d + 0.12), winMat);
      wn.position.set(x, h * 0.55, z); scene.add(wn);
    }

    // Main Hospital Blocks matching PDF
    addBlock(-33.5, 17.5, 4.8, 3.0, 4.6, cream, rMint);  // ร้านค้ารพ.
    addBlock(-33.5, 12.2, 3.6, 2.8, 3.4, sky, rBlue);     // ประปา
    const wTank = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.4, 10), sky);
    wTank.position.set(-34.2, 4.0, 12.2); wTank.castShadow = true; scene.add(wTank);
    addBlock(-33.5, 7.2, 3.6, 2.6, 3.2, peach, rCoral);  // สำรองไฟ 2 (โซนซ้าย)
    addBlock(-34.2, -19.5, 3.8, 2.7, 3.4, peach, rCoral); // สำรองไฟ 2 (แยกทางไปบ้านพัก 3 แยก)
    addBlock(1.5, -15.8, 4.2, 2.9, 3.6, peach, rCoral);   // สำรองไฟ 1 (ตรงลานจอด 4)

    addBlock(-22.5, 16.5, 7.5, 3.6, 5.2, cream, rRed);  // ER
    addBlock(-16.2, 16.5, 4.2, 3.4, 5.0, cream, rTeal); // ห้องบัตร
    addBlock(-9.2, 16.5, 8.2, 4.2, 5.4, teal, rTeal);   // OPD
    addBlock(-2.2, 16.5, 4.8, 3.5, 5.0, cream, rMint);  // ARI Clinic
    addBlock(3.8, 16.5, 6.2, 3.5, 5.0, pink, rCoral);   // ฝากครรภ์
    addBlock(11.5, 16.5, 5.2, 3.4, 4.8, peach, rCoral); // แผนไทย
    addBlock(18.0, 16.5, 6.2, 3.4, 4.8, sky, rBlue);    // กายภาพบำบัด
    addBlock(17.5, 9.2, 7.2, 3.6, 5.0, cream, rTeal);   // ทันตกรรม
    addBlock(-22.5, 9.5, 5.2, 3.5, 5.6, cream, rMint);  // ห้องยา
    addBlock(-15.5, 7.2, 4.8, 3.8, 11.5, sky, rBlue);   // X-Ray/IT/Server
    addBlock(-7.5, 10.9, 5.4, 3.6, 3.8, cream, rTeal);  // LAB
    addBlock(-7.5, 6.8, 5.4, 3.3, 3.2, peach, rCoral);  // ร้านกาแฟ
    addBlock(-7.5, 2.7, 5.4, 3.6, 3.8, sky, rBlue);     // NCD
    addBlock(20.5, 1.0, 10.2, 4.0, 7.6, cream, rRose);  // ห้องผ่าตัด & คลอด
    addBlock(-22.5, 1.8, 5.6, 4.6, 4.6, cream, rBlue);  // ตึกจักษุธรรม
    addBlock(-15.5, -5.2, 6.8, 4.8, 5.2, cream, rTeal); // ตึกหลวงพ่อคูณ
    addBlock(-6.8, -5.8, 6.2, 3.6, 4.4, peach, rCoral); // ตึกทางเดินหายใจ
    addBlock(-6.8, -13.2, 6.6, 4.8, 7.6, sky, rBlue);   // ตึกแสงเทียน (ชาย)
    addBlock(14.5, -8.5, 19.0, 5.4, 5.4, pink, rRose);  // ตึกพาสุข (หญิง)*2
    addBlock(-23.5, -14.0, 6.8, 3.6, 6.2, cream, rSlate); // คลังพัสดุ
    addBlock(-14.5, -11.5, 4.8, 3.0, 4.4, peach, rCoral); // โรงครัว
    addBlock(-4.5, -37.2, 8.2, 4.6, 3.2, peach, rCoral);  // แฟลต 3
    addBlock(-4.5, -33.0, 8.2, 4.6, 3.2, peach, rCoral);  // แฟลต 1
    addBlock(-6.2, -27.0, 3.4, 4.6, 7.6, peach, rCoral);  // แฟลต 2
    addBlock(-26.5, -28.0, 4.8, 2.6, 2.8, peach, rCoral); // บ้านพัก
    addBlock(-26.5, -31.5, 4.8, 2.6, 2.8, peach, rCoral); // บ้านพัก
    addBlock(-26.5, -22.8, 5.0, 2.8, 3.2, cream, rSlate); // โรงรถ (หลังคาเทา 1)
    addBlock(-19.5, -22.8, 4.8, 2.8, 3.2, cream, rSlate); // โรงช่าง (หลังคาเทา 2)
    addBlock(-10.5, -22.8, 8.2, 2.8, 3.2, cream, rSlate); // ซัพพลาย&ซักฟอก (หลังคาเทา 3)
    addBlock(32.5, -14.5, 3.4, 2.8, 2.8, cream, rMint);  // ห้องขยะทั่วไป (หลังคาเขียว)
    addBlock(32.5, -9.5, 3.4, 2.8, 2.8, peach, rRed);    // ห้องขยะติดเชื้อ (หลังคาแดง)
    addBlock(32.5, -2.5, 3.4, 2.8, 3.8, cream, rSlate);  // แดนสวรรค์ (หลังคาเทา)
    addBlock(32.5, 9.5, 3.4, 2.8, 3.4, sky, rBlue);      // Medical Gases (หลังคาฟ้าข้างลานจอด 3)

    // หอสวดมนต์ (Octagon)
    const phWall = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 3.4, 8), cream);
    phWall.position.set(7.5, 1.7, 1.5); phWall.castShadow = true; scene.add(phWall);
    const phRoof = new THREE.Mesh(new THREE.ConeGeometry(6.0, 2.6, 8), rCoral);
    phRoof.position.set(7.5, 4.7, 1.5); phRoof.castShadow = true; scene.add(phRoof);

    // สนามกีฬา & สระน้ำ
    const field = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.14, 7.2), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    field.position.set(8, 0.07, -25); scene.add(field);
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 0.28, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    pond.position.set(8, 0.14, -33.2); scene.add(pond);

    // บ่อบำบัดน้ำเสีย
    [[28.5, -36.5], [28.5, -30.5], [28.5, -24.8]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.3, 4.0), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
      p.position.set(px, 0.15, pz); scene.add(p);
    });

    // ลานจอด 1, 2, 3, 4 & ทางหลวง 2071 + ถนน 3 แยกบ้านพัก
    const road = new THREE.Mesh(new THREE.BoxGeometry(160, 0.08, 7.4), new THREE.MeshStandardMaterial({ color: 0x475569 }));
    road.position.set(0, 0.04, 32); scene.add(road);
    [[-33.5, -20.5, 11, 2.6], [-31.2, -29.0, 2.4, 19]].forEach(([rx, rz, rw, rd]) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.06, rd), new THREE.MeshStandardMaterial({ color: 0x64748b }));
      r.position.set(rx, 0.03, rz); scene.add(r);
    });
    [[15.2, -15.2, 18.5, 7.6], [-12.5, 25.5, 13, 4.6], [15.5, 25.5, 13, 4.6], [33.5, 16.5, 7.2, 9]].forEach(([px, pz, pw, pd]) => {
      const pk = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.08, pd), new THREE.MeshStandardMaterial({ color: 0x526072 }));
      pk.position.set(px, 0.04, pz); scene.add(pk);
    });

    const nightLights = [];
    [[-6, 17], [8, 2], [14.5, -12], [-18, -28], [0, 28]].forEach(([lx, lz]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), lampBulbMat);
      b.position.set(lx, 4.0, lz); scene.add(b);
      const pt = new THREE.PointLight(0xffd166, 0, 28, 1.5);
      pt.position.set(lx, 6, lz); scene.add(pt); nightLights.push(pt);
    });

    // Fire extinguishers (Red = Dry Chem, Green = Clean Agent) + visible badge signs
    function makeFeBadgeTex(isGreen) {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.beginPath(); x.roundRect(10, 8, 108, 100, 18); x.fill();
      x.fillStyle = isGreen ? '#16a34a' : '#dc2626';
      x.beginPath(); x.roundRect(16, 14, 96, 88, 14); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.roundRect(50, 32, 28, 42, 7); x.fill();
      x.fillRect(58, 22, 12, 12);
      x.font = '700 20px "Noto Sans Thai", sans-serif';
      x.textAlign = 'center'; x.fillText(isGreen ? 'สารสะอาด' : 'ดับเพลิง', 64, 92);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    const feTankGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.05, 8);
    const fePoleGeo = new THREE.CylinderGeometry(0.04, 0.05, 4.0, 6);
    const feRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const feGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 });
    const feDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const feRedSp = new THREE.SpriteMaterial({ map: makeFeBadgeTex(false), transparent: true, depthWrite: false });
    const feGreenSp = new THREE.SpriteMaterial({ map: makeFeBadgeTex(true), transparent: true, depthWrite: false });
    EXTINGUISHERS.forEach((fe) => {
      const isG = fe.type === 'green';
      const m = new THREE.Mesh(feTankGeo, isG ? feGreenMat : feRedMat);
      m.position.set(fe.pos[0], 0.58, fe.pos[2]); m.castShadow = true; scene.add(m);
      const p = new THREE.Mesh(fePoleGeo, feDarkMat);
      p.position.set(fe.pos[0], 2.9, fe.pos[2]); scene.add(p);
      const sp = new THREE.Sprite(isG ? feGreenSp : feRedSp);
      sp.position.set(fe.pos[0], 5.4, fe.pos[2]);
      sp.scale.set(2.35, 2.35, 1);
      scene.add(sp);
    });

    let activeId = 'overview';
    let fly = { active: false, cam: new THREE.Vector3(0, 56, 68), target: new THREE.Vector3(0, 1, -4) };
    const menuEl = document.getElementById('left-menu');
    const labelsEl = document.getElementById('labels-layer');
    const labelMap = {};

    function selectLocation(id) {
      activeId = id;
      const loc = LOCATIONS.find((l) => l.id === id);
      if (loc) {
        fly.cam.set(...loc.cam);
        fly.target.set(...loc.target);
        fly.active = true;
      }
      document.querySelectorAll('.loc-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
      Object.entries(labelMap).forEach(([k, el]) => el.classList.toggle('active', k === id));
    }

    LOCATIONS.forEach((loc) => {
      const btn = document.createElement('button');
      btn.className = 'loc-btn' + (loc.id === activeId ? ' active' : '');
      btn.dataset.id = loc.id;
      btn.innerHTML = '<span>' + loc.name + '</span><span class="loc-sub">' + loc.zone + '</span>';
      btn.onclick = () => selectLocation(loc.id);
      menuEl.appendChild(btn);

      if (loc.labelPos) {
        const lbl = document.createElement('button');
        lbl.className = 'floating-label';
        lbl.textContent = loc.name;
        lbl.onclick = () => selectLocation(loc.id);
        labelsEl.appendChild(lbl);
        labelMap[loc.id] = lbl;
      }
    });

    controls.addEventListener('start', () => { fly.active = false; });

    let timeVal = 0.08;
    const slider = document.getElementById('time-slider');
    const timeLabel = document.getElementById('time-label');
    const presets = document.querySelectorAll('.preset-btn');

    function setTime(val) {
      timeVal = parseFloat(val);
      slider.value = String(timeVal);
      document.body.classList.toggle('night', timeVal >= 0.6);
      timeLabel.textContent = timeVal < 0.35 ? 'กลางวัน' : timeVal < 0.65 ? 'เย็น' : 'กลางคืน';
      presets.forEach((p) => p.classList.toggle('active', Math.abs(parseFloat(p.dataset.t) - timeVal) < 0.15));
    }
    slider.addEventListener('input', (e) => setTime(e.target.value));
    presets.forEach((p) => p.addEventListener('click', () => setTime(p.dataset.t)));

    const proj = new THREE.Vector3();
    const dayCol = new THREE.Color(0x93d5ff), sunCol = new THREE.Color(0xfb923c), nightCol = new THREE.Color(0x0f172a), tmpCol = new THREE.Color();
    let last = performance.now();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (timeVal <= 0.5) tmpCol.lerpColors(dayCol, sunCol, timeVal * 2);
      else tmpCol.lerpColors(sunCol, nightCol, (timeVal - 0.5) * 2);
      scene.background.copy(tmpCol); scene.fog.color.copy(tmpCol);

      const nightGlow = THREE.MathUtils.smoothstep(timeVal, 0.35, 0.9);
      sun.intensity = THREE.MathUtils.lerp(1.8, 0.35, nightGlow);
      hemi.intensity = THREE.MathUtils.lerp(0.9, 0.3, nightGlow);
      winMat.emissiveIntensity = 0.05 + nightGlow * 1.7;
      lampBulbMat.emissiveIntensity = 0.08 + nightGlow * 2.2;
      nightLights.forEach((l) => { l.intensity = nightGlow * 24; });

      if (fly.active) {
        camera.position.lerp(fly.cam, 1 - Math.exp(-5 * dt));
        controls.target.lerp(fly.target, 1 - Math.exp(-5 * dt));
        if (camera.position.distanceTo(fly.cam) < 0.1) fly.active = false;
      }
      controls.update();
      renderer.render(scene, camera);

      LOCATIONS.forEach((loc) => {
        if (!loc.labelPos) return;
        const el = labelMap[loc.id];
        if (!loc.primary && loc.id !== activeId) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; return; }
        proj.set(...loc.labelPos).project(camera);
        if (proj.z > 1 || proj.z < -1) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; return; }
        const x = (proj.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-proj.y * 0.5 + 0.5) * window.innerHeight;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%)';
      });
    }
    animate(performance.now());

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  </script>
</body>
</html>`;
}
