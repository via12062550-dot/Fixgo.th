import type {
  FaqItem,
  FixgoService,
  MaintenanceReminder,
  QuotePreview,
  ReminderCategory,
  ServiceGroup,
  Technician,
  BookingRecord,
} from '../types/fixgo';

export const FIXGO_IMAGES = {
  heroTechnician: '/src/assets/images/hero_technician_1798227523328.jpg',
  serviceTools: '/src/assets/images/service_tools_1798227523042.jpg',
  serviceAircon: '/src/assets/images/service_aircon_1798227521939.jpg',
  serviceAutomotive: '/src/assets/images/service_automotive_1798227522374.jpg',
  coverCustomer: '/src/assets/images/cover_customer_1798253599764.jpg',
  coverTechnician: '/src/assets/images/cover_technician_1798253598981.jpg',
  coverShop: '/src/assets/images/cover_shop_1798253599563.jpg',
  catElectrician: '/src/assets/images/cat_electrician_1798310357979.jpg',
  catPlumber: '/src/assets/images/cat_plumber_1798310357322.jpg',
  catAppliance: '/src/assets/images/cat_appliance_1798310357991.jpg',
  catCarpenter: '/src/assets/images/cat_carpenter_1798310358270.jpg',
  catConstruction: '/src/assets/images/cat_construction_1798310358008.jpg',
} as const;

export const SERVICE_GROUPS: { id: ServiceGroup; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'home', label: 'งานบ้านและระบบ' },
  { id: 'cooling', label: 'แอร์และเครื่องใช้ไฟฟ้า' },
  { id: 'car', label: 'รถยนต์' },
  { id: 'moto', label: 'มอเตอร์ไซค์' },
];

export const FIXGO_SERVICES: FixgoService[] = [
  {
    id: 'svc-aircon',
    category: 'แอร์',
    group: 'cooling',
    nameTh: 'ช่างแอร์',
    descriptionTh: 'ล้างแอร์ ตรวจเช็กน้ำยา และซ่อมเครื่องปรับอากาศ',
    durationMinutes: 90,
    estimateLabor: 550,
    requiresVehicle: false,
  },
  {
    id: 'svc-electric',
    category: 'ไฟฟ้า',
    group: 'home',
    nameTh: 'ช่างไฟฟ้า',
    descriptionTh: 'ติดตั้ง ตรวจเช็ก และซ่อมระบบไฟฟ้าภายในบ้าน',
    durationMinutes: 60,
    estimateLabor: 450,
    requiresVehicle: false,
  },
  {
    id: 'svc-plumbing',
    category: 'ประปา',
    group: 'home',
    nameTh: 'ช่างประปา',
    descriptionTh: 'แก้ท่อตัน ซ่อมก๊อกน้ำ ปั๊มน้ำ และระบบน้ำรั่ว',
    durationMinutes: 60,
    estimateLabor: 500,
    requiresVehicle: false,
  },
  {
    id: 'svc-appliance',
    category: 'เครื่องใช้ไฟฟ้า',
    group: 'cooling',
    nameTh: 'ซ่อมเครื่องใช้ไฟฟ้า',
    descriptionTh: 'ตรวจเช็กและซ่อมเครื่องซักผ้า ตู้เย็น และไมโครเวฟ',
    durationMinutes: 90,
    estimateLabor: 490,
    requiresVehicle: false,
  },
  {
    id: 'svc-lock',
    category: 'กุญแจ',
    group: 'home',
    nameTh: 'ช่างกุญแจ',
    descriptionTh: 'ดูแลกลอนประตู ดิจิทัลดอร์ล็อก และระบบล็อกบ้าน',
    durationMinutes: 45,
    estimateLabor: 450,
    requiresVehicle: false,
  },
  {
    id: 'svc-computer',
    category: 'คอมพิวเตอร์',
    group: 'home',
    nameTh: 'ช่างคอมพิวเตอร์',
    descriptionTh: 'แก้ปัญหาคอมพิวเตอร์ เราเตอร์ และเครือข่ายภายในบ้าน',
    durationMinutes: 60,
    estimateLabor: 500,
    requiresVehicle: false,
  },
  {
    id: 'svc-paint',
    category: 'ทาสีและรีโนเวต',
    group: 'home',
    nameTh: 'ช่างทาสีและรีโนเวต',
    descriptionTh: 'งานซ่อมแซมผนัง เก็บงานสี และปรับปรุงพื้นที่',
    durationMinutes: 120,
    estimateLabor: 900,
    requiresVehicle: false,
  },
  {
    id: 'svc-clean',
    category: 'ทำความสะอาด',
    group: 'home',
    nameTh: 'แม่บ้านและทำความสะอาด',
    descriptionTh: 'บริการทำความสะอาดบ้าน คอนโด และพื้นที่ทำงาน',
    durationMinutes: 120,
    estimateLabor: 650,
    requiresVehicle: false,
  },
  {
    id: 'svc-car-battery',
    category: 'รถยนต์',
    group: 'car',
    nameTh: 'เปลี่ยนแบตเตอรี่รถยนต์',
    descriptionTh: 'ตรวจเช็กระบบไฟและบริการเปลี่ยนแบตเตอรี่นอกสถานที่',
    durationMinutes: 45,
    estimateLabor: 350,
    requiresVehicle: true,
  },
  {
    id: 'svc-car-tire',
    category: 'รถยนต์',
    group: 'car',
    nameTh: 'บริการยางรถยนต์',
    descriptionTh: 'ตรวจเช็กลมยาง ปะยาง หรือเปลี่ยนยางตามความเหมาะสม',
    durationMinutes: 60,
    estimateLabor: 400,
    requiresVehicle: true,
  },
  {
    id: 'svc-car-engine',
    category: 'รถยนต์',
    group: 'car',
    nameTh: 'ตรวจเช็กเครื่องยนต์รถยนต์',
    descriptionTh: 'ตรวจเช็กอาการเครื่องยนต์และระบบพื้นฐาน พร้อมประเมินก่อนซ่อม',
    durationMinutes: 90,
    estimateLabor: 650,
    requiresVehicle: true,
  },
  {
    id: 'svc-car-roadside',
    category: 'รถยนต์',
    group: 'car',
    nameTh: 'ช่วยเหลือรถยนต์ฉุกเฉิน',
    descriptionTh: 'ประสานช่างตรวจเช็กเบื้องต้นเมื่อรถเสียหรือสตาร์ตไม่ติด',
    durationMinutes: 60,
    estimateLabor: 600,
    requiresVehicle: true,
  },
  {
    id: 'svc-moto-battery',
    category: 'มอเตอร์ไซค์',
    group: 'moto',
    nameTh: 'เปลี่ยนแบตเตอรี่มอเตอร์ไซค์',
    descriptionTh: 'ตรวจเช็กระบบไฟและบริการเปลี่ยนแบตเตอรี่รถจักรยานยนต์',
    durationMinutes: 40,
    estimateLabor: 250,
    requiresVehicle: true,
  },
  {
    id: 'svc-moto-tire',
    category: 'มอเตอร์ไซค์',
    group: 'moto',
    nameTh: 'ปะยาง / เปลี่ยนยางมอเตอร์ไซค์',
    descriptionTh: 'ตรวจเช็กยาง ปะยาง หรือเปลี่ยนยางรถจักรยานยนต์',
    durationMinutes: 45,
    estimateLabor: 250,
    requiresVehicle: true,
  },
  {
    id: 'svc-moto-engine',
    category: 'มอเตอร์ไซค์',
    group: 'moto',
    nameTh: 'ตรวจเช็กเครื่องยนต์มอเตอร์ไซค์',
    descriptionTh: 'ตรวจเช็กอาการเครื่องยนต์และประเมินงานซ่อมก่อนดำเนินการ',
    durationMinutes: 60,
    estimateLabor: 350,
    requiresVehicle: true,
  },
  {
    id: 'svc-moto-roadside',
    category: 'มอเตอร์ไซค์',
    group: 'moto',
    nameTh: 'ช่วยเหลือมอเตอร์ไซค์ฉุกเฉิน',
    descriptionTh: 'ประสานช่างตรวจเช็กเบื้องต้นเมื่อรถจักรยานยนต์ขัดข้อง',
    durationMinutes: 45,
    estimateLabor: 350,
    requiresVehicle: true,
  },
];

export const FIXGO_TECHNICIANS: Technician[] = [
  {
    id: 'tech-01',
    displayName: 'คุณธนา',
    specialty: 'ช่างไฟฟ้า',
    serviceArea: 'สุขุมวิท, กรุงเทพมหานคร',
    availability: 'available',
    rating: 4.9,
    jobsCompleted: 128,
    verified: true,
    focusGroups: ['home'],
  },
  {
    id: 'tech-04',
    displayName: 'คุณวรพล',
    specialty: 'ช่างซ่อมเครื่องใช้ไฟฟ้า',
    serviceArea: 'บางนา, กรุงเทพมหานคร',
    availability: 'available',
    rating: 4.9,
    jobsCompleted: 73,
    verified: true,
    focusGroups: ['cooling', 'car'],
  },
  {
    id: 'tech-02',
    displayName: 'คุณปกรณ์',
    specialty: 'ช่างประปา',
    serviceArea: 'ลาดพร้าว, กรุงเทพมหานคร',
    availability: 'available',
    rating: 4.8,
    jobsCompleted: 96,
    verified: true,
    focusGroups: ['home', 'moto'],
  },
  {
    id: 'tech-03',
    displayName: 'คุณศิริ',
    specialty: 'ช่างแอร์',
    serviceArea: 'อารีย์, กรุงเทพมหานคร',
    availability: 'busy',
    rating: 5.0,
    jobsCompleted: 214,
    verified: true,
    focusGroups: ['cooling'],
  },
];

export const REMINDER_TEMPLATES: Record<
  ReminderCategory,
  {
    label: string;
    defaultMonths: number;
    defaultCost: number;
    linkedServiceId: string;
    placeholderAsset: string;
  }
> = {
  aircon: {
    label: 'ล้างแอร์',
    defaultMonths: 6,
    defaultCost: 550,
    linkedServiceId: 'svc-aircon',
    placeholderAsset: 'เช่น แอร์ห้องนอนใหญ่ 12,000 BTU',
  },
  car_oil: {
    label: 'เปลี่ยนน้ำมันเครื่องรถยนต์',
    defaultMonths: 6,
    defaultCost: 1450,
    linkedServiceId: 'svc-car-engine',
    placeholderAsset: 'เช่น Toyota Yaris Ativ',
  },
  moto_oil: {
    label: 'เปลี่ยนน้ำมันเครื่องมอเตอร์ไซค์',
    defaultMonths: 3,
    defaultCost: 280,
    linkedServiceId: 'svc-moto-engine',
    placeholderAsset: 'เช่น Honda Click 160',
  },
  battery: {
    label: 'ตรวจเช็กแบตเตอรี่',
    defaultMonths: 12,
    defaultCost: 350,
    linkedServiceId: 'svc-car-battery',
    placeholderAsset: 'เช่น แบตเตอรี่รถยนต์ / มอเตอร์ไซค์',
  },
  tire: {
    label: 'ตรวจเช็กยาง',
    defaultMonths: 6,
    defaultCost: 400,
    linkedServiceId: 'svc-car-tire',
    placeholderAsset: 'เช่น ยาง 4 ล้อหน้า-หลัง',
  },
  appliance: {
    label: 'บำรุงรักษาเครื่องใช้ไฟฟ้า',
    defaultMonths: 12,
    defaultCost: 490,
    linkedServiceId: 'svc-appliance',
    placeholderAsset: 'เช่น เครื่องซักผ้าฝาหน้า / ตู้เย็น',
  },
  custom: {
    label: 'รายการบำรุงรักษาอื่น ๆ',
    defaultMonths: 6,
    defaultCost: 500,
    linkedServiceId: 'svc-electric',
    placeholderAsset: 'ระบุอุปกรณ์หรือจุดตรวจเช็ก',
  },
};

export const INITIAL_REMINDERS: MaintenanceReminder[] = [
  {
    id: 'rem-seed-aircon',
    category: 'aircon',
    title: 'ล้างแอร์',
    assetName: 'แอร์ห้องนอนใหญ่ (12,000 BTU)',
    lastServiceDate: '2026-06-10',
    intervalMonths: 6,
    estimatedCost: 550,
    linkedServiceId: 'svc-aircon',
    note: 'ล้างคอยล์เย็น คอยล์ร้อน และเช็กท่อน้ำทิ้ง',
  },
  {
    id: 'rem-seed-moto',
    category: 'moto_oil',
    title: 'เปลี่ยนน้ำมันเครื่องมอเตอร์ไซค์',
    assetName: 'Honda Click 160',
    lastServiceDate: '2026-10-02',
    intervalMonths: 3,
    estimatedCost: 280,
    linkedServiceId: 'svc-moto-engine',
    note: 'ตรวจเฟืองท้ายและลมยางควบคู่กัน',
  },
  {
    id: 'rem-seed-car',
    category: 'car_oil',
    title: 'เปลี่ยนน้ำมันเครื่องรถยนต์',
    assetName: 'Mazda 2 (กรุงเทพฯ)',
    lastServiceDate: '2026-09-15',
    intervalMonths: 6,
    estimatedCost: 1450,
    linkedServiceId: 'svc-car-engine',
    note: 'เช็กระยะ 6 เดือนพร้อมไส้กรองน้ำมันเครื่อง',
  },
];

export const SAMPLE_BOOKING: BookingRecord = {
  id: 'FG-2612-004',
  createdAt: '2026-12-24T09:30:00+07:00',
  serviceId: 'svc-aircon',
  serviceName: 'ช่างแอร์',
  technicianId: 'tech-03',
  technicianName: 'คุณศิริ',
  customerName: 'คุณนภัส (ตัวอย่าง)',
  phone: '0812345678',
  area: 'อารีย์, กรุงเทพมหานคร',
  preferredDate: '2026-12-27',
  problemDetail: 'ล้างแอร์ติดผนัง 1 เครื่อง ลมไม่ค่อยเย็น มีกลิ่นอับเล็กน้อย',
  estimatedLabor: 550,
  status: 'quoted',
  isSample: true,
};

export const QUOTE_PREVIEWS: QuotePreview[] = [
  {
    id: 'quote-electric',
    label: 'ตรวจเช็กไฟฟ้า',
    serviceId: 'svc-electric',
    title: 'ตรวจเช็กระบบไฟฟ้าภายในบ้าน',
    scope: 'วัดกระแสไฟ ตรวจสอบเบรกเกอร์ และจุดเต้ารับที่แจ้งปัญหา',
    laborPrice: 450,
    partsPolicy: 'แจ้งราคาก่อนซื้อทุกชิ้น',
    travelPolicy: 'แจ้งก่อนยืนยันงาน',
    durationText: 'ประมาณ 60 นาที',
  },
  {
    id: 'quote-aircon',
    label: 'ล้างแอร์ติดผนัง',
    serviceId: 'svc-aircon',
    title: 'ล้างแอร์ติดผนัง (9,000–18,000 BTU)',
    scope: 'ฉีดล้างคอยล์เย็น เป่าท่อน้ำทิ้ง ล้างคอยล์ร้อน และตรวจวัดอุณหภูมิลมออก',
    laborPrice: 550,
    partsPolicy: 'ไม่รวมเติมน้ำยา (แจ้งก่อนดำเนินการ)',
    travelPolicy: 'ฟรีในพื้นที่กรุงเทพฯ ชั้นใน',
    durationText: 'ประมาณ 90 นาที',
  },
  {
    id: 'quote-battery',
    label: 'แบตเตอรี่รถยนต์',
    serviceId: 'svc-car-battery',
    title: 'ตรวจเช็กและเปลี่ยนแบตเตอรี่นอกสถานที่',
    scope: 'วัดค่า CCA และไดชาร์จ พร้อมเปลี่ยนแบตเตอรี่ลูกใหม่ตามสเปกรถ',
    laborPrice: 350,
    partsPolicy: 'ราคาแบตเตอรี่แยกตามยี่ห้อที่ลูกค้าเลือก',
    travelPolicy: 'แจ้งตามระยะทางก่อนออกเดินทาง',
    durationText: 'ประมาณ 45 นาที',
  },
];

export const FIXGO_FAQS: FaqItem[] = [
  {
    id: 'faq-otp',
    question: 'เข้าสู่ระบบด้วย OTP เปิดใช้แล้วหรือยัง?',
    answer:
      'หน้านี้เป็นต้นแบบการทำงานที่บันทึกข้อมูลไว้ในเบราว์เซอร์ของคุณเท่านั้น ยังไม่ได้เชื่อมต่อผู้ให้บริการ SMS/OTP หรือระบบบัญชีกลาง เมื่อเปิดใช้งานจริงจะยืนยันตัวตนก่อนแก้ไขข้อมูลงานและธุรกรรม',
  },
  {
    id: 'faq-vehicle',
    question: 'FIXGO รับซ่อมรถยนต์และมอเตอร์ไซค์หรือไม่?',
    answer:
      'มีหมวดบริการครบทั้งแบตเตอรี่ ยาง ตรวจเช็กเครื่องยนต์ และช่วยเหลือเบื้องต้นเมื่อรถขัดข้อง โดยสามารถระบุยี่ห้อ รุ่น ทะเบียน และจุดจอดรถ เพื่อให้ประสานช่างที่ตรงประเภทได้ทันที ราคาแจ้งผ่านใบเสนอราคาให้ลูกค้าตรวจสอบก่อนอนุมัติ',
  },
  {
    id: 'faq-direct-pay',
    question: 'ต้องจ่ายเงินให้ช่างโดยตรงหรือไม่?',
    answer:
      'ไม่ต้องจ่ายเงินให้ช่างโดยตรง นโยบายของ FIXGO คือลูกค้าส่งคำขอก่อน รอรับใบเสนอราคา และชำระผ่านระบบ FIXGO เมื่ออนุมัติราคาแล้วเท่านั้น เพื่อให้ตรวจสอบสถานะและคุ้มครองทั้งสองฝ่ายได้',
  },
  {
    id: 'faq-parts',
    question: 'ถ้าช่างต้องใช้อะไหล่เพิ่มเติมทำอย่างไร?',
    answer:
      'ช่างต้องแจ้งรายละเอียดอะไหล่และค่าใช้จ่ายเพิ่มเติมให้คุณพิจารณาในใบเสนอราคาก่อนซื้อหรือดำเนินการทุกครั้ง คุณสามารถอนุมัติหรือปฏิเสธรายการเพิ่มได้โดยไม่มีค่าใช้จ่ายแอบแฝง',
  },
  {
    id: 'faq-gps',
    question: 'FIXGO มีระบบติดตามตำแหน่งช่างแล้วหรือยัง?',
    answer:
      'ต้นแบบนี้รองรับการติดตามสถานะงานตามลำดับขั้นตอนผ่านเลขที่งาน ส่วนการติดตามตำแหน่ง GPS แบบเรียลไทม์ต้องเชื่อมต่อบริการแผนที่และระบบตำแหน่งของอุปกรณ์ช่างเพิ่มเติมในเวอร์ชันจริง',
  },
  {
    id: 'faq-payment',
    question: 'ลูกค้าชำระเงินช่องทางใด?',
    answer:
      'นโยบายของ FIXGO คือชำระผ่านแอป FIXGO เท่านั้น ไม่รับเงินสดหรือโอนตรงให้ช่าง โดยระบบรับเงินจริงจะเปิดหลังเชื่อมผู้ให้บริการชำระเงินที่ได้รับอนุญาตและทดสอบขั้นตอนคืนเงิน/ข้อพิพาทเรียบร้อย ขณะนี้หน้ากระเป๋าเงินเป็นข้อมูลสาธิต',
  },
];

export const BANGKOK_AREAS = [
  'สุขุมวิท, กรุงเทพมหานคร',
  'อารีย์, กรุงเทพมหานคร',
  'ลาดพร้าว, กรุงเทพมหานคร',
  'บางนา, กรุงเทพมหานคร',
  'สีลม / สาทร, กรุงเทพมหานคร',
  'พระราม 9 / รัชดา, กรุงเทพมหานคร',
  'รังสิต / ดอนเมือง, ปทุมธานี-กทม.',
];

export const CURRENCY_RATES: Record<'THB' | 'USD' | 'SGD', { symbol: string; rate: number; label: string }> = {
  THB: { symbol: '฿', rate: 1, label: 'THB (฿)' },
  USD: { symbol: '$', rate: 0.029, label: 'USD ($)' },
  SGD: { symbol: 'S$', rate: 0.039, label: 'SGD (S$)' },
};

export function formatMoney(amountThb: number, currency: 'THB' | 'USD' | 'SGD' = 'THB'): string {
  const cfg = CURRENCY_RATES[currency];
  const converted = amountThb * cfg.rate;
  if (currency === 'THB') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('th-TH')}`;
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const ROADMAP_PHASES: {
  phase: string;
  titleTh: string;
  titleEn: string;
  goalTh: string;
  goalEn: string;
  status: 'completed' | 'in_progress' | 'planned';
  progress: number;
}[] = [
  {
    phase: 'Phase 1',
    titleTh: 'แยกหน้าจอทั้ง 4 ระบบ',
    titleEn: 'Separate 4 Platform Apps',
    goalTh: 'แยก FIXGO Customer, Technician, Shop และ Admin ชัดเจนตามหน้าที่',
    goalEn: 'Dedicated screens for Customer, Technician, Shop, and Admin.',
    status: 'completed',
    progress: 100,
  },
  {
    phase: 'Phase 2',
    titleTh: 'ระบบบัญชีและสิทธิ์ผู้ใช้งาน',
    titleEn: 'Accounts & RBAC Permissions',
    goalTh: 'โครงสร้างสิทธิ์ 4 บทบาท พร้อมขั้นตอนยืนยันตัวตน (KYC) และ OTP',
    goalEn: 'Role-based permissions, KYC checks, and OTP login readiness.',
    status: 'in_progress',
    progress: 60,
  },
  {
    phase: 'Phase 3',
    titleTh: 'จับคู่งาน GPS และติดตามสถานะ',
    titleEn: 'GPS Matching & Tracking',
    goalTh: 'คำนวณระยะทาง จับคู่ช่างใกล้พื้นที่ และอัปเดตสถานะงานเป็นลำดับ',
    goalEn: 'Distance estimation, nearby tech matching, and live status timeline.',
    status: 'in_progress',
    progress: 75,
  },
  {
    phase: 'Phase 4',
    titleTh: 'ใบเสนอราคาและระบบชำระเงิน',
    titleEn: 'Quotes, Escrow & Payments',
    goalTh: 'หน้าจอ Wallet และโครงสร้างพักเงิน พร้อมรอเชื่อม Payment Gateway ที่ได้รับอนุญาต',
    goalEn: 'Wallet escrow schema built; pending licensed Payment Gateway & refunds.',
    status: 'in_progress',
    progress: 70,
  },
  {
    phase: 'Phase 5',
    titleTh: 'รีวิว การรับประกัน และความปลอดภัย',
    titleEn: 'Reviews, Warranty & Safety',
    goalTh: 'รีวิวหลังจบงาน เคลมรับประกันงานซ่อม 30 วัน และมาตรฐานความปลอดภัย',
    goalEn: 'Post-job reviews, 30-day warranty claims, and safety checklist.',
    status: 'completed',
    progress: 85,
  },
  {
    phase: 'Phase 6',
    titleTh: 'ทดสอบและเปิดให้บริการในประเทศไทย',
    titleEn: 'Thailand Pilot & Launch',
    goalTh: 'ทดสอบภาคสนามในกรุงเทพฯ–ปริมณฑล เก็บข้อร้องเรียนและปรับมาตรฐานเวลา',
    goalEn: 'Bangkok metro field testing, SLA checks, and compliance review.',
    status: 'planned',
    progress: 20,
  },
  {
    phase: 'Phase 7',
    titleTh: 'หลายภาษา สกุลเงิน และขยายต่างประเทศ',
    titleEn: 'Multi-Language & Regional Expansion',
    goalTh: 'เตรียมสลับภาษา TH/EN และแปลงสกุลเงิน THB/USD/SGD สำหรับภูมิภาคอาเซียน',
    goalEn: 'TH/EN switcher and THB/USD/SGD conversion ready for SEA markets.',
    status: 'in_progress',
    progress: 50,
  },
];

export const RBAC_MATRIX = [
  {
    permission: 'เรียกช่าง / ดูใบเสนอราคา / ยืนยันงาน',
    customer: true,
    technician: false,
    shop: false,
    admin: true,
  },
  {
    permission: 'รับงาน GPS / อัปเดตสถานะ / ส่งหลักฐานซ่อม',
    customer: false,
    technician: true,
    shop: false,
    admin: true,
  },
  {
    permission: 'จัดการอะไหล่ / ยืนยันสต็อก / ดูคำสั่งซื้อร้าน',
    customer: false,
    technician: false,
    shop: true,
    admin: true,
  },
  {
    permission: 'อนุมัติ KYC / ตั้งค่าธรรมเนียม / จัดการข้อพิพาท',
    customer: false,
    technician: false,
    shop: false,
    admin: true,
  },
];

export const GPS_PINS = [
  { id: 'tech-01', label: 'คุณธนา (ไฟฟ้า)', x: 64, y: 62, distanceKm: 2.1, etaMin: 12, status: 'available' as const },
  { id: 'tech-04', label: 'คุณวรพล (เครื่องใช้ไฟฟ้า)', x: 78, y: 78, distanceKm: 5.4, etaMin: 22, status: 'available' as const },
  { id: 'tech-02', label: 'คุณปกรณ์ (ประปา)', x: 54, y: 26, distanceKm: 3.8, etaMin: 16, status: 'available' as const },
  { id: 'tech-03', label: 'คุณศิริ (แอร์)', x: 38, y: 36, distanceKm: 1.5, etaMin: 10, status: 'busy' as const },
];

export const SHOP_PARTS_SEED = [
  {
    id: 'part-01',
    sku: 'AC-CAP-35UF',
    name: 'แคปปาซิเตอร์แอร์ 35uF',
    category: 'แอร์',
    stock: 18,
    priceThb: 320,
    status: 'in_stock' as const,
  },
  {
    id: 'part-02',
    sku: 'BAT-CAR-45AH',
    name: 'แบตเตอรี่รถยนต์ SMF 45Ah',
    category: 'รถยนต์',
    stock: 4,
    priceThb: 2150,
    status: 'low_stock' as const,
  },
  {
    id: 'part-03',
    sku: 'EL-RCBO-32A',
    name: 'เบรกเกอร์กันดูด RCBO 32A',
    category: 'ไฟฟ้า',
    stock: 11,
    priceThb: 690,
    status: 'in_stock' as const,
  },
  {
    id: 'part-04',
    sku: 'MO-OIL-08L',
    name: 'น้ำมันเครื่องสังเคราะห์แท้ 0.8L',
    category: 'มอเตอร์ไซค์',
    stock: 26,
    priceThb: 220,
    status: 'in_stock' as const,
  },
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-seed-1',
    jobId: 'FG-2612-001',
    serviceName: 'ช่างไฟฟ้า',
    technicianName: 'คุณธนา',
    rating: 5,
    comment: 'แจ้งราคาค่าแรงและจุดที่ต้องเปลี่ยนเบรกเกอร์ชัดเจนก่อนทำ งานเรียบร้อยดีมาก',
    createdAt: '2026-12-18',
  },
  {
    id: 'rev-seed-2',
    jobId: 'FG-2612-002',
    serviceName: 'ช่างแอร์',
    technicianName: 'คุณศิริ',
    rating: 5,
    comment: 'ล้างสะอาด คลุมพื้นที่กันน้ำหยดเรียบร้อย แอร์เย็นขึ้นชัดเจน',
    createdAt: '2026-12-21',
  },
];

export const SAMPLE_ESCROW_LEDGER = [
  {
    id: 'tx-01',
    jobId: 'FG-2612-004',
    title: 'พักยอดค่าล้างแอร์ติดผนัง (ตัวอย่าง)',
    type: 'hold' as const,
    amountThb: 850,
    statusLabel: 'พักเงิน',
    date: '24 ธ.ค. 2569',
    isSample: true,
  },
  {
    id: 'tx-02',
    jobId: 'FG-2612-001',
    title: 'ปล่อยยอดจ่ายช่าง (ตัวอย่าง)',
    type: 'release' as const,
    amountThb: 405,
    statusLabel: 'โอนจำลองแล้ว',
    date: '18 ธ.ค. 2569',
    isSample: true,
  },
  {
    id: 'tx-03',
    jobId: 'FG-2612-001',
    title: 'ค่าธรรมเนียมแพลตฟอร์ม 10% (ตัวอย่าง)',
    type: 'fee' as const,
    amountThb: 45,
    statusLabel: 'บันทึกบัญชี',
    date: '18 ธ.ค. 2569',
    isSample: true,
  },
];

export const TECHNICIAN_CATEGORIES = [
  {
    id: 'cat-aircon',
    nameTh: 'ช่างแอร์',
    nameEn: 'AC Technician',
    subtitleTh: 'ล้าง ซ่อม ติดตั้ง เติมน้ำยา',
    subtitleEn: 'Cleaning, repair, install, gas refill',
    image: FIXGO_IMAGES.serviceAircon,
    serviceId: 'svc-aircon',
    group: 'cooling' as const,
    startingPriceThb: 550,
    techCount: 18,
  },
  {
    id: 'cat-electric',
    nameTh: 'ช่างไฟฟ้า',
    nameEn: 'Electrician',
    subtitleTh: 'ระบบไฟ ปลั๊ก เบรกเกอร์',
    subtitleEn: 'Wiring, outlets, circuit breakers',
    image: FIXGO_IMAGES.catElectrician,
    serviceId: 'svc-electric',
    group: 'home' as const,
    startingPriceThb: 450,
    techCount: 14,
  },
  {
    id: 'cat-plumbing',
    nameTh: 'ช่างประปา',
    nameEn: 'Plumber',
    subtitleTh: 'ท่อน้ำ รั่ว ซ่อมห้องน้ำ',
    subtitleEn: 'Pipes, leaks, bathroom fixtures',
    image: FIXGO_IMAGES.catPlumber,
    serviceId: 'svc-plumbing',
    group: 'home' as const,
    startingPriceThb: 500,
    techCount: 12,
  },
  {
    id: 'cat-appliance',
    nameTh: 'ช่างเครื่องใช้ไฟฟ้า',
    nameEn: 'Appliance Repair',
    subtitleTh: 'ตู้เย็น เครื่องซักผ้า ทีวี',
    subtitleEn: 'Fridge, washer, TV diagnostics',
    image: FIXGO_IMAGES.catAppliance,
    serviceId: 'svc-appliance',
    group: 'cooling' as const,
    startingPriceThb: 490,
    techCount: 9,
  },
  {
    id: 'cat-carpenter',
    nameTh: 'ช่างไม้',
    nameEn: 'Carpenter',
    subtitleTh: 'เฟอร์นิเจอร์ ประตู ตู้',
    subtitleEn: 'Furniture, doors, cabinet hinges',
    image: FIXGO_IMAGES.catCarpenter,
    serviceId: 'svc-lock',
    group: 'home' as const,
    startingPriceThb: 450,
    techCount: 7,
  },
  {
    id: 'cat-construction',
    nameTh: 'ช่างก่อสร้าง',
    nameEn: 'Renovation',
    subtitleTh: 'ต่อเติม ซ่อมแซม รีโนเวต',
    subtitleEn: 'Extensions, walls, remodeling',
    image: FIXGO_IMAGES.catConstruction,
    serviceId: 'svc-paint',
    group: 'home' as const,
    startingPriceThb: 900,
    techCount: 11,
  },
  {
    id: 'cat-car',
    nameTh: 'ช่างรถยนต์',
    nameEn: 'Auto Care',
    subtitleTh: 'แบตเตอรี่ ยาง เครื่องยนต์ฉุกเฉิน',
    subtitleEn: 'Battery, tires, roadside check',
    image: FIXGO_IMAGES.serviceAutomotive,
    serviceId: 'svc-car-battery',
    group: 'car' as const,
    startingPriceThb: 350,
    techCount: 10,
  },
  {
    id: 'cat-moto',
    nameTh: 'ช่างมอเตอร์ไซค์',
    nameEn: 'Motorcycle Care',
    subtitleTh: 'ปะยาง แบต ตรวจเช็กนอกสถานที่',
    subtitleEn: 'Tires, battery, mobile service',
    image: FIXGO_IMAGES.serviceTools,
    serviceId: 'svc-moto-tire',
    group: 'moto' as const,
    startingPriceThb: 250,
    techCount: 15,
  },
];

export const BOOKING_TIME_SLOTS = [
  '08:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
] as const;

export const INITIAL_TEAM_MEMBERS = [
  {
    id: 'tm-01',
    name: 'คุณธนา วัฒนกิจ',
    specialty: 'ช่างไฟฟ้า · ตู้เมน RCBO',
    area: 'สุขุมวิท, กทม.',
    distanceKm: 2.1,
    rating: 4.9,
    jobsCompleted: 128,
    certificates: 2,
    online: true,
    onJob: false,
    phoneMasked: '081-xxx-4821',
  },
  {
    id: 'tm-02',
    name: 'คุณปกรณ์ สายทอง',
    specialty: 'ช่างประปา · ปั๊มน้ำ/ท่อรั่ว',
    area: 'ลาดพร้าว, กทม.',
    distanceKm: 3.8,
    rating: 4.8,
    jobsCompleted: 96,
    certificates: 1,
    online: true,
    onJob: true,
    phoneMasked: '089-xxx-2104',
  },
  {
    id: 'tm-03',
    name: 'คุณศิริ แสงแก้ว',
    specialty: 'ช่างแอร์ · ล้าง/ซ่อมอินเวอร์เตอร์',
    area: 'อารีย์, กทม.',
    distanceKm: 1.5,
    rating: 5.0,
    jobsCompleted: 214,
    certificates: 3,
    online: true,
    onJob: false,
    phoneMasked: '086-xxx-9932',
  },
  {
    id: 'tm-04',
    name: 'คุณวรพล นาครัตน์',
    specialty: 'เครื่องใช้ไฟฟ้า · รถยนต์',
    area: 'บางนา, กทม.',
    distanceKm: 5.4,
    rating: 4.9,
    jobsCompleted: 73,
    certificates: 2,
    online: false,
    onJob: false,
    phoneMasked: '092-xxx-5518',
  },
];

export const INITIAL_INCOMING_REQUESTS = [
  {
    id: 'REQ-9041',
    serviceId: 'svc-aircon',
    serviceName: 'ล้างแอร์ติดผนัง 2 เครื่อง',
    customerLabel: 'คุณกานดา · คอนโดอารีย์',
    area: 'อารีย์ ซอย 4, กทม.',
    distanceKm: 1.8,
    preferredSlot: '14:00',
    estimatedPayoutThb: 990,
    expiresInSeconds: 118,
    note: 'แอร์ห้องนอนและห้องนั่งเล่น มีกลิ่นอับเล็กน้อย',
    isUrgent: true,
  },
  {
    id: 'REQ-9042',
    serviceId: 'svc-electric',
    serviceName: 'ตรวจเช็กเบรกเกอร์ทริป',
    customerLabel: 'คุณเอกชัย · ทาวน์โฮมลาดพร้าว',
    area: 'ลาดพร้าว 71, กทม.',
    distanceKm: 4.2,
    preferredSlot: '16:00',
    estimatedPayoutThb: 405,
    expiresInSeconds: 185,
    note: 'เบรกเกอร์ตัดเวลาเปิดเครื่องทำน้ำอุ่นพร้อมแอร์',
  },
];

export const CARE_PLANS = [
  {
    id: 'once' as const,
    nameTh: 'เรียกใช้ครั้งต่อครั้ง',
    nameEn: 'Pay Per Job',
    audienceTh: 'สำหรับงานซ่อมเร่งด่วนหรือดูแลเฉพาะจุด',
    priceMonthlyThb: 0,
    inspectionQuota: 'คิดตามจริงทุกครั้ง',
    discountText: 'ราคาปกติ',
    highlightsTh: [
      'อนุมัติใบเสนอราคาก่อนเริ่มงานทุกครั้ง',
      'พักยอดผ่านระบบและรับประกันงานซ่อม 30 วัน',
      'ตั้งรอบแจ้งเตือนซ่อมฟรีไม่จำกัดรายการ',
    ],
  },
  {
    id: 'home' as const,
    nameTh: 'FIXGO Care Home',
    nameEn: 'FIXGO Care Home',
    audienceTh: 'สำหรับบ้านและคอนโดที่ต้องการดูแลทั้งปี',
    priceMonthlyThb: 390,
    inspectionQuota: 'ตรวจเช็กฟรี 2 ครั้ง / ปี',
    discountText: 'ลดค่าแรง 10% ทุกงาน',
    recommended: true,
    highlightsTh: [
      'จัดคิวช่างใกล้บ้านแบบเร่งด่วนก่อนคิวทั่วไป',
      'ตรวจเช็กแอร์ ไฟฟ้า และประปาฟรีปีละ 2 ครั้ง',
      'ลดค่าแรงและอะไหล่พาร์ทเนอร์ 10% ตลอดสมาชิก',
    ],
  },
  {
    id: 'pro' as const,
    nameTh: 'FIXGO Care Pro',
    nameEn: 'FIXGO Care Pro',
    audienceTh: 'สำหรับออฟฟิศ ร้านค้า และเจ้าของห้องเช่า',
    priceMonthlyThb: 1290,
    inspectionQuota: 'ตรวจเช็กฟรี 6 ครั้ง / ปี',
    discountText: 'ลดค่าแรง 15% + ใบกำกับภาษี',
    highlightsTh: [
      'ดูแลสูงสุด 5 สาขา/ยูนิตในบัญชีเดียว',
      'ทีมช่างประจำโซนพร้อมรายงานหลักฐาน Timestamp',
      'สรุปค่าใช้จ่ายรายเดือนและรองรับใบกำกับภาษี',
    ],
  },
];

export const DAILY_EARNINGS_SERIES = [
  { day: 'จ.', share: 1450, fee: 160 },
  { day: 'อ.', share: 2180, fee: 240 },
  { day: 'พ.', share: 1760, fee: 195 },
  { day: 'พฤ.', share: 2640, fee: 290 },
  { day: 'ศ.', share: 3120, fee: 345 },
  { day: 'ส.', share: 2890, fee: 320 },
  { day: 'อา.', share: 1950, fee: 215 },
];

export const WEEKLY_ORDER_STATS = [
  { label: '20 ธ.ค.', newOrders: 18, active: 12, done: 16 },
  { label: '21 ธ.ค.', newOrders: 24, active: 15, done: 21 },
  { label: '22 ธ.ค.', newOrders: 29, active: 18, done: 25 },
  { label: '23 ธ.ค.', newOrders: 34, active: 22, done: 29 },
  { label: '24 ธ.ค.', newOrders: 26, active: 14, done: 24 },
  { label: '25 ธ.ค.', newOrders: 31, active: 19, done: 27 },
];

export const TOP_BOOKING_SERVICES = [
  { name: 'ช่างแอร์', orders: 148, color: '#c7f36b' },
  { name: 'ช่างไฟฟ้า', orders: 112, color: '#38bdf8' },
  { name: 'ช่างประปา', orders: 96, color: '#34d399' },
  { name: 'เครื่องใช้ไฟฟ้า', orders: 74, color: '#fbbf24' },
  { name: 'รถยนต์ / มอเตอร์ไซค์', orders: 62, color: '#a78bfa' },
];

export const TECH_PERFORMANCE_METRICS = [
  { labelTh: 'อัตราการรับงาน', labelEn: 'Acceptance rate', value: 94, target: 90 },
  { labelTh: 'มาถึงตรงเวลา', labelEn: 'On-time arrival', value: 97, target: 95 },
  { labelTh: 'งานเสร็จสมบูรณ์', labelEn: 'Completion rate', value: 99, target: 95 },
  { labelTh: 'คะแนนความพึงพอใจ', labelEn: 'Customer rating', value: 98, target: 92 },
];

