export type LocationId =
  | 'overview'
  // Front & Main Gate / Parking 1-3
  | 'gate'
  | 'road'
  | 'shop'
  | 'water_supply'
  | 'backup_power_2'
  | 'backup_power_2_junction'
  | 'parking12'
  | 'parking3'
  | 'parking4'
  | 'backup_power_1'
  // Front Outpatient Row
  | 'er'
  | 'opd'
  | 'ari_clinic'
  | 'anc'
  | 'thai_med'
  | 'physical_therapy'
  | 'dental'
  // Central Clinical & Prayer Hall
  | 'pharmacy'
  | 'xray'
  | 'lab'
  | 'cafe'
  | 'ncd'
  | 'prayer_hall'
  | 'or_delivery'
  | 'luang_pho_khun'
  | 'jaksutham_mental'
  // Upper Inpatient & Support
  | 'sangthian_ari'
  | 'phasuk'
  | 'supply_kitchen_warehouse'
  | 'general_waste'
  | 'infectious_waste'
  | 'dan_sawan'
  | 'medical_gases'
  // North Residential, Sports & Wastewater
  | 'garage'
  | 'workshop'
  | 'supply_laundry'
  | 'housing_flats'
  | 'sports_field'
  | 'wastewater';

export type ZoneGroup = 'all' | 'front' | 'clinical' | 'ward' | 'support';

export const HOSPITAL_GEO = {
  nameTh: 'โรงพยาบาลครบุรี',
  addressTh: '628 หมู่ 4 ถ.ทางหลวง 2071 ต.แชะ อ.ครบุรี จ.นครราชสีมา 30250',
  lat: 14.5278734,
  lng: 102.2467907,
  mapsUrl:
    'https://www.google.com/maps/place/%E0%B9%82%E0%B8%A3%E0%B8%87%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%A5%E0%B8%84%E0%B8%A3%E0%B8%9A%E0%B8%B8%E0%B8%A3%E0%B8%B5/@14.5278734,102.2442158,740m/data=!3m2!1e3!4b1!4m6!3m5!1s0x311bfaa8d68c26f1:0x5a3388c7fa11b769!8m2!3d14.5278734!4d102.2467907',
};

export interface CampusLocation {
  id: LocationId;
  nameTh: string;
  zoneTh: string;
  zoneGroup: ZoneGroup;
  isPrimaryLabel?: boolean;
  summaryTh: string;
  departments?: string[];
  accentHex: string;
  labelWorldPos?: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  iconType:
    | 'compass'
    | 'building'
    | 'bed'
    | 'store'
    | 'car'
    | 'door'
    | 'road'
    | 'cross'
    | 'home'
    | 'trophy'
    | 'wrench'
    | 'zap'
    | 'droplet';
}

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'overview',
    nameTh: 'ภาพรวมทั้งหมด',
    zoneTh: 'ผังโรงพยาบาลครบุรี 360°',
    zoneGroup: 'all',
    summaryTh:
      'แผนผัง 3 มิติอ้างอิงตามผังจริงโรงพยาบาลครบุรี ครบทั้งโซนหน้า (ER/OPD/ร้านค้า/ประปา/สำรองไฟ 2/ลานจอด 1-3) โซนกลาง (หอสวดมนต์/ห้องผ่าตัด/ตึกพาสุข/ตึกแสงเทียน/ลานจอด 4/สำรองไฟ 1) และโซนหลัง (สำรองไฟ 2 แยกบ้านพัก/บ้านพัก/แฟลต 1-3/สนามกีฬา/บ่อบำบัด)',
    accentHex: '#0ea5e9',
    cameraPos: [0, 56, 68],
    cameraTarget: [0, 1, -4],
    iconType: 'compass',
  },
  // --- FRONT & ENTRANCE ---
  {
    id: 'gate',
    nameTh: 'ป้อมยาม & ทางออก 1-2',
    zoneTh: 'ด้านหน้า (ทิศใต้)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh:
      'ประตูทางเข้า-ออกหลัก (ทางออก 1 และทางออก 2) พร้อมป้อมยาม ป้ายชื่อโรงพยาบาลครบุรี และจุดรวมพลอพยพด้านหน้า',
    departments: ['ทางออก 1 (ฝั่งซ้าย)', 'ทางออก 2 (ฝั่งขวา)', 'ป้อมยาม', 'จุดรวมพล'],
    accentHex: '#ec4899',
    labelWorldPos: [6, 5.8, 25.5],
    cameraPos: [10, 10, 39],
    cameraTarget: [2, 1.5, 24],
    iconType: 'door',
  },
  {
    id: 'road',
    nameTh: 'ถนนใหญ่ (ทางหลวง 2071)',
    zoneTh: 'ด้านหน้า (ทิศใต้)',
    zoneGroup: 'front',
    summaryTh:
      'ทางหลวงแผ่นดินหมายเลข 2071 (สายครบุรี–เสิงสาง) ด้านหน้าโรงพยาบาล เชื่อมต่อทางออก 1 และทางออก 2',
    accentHex: '#6366f1',
    labelWorldPos: [-16, 4.5, 32],
    cameraPos: [-22, 11, 46],
    cameraTarget: [0, 1, 30],
    iconType: 'road',
  },
  {
    id: 'parking12',
    nameTh: 'ลานจอด 1 และ ลานจอด 2',
    zoneTh: 'ด้านหน้า (ทิศใต้)',
    zoneGroup: 'front',
    summaryTh: 'ลานจอดรถผู้มาติดต่อด้านหน้าซ้าย (ลานจอด 1) และด้านหน้าขวา (ลานจอด 2) ใกล้ป้อมยาม',
    departments: ['ลานจอด 1 (ทิศตะวันตก)', 'ลานจอด 2 (ทิศตะวันออก)'],
    accentHex: '#3b82f6',
    labelWorldPos: [-12, 4.5, 25.5],
    cameraPos: [-8, 12, 40],
    cameraTarget: [-2, 0.8, 25],
    iconType: 'car',
  },
  {
    id: 'shop',
    nameTh: 'ร้านค้ารพ.',
    zoneTh: 'มุมด้านหน้าซ้าย',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh:
      'ร้านค้ารพ. ตั้งอยู่มุมด้านหน้าฝั่งซ้ายติดถนนทางเข้า แยกออกจากโซนประปาและอาคารสำรองไฟ 2 มีกันสาดและพื้นที่นั่งพัก',
    accentHex: '#f97316',
    labelWorldPos: [-33.5, 6.2, 17.5],
    cameraPos: [-25, 9, 27],
    cameraTarget: [-33.5, 2, 17.5],
    iconType: 'store',
  },
  {
    id: 'water_supply',
    nameTh: 'ประปา',
    zoneTh: 'โซนซ้าย (เหนือร้านค้า)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'หอถังประปาและสถานีจ่ายน้ำของโรงพยาบาล ตั้งอยู่ถัดขึ้นไปทางทิศเหนือของร้านค้ารพ.',
    accentHex: '#0ea5e9',
    labelWorldPos: [-33.5, 6.6, 12.2],
    cameraPos: [-24, 9, 20],
    cameraTarget: [-33.5, 2.4, 12.2],
    iconType: 'droplet',
  },
  {
    id: 'backup_power_2',
    nameTh: 'สำรองไฟ 2 (โซนซ้าย)',
    zoneTh: 'โซนซ้าย (เหนือประปา)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'อาคารเครื่องกำเนิดไฟฟ้าสำรองไฟ 2 ฝั่งตะวันตก ตั้งอยู่ถัดขึ้นไปทางทิศเหนือของประปา',
    accentHex: '#eab308',
    labelWorldPos: [-33.5, 5.6, 7.2],
    cameraPos: [-24, 8.5, 14],
    cameraTarget: [-33.5, 1.8, 7.2],
    iconType: 'zap',
  },
  {
    id: 'backup_power_2_junction',
    nameTh: 'สำรองไฟ 2 (แยกทางไปบ้านพัก 3 แยก)',
    zoneTh: 'สามแยกทางเข้าโซนบ้านพัก',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh:
      'จุดสำรองไฟ 2 บริเวณสามแยกถนนที่จะเข้าไปยังโซนบ้านพัก 1–3 ด้านทิศเหนือฝั่งซ้าย',
    accentHex: '#f59e0b',
    labelWorldPos: [-33.5, 5.8, -19.5],
    cameraPos: [-24, 9.5, -10],
    cameraTarget: [-33.5, 1.8, -19.5],
    iconType: 'zap',
  },
  {
    id: 'er',
    nameTh: 'ER (ฉุกเฉิน) & ห้องบัตร',
    zoneTh: 'แนวอาคารหน้า (ซ้าย)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh:
      'แผนกอุบัติเหตุและฉุกเฉิน (ER) พร้อมจุดจอดรถพยาบาลด้านหน้า เชื่อมต่อกับห้องบัตรและห้องยา',
    departments: ['ER (อุบัติเหตุ-ฉุกเฉิน)', 'ห้องบัตร'],
    accentHex: '#ef4444',
    labelWorldPos: [-20, 7.5, 16.5],
    cameraPos: [-20, 11, 30],
    cameraTarget: [-19.5, 2.2, 16],
    iconType: 'cross',
  },
  {
    id: 'opd',
    nameTh: 'OPD',
    zoneTh: 'แนวอาคารหน้า (กลาง-ซ้าย)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'อาคารผู้ป่วยนอก (OPD) ศูนย์กลางตรวจรักษาผู้ป่วยนอกด้านหน้า ถัดจากห้องบัตร',
    accentHex: '#10b981',
    labelWorldPos: [-9.2, 7.6, 16.5],
    cameraPos: [-9.2, 11, 29],
    cameraTarget: [-9.2, 2.2, 16.5],
    iconType: 'building',
  },
  {
    id: 'ari_clinic',
    nameTh: 'ARI Clinic',
    zoneTh: 'แนวอาคารหน้า (กลาง)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'คลินิกโรคระบบทางเดินหายใจ (ARI Clinic) ด้านหน้า อยู่ระหว่าง OPD และคลินิกฝากครรภ์ฯ',
    accentHex: '#059669',
    labelWorldPos: [-2.2, 6.8, 16.5],
    cameraPos: [-2.2, 10.5, 28],
    cameraTarget: [-2.2, 2.0, 16.5],
    iconType: 'cross',
  },
  {
    id: 'anc',
    nameTh: 'ฝากครรภ์ฯ',
    zoneTh: 'แนวอาคารหน้า (กลาง-ขวา)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'คลินิกฝากครรภ์ & บริการปฐมภูมิ ด้านหน้าถัดจาก ARI Clinic',
    departments: ['ฝากครรภ์', 'ปฐมภูมิ'],
    accentHex: '#f97316',
    labelWorldPos: [3.8, 6.8, 16.5],
    cameraPos: [3.8, 10.5, 28],
    cameraTarget: [3.8, 2.0, 16.5],
    iconType: 'building',
  },
  {
    id: 'thai_med',
    nameTh: 'แผนไทย',
    zoneTh: 'แนวอาคารหน้า (ขวา)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'คลินิกการแพทย์แผนไทยและการแพทย์ทางเลือก บริเวณแนวอาคารหน้าฝั่งขวา',
    accentHex: '#d97706',
    labelWorldPos: [11.5, 6.6, 16.5],
    cameraPos: [11.5, 10.5, 28],
    cameraTarget: [11.5, 2.0, 16.5],
    iconType: 'building',
  },
  {
    id: 'physical_therapy',
    nameTh: 'กายภาพ',
    zoneTh: 'แนวอาคารหน้า (ขวาสุด)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'อาคารกายภาพบำบัด ด้านหน้าฝั่งขวาใกล้ลานจอด 3 และ Medical Gases',
    accentHex: '#0284c7',
    labelWorldPos: [18.0, 6.6, 16.5],
    cameraPos: [18.0, 10.5, 28],
    cameraTarget: [18.0, 2.0, 16.5],
    iconType: 'building',
  },
  {
    id: 'dental',
    nameTh: 'ทันตกรรม',
    zoneTh: 'โซนหน้า-กลาง (ฝั่งขวา)',
    zoneGroup: 'front',
    isPrimaryLabel: true,
    summaryTh: 'อาคารทันตกรรม ตั้งอยู่ด้านหลังอาคารแผนไทยและกายภาพบำบัด ใกล้ห้องผ่าตัดและห้องคลอด',
    accentHex: '#14b8a6',
    labelWorldPos: [17.5, 6.8, 9.2],
    cameraPos: [17.5, 11, 21],
    cameraTarget: [17.5, 2.0, 9.2],
    iconType: 'building',
  },
  {
    id: 'parking3',
    nameTh: 'ลานจอด 3',
    zoneTh: 'โซนขวาด้านหน้า',
    zoneGroup: 'front',
    summaryTh: 'ลานจอดรถฝั่งตะวันออกข้างอาคารกายภาพบำบัดและจุด Medical Gases',
    accentHex: '#2563eb',
    labelWorldPos: [32.5, 4.5, 17],
    cameraPos: [40, 11, 26],
    cameraTarget: [32, 1, 16],
    iconType: 'car',
  },

  // --- CENTRAL CLINICAL & PRAYER HALL ---
  {
    id: 'pharmacy',
    nameTh: 'ห้องยา',
    zoneTh: 'โซนกลาง (ฝั่งซ้าย)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh: 'อาคารห้องจ่ายยา อยู่ด้านหลังแผนกฉุกเฉิน (ER) และห้องบัตร',
    accentHex: '#10b981',
    labelWorldPos: [-22.5, 6.8, 9.5],
    cameraPos: [-22.5, 11, 21],
    cameraTarget: [-22.5, 2.0, 9.5],
    iconType: 'cross',
  },
  {
    id: 'xray',
    nameTh: 'X-ray',
    zoneTh: 'โซนกลาง (เอกซเรย์ · IT)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh: 'อาคารรังสีวิทยา (X-Ray) พร้อมศูนย์ IT / Server / ห้องประกัน อยู่ถัดจากห้องยาไปทางขวา',
    departments: ['X-Ray', 'IT / Server / ห้องประกัน'],
    accentHex: '#0284c7',
    labelWorldPos: [-15.5, 7.2, 7.2],
    cameraPos: [-15.5, 12, 20],
    cameraTarget: [-15.5, 2.0, 7.2],
    iconType: 'building',
  },
  {
    id: 'lab',
    nameTh: 'LAB',
    zoneTh: 'โซนกลาง (ห้องปฏิบัติการ)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh: 'ห้องปฏิบัติการทางการแพทย์ (LAB) ตั้งอยู่แนวกลางด้านหน้าของอาคารตรวจ เชื่อมต่อ OPD และ ARI Clinic',
    accentHex: '#0d9488',
    labelWorldPos: [-7.5, 6.6, 10.9],
    cameraPos: [-7.5, 10.5, 21],
    cameraTarget: [-7.5, 2.0, 10.9],
    iconType: 'cross',
  },
  {
    id: 'cafe',
    nameTh: 'ร้านกาแฟ',
    zoneTh: 'โซนกลาง (ตรงกลาง)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh: 'มุมร้านกาแฟและจุดพักคอย ตั้งอยู่ตรงกลางระหว่าง LAB และคลินิก NCD',
    accentHex: '#f97316',
    labelWorldPos: [-7.5, 6.3, 6.8],
    cameraPos: [-7.5, 10, 16.5],
    cameraTarget: [-7.5, 1.8, 6.8],
    iconType: 'store',
  },
  {
    id: 'ncd',
    nameTh: 'NCD',
    zoneTh: 'โซนกลาง (คลินิกโรคเรื้อรัง)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh: 'คลินิกโรคไม่ติดต่อเรื้อรัง (NCD) ตั้งอยู่ตอนบนของอาคารแนวกลาง ถัดจากร้านกาแฟไปทางตึกแสงเทียน',
    accentHex: '#2563eb',
    labelWorldPos: [-7.5, 6.6, 2.7],
    cameraPos: [-7.5, 10.5, 12.5],
    cameraTarget: [-7.5, 2.0, 2.7],
    iconType: 'cross',
  },
  {
    id: 'prayer_hall',
    nameTh: 'หอสวดมนต์',
    zoneTh: 'โซนกลาง (ลานโถงกลาง)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh:
      'หอสวดมนต์ทรงแปดเหลี่ยมหลังคาสีส้มอิฐ-ทอง โดดเด่นกลางลานโถงของโรงพยาบาล เชื่อมต่อระหว่างอาคารตรวจและห้องผ่าตัด',
    accentHex: '#ea580c',
    labelWorldPos: [7.5, 8.2, 1.5],
    cameraPos: [7.5, 11, 15],
    cameraTarget: [7.5, 2.5, 1.5],
    iconType: 'home',
  },
  {
    id: 'or_delivery',
    nameTh: 'ห้องผ่าตัด & ห้องคลอด',
    zoneTh: 'โซนกลาง (ฝั่งขวา)',
    zoneGroup: 'clinical',
    isPrimaryLabel: true,
    summaryTh:
      'อาคารห้องผ่าตัดและห้องคลอดทางด้านขวาของหอสวดมนต์ เชื่อมต่อกับทางเดินมีหลังคาไปยังตึกพาสุขและตึกด้านหน้า',
    departments: ['ห้องผ่าตัด', 'ห้องคลอด'],
    accentHex: '#e11d48',
    labelWorldPos: [20.5, 8.2, 1],
    cameraPos: [22, 12, 15],
    cameraTarget: [20.5, 2.5, 1],
    iconType: 'cross',
  },
  {
    id: 'jaksutham_mental',
    nameTh: 'ตึกจักษุธรรม (ชั้น 2) & สุขภาพจิต',
    zoneTh: 'โซนกลาง (ฝั่งซ้าย)',
    zoneGroup: 'clinical',
    summaryTh:
      'อาคารบริการเฉพาะทางฝั่งซ้าย ประกอบด้วยตึกจักษุธรรม (ชั้น 2) และคลินิกสุขภาพจิต ใกล้ตึกหลวงพ่อคูณ',
    departments: ['ตึกจักษุธรรม (ชั้น 2)', 'สุขภาพจิต'],
    accentHex: '#8b5cf6',
    labelWorldPos: [-20.5, 7.8, 1.5],
    cameraPos: [-24, 11, 13],
    cameraTarget: [-20.5, 2.2, 1.5],
    iconType: 'building',
  },
  {
    id: 'luang_pho_khun',
    nameTh: 'ตึกหลวงพ่อคูณ',
    zoneTh: 'โซนกลาง-เหนือ (ซ้าย)',
    zoneGroup: 'ward',
    isPrimaryLabel: true,
    summaryTh: 'ตึกหลวงพ่อคูณ ตั้งอยู่ฝั่งซ้ายตอนกลางค่อนไปทางเหนือ ใกล้โรงครัวและตึกทางเดินหายใจ (ARI)',
    accentHex: '#0d9488',
    labelWorldPos: [-15, 8.4, -4.5],
    cameraPos: [-16, 12, 8],
    cameraTarget: [-15, 2.5, -4.5],
    iconType: 'building',
  },

  // --- UPPER WARDS, PARKING 4 & BACKUP POWER 1 ---
  {
    id: 'sangthian_ari',
    nameTh: 'ตึกแสงเทียน (ชาย) & ตึก ARI',
    zoneTh: 'โซนกลาง-เหนือ',
    zoneGroup: 'ward',
    isPrimaryLabel: true,
    summaryTh:
      'หอผู้ป่วยในชาย (ตึกแสงเทียน) และตึกทางเดินหายใจ (ARI) ตั้งอยู่แนวกลางค่อนไปทางเหนือ ใกล้โรงครัวและสำรองไฟ 1',
    departments: ['ตึกแสงเทียน (ชาย)', 'ตึกทางเดินหายใจ (ARI)'],
    accentHex: '#0284c7',
    labelWorldPos: [-6.5, 8.6, -10.5],
    cameraPos: [-5, 13, 3],
    cameraTarget: [-6.5, 2.5, -10.5],
    iconType: 'bed',
  },
  {
    id: 'phasuk',
    nameTh: 'ตึกพาสุข (หญิง)*2',
    zoneTh: 'โซนกลาง-เหนือ (ขวา)',
    zoneGroup: 'ward',
    isPrimaryLabel: true,
    summaryTh:
      'หอผู้ป่วยในหญิง (ตึกพาสุข *2) อาคาร 2 ชั้นแนวยาวฝั่งขวา อยู่ทางทิศเหนือของหอสวดมนต์และห้องผ่าตัด',
    accentHex: '#ec4899',
    labelWorldPos: [14.5, 9.2, -8.5],
    cameraPos: [15, 13, 6],
    cameraTarget: [14.5, 3, -8.5],
    iconType: 'bed',
  },
  {
    id: 'backup_power_1',
    nameTh: 'สำรองไฟ 1 (ตรงลานจอด 4)',
    zoneTh: 'โซนลานจอด 4',
    zoneGroup: 'ward',
    isPrimaryLabel: true,
    summaryTh: 'อาคารเครื่องกำเนิดไฟฟ้าสำรองไฟ 1 ตั้งอยู่บริเวณขอบฝั่งซ้ายของลานจอด 4 ด้านหลังตึกพาสุข',
    accentHex: '#eab308',
    labelWorldPos: [1.5, 6.2, -15.8],
    cameraPos: [3, 10, -4],
    cameraTarget: [1.5, 1.8, -15.8],
    iconType: 'zap',
  },
  {
    id: 'parking4',
    nameTh: 'ลานจอด 4',
    zoneTh: 'โซนเหนือ (หลังตึกพาสุข)',
    zoneGroup: 'ward',
    isPrimaryLabel: true,
    summaryTh: 'ลานจอดรถขนาดใหญ่ (ลานจอด 4) ด้านทิศเหนือของตึกพาสุข โดยมีอาคารสำรองไฟ 1 อยู่ด้านข้าง',
    departments: ['ลานจอด 4', 'ติดจุดสำรองไฟ 1'],
    accentHex: '#2563eb',
    labelWorldPos: [15.5, 5.2, -15.5],
    cameraPos: [18, 13, -4],
    cameraTarget: [15.5, 1, -15.5],
    iconType: 'car',
  },
  {
    id: 'supply_kitchen_warehouse',
    nameTh: 'คลังพัสดุ · โรงครัว · เครื่องกรองน้ำ',
    zoneTh: 'โซนเหนือ (ฝั่งซ้าย)',
    zoneGroup: 'support',
    summaryTh: 'โซนสนับสนุนฝั่งซ้ายบน ประกอบด้วยคลังพัสดุ โรงครัว และจุดเครื่องกรองน้ำ',
    departments: ['คลังพัสดุ', 'โรงครัว', 'เครื่องกรองน้ำ'],
    accentHex: '#f59e0b',
    labelWorldPos: [-22, 7.2, -13],
    cameraPos: [-25, 13, -1],
    cameraTarget: [-22, 2, -13],
    iconType: 'wrench',
  },
  {
    id: 'general_waste',
    nameTh: 'ห้องขยะทั่วไป',
    zoneTh: 'โซนขอบขวา (หลังคาเขียว)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'ห้องพักขยะทั่วไป (อาคารหลังคาสีเขียว) ตั้งอยู่ขอบฝั่งตะวันออกใกล้โซนบ่อบำบัดน้ำเสีย',
    accentHex: '#10b981',
    labelWorldPos: [32.5, 5.4, -14.5],
    cameraPos: [40, 10, -5],
    cameraTarget: [32.5, 1.8, -14.5],
    iconType: 'wrench',
  },
  {
    id: 'infectious_waste',
    nameTh: 'ห้องขยะติดเชื้อ',
    zoneTh: 'โซนขอบขวา (หลังคาแดง)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'ห้องพักขยะติดเชื้อ (อาคารหลังคาสีแดง) ตั้งอยู่ถัดจากห้องขยะทั่วไปทางทิศใต้',
    accentHex: '#ef4444',
    labelWorldPos: [32.5, 5.4, -9.5],
    cameraPos: [40, 10, 0],
    cameraTarget: [32.5, 1.8, -9.5],
    iconType: 'cross',
  },
  {
    id: 'dan_sawan',
    nameTh: 'แดนสวรรค์',
    zoneTh: 'โซนขอบขวา (หลังคาเทา)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'อาคารแดนสวรรค์ (หลังคาสีเทา) ตั้งอยู่ริมขอบฝั่งขวา ด้านหลังอาคารห้องผ่าตัดและห้องคลอด',
    accentHex: '#64748b',
    labelWorldPos: [32.5, 5.6, -2.5],
    cameraPos: [41, 10.5, 6],
    cameraTarget: [32.5, 1.8, -2.5],
    iconType: 'home',
  },
  {
    id: 'medical_gases',
    nameTh: 'Medical Gases',
    zoneTh: 'โซนขอบขวา (ข้างลานจอด 3)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'สถานีจ่ายก๊าซทางการแพทย์ (Medical Gases อาคารหลังคาสีฟ้า) ตั้งอยู่ติดกับลานจอด 3 ฝั่งตะวันออก',
    accentHex: '#0ea5e9',
    labelWorldPos: [32.5, 5.6, 9.5],
    cameraPos: [41, 10.5, 18],
    cameraTarget: [32.5, 1.8, 9.5],
    iconType: 'wrench',
  },

  // --- NORTH RESIDENTIAL, SERVICE ROW, SPORTS & WASTEWATER ---
  {
    id: 'garage',
    nameTh: 'โรงรถ',
    zoneTh: 'โซนหลัง (หลังคาเทา 1)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'อาคารโรงรถโรงพยาบาล (หลังคาสีเทาหลังที่ 1) ฝั่งซ้ายแนวถนนโซนบ้านพัก',
    accentHex: '#64748b',
    labelWorldPos: [-26.5, 5.4, -22.8],
    cameraPos: [-27, 10, -11],
    cameraTarget: [-26.5, 1.8, -22.8],
    iconType: 'car',
  },
  {
    id: 'workshop',
    nameTh: 'โรงช่าง',
    zoneTh: 'โซนหลัง (หลังคาเทา 2)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'อาคารโรงช่างและซ่อมบำรุง (หลังคาสีเทาหลังที่ 2) อยู่ถัดจากโรงรถ',
    accentHex: '#64748b',
    labelWorldPos: [-19.5, 5.4, -22.8],
    cameraPos: [-19.5, 10, -11],
    cameraTarget: [-19.5, 1.8, -22.8],
    iconType: 'wrench',
  },
  {
    id: 'supply_laundry',
    nameTh: 'ซัพพลาย&ซักฟอก',
    zoneTh: 'โซนหลัง (หลังคาเทา 3)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'อาคารซัพพลาย จ่ายกลาง และซักฟอก (หลังคาสีเทาหลังที่ 3) ถัดจากโรงช่างใกล้แฟลต 2',
    departments: ['ซัพพลาย (จ่ายกลาง)', 'ซักฟอก'],
    accentHex: '#475569',
    labelWorldPos: [-10.5, 5.6, -22.8],
    cameraPos: [-10.5, 11, -10],
    cameraTarget: [-10.5, 1.8, -22.8],
    iconType: 'building',
  },
  {
    id: 'housing_flats',
    nameTh: 'โซนบ้านพัก & แฟลต 1-3',
    zoneTh: 'โซนหลัง (ทิศเหนือ-ซ้าย)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh:
      'พื้นที่พักอาศัยบุคลากร (โซน 1, โซน 2, โซน 3) ประกอบด้วยบ้านพักและแฟลต 1, แฟลต 2, แฟลต 3 ด้านหลังโรงรถ โรงช่าง และซัพพลาย&ซักฟอก',
    departments: ['บ้านพัก (โซน 1-3)', 'แฟลต 1, แฟลต 2, แฟลต 3'],
    accentHex: '#f97316',
    labelWorldPos: [-17, 7.6, -33],
    cameraPos: [-16, 17, -14],
    cameraTarget: [-17, 2, -31],
    iconType: 'home',
  },
  {
    id: 'sports_field',
    nameTh: 'สนามกีฬา & สระน้ำ',
    zoneTh: 'โซนหลัง (ทิศเหนือ-กลาง)',
    zoneGroup: 'support',
    isPrimaryLabel: true,
    summaryTh: 'สนามกีฬาและสระน้ำพักผ่อนบริเวณโซนหลังด้านทิศเหนือ ใกล้แฟลต 1-2',
    accentHex: '#16a34a',
    labelWorldPos: [8, 5.2, -30],
    cameraPos: [8, 15, -15],
    cameraTarget: [8, 0.8, -30],
    iconType: 'trophy',
  },
  {
    id: 'wastewater',
    nameTh: 'โซนบ่อบำบัดน้ำเสีย & ปั๊มน้ำ',
    zoneTh: 'โซนหลัง (ทิศเหนือ-ขวา)',
    zoneGroup: 'support',
    summaryTh:
      'ระบบบำบัดน้ำเสียและสาธารณูปโภคด้านหลังฝั่งขวา ประกอบด้วยบ่อปรับเสถียร 1-2 บ่อผึ่ง บ่อคลุมผ้าใบ บ่อคลอรีน ปั๊มน้ำ และห้องควบคุม',
    departments: ['บ่อคลุมผ้าใบ', 'บ่อผึ่ง', 'บ่อปรับเสถียร 1-2', 'ปั๊มน้ำ / บ่อคลอรีน'],
    accentHex: '#0ea5e9',
    labelWorldPos: [28.5, 5.2, -31],
    cameraPos: [29, 15, -16],
    cameraTarget: [28.5, 1, -31],
    iconType: 'wrench',
  },
];

export const LABELLED_LOCATIONS = CAMPUS_LOCATIONS.filter(
  (loc): loc is CampusLocation & { labelWorldPos: [number, number, number] } =>
    Boolean(loc.labelWorldPos),
);
