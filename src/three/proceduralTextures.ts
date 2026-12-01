import * as THREE from 'three';

export interface ProceduralTextureSet {
  mainSign: THREE.CanvasTexture;
  opdSign: THREE.CanvasTexture;
  ariSign: THREE.CanvasTexture;
  ancSign: THREE.CanvasTexture;
  thaiMedSign: THREE.CanvasTexture;
  ptSign: THREE.CanvasTexture;
  dentalSign: THREE.CanvasTexture;
  pharmacySign: THREE.CanvasTexture;
  xraySign: THREE.CanvasTexture;
  labSign: THREE.CanvasTexture;
  cafeSign: THREE.CanvasTexture;
  ncdSign: THREE.CanvasTexture;
  erSign: THREE.CanvasTexture;
  prayerSign: THREE.CanvasTexture;
  phasukSign: THREE.CanvasTexture;
  sangthianSign: THREE.CanvasTexture;
  luangphoSign: THREE.CanvasTexture;
  orSign: THREE.CanvasTexture;
  shopSign: THREE.CanvasTexture;
  waterSign: THREE.CanvasTexture;
  backup1Sign: THREE.CanvasTexture;
  backup2Sign: THREE.CanvasTexture;
  parking4Sign: THREE.CanvasTexture;
  generalWasteSign: THREE.CanvasTexture;
  infectiousWasteSign: THREE.CanvasTexture;
  danSawanSign: THREE.CanvasTexture;
  medicalGasesSign: THREE.CanvasTexture;
  garageSign: THREE.CanvasTexture;
  workshopSign: THREE.CanvasTexture;
  supplyLaundrySign: THREE.CanvasTexture;
  highwaySign: THREE.CanvasTexture;
  extinguisherRedBadge: THREE.CanvasTexture;
  extinguisherGreenBadge: THREE.CanvasTexture;
  road: THREE.CanvasTexture;
  parkingLot: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  }
  texture.needsUpdate = true;
  return texture;
}

function createSignCanvas(
  title: string,
  subtitle: string,
  options: {
    bgTop: string;
    bgBottom: string;
    border: string;
    titleColor: string;
    subtitleColor: string;
    badgeColor?: string;
    showCross?: boolean;
  },
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, options.bgTop);
  grad.addColorStop(1, options.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = options.border;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  if (options.showCross) {
    const cx = 132;
    const cy = canvas.height / 2;
    ctx.fillStyle = options.badgeColor ?? '#10b981';
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 16, cy - 42, 32, 84);
    ctx.fillRect(cx - 42, cy - 16, 84, 32);
  }

  const textX = options.showCross ? 245 : canvas.width / 2;
  ctx.textAlign = options.showCross ? 'left' : 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = options.titleColor;
  ctx.font = '700 76px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, textX, subtitle ? 128 : 160);

  if (subtitle) {
    ctx.fillStyle = options.subtitleColor;
    ctx.font = '600 34px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, textX, 224);
  }

  return canvas;
}

function createExtinguisherBadgeCanvas(isGreen: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const bgTop = isGreen ? '#22c55e' : '#ef4444';
  const bgBottom = isGreen ? '#15803d' : '#b91c1c';

  // Pointer triangle at bottom center
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(106, 212);
  ctx.lineTo(150, 212);
  ctx.lineTo(128, 248);
  ctx.closePath();
  ctx.fill();

  // Outer white rounded badge card
  const rx = 20;
  const ry = 12;
  const rw = 216;
  const rh = 206;
  const rad = 36;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, rad);
  ctx.fill();

  // Colored inner badge
  const grad = ctx.createLinearGradient(0, ry + 10, 0, ry + rh - 10);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(rx + 10, ry + 10, rw - 20, rh - 20, rad - 8);
  ctx.fill();

  // White fire extinguisher silhouette inside badge
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(102, 64, 52, 78, 14);
  ctx.fill();

  // Top dome + valve + nozzle
  ctx.fillRect(120, 46, 16, 20);
  ctx.fillRect(106, 42, 42, 8);
  // Hose & horn on left side
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(120, 54);
  ctx.quadraticCurveTo(80, 56, 78, 92);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(78, 92);
  ctx.lineTo(66, 114);
  ctx.lineTo(90, 114);
  ctx.closePath();
  ctx.fill();

  // Pressure gauge dot
  ctx.fillStyle = bgBottom;
  ctx.beginPath();
  ctx.arc(128, 56, 5, 0, Math.PI * 2);
  ctx.fill();

  // Bold Thai label at bottom of badge
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 36px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(isGreen ? 'สารสะอาด' : 'ดับเพลิง', 128, 176);

  return canvas;
}

function createRoadCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % canvas.width;
    const y = (i * 137) % canvas.height;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.055)';
    ctx.fillRect(x, y, 4, 4);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 22, canvas.width, 14);
  ctx.fillRect(0, canvas.height - 36, canvas.width, 14);

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, canvas.height / 2 - 14, canvas.width, 8);
  const dashW = 72;
  const gap = 56;
  for (let x = 20; x < canvas.width; x += dashW + gap) {
    ctx.fillRect(x, canvas.height / 2 + 6, dashW, 8);
  }

  return canvas;
}

function createParkingLotCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#526072';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  const bayCount = 6;
  const marginX = 64;
  const usableW = canvas.width - marginX * 2;
  const bayW = usableW / bayCount;

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;

  for (let i = 0; i <= bayCount; i++) {
    const x = marginX + i * bayW;
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x, 310);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, canvas.height - 42);
    ctx.lineTo(x, canvas.height - 310);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(marginX, 42);
  ctx.lineTo(canvas.width - marginX, 42);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(marginX, canvas.height - 42);
  ctx.lineTo(canvas.width - marginX, canvas.height - 42);
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(marginX + 14, 66, bayW - 28, 218);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', marginX + bayW / 2, 175);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.setLineDash([40, 32]);
  ctx.beginPath();
  ctx.moveTo(80, canvas.height / 2);
  ctx.lineTo(canvas.width - 80, canvas.height / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  return canvas;
}

function createGrassCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#7dd87d';
  ctx.fillRect(0, 0, 512, 512);

  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const alt = (x / tile + y / tile) % 2 === 0;
      ctx.fillStyle = alt ? 'rgba(255,255,255,0.06)' : 'rgba(22,163,74,0.06)';
      ctx.fillRect(x, y, tile, tile);
    }
  }

  return canvas;
}

export function createCampusTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const mainSign = finalizeTexture(
    createSignCanvas('โรงพยาบาลครบุรี', 'ป้อมยาม · ทางออก 1 – ทางออก 2 · ทล.2071', {
      bgTop: '#ffffff',
      bgBottom: '#ecfdf5',
      border: '#10b981',
      titleColor: '#065f46',
      subtitleColor: '#047857',
      badgeColor: '#10b981',
      showCross: true,
    }),
    maxAniso,
  );

  const opdSign = finalizeTexture(
    createSignCanvas('OPD', 'อาคารผู้ป่วยนอก', {
      bgTop: '#0f766e',
      bgBottom: '#115e59',
      border: '#5eead4',
      titleColor: '#ffffff',
      subtitleColor: '#ccfbf1',
      badgeColor: '#10b981',
      showCross: true,
    }),
    maxAniso,
  );

  const ariSign = finalizeTexture(
    createSignCanvas('ARI Clinic', 'คลินิกโรคระบบทางเดินหายใจ', {
      bgTop: '#ecfdf5',
      bgBottom: '#d1fae5',
      border: '#10b981',
      titleColor: '#065f46',
      subtitleColor: '#047857',
      showCross: false,
    }),
    maxAniso,
  );

  const ancSign = finalizeTexture(
    createSignCanvas('ฝากครรภ์ฯ', 'ปฐมภูมิ & อนามัยแม่และเด็ก', {
      bgTop: '#fff7ed',
      bgBottom: '#ffedd5',
      border: '#f97316',
      titleColor: '#9a3412',
      subtitleColor: '#c2410c',
      showCross: false,
    }),
    maxAniso,
  );

  const thaiMedSign = finalizeTexture(
    createSignCanvas('แผนไทย', 'แพทย์แผนไทยและการแพทย์ทางเลือก', {
      bgTop: '#fffbeb',
      bgBottom: '#fef3c7',
      border: '#d97706',
      titleColor: '#78350f',
      subtitleColor: '#b45309',
      showCross: false,
    }),
    maxAniso,
  );

  const ptSign = finalizeTexture(
    createSignCanvas('กายภาพ', 'กายภาพบำบัดและฟื้นฟูสมรรถภาพ', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#0284c7',
      titleColor: '#0c4a6e',
      subtitleColor: '#0369a1',
      showCross: false,
    }),
    maxAniso,
  );

  const dentalSign = finalizeTexture(
    createSignCanvas('ทันตกรรม', 'คลินิกทันตกรรม', {
      bgTop: '#f0fdfa',
      bgBottom: '#ccfbf1',
      border: '#0d9488',
      titleColor: '#134e4a',
      subtitleColor: '#0f766e',
      showCross: false,
    }),
    maxAniso,
  );

  const pharmacySign = finalizeTexture(
    createSignCanvas('ห้องยา', 'จ่ายยาผู้ป่วย', {
      bgTop: '#ecfdf5',
      bgBottom: '#d1fae5',
      border: '#10b981',
      titleColor: '#065f46',
      subtitleColor: '#047857',
      showCross: false,
    }),
    maxAniso,
  );

  const xraySign = finalizeTexture(
    createSignCanvas('X-ray', 'รังสีวิทยา · IT · Server', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#0284c7',
      titleColor: '#0c4a6e',
      subtitleColor: '#0369a1',
      showCross: false,
    }),
    maxAniso,
  );

  const labSign = finalizeTexture(
    createSignCanvas('LAB', 'ห้องปฏิบัติการชันสูตร', {
      bgTop: '#f0fdfa',
      bgBottom: '#ccfbf1',
      border: '#0d9488',
      titleColor: '#134e4a',
      subtitleColor: '#0f766e',
      showCross: false,
    }),
    maxAniso,
  );

  const cafeSign = finalizeTexture(
    createSignCanvas('ร้านกาแฟ', 'เครื่องดื่มและจุดพักคอย', {
      bgTop: '#fff7ed',
      bgBottom: '#ffedd5',
      border: '#ea580c',
      titleColor: '#9a3412',
      subtitleColor: '#c2410c',
      showCross: false,
    }),
    maxAniso,
  );

  const ncdSign = finalizeTexture(
    createSignCanvas('NCD', 'คลินิกโรคไม่ติดต่อเรื้อรัง', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#2563eb',
      titleColor: '#1e3a8a',
      subtitleColor: '#1d4ed8',
      showCross: false,
    }),
    maxAniso,
  );

  const erSign = finalizeTexture(
    createSignCanvas('ER ฉุกเฉิน', 'ห้องบัตร · ห้องยา', {
      bgTop: '#dc2626',
      bgBottom: '#b91c1c',
      border: '#fecaca',
      titleColor: '#ffffff',
      subtitleColor: '#fee2e2',
      badgeColor: '#ffffff',
      showCross: false,
    }),
    maxAniso,
  );

  const prayerSign = finalizeTexture(
    createSignCanvas('หอสวดมนต์', 'ลานโถงกลางโรงพยาบาล', {
      bgTop: '#fff7ed',
      bgBottom: '#ffedd5',
      border: '#ea580c',
      titleColor: '#9a3412',
      subtitleColor: '#c2410c',
      showCross: false,
    }),
    maxAniso,
  );

  const phasukSign = finalizeTexture(
    createSignCanvas('ตึกพาสุข (หญิง)*2', 'หอผู้ป่วยในหญิง 2 ชั้น', {
      bgTop: '#fdf2f8',
      bgBottom: '#fce7f3',
      border: '#ec4899',
      titleColor: '#831843',
      subtitleColor: '#be185d',
      showCross: false,
    }),
    maxAniso,
  );

  const sangthianSign = finalizeTexture(
    createSignCanvas('ตึกแสงเทียน (ชาย)', 'หอผู้ป่วยในชาย · ตึก ARI', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#0284c7',
      titleColor: '#0c4a6e',
      subtitleColor: '#0369a1',
      showCross: false,
    }),
    maxAniso,
  );

  const luangphoSign = finalizeTexture(
    createSignCanvas('ตึกหลวงพ่อคูณ', 'ตึกจักษุธรรม · สุขภาพจิต', {
      bgTop: '#f0fdfa',
      bgBottom: '#ccfbf1',
      border: '#0d9488',
      titleColor: '#134e4a',
      subtitleColor: '#0f766e',
      showCross: false,
    }),
    maxAniso,
  );

  const orSign = finalizeTexture(
    createSignCanvas('ห้องผ่าตัด · ห้องคลอด', 'ทันตกรรม · แผนไทย · กายภาพฯ', {
      bgTop: '#fff1f2',
      bgBottom: '#ffe4e6',
      border: '#e11d48',
      titleColor: '#881337',
      subtitleColor: '#be123c',
      showCross: false,
    }),
    maxAniso,
  );

  const shopSign = finalizeTexture(
    createSignCanvas('ร้านค้ารพ.', 'อาหาร · เครื่องดื่ม (โซนซ้ายหน้า)', {
      bgTop: '#fff7ed',
      bgBottom: '#ffedd5',
      border: '#f97316',
      titleColor: '#9a3412',
      subtitleColor: '#c2410c',
      showCross: false,
    }),
    maxAniso,
  );

  const waterSign = finalizeTexture(
    createSignCanvas('ประปา', 'สถานีจ่ายน้ำโรงพยาบาล', {
      bgTop: '#f0f9ff',
      bgBottom: '#e0f2fe',
      border: '#0ea5e9',
      titleColor: '#0c4a6e',
      subtitleColor: '#0284c7',
      showCross: false,
    }),
    maxAniso,
  );

  const backup1Sign = finalizeTexture(
    createSignCanvas('สำรองไฟ 1', 'ประจำโซนลานจอด 4', {
      bgTop: '#fefce8',
      bgBottom: '#fef08a',
      border: '#eab308',
      titleColor: '#713f12',
      subtitleColor: '#a16207',
      showCross: false,
    }),
    maxAniso,
  );

  const backup2Sign = finalizeTexture(
    createSignCanvas('สำรองไฟ 2', 'ระบบไฟฟ้าสำรองโรงพยาบาล', {
      bgTop: '#fefce8',
      bgBottom: '#fef08a',
      border: '#f59e0b',
      titleColor: '#78350f',
      subtitleColor: '#b45309',
      showCross: false,
    }),
    maxAniso,
  );

  const parking4Sign = finalizeTexture(
    createSignCanvas('ลานจอด 4', 'โซนจอดรถด้านหลังตึกพาสุข', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#2563eb',
      titleColor: '#1e3a8a',
      subtitleColor: '#1d4ed8',
      showCross: false,
    }),
    maxAniso,
  );

  const generalWasteSign = finalizeTexture(
    createSignCanvas('ห้องขยะทั่วไป', 'โซนหลังคาสีเขียว', {
      bgTop: '#ecfdf5',
      bgBottom: '#d1fae5',
      border: '#10b981',
      titleColor: '#065f46',
      subtitleColor: '#047857',
      showCross: false,
    }),
    maxAniso,
  );

  const infectiousWasteSign = finalizeTexture(
    createSignCanvas('ห้องขยะติดเชื้อ', 'โซนหลังคาสีแดง', {
      bgTop: '#fef2f2',
      bgBottom: '#fee2e2',
      border: '#dc2626',
      titleColor: '#991b1b',
      subtitleColor: '#b91c1c',
      showCross: false,
    }),
    maxAniso,
  );

  const danSawanSign = finalizeTexture(
    createSignCanvas('แดนสวรรค์', 'อาคารหลังคาสีเทา', {
      bgTop: '#f8fafc',
      bgBottom: '#e2e8f0',
      border: '#475569',
      titleColor: '#1e293b',
      subtitleColor: '#475569',
      showCross: false,
    }),
    maxAniso,
  );

  const medicalGasesSign = finalizeTexture(
    createSignCanvas('Medical Gases', 'ก๊าซทางการแพทย์ (ข้างลานจอด 3)', {
      bgTop: '#eff6ff',
      bgBottom: '#dbeafe',
      border: '#0284c7',
      titleColor: '#0c4a6e',
      subtitleColor: '#0369a1',
      showCross: false,
    }),
    maxAniso,
  );

  const garageSign = finalizeTexture(
    createSignCanvas('โรงรถ', 'หลังคาเทา 1 · โซนหลัง', {
      bgTop: '#f8fafc',
      bgBottom: '#e2e8f0',
      border: '#475569',
      titleColor: '#1e293b',
      subtitleColor: '#475569',
      showCross: false,
    }),
    maxAniso,
  );

  const workshopSign = finalizeTexture(
    createSignCanvas('โรงช่าง', 'หลังคาเทา 2 · ซ่อมบำรุง', {
      bgTop: '#f8fafc',
      bgBottom: '#e2e8f0',
      border: '#475569',
      titleColor: '#1e293b',
      subtitleColor: '#475569',
      showCross: false,
    }),
    maxAniso,
  );

  const supplyLaundrySign = finalizeTexture(
    createSignCanvas('ซัพพลาย&ซักฟอก', 'หลังคาเทา 3 · จ่ายกลางและซักฟอก', {
      bgTop: '#f8fafc',
      bgBottom: '#e2e8f0',
      border: '#334155',
      titleColor: '#0f172a',
      subtitleColor: '#475569',
      showCross: false,
    }),
    maxAniso,
  );

  const highwaySign = finalizeTexture(
    createSignCanvas('ทางหลวง 2071', '◀ ทางออก 1  |  ทางออก 2 ▶', {
      bgTop: '#166534',
      bgBottom: '#14532d',
      border: '#f8fafc',
      titleColor: '#ffffff',
      subtitleColor: '#fde047',
      showCross: false,
    }),
    maxAniso,
  );

  const extinguisherRedBadge = finalizeTexture(createExtinguisherBadgeCanvas(false), maxAniso);
  const extinguisherGreenBadge = finalizeTexture(createExtinguisherBadgeCanvas(true), maxAniso);

  const road = finalizeTexture(createRoadCanvas(), maxAniso, 6, 1);
  const parkingLot = finalizeTexture(createParkingLotCanvas(), maxAniso, 1, 1);
  const grass = finalizeTexture(createGrassCanvas(), maxAniso, 16, 16);

  return {
    mainSign,
    opdSign,
    ariSign,
    ancSign,
    thaiMedSign,
    ptSign,
    dentalSign,
    pharmacySign,
    xraySign,
    labSign,
    cafeSign,
    ncdSign,
    erSign,
    prayerSign,
    phasukSign,
    sangthianSign,
    luangphoSign,
    orSign,
    shopSign,
    waterSign,
    backup1Sign,
    backup2Sign,
    parking4Sign,
    generalWasteSign,
    infectiousWasteSign,
    danSawanSign,
    medicalGasesSign,
    garageSign,
    workshopSign,
    supplyLaundrySign,
    highwaySign,
    extinguisherRedBadge,
    extinguisherGreenBadge,
    road,
    parkingLot,
    grass,
    dispose: () => {
      mainSign.dispose();
      opdSign.dispose();
      ariSign.dispose();
      ancSign.dispose();
      thaiMedSign.dispose();
      ptSign.dispose();
      dentalSign.dispose();
      pharmacySign.dispose();
      xraySign.dispose();
      labSign.dispose();
      cafeSign.dispose();
      ncdSign.dispose();
      erSign.dispose();
      prayerSign.dispose();
      phasukSign.dispose();
      sangthianSign.dispose();
      luangphoSign.dispose();
      orSign.dispose();
      shopSign.dispose();
      waterSign.dispose();
      backup1Sign.dispose();
      backup2Sign.dispose();
      parking4Sign.dispose();
      generalWasteSign.dispose();
      infectiousWasteSign.dispose();
      danSawanSign.dispose();
      medicalGasesSign.dispose();
      garageSign.dispose();
      workshopSign.dispose();
      supplyLaundrySign.dispose();
      highwaySign.dispose();
      extinguisherRedBadge.dispose();
      extinguisherGreenBadge.dispose();
      road.dispose();
      parkingLot.dispose();
      grass.dispose();
    },
  };
}
