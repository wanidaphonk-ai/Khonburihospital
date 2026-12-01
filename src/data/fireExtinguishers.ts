import { LocationId } from './campusLocations';

export type ExtinguisherType = 'red' | 'green';

export interface FireExtinguisherPoint {
  id: string;
  type: ExtinguisherType;
  buildingId: LocationId;
  pos: [number, number, number];
  noteTh: string;
}

export const FIRE_EXTINGUISHERS: FireExtinguisherPoint[] = [
  // --- FRONT ROW (ER, ห้องบัตร, OPD, ARI Clinic, ฝากครรภ์ฯ, แผนไทย, กายภาพ, ทันตกรรม) ---
  { id: 'fe-shop-1', type: 'red', buildingId: 'shop', pos: [-31.0, 0, 18.8], noteTh: 'หน้าร้านค้ารพ.' },
  { id: 'fe-er-1', type: 'red', buildingId: 'er', pos: [-26.2, 0, 18.0], noteTh: 'ด้านซ้ายตึก ER' },
  { id: 'fe-er-2', type: 'red', buildingId: 'er', pos: [-20.0, 0, 19.3], noteTh: 'หน้าทางเข้า ER (1)' },
  { id: 'fe-er-3', type: 'red', buildingId: 'er', pos: [-19.1, 0, 19.3], noteTh: 'หน้าทางเข้า ER (2)' },
  { id: 'fe-card-1', type: 'red', buildingId: 'er', pos: [-15.2, 0, 19.2], noteTh: 'หน้าห้องบัตร' },
  { id: 'fe-opd-1', type: 'red', buildingId: 'opd', pos: [-12.6, 0, 19.4], noteTh: 'OPD ฝั่งซ้าย' },
  { id: 'fe-opd-2', type: 'red', buildingId: 'opd', pos: [-5.8, 0, 19.4], noteTh: 'OPD ฝั่งขวา' },
  { id: 'fe-ari-1', type: 'red', buildingId: 'ari_clinic', pos: [-0.6, 0, 19.2], noteTh: 'หน้า ARI Clinic' },
  { id: 'fe-anc-1', type: 'red', buildingId: 'anc', pos: [6.2, 0, 19.2], noteTh: 'หน้าฝากครรภ์ฯ & ปฐมภูมิ' },
  { id: 'fe-thai-1', type: 'red', buildingId: 'thai_med', pos: [13.5, 0, 19.0], noteTh: 'หน้าแผนไทย' },
  { id: 'fe-pt-1', type: 'red', buildingId: 'physical_therapy', pos: [15.4, 0, 14.0], noteTh: 'กายภาพบำบัด (ซ้าย)' },
  { id: 'fe-pt-2', type: 'red', buildingId: 'physical_therapy', pos: [20.6, 0, 14.0], noteTh: 'กายภาพบำบัด (ขวา)' },
  { id: 'fe-dental-1', type: 'red', buildingId: 'dental', pos: [14.1, 0, 11.2], noteTh: 'ทันตกรรม (ซ้าย)' },
  { id: 'fe-dental-2', type: 'red', buildingId: 'dental', pos: [20.8, 0, 11.2], noteTh: 'ทันตกรรม (ขวา)' },

  // --- WEST EDGE UTILITIES ---
  { id: 'fe-bp2-1', type: 'green', buildingId: 'backup_power_2', pos: [-31.4, 0, 7.2], noteTh: 'สำรองไฟ 2 (สารสะอาด/ไฟฟ้า)' },
  { id: 'fe-bp2j-1', type: 'green', buildingId: 'backup_power_2_junction', pos: [-32.0, 0, -19.5], noteTh: 'สำรองไฟ 2 แยกบ้านพัก (สารสะอาด/ไฟฟ้า)' },

  // --- CENTRAL CLINICAL (ห้องยา, X-ray/IT/Server/ประกัน, LAB, NCD, จักษุธรรม, หลวงพ่อคูณ, ผ่าตัด·คลอด) ---
  { id: 'fe-pharm-1', type: 'red', buildingId: 'pharmacy', pos: [-20.2, 0, 7.0], noteTh: 'ห้องยา (เคมีแห้ง)' },
  { id: 'fe-pharm-2', type: 'green', buildingId: 'pharmacy', pos: [-19.4, 0, 7.0], noteTh: 'ห้องยา (สารสะอาด)' },
  { id: 'fe-pharm-3', type: 'red', buildingId: 'pharmacy', pos: [-20.0, 0, 12.2], noteTh: 'ด้านหน้าห้องยา' },
  { id: 'fe-ins-1', type: 'red', buildingId: 'xray', pos: [-13.4, 0, 2.0], noteTh: 'ห้องประกัน (เคมีแห้ง)' },
  { id: 'fe-ins-2', type: 'green', buildingId: 'xray', pos: [-12.6, 0, 2.0], noteTh: 'ห้องประกัน (สารสะอาด)' },
  { id: 'fe-srv-1', type: 'green', buildingId: 'xray', pos: [-12.8, 0, 6.2], noteTh: 'ห้อง Server / IT (สารสะอาด)' },
  { id: 'fe-xray-1', type: 'red', buildingId: 'xray', pos: [-17.4, 0, 12.6], noteTh: 'X-ray ด้านหน้า (1)' },
  { id: 'fe-xray-2', type: 'red', buildingId: 'xray', pos: [-16.6, 0, 12.6], noteTh: 'X-ray ด้านหน้า (2)' },
  { id: 'fe-xray-3', type: 'green', buildingId: 'xray', pos: [-13.6, 0, 12.6], noteTh: 'X-ray (สารสะอาด)' },
  { id: 'fe-ncd-1', type: 'red', buildingId: 'ncd', pos: [-10.2, 0, 2.7], noteTh: 'หน้าคลินิก NCD' },
  { id: 'fe-lab-1', type: 'red', buildingId: 'lab', pos: [-10.2, 0, 10.6], noteTh: 'LAB ด้านซ้าย (1)' },
  { id: 'fe-lab-2', type: 'red', buildingId: 'lab', pos: [-10.2, 0, 11.6], noteTh: 'LAB ด้านซ้าย (2)' },
  { id: 'fe-lab-3', type: 'green', buildingId: 'lab', pos: [-5.2, 0, 12.4], noteTh: 'LAB ด้านหน้า (สารสะอาด)' },
  { id: 'fe-jak-1', type: 'red', buildingId: 'jaksutham_mental', pos: [-25.3, 0, 1.8], noteTh: 'ตึกจักษุธรรม ด้านซ้าย' },
  { id: 'fe-jak-2', type: 'red', buildingId: 'jaksutham_mental', pos: [-19.6, 0, 0.2], noteTh: 'ตึกจักษุธรรม ด้านขวา' },
  { id: 'fe-jak-3', type: 'green', buildingId: 'jaksutham_mental', pos: [-18.8, 0, 0.2], noteTh: 'ตึกจักษุธรรม (สารสะอาด)' },
  { id: 'fe-mental-1', type: 'red', buildingId: 'jaksutham_mental', pos: [-13.1, 0, 0.2], noteTh: 'คลินิกสุขภาพจิต' },
  { id: 'fe-lpk-1', type: 'red', buildingId: 'luang_pho_khun', pos: [-18.8, 0, -3.2], noteTh: 'ตึกหลวงพ่อคูณ ด้านล่าง' },
  { id: 'fe-or-1', type: 'red', buildingId: 'or_delivery', pos: [16.0, 0, -2.5], noteTh: 'ห้องผ่าตัด บนซ้าย' },
  { id: 'fe-or-2', type: 'green', buildingId: 'or_delivery', pos: [16.9, 0, -2.5], noteTh: 'ห้องผ่าตัด บนซ้าย (สารสะอาด)' },
  { id: 'fe-or-3', type: 'red', buildingId: 'or_delivery', pos: [15.8, 0, 5.0], noteTh: 'ทางเดินหน้าห้องผ่าตัด (1)' },
  { id: 'fe-or-4', type: 'red', buildingId: 'or_delivery', pos: [16.6, 0, 5.0], noteTh: 'ทางเดินหน้าห้องผ่าตัด (2)' },
  { id: 'fe-or-5', type: 'green', buildingId: 'or_delivery', pos: [17.4, 0, 5.0], noteTh: 'หน้าห้องผ่าตัด (สารสะอาด)' },
  { id: 'fe-del-1', type: 'red', buildingId: 'or_delivery', pos: [24.6, 0, 1.8], noteTh: 'ห้องคลอด (เคมีแห้ง)' },
  { id: 'fe-del-2', type: 'green', buildingId: 'or_delivery', pos: [25.4, 0, 1.8], noteTh: 'ห้องคลอด (สารสะอาด)' },
  { id: 'fe-del-3', type: 'red', buildingId: 'or_delivery', pos: [23.6, 0, 5.0], noteTh: 'หน้าห้องคลอด' },

  // --- UPPER WARDS & SUPPORT ---
  { id: 'fe-ari-ward-1', type: 'red', buildingId: 'sangthian_ari', pos: [-9.8, 0, -5.8], noteTh: 'ตึก ARI ด้านซ้าย' },
  { id: 'fe-ari-ward-2', type: 'red', buildingId: 'sangthian_ari', pos: [-7.0, 0, -3.4], noteTh: 'ตึก ARI ด้านล่าง' },
  { id: 'fe-sang-1', type: 'red', buildingId: 'sangthian_ari', pos: [-7.6, 0, -17.0], noteTh: 'ตึกแสงเทียน ด้านบน (1)' },
  { id: 'fe-sang-2', type: 'red', buildingId: 'sangthian_ari', pos: [-6.7, 0, -17.0], noteTh: 'ตึกแสงเทียน ด้านบน (2)' },
  { id: 'fe-sang-3', type: 'red', buildingId: 'sangthian_ari', pos: [-3.8, 0, -9.8], noteTh: 'ตึกแสงเทียน ด้านล่าง' },
  { id: 'fe-phasuk-1', type: 'red', buildingId: 'phasuk', pos: [6.8, 0, -11.3], noteTh: 'ตึกพาสุข ซ้ายบน' },
  { id: 'fe-phasuk-2', type: 'red', buildingId: 'phasuk', pos: [6.4, 0, -5.6], noteTh: 'ตึกพาสุข ซ้ายล่าง' },
  { id: 'fe-phasuk-3', type: 'green', buildingId: 'phasuk', pos: [7.2, 0, -5.6], noteTh: 'ตึกพาสุข ซ้ายล่าง (สารสะอาด)' },
  { id: 'fe-phasuk-4', type: 'red', buildingId: 'phasuk', pos: [13.5, 0, -11.3], noteTh: 'ตึกพาสุข กลางบน' },
  { id: 'fe-phasuk-5', type: 'red', buildingId: 'phasuk', pos: [13.1, 0, -5.6], noteTh: 'ตึกพาสุข กลางล่าง' },
  { id: 'fe-phasuk-6', type: 'green', buildingId: 'phasuk', pos: [13.9, 0, -5.6], noteTh: 'ตึกพาสุข กลางล่าง (สารสะอาด)' },
  { id: 'fe-phasuk-7', type: 'red', buildingId: 'phasuk', pos: [21.6, 0, -5.6], noteTh: 'ตึกพาสุข ฝั่งขวา' },
  { id: 'fe-phasuk-8', type: 'green', buildingId: 'phasuk', pos: [22.4, 0, -5.6], noteTh: 'ตึกพาสุข ฝั่งขวา (สารสะอาด)' },
  { id: 'fe-bp1-1', type: 'green', buildingId: 'backup_power_1', pos: [3.6, 0, -15.8], noteTh: 'สำรองไฟ 1 (สารสะอาด/ไฟฟ้า)' },
  { id: 'fe-wh-1', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-25.6, 0, -17.2], noteTh: 'คลังพัสดุ ซ้ายบน (1)' },
  { id: 'fe-wh-2', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-24.7, 0, -17.2], noteTh: 'คลังพัสดุ ซ้ายบน (2)' },
  { id: 'fe-wh-3', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-20.1, 0, -14.2], noteTh: 'คลังพัสดุ ห้องขวา' },
  { id: 'fe-wh-4', type: 'green', buildingId: 'supply_kitchen_warehouse', pos: [-19.3, 0, -14.2], noteTh: 'คลังพัสดุ ห้องขวา (สารสะอาด)' },
  { id: 'fe-wh-5', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-20.4, 0, -11.0], noteTh: 'คลังพัสดุ มุมขวาล่าง' },
  { id: 'fe-kit-1', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-16.8, 0, -13.6], noteTh: 'โรงครัว ด้านซ้ายบน' },
  { id: 'fe-kit-2', type: 'red', buildingId: 'supply_kitchen_warehouse', pos: [-12.1, 0, -9.6], noteTh: 'โรงครัว ด้านขวาล่าง' },

  // --- EAST EDGE UTILITIES ---
  { id: 'fe-gw-1', type: 'red', buildingId: 'general_waste', pos: [30.5, 0, -14.5], noteTh: 'หน้าห้องขยะทั่วไป' },
  { id: 'fe-iw-1', type: 'red', buildingId: 'infectious_waste', pos: [30.5, 0, -9.5], noteTh: 'หน้าห้องขยะติดเชื้อ' },
  { id: 'fe-ds-1', type: 'red', buildingId: 'dan_sawan', pos: [30.5, 0, -2.5], noteTh: 'หน้าแดนสวรรค์' },
  { id: 'fe-mg-1', type: 'red', buildingId: 'medical_gases', pos: [31.6, 0, 11.4], noteTh: 'หน้า Medical Gases (1)' },
  { id: 'fe-mg-2', type: 'red', buildingId: 'medical_gases', pos: [32.6, 0, 11.4], noteTh: 'หน้า Medical Gases (2)' },

  // --- NORTH SERVICE ROW & HOUSING / FLATS ---
  { id: 'fe-gar-1', type: 'red', buildingId: 'garage', pos: [-24.0, 0, -21.1], noteTh: 'หน้าโรงรถ' },
  { id: 'fe-wrk-1', type: 'red', buildingId: 'workshop', pos: [-17.1, 0, -21.1], noteTh: 'หน้าโรงช่าง' },
  { id: 'fe-sup-1', type: 'red', buildingId: 'supply_laundry', pos: [-12.4, 0, -21.1], noteTh: 'ซัพพลาย&ซักฟอก (1)' },
  { id: 'fe-sup-2', type: 'red', buildingId: 'supply_laundry', pos: [-10.5, 0, -21.1], noteTh: 'ซัพพลาย&ซักฟอก (2)' },
  { id: 'fe-sup-3', type: 'red', buildingId: 'supply_laundry', pos: [-8.6, 0, -21.1], noteTh: 'ซัพพลาย&ซักฟอก (3)' },
  { id: 'fe-flt3-1', type: 'red', buildingId: 'housing_flats', pos: [-7.6, 0, -35.4], noteTh: 'แฟลต 3 (1)' },
  { id: 'fe-flt3-2', type: 'red', buildingId: 'housing_flats', pos: [-6.7, 0, -35.4], noteTh: 'แฟลต 3 (2)' },
  { id: 'fe-flt1-1', type: 'red', buildingId: 'housing_flats', pos: [-7.6, 0, -31.2], noteTh: 'แฟลต 1 (1)' },
  { id: 'fe-flt1-2', type: 'red', buildingId: 'housing_flats', pos: [-6.7, 0, -31.2], noteTh: 'แฟลต 1 (2)' },
  { id: 'fe-flt2-1', type: 'red', buildingId: 'housing_flats', pos: [-6.6, 0, -23.1], noteTh: 'แฟลต 2 (1)' },
  { id: 'fe-flt2-2', type: 'red', buildingId: 'housing_flats', pos: [-5.7, 0, -23.1], noteTh: 'แฟลต 2 (2)' },
  { id: 'fe-h1-1', type: 'red', buildingId: 'housing_flats', pos: [-32.4, 0, -26.5], noteTh: 'บ้านพักโซน 1 บน' },
  { id: 'fe-h1-2', type: 'red', buildingId: 'housing_flats', pos: [-32.4, 0, -33.5], noteTh: 'บ้านพักโซน 1 ล่าง' },
  { id: 'fe-h2-1', type: 'red', buildingId: 'housing_flats', pos: [-28.5, 0, -28.0], noteTh: 'บ้านพักโซน 2' },
];

export const FIRE_EXTINGUISHER_COUNTS = {
  total: FIRE_EXTINGUISHERS.length,
  red: FIRE_EXTINGUISHERS.filter((f) => f.type === 'red').length,
  green: FIRE_EXTINGUISHERS.filter((f) => f.type === 'green').length,
};
