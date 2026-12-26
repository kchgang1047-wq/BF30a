// Official JITOOL BF30 Specifications & Complete 91-Part BOM (Rev. 2024.07.09)

export const BF30_SPECS = {
  model: 'BF30',
  brand: 'JITOOL (제일타카)',
  category: '18GA. 30mm Brad Nailer — 충전식 타카',
  revision: '2024.07.09',
  weight: '2.58 kg (18V 2.0Ah 배터리 포함)',
  dimensions: {
    heightMm: 231,
    lengthMm: 234,
    widthMm: 93.8,
    label: 'H 231 × L 234 × W 93.8 mm'
  },
  capacity: '100 Nails',
  battery: '18V Li-ion 2.0Ah 슬라이드 배터리',
  fastener: {
    gauge: '18GA Brad Nail (F30 규격)',
    headWidth: '2.0 mm',
    wireSize: '1.05 × 1.25 mm',
    lengths: ['10mm', '15mm', '20mm', '25mm', '30mm']
  },
  applications: [
    '인테리어 내장 목공 작업',
    '몰딩 작업 / 액자 작업',
    '가구 마무리 및 정밀 고정 작업'
  ]
};

export const ASSEMBLY_GROUPS = {
  housing: { id: 'housing', name: '바디 & 외장', color: '#e63946', desc: '좌/우 메인 하우징, 바디 커버, 벨트 후크 및 L렌치' },
  trigger_elec: { id: 'trigger_elec', name: '방아쇠 & 전자부', color: '#2ec4b6', desc: 'PCB 제어 회로, LED 작업등, 방아쇠 및 스위치 어셈블리' },
  motor_gear: { id: 'motor_gear', name: '모터 & 기어부', color: '#f4a261', desc: '18V 모터·감속기 어셈블리 및 평기어 90 동력 전달계' },
  drive_balance: { id: 'drive_balance', name: '타정 & 밸런스부', color: '#4ea8de', desc: '메인 스프링, 피스톤·드라이버 블레이드 및 듀얼 웨이트 밸런스' },
  nose_safety: { id: 'nose_safety', name: '노즈 & 세이프티부', color: '#a8dadc', desc: '드라이버 가이드, 가이드 커버, 콘택트 암 및 안전 레버' },
  magazine: { id: 'magazine', name: '매거진부', color: '#cbd5e1', desc: '알루미늄 매거진 A/B, 푸셔 스프링 및 원터치 엔드 캡' },
  battery: { id: 'battery', name: '배터리 팩', color: '#94a3b8', desc: '18V 2.0Ah 리튬이온 탈착식 슬라이드 배터리' }
};

// Maps every BOM part number (1..91) to its 3D interactive assembly target key
export const PARTS_BOM = [
  { no: 1, name: '나사 (M3x12L)', partNo: 'SC-03-120', qty: 8, group: 'housing', meshKey: 'bodyR' },
  { no: 2, name: '볼트 (M4x15L)', partNo: 'ZN-04-150', qty: 6, group: 'housing', meshKey: 'bodyR' },
  { no: 3, name: '볼트 (M4x12L)', partNo: 'ZN-04-120', qty: 2, group: 'housing', meshKey: 'bodyR' },
  { no: 4, name: '부싱', partNo: 'CT64-L-007', qty: 4, group: 'magazine', meshKey: 'magEndCap' },
  { no: 5, name: '락 너트 (for M5)', partNo: 'NN-05', qty: 2, group: 'housing', meshKey: 'bodyR' },
  { no: 6, name: '바디 R', partNo: 'B635-B-001', qty: 1, group: 'housing', meshKey: 'bodyR' },
  { no: 7, name: '바디 커버', partNo: 'B635-B-006', qty: 1, group: 'housing', meshKey: 'bodyCover' },
  { no: 8, name: '스위치 홀더', partNo: 'B635-M-116', qty: 2, group: 'trigger_elec', meshKey: 'triggerAssy' },
  { no: 9, name: '락 레버', partNo: '635-T-003', qty: 1, group: 'trigger_elec', meshKey: 'lockLever' },
  { no: 10, name: '방아쇠 스프링', partNo: '635-T-002', qty: 1, group: 'trigger_elec', meshKey: 'triggerAssy' },
  { no: 11, name: '방아쇠', partNo: '635-T-001', qty: 1, group: 'trigger_elec', meshKey: 'triggerAssy' },
  { no: 12, name: 'L 렌치 (3mm)', partNo: 'LW-030', qty: 1, group: 'housing', meshKey: 'lWrench' },
  { no: 13, name: 'PCB 홀더', partNo: '635-O-002', qty: 2, group: 'trigger_elec', meshKey: 'pcbAssy' },
  { no: 14, name: 'PCB 회로', partNo: '635-O-001', qty: 1, group: 'trigger_elec', meshKey: 'pcbAssy' },
  { no: 15, name: 'PCB LED 커버', partNo: '635-O-004', qty: 1, group: 'trigger_elec', meshKey: 'ledPanel' },
  { no: 16, name: '기어 플레이트', partNo: '635-P-005', qty: 1, group: 'motor_gear', meshKey: 'gearAssy' },
  { no: 17, name: '평기어 90', partNo: '635-D-105', qty: 2, group: 'motor_gear', meshKey: 'spurGears' },
  { no: 18, name: '둥근 머리 볼트 (M3x8L)', partNo: 'ZR-03-080', qty: 3, group: 'motor_gear', meshKey: 'gearAssy' },
  { no: 19, name: '기어 서포트', partNo: '635-D-006', qty: 1, group: 'motor_gear', meshKey: 'gearAssy' },
  { no: 20, name: '서포트 2', partNo: '635-D-009', qty: 2, group: 'motor_gear', meshKey: 'gearAssy' },
  { no: 21, name: '모터 & 감속기 어셈블리', partNo: 'B635-D-P001', qty: 1, group: 'motor_gear', meshKey: 'motorAssy' },
  { no: 22, name: '폴', partNo: '635-D-111', qty: 1, group: 'motor_gear', meshKey: 'motorAssy' },
  { no: 23, name: '스토퍼 스프링', partNo: 'JNS45-M-009', qty: 1, group: 'motor_gear', meshKey: 'motorAssy' },
  { no: 24, name: '바디 L', partNo: 'B635-B-002', qty: 1, group: 'housing', meshKey: 'bodyL' },
  { no: 25, name: '볼트 (M5x30L)', partNo: 'Z-05-300', qty: 2, group: 'housing', meshKey: 'bodyL' },
  { no: 26, name: '후크', partNo: '635-B-007', qty: 1, group: 'housing', meshKey: 'beltHook' },
  { no: 27, name: '둥근 머리 볼트 (M4x12L)', partNo: 'RH-04-120', qty: 1, group: 'housing', meshKey: 'beltHook' },
  { no: 28, name: '웨이트 밸런스 범퍼', partNo: 'B635-P-016', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 29, name: '웨이트 밸런스 세트', partNo: 'B635-P-P002', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 30, name: '웨이트 밸런스 스프링', partNo: 'B635-P-017', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 31, name: '레일', partNo: 'B635-P-014', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 32, name: '볼트 (M4x6L)', partNo: 'ZN-04-060', qty: 2, group: 'drive_balance', meshKey: 'pistonGuide' },
  { no: 33, name: '피스톤 가이드', partNo: 'B635-P-003', qty: 1, group: 'drive_balance', meshKey: 'pistonGuide' },
  { no: 34, name: '웨이트 밸런스 스프링 와셔', partNo: 'B635-P-019', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 35, name: '우레탄 와셔', partNo: 'B635-P-020', qty: 2, group: 'drive_balance', meshKey: 'weightBalance' },
  { no: 36, name: '메인 샤프트', partNo: 'B635-P-010', qty: 1, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 37, name: '메인 샤프트 와셔', partNo: 'B635-P-011', qty: 1, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 38, name: '어퍼', partNo: 'B635-B-004', qty: 1, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 39, name: '스프링 홀더', partNo: 'B635-P-013', qty: 1, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 40, name: '메인 스프링 러버 와셔', partNo: 'B635-P-021', qty: 2, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 41, name: '메인 스프링 와셔', partNo: 'B635-P-012', qty: 2, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 42, name: '메인 스프링', partNo: 'B635-P-002', qty: 1, group: 'drive_balance', meshKey: 'mainSpringAssy' },
  { no: 43, name: '피스톤', partNo: 'B635-P-001', qty: 1, group: 'drive_balance', meshKey: 'pistonBlade' },
  { no: 44, name: '피스톤 볼트', partNo: '635-P-008', qty: 1, group: 'drive_balance', meshKey: 'pistonBlade' },
  { no: 45, name: '드라이버 블레이드', partNo: 'BF30-P-003', qty: 1, group: 'drive_balance', meshKey: 'pistonBlade' },
  { no: 46, name: '범퍼', partNo: 'B635-A-003', qty: 1, group: 'drive_balance', meshKey: 'bottomBlock' },
  { no: 47, name: '피스톤 와셔', partNo: 'B635-P-018', qty: 1, group: 'drive_balance', meshKey: 'bottomBlock' },
  { no: 48, name: '락 너트 (for M6)', partNo: 'NN-06', qty: 1, group: 'drive_balance', meshKey: 'bottomBlock' },
  { no: 49, name: '보텀', partNo: 'B635-B-003', qty: 1, group: 'drive_balance', meshKey: 'bottomBlock' },
  { no: 50, name: '롤러 핀', partNo: 'B635-P-009', qty: 2, group: 'drive_balance', meshKey: 'pistonBlade' },
  { no: 51, name: '롤러', partNo: 'B635-P-004', qty: 2, group: 'drive_balance', meshKey: 'pistonBlade' },
  { no: 52, name: '이링 (ø3)', partNo: 'E-030', qty: 3, group: 'nose_safety', meshKey: 'safetyLever' },
  { no: 53, name: '나사 (M3x10L)', partNo: 'SC-03-100', qty: 1, group: 'magazine', meshKey: 'magCover' },
  { no: 54, name: '평와셔', partNo: 'PW-03', qty: 4, group: 'magazine', meshKey: 'magCover' },
  { no: 55, name: '둥근 머리 볼트 (M3x10L)', partNo: 'ZRN-03-100', qty: 3, group: 'magazine', meshKey: 'magCover' },
  { no: 56, name: '매거진 커버', partNo: 'BF30/422-M-018', qty: 1, group: 'magazine', meshKey: 'magCover' },
  { no: 57, name: '체크폴 스프링', partNo: 'JN55C-G-008', qty: 1, group: 'nose_safety', meshKey: 'safetyLever' },
  { no: 58, name: '세이프티 레버', partNo: 'BF30/422-S-002', qty: 1, group: 'nose_safety', meshKey: 'safetyLever' },
  { no: 59, name: '세이프티 레버 핀', partNo: 'BF30/422-S-003', qty: 1, group: 'nose_safety', meshKey: 'safetyLever' },
  { no: 60, name: '볼트 (M5x16L)', partNo: 'ZN-05-160', qty: 2, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 61, name: '가이드 커버', partNo: 'BF30-G-002', qty: 1, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 62, name: '볼트 (M4x10L)', partNo: 'Z-04-100', qty: 2, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 63, name: '콘택트 암', partNo: 'BF30/422-S-001', qty: 1, group: 'nose_safety', meshKey: 'contactArm' },
  { no: 64, name: '세이프티 가이드 커버', partNo: 'BF30-S-010', qty: 1, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 65, name: '볼트 (M4x12L)', partNo: 'ZN-04-120', qty: 2, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 66, name: '드라이버 가이드', partNo: 'BF30-G-001', qty: 1, group: 'nose_safety', meshKey: 'noseGuide' },
  { no: 67, name: '둥근 머리 볼트 (M3x12L)', partNo: 'ZRN-03-120', qty: 2, group: 'magazine', meshKey: 'magA' },
  { no: 68, name: '라인 서포트', partNo: 'BF30/422-M-017', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 69, name: '매거진 A', partNo: 'BF30-M-001', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 70, name: '스틸 플레이트', partNo: 'BF30-M-005', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 71, name: '푸셔 스위치 바', partNo: 'BF30/422-M-015', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 72, name: '푸셔 스위치 바 서포트', partNo: 'BF30/422-M-014', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 73, name: '볼트 (M4x8L)', partNo: 'ZN-04-080', qty: 2, group: 'magazine', meshKey: 'magA' },
  { no: 74, name: '볼트 (M4x9L)', partNo: 'ZN-04-090', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 75, name: '브래킷', partNo: 'BF30/422-M-006', qty: 1, group: 'magazine', meshKey: 'magA' },
  { no: 76, name: '푸셔', partNo: 'BF30-M-003', qty: 1, group: 'magazine', meshKey: 'magB' },
  { no: 77, name: '푸셔 홀더', partNo: 'BF30-M-013', qty: 1, group: 'magazine', meshKey: 'magB' },
  { no: 78, name: '매거진 B', partNo: 'BF30-M-002', qty: 1, group: 'magazine', meshKey: 'magB' },
  { no: 79, name: '푸셔 스프링', partNo: 'BF30/422-M-004', qty: 1, group: 'magazine', meshKey: 'magB' },
  { no: 80, name: '매거진 엔드 캡', partNo: 'BF30/422-L-001', qty: 1, group: 'magazine', meshKey: 'magEndCap' },
  { no: 81, name: '클릭 레버 B 핀', partNo: 'S80/16-L-007', qty: 1, group: 'magazine', meshKey: 'clickLever' },
  { no: 82, name: '클릭 레버 스프링', partNo: 'B635-L-003', qty: 1, group: 'magazine', meshKey: 'clickLever' },
  { no: 83, name: '클릭 레버', partNo: 'BF30/422-L-002', qty: 1, group: 'magazine', meshKey: 'clickLever' },
  { no: 84, name: '핀 스토퍼 오링', partNo: 'CT64-M-008', qty: 1, group: 'magazine', meshKey: 'clickLever' },
  { no: 85, name: 'LED 라이트 파이프', partNo: '635-O-013', qty: 1, group: 'trigger_elec', meshKey: 'ledPanel' },
  { no: 86, name: 'LED 버튼', partNo: '635-O-012', qty: 1, group: 'trigger_elec', meshKey: 'ledPanel' },
  { no: 87, name: '플런저 스프링', partNo: 'S80/16-V-012', qty: 1, group: 'trigger_elec', meshKey: 'ledPanel' },
  { no: 88, name: 'PCB LED 커버 2', partNo: '635-O-011', qty: 1, group: 'trigger_elec', meshKey: 'ledPanel' },
  { no: 89, name: '피스톤 & 트리거 스위치', partNo: '635-O-014', qty: 1, group: 'trigger_elec', meshKey: 'triggerAssy' },
  { no: 90, name: 'LED', partNo: '635-O-016', qty: 1, group: 'trigger_elec', meshKey: 'workLed' },
  { no: 91, name: '세이프티 & 카트리지 스위치', partNo: '635-O-015', qty: 1, group: 'trigger_elec', meshKey: 'magA' }
];

// Metadata for 3D clickable assemblies
export const MESH_INFO = {
  bodyL: {
    title: '바디 L (좌측 메인 하우징)',
    partNos: ['#24 B635-B-002', '#25 Z-05-300'],
    group: 'housing',
    summary: 'JITOOL 시그니처 레드 상부 하우징과 블랙 엘라스토머 미끄럼 방지 그립이 일체 성형된 좌측 외장 쉘입니다.'
  },
  bodyR: {
    title: '바디 R (우측 메인 하우징)',
    partNos: ['#6 B635-B-001', '#1 SC-03-120 (×8)', '#2 ZN-04-150 (×6)'],
    group: 'housing',
    summary: '내부 스프링 구동부, 기어박스, PCB를 견고하게 지지하는 리브 보강 우측 메인 하우징입니다.'
  },
  bodyCover: {
    title: '바디 커버',
    partNos: ['#7 B635-B-006'],
    group: 'housing',
    summary: '상부 프론트 노즈 하우징의 마감 및 방진 역할을 하는 전면 바디 커버입니다.'
  },
  beltHook: {
    title: '벨트 후크 어셈블리',
    partNos: ['#26 635-B-007', '#27 RH-04-120'],
    group: 'housing',
    summary: '작업 중 허리 벨트나 작업대에 거치할 수 있는 고강도 스테인리스 벨트 후크입니다.'
  },
  lWrench: {
    title: 'L 렌치 (3mm)',
    partNos: ['#12 LW-030'],
    group: 'housing',
    summary: '노즈 가이드 커버 개방 및 정비에 사용되는 3mm 육각 L 렌치입니다.'
  },
  triggerAssy: {
    title: '방아쇠 & 스위치 어셈블리',
    partNos: ['#11 635-T-001', '#10 635-T-002', '#89 635-O-014'],
    group: 'trigger_elec',
    summary: '안전 콘택트 암과 연동되어 타정 신호를 PCB로 전달하는 트리거 및 마이크로 스위치입니다.'
  },
  lockLever: {
    title: '방아쇠 락 레버',
    partNos: ['#9 635-T-003'],
    group: 'trigger_elec',
    summary: '비작업 시 오발을 방지하기 위해 방아쇠를 물리적으로 잠그는 안전 락 레버입니다.'
  },
  pcbAssy: {
    title: 'PCB 제어 회로 어셈블리',
    partNos: ['#14 635-O-001', '#13 635-O-002 (×2)'],
    group: 'trigger_elec',
    summary: '모터 회전수, 피스톤 위치 감지, 공타 방지 및 배터리 보호를 통합 제어하는 메인 PCB 보드입니다.'
  },
  ledPanel: {
    title: 'LED 제어 패널 & 라이트 파이프',
    partNos: ['#15 635-O-004', '#85 635-O-013', '#86 635-O-012', '#88 635-O-011'],
    group: 'trigger_elec',
    summary: '전원/상태 표시 LED, 라이트 파이프 및 모드 조작 버튼으로 구성된 후면 컨트롤 패널입니다.'
  },
  workLed: {
    title: '전면 작업등 LED',
    partNos: ['#90 635-O-016'],
    group: 'trigger_elec',
    summary: '어두운 인테리어/몰딩 작업 시 타정 지점을 밝게 비춰주는 고휘도 전면 LED입니다.'
  },
  motorAssy: {
    title: '18V 모터 & 감속기 어셈블리',
    partNos: ['#21 B635-D-P001', '#22 635-D-111', '#23 JNS45-M-009'],
    group: 'motor_gear',
    summary: '고토크 18V DC 모터와 유성 감속기, 역회전 방지 폴(Pawl)로 구성된 핵심 동력원입니다.'
  },
  spurGears: {
    title: '평기어 90 (×2)',
    partNos: ['#17 635-D-105 (×2)'],
    group: 'motor_gear',
    summary: '감속기 출력을 받아 피스톤 롤러를 후퇴·압축시키는 대구경 경량화 스퍼 기어(2조)입니다.'
  },
  gearAssy: {
    title: '기어 플레이트 & 서포트',
    partNos: ['#16 635-P-005', '#19 635-D-006', '#20 635-D-009 (×2)'],
    group: 'motor_gear',
    summary: '평기어 90과 구동축의 정밀한 치합 간격을 유지하는 기어 플레이트 및 서포트 블록입니다.'
  },
  mainSpringAssy: {
    title: '메인 스프링 & 메인 샤프트 어셈블리',
    partNos: ['#42 B635-P-002', '#36 B635-P-010', '#38 B635-B-004', '#39 B635-P-013'],
    group: 'drive_balance',
    summary: '에어 컴프레서 없이 강력한 타정력을 생성하는 고장력 헬리컬 메인 스프링 및 가이드 샤프트입니다.'
  },
  pistonBlade: {
    title: '피스톤 & 드라이버 블레이드',
    partNos: ['#43 B635-P-001', '#45 BF30-P-003', '#51 B635-P-004 (×2)'],
    group: 'drive_balance',
    summary: '메인 스프링의 탄성 에너지로 18GA 브래드 네일을 순간 타격하는 피스톤과 특수강 드라이버 블레이드입니다.'
  },
  weightBalance: {
    title: '듀얼 웨이트 밸런스 세트 (좌/우)',
    partNos: ['#29 B635-P-P002 (×2)', '#30 B635-P-017 (×2)', '#31 B635-P-014 (×2)'],
    group: 'drive_balance',
    summary: '타정 시 피스톤과 반대 방향으로 작동하여 반동을 획기적으로 상쇄하는 JITOOL 독자 저반동 카운터밸런스 시스템입니다.'
  },
  pistonGuide: {
    title: '피스톤 가이드',
    partNos: ['#33 B635-P-003', '#32 ZN-04-060 (×2)'],
    group: 'drive_balance',
    summary: '피스톤의 고속 직선 왕복 운동을 정밀하게 안내하는 가이드 플레이트입니다.'
  },
  bottomBlock: {
    title: '보텀 블록 & 충격 흡수 범퍼',
    partNos: ['#49 B635-B-003', '#46 B635-A-003', '#47 B635-P-018'],
    group: 'drive_balance',
    summary: '타정 완료 시 피스톤의 잔여 충격을 흡수하여 내구성을 높이는 우레탄 범퍼 및 하부 블록입니다.'
  },
  noseGuide: {
    title: '드라이버 가이드 & 가이드 커버',
    partNos: ['#66 BF30-G-001', '#61 BF30-G-002', '#64 BF30-S-010'],
    group: 'nose_safety',
    summary: '18GA 브래드 네일(10~30mm)의 직진 사출을 보장하는 정밀 가공 노즈 채널 및 커버입니다.'
  },
  contactArm: {
    title: '세이프티 콘택트 암',
    partNos: ['#63 BF30/422-S-001'],
    group: 'nose_safety',
    summary: '작업면에 완전히 밀착되었을 때만 타정이 가능하도록 하는 전면 접촉 안전 장치입니다.'
  },
  safetyLever: {
    title: '세이프티 레버 & 체크폴',
    partNos: ['#58 BF30/422-S-002', '#59 BF30/422-S-003', '#57 JN55C-G-008'],
    group: 'nose_safety',
    summary: '콘택트 암의 움직임을 안전 스위치로 전달하고 공타를 방지하는 링크 레버입니다.'
  },
  magA: {
    title: '매거진 A (고정 알루미늄 레일)',
    partNos: ['#69 BF30-M-001', '#70 BF30-M-005', '#71 BF30/422-M-015'],
    group: 'magazine',
    summary: '최대 100발의 18GA 브래드 네일을 수납하는 경량 아노다이징 알루미늄 고정 매거진입니다.'
  },
  magB: {
    title: '매거진 B & 네일 푸셔 어셈블리',
    partNos: ['#78 BF30-M-002', '#76 BF30-M-003', '#79 BF30/422-M-004'],
    group: 'magazine',
    summary: '슬라이드 개폐로 네일을 간편하게 장전하며 푸셔 스프링으로 네일을 노즈까지 일정하게 공급합니다.'
  },
  magCover: {
    title: '매거진 커버 (BF30 데칼)',
    partNos: ['#56 BF30/422-M-018', '#55 ZRN-03-100 (×3)'],
    group: 'magazine',
    summary: '매거진 측면의 잔량 확인 및 스위치 기구를 보호하는 외장 커버입니다.'
  },
  magEndCap: {
    title: '매거진 엔드 캡',
    partNos: ['#80 BF30/422-L-001', '#4 CT64-L-007 (×4)'],
    group: 'magazine',
    summary: '매거진 하단을 바디 베이스와 견고하게 결합하고 클릭 레버를 수용하는 엔드 캡입니다.'
  },
  clickLever: {
    title: '원터치 클릭 레버',
    partNos: ['#83 BF30/422-L-002', '#82 B635-L-003', '#81 S80/16-L-007'],
    group: 'magazine',
    summary: '한 손으로 간편하게 매거진 B를 잠금 해제하고 재장전할 수 있는 퀵 릴리즈 레버입니다.'
  },
  batteryPack: {
    title: '18V 2.0Ah 리튬이온 배터리 팩',
    partNos: ['18V Li-ion 2.0Ah (포함 사양)'],
    group: 'battery',
    summary: 'BF30 전용 18V 2.0Ah 슬라이드식 리튬이온 배터리로 공구 포함 총중량 2.58kg의 균형 잡힌 무게 배분을 제공합니다.'
  }
};

// 3D Part Number Callout Pins (attached directly to each 3D assembly in local coordinates)
// layer: 'exterior' (always shown when callouts ON) | 'interior' (shown in Cutaway, X-Ray, Wireframe, or Explode >= 15%)
export const PART_CALLOUTS = [
  // Exterior visible callouts
  { no: 24, meshKey: 'bodyL', anchor: [0.28, 1.05, 0.28], offset: [0.18, 0.24, 0.12], layer: 'exterior', side: 1 },
  { no: 6, meshKey: 'bodyR', anchor: [0.32, 0.96, -0.28], offset: [0.20, 0.20, -0.18], layer: 'exterior', side: -1 },
  { no: 7, meshKey: 'bodyCover', anchor: [-0.62, 1.14, 0.14], offset: [-0.08, 0.24, 0.08], layer: 'exterior', side: 0 },
  { no: 61, meshKey: 'noseGuide', anchor: [-1.06, 1.06, 0.10], offset: [-0.06, 0.24, 0.08], layer: 'exterior', side: 0 },
  { no: 63, meshKey: 'contactArm', anchor: [-1.18, 0.95, 0.04], offset: [-0.10, -0.02, 0.14], layer: 'exterior', side: 0 },
  { no: 90, meshKey: 'workLed', anchor: [-0.88, 0.78, 0.06], offset: [-0.12, -0.04, 0.16], layer: 'exterior', side: 0 },
  { no: 78, meshKey: 'magB', anchor: [-1.07, 0.36, 0.06], offset: [-0.10, 0.04, 0.14], layer: 'exterior', side: 0 },
  { no: 56, meshKey: 'magCover', anchor: [-0.95, 0.02, 0.11], offset: [-0.10, -0.04, 0.16], layer: 'exterior', side: 1 },
  { no: 69, meshKey: 'magA', anchor: [-0.90, -0.44, 0.10], offset: [-0.12, -0.04, 0.14], layer: 'exterior', side: 0 },
  { no: 80, meshKey: 'magEndCap', anchor: [-0.94, -1.05, 0.13], offset: [0.16, -0.08, 0.18], layer: 'exterior', side: 0 },
  { no: 83, meshKey: 'clickLever', anchor: [-1.10, -1.00, 0.04], offset: [-0.12, -0.14, 0.10], layer: 'exterior', side: 0 },
  { no: 9, meshKey: 'lockLever', anchor: [0.36, 0.61, 0.18], offset: [-0.14, 0.08, 0.16], layer: 'exterior', side: 1 },
  { no: 11, meshKey: 'triggerAssy', anchor: [0.22, 0.44, 0.08], offset: [-0.12, -0.14, 0.14], layer: 'exterior', side: 0 },
  { no: 26, meshKey: 'beltHook', anchor: [0.38, -0.82, 0.43], offset: [0.24, -0.08, 0.22], layer: 'exterior', side: 1 },
  { no: 85, meshKey: 'ledPanel', anchor: [0.86, -0.65, 0.06], offset: [0.26, 0.08, 0.08], layer: 'exterior', side: 0 },

  // Interior mechanical & electronic callouts (auto-reveal in Cutaway / X-Ray / Explode)
  { no: 42, meshKey: 'mainSpringAssy', anchor: [-0.52, 0.06, 0.14], offset: [-0.18, 0.04, 0.22], layer: 'interior', side: 0 },
  { no: 43, meshKey: 'pistonBlade', anchor: [-0.52, 0.66, 0.12], offset: [-0.20, 0.14, 0.20], layer: 'interior', side: 0 },
  { no: 45, meshKey: 'pistonBlade', anchor: [-0.82, 0.96, 0.02], offset: [-0.12, 0.22, 0.14], layer: 'interior', side: 0 },
  { no: 46, meshKey: 'bottomBlock', anchor: [-0.52, 0.88, 0.12], offset: [-0.08, 0.24, 0.16], layer: 'interior', side: 0 },
  { no: 29, meshKey: 'weightBalance', anchor: [-0.52, -0.08, 0.19], offset: [0.16, -0.10, 0.22], layer: 'interior', side: 0 },
  { no: 33, meshKey: 'pistonGuide', anchor: [-0.69, 0.34, 0.09], offset: [-0.24, 0.10, 0.14], layer: 'interior', side: 0 },
  { no: 17, meshKey: 'spurGears', anchor: [-0.22, 0.78, 0.12], offset: [-0.02, 0.24, 0.22], layer: 'interior', side: 0 },
  { no: 16, meshKey: 'gearAssy', anchor: [-0.22, 0.62, -0.13], offset: [0.08, -0.18, -0.22], layer: 'interior', side: -1 },
  { no: 21, meshKey: 'motorAssy', anchor: [0.34, 0.87, 0.16], offset: [0.22, 0.22, 0.18], layer: 'interior', side: 0 },
  { no: 14, meshKey: 'pcbAssy', anchor: [0.10, -0.64, 0.22], offset: [0.10, -0.20, 0.20], layer: 'interior', side: 0 },
  { no: 12, meshKey: 'lWrench', anchor: [0.18, -0.64, -0.05], offset: [0.22, 0.18, -0.22], layer: 'interior', side: -1 },
  { no: 58, meshKey: 'safetyLever', anchor: [-0.88, 0.84, 0.08], offset: [-0.22, -0.14, 0.16], layer: 'interior', side: 0 }
];
