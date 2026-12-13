export type CategoryId =
  | 'it'
  | 'ai'
  | 'sport'
  | 'art'
  | 'music'
  | 'languages'
  | 'science';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortDesc: string;
  featuredImage: string;
}

export type RegionId =
  | 'toshkent-sh'
  | 'toshkent-vil'
  | 'samarqand'
  | 'buxoro'
  | 'fargona'
  | 'andijon'
  | 'namangan'
  | 'xorazm'
  | 'qoraqalpogiston'
  | 'navoiy'
  | 'qashqadaryo'
  | 'surxondaryo'
  | 'jizzax'
  | 'sirdaryo';

export interface RegionInfo {
  id: RegionId;
  name: string;
  shortName: string;
  centerCity: string;
  description: string;
  svgPath: string;
  labelX: number;
  labelY: number;
  pinSlots: { x: number; y: number }[];
  isCityEnclave?: boolean;
}

export type LearningFormat = 'Oflayn' | 'Onlayn' | 'Oflayn va onlayn';

export type AgeBracket = 'children' | 'teens' | 'adults';

export interface ClubDetail {
  name: string;
  category: CategoryId;
  ageRange: string;
  price: string;
  days: string;
  time: string;
}

export interface LearningCenter {
  id: string;
  ownerUid?: string;
  name: string;
  category: CategoryId;
  categories?: CategoryId[];
  regionId: RegionId;
  city: string;
  district?: string;
  address: string;
  ageGroup: string;
  ageBrackets: AgeBracket[];
  format: LearningFormat;
  schedule: string;
  programs: string[];
  clubItems?: ClubDetail[];
  description: string;
  phone: string;
  telegram: string;
  logo?: string;
  image: string;
  photos?: string[];
  isSample?: boolean;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'it',
    name: 'IT',
    shortDesc: 'Dasturlash, veb-ishlab chiqish, mobil ilovalar va kiberxavfsizlik asoslari.',
    featuredImage: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'ai',
    name: "Sun'iy intellekt",
    shortDesc: "Ma'lumotlar tahlili, mashinaviy o'qitish, robototexnika va zamonaviy algoritmlar.",
    featuredImage: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'sport',
    name: 'Sport',
    shortDesc: "Shaxmat, suzish, badiiy gimnastika, futbol, kurash va yengil atletika to'garaklari.",
    featuredImage: '/src/assets/images/hero_anor_learning_1794934876442.jpg',
  },
  {
    id: 'art',
    name: "San'at",
    shortDesc: 'Rassomchilik, grafik dizayn, kulolchilik, haykaltaroshlik va me’morchilik studiyalari.',
    featuredImage: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'music',
    name: 'Musiqa',
    shortDesc: "Dutor, rubob, fortepiano, gitara, vokal va musiqa nazariyasi bo'yicha mashg'ulotlar.",
    featuredImage: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'languages',
    name: 'Tillar',
    shortDesc: "Ingliz, nemis, koreys, yapon, rus, arab va o'zbek tili hamda imtihonlarga tayyorlov.",
    featuredImage: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'science',
    name: 'Fan',
    shortDesc: 'Matematika, fizika, kimyo, biologiya laboratoriya mashg‘ulotlari va olimpiada tayyorlovi.',
    featuredImage: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
];

export const REGIONS: RegionInfo[] = [
  {
    id: 'qoraqalpogiston',
    name: "Qoraqalpog'iston Respublikasi",
    shortName: "Qoraqalpog'iston",
    centerCity: 'Nukus',
    description:
      "Nukus va tumanlardagi zamonaviy IT akademiyalar, til maktablari, tasviriy san'at va sport to'garaklari.",
    svgPath:
      'M 42,58 L 136,52 L 154,84 L 188,78 L 214,116 L 266,120 L 274,174 L 246,204 L 246,246 L 212,248 L 194,232 L 160,248 L 146,274 L 116,262 L 106,216 L 56,212 L 42,146 Z',
    labelX: 145,
    labelY: 162,
    pinSlots: [
      { x: 118, y: 126 },
      { x: 176, y: 128 },
      { x: 142, y: 204 },
      { x: 214, y: 178 },
    ],
  },
  {
    id: 'xorazm',
    name: 'Xorazm viloyati',
    shortName: 'Xorazm',
    centerCity: 'Urganch',
    description:
      "Urganch va Xiva shaharlarida dasturlash, xorijiy tillar, milliy musiqa va aniq fanlar markazlari.",
    svgPath: 'M 146,274 L 160,248 L 194,232 L 212,248 L 246,246 L 236,296 L 188,308 L 152,292 Z',
    labelX: 196,
    labelY: 274,
    pinSlots: [
      { x: 184, y: 266 },
      { x: 214, y: 266 },
      { x: 198, y: 288 },
    ],
  },
  {
    id: 'navoiy',
    name: 'Navoiy viloyati',
    shortName: 'Navoiy',
    centerCity: 'Navoiy',
    description:
      "Navoiy va Zarafshonda muhandislik, kimyo-biologiya, sun'iy intellekt va tillar bo'yicha o'quv dasturlari.",
    svgPath:
      'M 266,120 L 348,118 L 418,158 L 444,218 L 432,268 L 388,292 L 352,296 L 314,274 L 246,246 L 246,204 L 274,174 Z',
    labelX: 348,
    labelY: 205,
    pinSlots: [
      { x: 326, y: 176 },
      { x: 382, y: 214 },
      { x: 306, y: 232 },
    ],
  },
  {
    id: 'buxoro',
    name: 'Buxoro viloyati',
    shortName: 'Buxoro',
    centerCity: 'Buxoro',
    description:
      "Buxoro va G'ijduvonda matematika, arxitektura, tasviriy san'at, ingliz tili va shaxmat maktablari.",
    svgPath:
      'M 236,296 L 246,246 L 314,274 L 352,296 L 368,342 L 336,386 L 276,388 L 228,354 L 214,316 Z',
    labelX: 292,
    labelY: 332,
    pinSlots: [
      { x: 274, y: 312 },
      { x: 320, y: 344 },
      { x: 258, y: 346 },
    ],
  },
  {
    id: 'samarqand',
    name: 'Samarqand viloyati',
    shortName: 'Samarqand',
    centerCity: 'Samarqand',
    description:
      "Samarqand shahri va tumanlaridagi IT laboratoriyalar, tillar akademiyalari, rassomlik va fan klublari.",
    svgPath:
      'M 352,296 L 388,292 L 432,268 L 466,294 L 464,344 L 424,366 L 368,362 L 368,342 Z',
    labelX: 414,
    labelY: 326,
    pinSlots: [
      { x: 396, y: 316 },
      { x: 438, y: 306 },
      { x: 422, y: 346 },
    ],
  },
  {
    id: 'qashqadaryo',
    name: 'Qashqadaryo viloyati',
    shortName: 'Qashqadaryo',
    centerCity: 'Qarshi',
    description:
      "Qarshi va Shahrisabzdagi sport sektsiyalari, aniq fanlar, IT va musiqa to'garaklari.",
    svgPath:
      'M 336,386 L 368,342 L 368,362 L 424,366 L 464,344 L 486,374 L 466,422 L 414,442 L 352,432 Z',
    labelX: 410,
    labelY: 398,
    pinSlots: [
      { x: 392, y: 388 },
      { x: 440, y: 384 },
      { x: 418, y: 418 },
    ],
  },
  {
    id: 'surxondaryo',
    name: 'Surxondaryo viloyati',
    shortName: 'Surxondaryo',
    centerCity: 'Termiz',
    description:
      "Termiz va Denovda kurash, yengil atletika, tillar va zamonaviy raqamli kasblar o'quv markazlari.",
    svgPath:
      'M 466,422 L 486,374 L 522,382 L 538,426 L 516,492 L 464,496 L 438,464 L 414,442 Z',
    labelX: 484,
    labelY: 444,
    pinSlots: [
      { x: 484, y: 426 },
      { x: 468, y: 466 },
      { x: 506, y: 458 },
    ],
  },
  {
    id: 'jizzax',
    name: 'Jizzax viloyati',
    shortName: 'Jizzax',
    centerCity: 'Jizzax',
    description:
      "Jizzax shahri va Zomindagi robototexnika, dasturlash, tabiiy fanlar va sport klublari.",
    svgPath:
      'M 432,268 L 444,218 L 496,232 L 518,268 L 514,322 L 486,348 L 464,344 L 466,294 Z',
    labelX: 478,
    labelY: 288,
    pinSlots: [
      { x: 468, y: 264 },
      { x: 492, y: 298 },
      { x: 464, y: 316 },
    ],
  },
  {
    id: 'sirdaryo',
    name: 'Sirdaryo viloyati',
    shortName: 'Sirdaryo',
    centerCity: 'Guliston',
    description:
      "Guliston va Yangiyer shaharlaridagi til kurslari, IT maktablar, musiqa va sport mashg'ulotlari.",
    svgPath: 'M 496,232 L 538,224 L 552,264 L 544,308 L 514,322 L 518,268 Z',
    labelX: 526,
    labelY: 274,
    pinSlots: [
      { x: 524, y: 258 },
      { x: 534, y: 288 },
      { x: 514, y: 288 },
    ],
  },
  {
    id: 'toshkent-vil',
    name: 'Toshkent viloyati',
    shortName: 'Toshkent vil.',
    centerCity: 'Nurafshon',
    description:
      "Chirchiq, Olmaliq, Angren va Nurafshondagi ko'p tarmoqli o'quv markazlari hamda sport majmualari.",
    svgPath:
      'M 538,224 L 566,162 L 626,158 L 642,202 L 614,238 L 614,284 L 574,296 L 544,308 L 552,264 Z',
    labelX: 594,
    labelY: 212,
    pinSlots: [
      { x: 598, y: 186 },
      { x: 616, y: 222 },
      { x: 586, y: 274 },
    ],
  },
  {
    id: 'toshkent-sh',
    name: 'Toshkent shahri',
    shortName: 'Toshkent sh.',
    centerCity: 'Toshkent',
    description:
      "Poytaxtning barcha tumanlaridagi IT, sun'iy intellekt, til, san'at, musiqa, fan va sport akademiyalari.",
    svgPath: 'M 556,222 L 584,222 L 584,248 L 556,248 Z',
    labelX: 570,
    labelY: 235,
    pinSlots: [
      { x: 562, y: 232 },
      { x: 578, y: 232 },
      { x: 570, y: 244 },
      { x: 556, y: 244 },
    ],
    isCityEnclave: true,
  },
  {
    id: 'namangan',
    name: 'Namangan viloyati',
    shortName: 'Namangan',
    centerCity: 'Namangan',
    description:
      "Namangan shahri va Chustdagi xorijiy tillar, matematika, dasturlash va milliy hunarmandchilik maktablari.",
    svgPath: 'M 614,238 L 642,202 L 692,206 L 712,238 L 688,268 L 634,272 L 614,262 Z',
    labelX: 660,
    labelY: 240,
    pinSlots: [
      { x: 646, y: 232 },
      { x: 676, y: 232 },
      { x: 660, y: 254 },
    ],
  },
  {
    id: 'fargona',
    name: "Farg'ona viloyati",
    shortName: "Farg'ona",
    centerCity: "Farg'ona",
    description:
      "Farg'ona, Marg'ilon va Qo'qondagi zamonaviy IT markazlar, musiqa maktablari, kulolchilik va fan to'garaklari.",
    svgPath: 'M 614,262 L 634,272 L 688,268 L 714,292 L 698,326 L 626,328 L 598,298 Z',
    labelX: 656,
    labelY: 300,
    pinSlots: [
      { x: 634, y: 294 },
      { x: 664, y: 292 },
      { x: 686, y: 306 },
    ],
  },
  {
    id: 'andijon',
    name: 'Andijon viloyati',
    shortName: 'Andijon',
    centerCity: 'Andijon',
    description:
      "Andijon va Asakadagi robototexnika, dasturlash, boks, suzish va xorijiy tillar bo'yicha o'quv markazlari.",
    svgPath: 'M 688,268 L 712,238 L 762,248 L 764,284 L 714,292 Z',
    labelX: 728,
    labelY: 268,
    pinSlots: [
      { x: 716, y: 264 },
      { x: 742, y: 266 },
      { x: 726, y: 280 },
    ],
  },
];

const RAW_SAMPLE_CENTERS: LearningCenter[] = [
  {
    id: 'anor-it-toshkent',
    name: 'Poytaxt Kod Akademiyasi',
    category: 'it',
    regionId: 'toshkent-sh',
    city: 'Toshkent',
    address: "Chilonzor tumani, Bunyodkor shoh ko'chasi, 42",
    ageGroup: '12–22 yosh',
    ageBrackets: ['teens', 'adults'],
    format: 'Oflayn va onlayn',
    schedule: 'Dush–Shan, 09:00–20:00',
    programs: ['Frontend (React va TypeScript)', 'Backend (Python va Node.js)', 'UI/UX dizayn asoslari'],
    description:
      "Amaliy loyihalar asosida dasturlash va raqamli mahsulotlar yaratishni o'rgatuvchi zamonaviy IT markazi.",
    phone: '+998 71 205 14 20',
    telegram: '@poytaxtkod_uz',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'ai-lab-toshkent',
    name: "Ziyrak AI Laboratoriyasi",
    category: 'ai',
    regionId: 'toshkent-sh',
    city: 'Toshkent',
    address: "Mirzo Ulug'bek tumani, Mustaqillik ko'chasi, 78",
    ageGroup: '14–25 yosh',
    ageBrackets: ['teens', 'adults'],
    format: 'Oflayn va onlayn',
    schedule: 'Sesh–Yak, 10:00–19:30',
    programs: ["Python va ma'lumotlar tahlili", "Mashinaviy o'qitish (ML)", "Robototexnika va sensorlar"],
    description:
      "Sun'iy intellekt algoritmlari, neyron tarmoqlar va amaliy robototexnika yo'nalishlarida chuqurlashtirilgan mashg'ulotlar.",
    phone: '+998 71 234 88 12',
    telegram: '@ziyrak_ailab',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'registon-fan-samarqand',
    name: 'Afrosiyob Aniq Fanlar Maktabi',
    category: 'science',
    regionId: 'samarqand',
    city: 'Samarqand',
    address: "Universitet xiyoboni, 19-uy",
    ageGroup: '10–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 08:30–18:30',
    programs: ['Olimpiada matematikasi', 'Eksperimental fizika', 'Kimyo va biologiya laboratoriyasi'],
    description:
      "O'quvchilarni respublika va xalqaro fan olimpiadalariga hamda oliy ta'lim muassasalariga tizimli tayyorlash markazi.",
    phone: '+998 66 233 41 09',
    telegram: '@afrosiyob_fan',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'buxoro-sanat-studiyasi',
    name: "Naqsh Tasviriy San'at Studiyasi",
    category: 'art',
    regionId: 'buxoro',
    city: 'Buxoro',
    address: "Bahouddin Naqshband ko'chasi, 112",
    ageGroup: '7–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:30–18:00',
    programs: ['Akademik rasm va rangtasvir', 'An’anaviy naqqoshlik', 'Kulolchilik va haykaltaroshlik'],
    description:
      "Bolalar va o'smirlarda badiiy did, kompozitsiya ko'nikmalari va milliy hunarmandchilik an'analarini rivojlantiruvchi studiya.",
    phone: '+998 65 224 19 30',
    telegram: '@naqsh_buxoro',
    image: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'fargona-musiqa-uyi',
    name: "Sado Musiqa va Ijrochilik Uyi",
    category: 'music',
    regionId: 'fargona',
    city: "Farg'ona",
    address: "Al-Farg'oniy ko'chasi, 56",
    ageGroup: '6–20 yosh',
    ageBrackets: ['children', 'teens', 'adults'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:00–19:00',
    programs: ['Dutor va tanbur ijrochiligi', 'Fortepiano va skripka', 'Akademik va milliy vokal'],
    description:
      "Milliy va jahon musiqa cholg'ularida ijro etishni individual va ansambl shaklida o'rgatuvchi ijodiy markaz.",
    phone: '+998 73 244 62 15',
    telegram: '@sado_fargona',
    image: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'toshkent-tillar-markazi',
    name: 'Ipak Yo‘li Tillar Akademiyasi',
    category: 'languages',
    regionId: 'toshkent-sh',
    city: 'Toshkent',
    address: "Yakkasaroy tumani, Shota Rustaveli ko'chasi, 28",
    ageGroup: '8–35 yosh',
    ageBrackets: ['children', 'teens', 'adults'],
    format: 'Oflayn va onlayn',
    schedule: 'Dush–Shan, 08:30–20:30',
    programs: ['Ingliz tili (General va IELTS)', 'Nemis tili (A1–C1)', 'Koreys va yapon tillari'],
    description:
      "Muloqot amaliyotiga yo'naltirilgan xorijiy tillar maktabi va xalqaro sertifikat imtihonlariga tayyorlov guruhlari.",
    phone: '+998 71 255 31 44',
    telegram: '@ipakyoli_tillar',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'andijon-sport-klubi',
    name: 'Bobur Sport va Shaxmat Klubi',
    category: 'sport',
    regionId: 'andijon',
    city: 'Andijon',
    address: "Bobur shoh ko'chasi, 84",
    ageGroup: '6–17 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Yak, 08:00–20:00',
    programs: ['Sport shaxmati', 'Suzish va suv sporti', 'Badiiy gimnastika va stol tennisi'],
    description:
      "Yoshlarning jismoniy chiniqishi va strategik fikrlashini rivojlantiruvchi murabbiylar nazoratidagi sport majmuasi.",
    phone: '+998 74 223 70 18',
    telegram: '@bobur_sport',
    image: '/src/assets/images/hero_anor_learning_1794934876442.jpg',
  },
  {
    id: 'namangan-it-parki',
    name: 'Uchqo‘rg‘on Raqamli Maktabi',
    category: 'it',
    regionId: 'namangan',
    city: 'Namangan',
    address: "Boborahim Mashrab ko'chasi, 14",
    ageGroup: '11–20 yosh',
    ageBrackets: ['children', 'teens', 'adults'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:00–19:00',
    programs: ['Scratch va Python (o‘smirlar)', 'Veb-dasturlash asoslari', 'Grafik dizayn'],
    description:
      "Maktab o'quvchilari va yoshlar uchun bosqichma-bosqich kompyuter savodxonligi hamda dasturlash to'garaklari.",
    phone: '+998 69 227 11 52',
    telegram: '@raqamli_namangan',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'xorazm-ai-robot',
    name: 'Al-Xorazmiy Robototexnika Markazi',
    category: 'ai',
    regionId: 'xorazm',
    city: 'Urganch',
    address: "Al-Xorazmiy ko'chasi, 91",
    ageGroup: '9–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:00–18:30',
    programs: ["Arduino va elektronika", "Sun'iy intellekt asoslari", "3D modellashtirish va muhandislik"],
    description:
      "Muhandislik fikrlashi, dasturiy boshqaruv va sun'iy intellekt modellarini loyihalashga ixtisoslashgan o'quv markazi.",
    phone: '+998 62 224 55 09',
    telegram: '@alxorazmiy_robo',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'nukus-tillar-fan',
    name: 'Orol Bilim va Tillar Markazi',
    category: 'languages',
    regionId: 'qoraqalpogiston',
    city: 'Nukus',
    address: "Do'stlik guzari, 35",
    ageGroup: '10–28 yosh',
    ageBrackets: ['children', 'teens', 'adults'],
    format: 'Oflayn va onlayn',
    schedule: 'Dush–Shan, 09:00–19:30',
    programs: ['Ingliz tili (CEFR B1–C1)', 'Rus va koreys tillari', 'Akademik yozuv ko‘nikmalari'],
    description:
      "Nukus shahri va tumanlar yoshlari uchun zamonaviy til o'rganish muhiti va suhbat klublari.",
    phone: '+998 61 222 48 16',
    telegram: '@orol_bilim',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'navoiy-fan-laboratoriya',
    name: 'Zarafshon Tabiiy Fanlar Klubi',
    category: 'science',
    regionId: 'navoiy',
    city: 'Navoiy',
    address: "G'alaba shoh ko'chasi, 67",
    ageGroup: '11–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:00–18:00',
    programs: ['Kimyo laboratoriya ishlari', 'Biologiya va ekologiya', 'Matematika va mantiq'],
    description:
      "Tabiiy fanlarni tajribalar va laboratoriya mashg'ulotlari orqali chuqur o'rgatishga mo'ljallangan to'garak.",
    phone: '+998 79 223 19 84',
    telegram: '@zarafshon_fan',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'qarshi-sport-markazi',
    name: 'Nasaf Sport Akademiyasi',
    category: 'sport',
    regionId: 'qashqadaryo',
    city: 'Qarshi',
    address: "Islom Karimov ko'chasi, 140",
    ageGroup: '7–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 07:30–19:30',
    programs: ['Bolalar futboli', 'Yengil atletika', 'Voleybol va basketbol guruhlari'],
    description:
      "Jamoaviy sport turlari va jismoniy tarbiya bo'yicha yosh toifalariga moslashtirilgan mashg'ulotlar.",
    phone: '+998 75 221 63 27',
    telegram: '@nasaf_sport_edu',
    image: '/src/assets/images/hero_anor_learning_1794934876442.jpg',
  },
  {
    id: 'termiz-it-tillar',
    name: 'Jayhun Raqamli Ta’lim Markazi',
    category: 'it',
    regionId: 'surxondaryo',
    city: 'Termiz',
    address: "At-Termiziy ko'chasi, 24",
    ageGroup: '12–24 yosh',
    ageBrackets: ['teens', 'adults'],
    format: 'Oflayn va onlayn',
    schedule: 'Dush–Shan, 09:00–19:00',
    programs: ['Veb-dasturlash (HTML, CSS, JS)', 'Python dasturlash', 'Kompyuter grafikasi'],
    description:
      "Janubiy hudud yoshlariga dasturlash va raqamli dizayn kasblarini amaliy loyihalar orqali o'rgatuvchi markaz.",
    phone: '+998 76 224 38 71',
    telegram: '@jayhun_it',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
  {
    id: 'jizzax-sanat-musiqa',
    name: 'Sangzor Ijod va San’at Maktabi',
    category: 'art',
    regionId: 'jizzax',
    city: 'Jizzax',
    address: "Sharof Rashidov shoh ko'chasi, 49",
    ageGroup: '6–17 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:00–17:30',
    programs: ['Rangtasvir va grafika', 'Dekorativ-amaliy san’at', 'Teatr va nutq madaniyati'],
    description:
      "Tasviriy san'at, sahna madaniyati va ijodiy fikrlashni shakllantiruvchi bolalar va o'smirlar studiyasi.",
    phone: '+998 72 226 15 90',
    telegram: '@sangzor_sanat',
    image: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'guliston-tillar-fan',
    name: 'Mirzacho‘l Bilim Maskani',
    category: 'languages',
    regionId: 'sirdaryo',
    city: 'Guliston',
    address: "O'zbekiston shoh ko'chasi, 31",
    ageGroup: '9–25 yosh',
    ageBrackets: ['children', 'teens', 'adults'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 08:30–19:00',
    programs: ['Ingliz tili (boshlang‘ich va o‘rta)', 'Nemis tili', "O'zbek tili va adabiyoti"],
    description:
      "Maktab o'quvchilari va abituriyentlar uchun tillarni bosqichma-bosqich o'zlashtirish dasturlari.",
    phone: '+998 67 225 44 10',
    telegram: '@mirzachol_bilim',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'chirchiq-sport-musiqa',
    name: 'Chotqol Musiqa va Vokal Markazi',
    category: 'music',
    regionId: 'toshkent-vil',
    city: 'Chirchiq',
    address: "A. Navoiy ko'chasi, 18",
    ageGroup: '6–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn',
    schedule: 'Dush–Shan, 09:30–18:30',
    programs: ['Akustik va klassik gitara', 'Fortepiano', 'Xor va vokal mashg‘ulotlari'],
    description:
      "Toshkent viloyati yoshlari uchun musiqa eshitish qobiliyati va cholg'u ijrochiligi bo'yicha mashg'ulotlar.",
    phone: '+998 70 716 28 33',
    telegram: '@chotqol_musiqa',
    image: '/src/assets/images/cat_art_music_1794934877426.jpg',
  },
  {
    id: 'olmaliq-fan-toshkentvil',
    name: 'Nurafshon Matematika va Fizika Markazi',
    category: 'science',
    regionId: 'toshkent-vil',
    city: 'Nurafshon',
    address: "Toshkent yo'li ko'chasi, 62",
    ageGroup: '10–18 yosh',
    ageBrackets: ['children', 'teens'],
    format: 'Oflayn va onlayn',
    schedule: 'Dush–Shan, 09:00–19:00',
    programs: ['Algebra va geometriya', 'Fizika amaliyoti', 'Mantiqiy masalalar yechish'],
    description:
      "Aniq fanlar bo'yicha maktab dasturini mustahkamlash hamda test sinovlariga tizimli tayyorgarlik.",
    phone: '+998 70 762 19 45',
    telegram: '@nurafshon_fan',
    image: '/src/assets/images/cat_science_lab_1794934878631.jpg',
  },
  {
    id: 'onlayn-ai-uz',
    name: 'ANOR Onlayn AI Maktabi',
    category: 'ai',
    regionId: 'samarqand',
    city: 'Samarqand',
    address: "Masofaviy ta'lim formati (barcha hududlar uchun)",
    ageGroup: '15–30 yosh',
    ageBrackets: ['teens', 'adults'],
    format: 'Onlayn',
    schedule: 'Dush–Shan, 18:00–21:00',
    programs: ["Sun'iy intellekt vositalari amaliyoti", "Prompt muhandisligi", "Python asoslari"],
    description:
      "O'zbekistonning istalgan hududidan turib jonli onlayn darslarda sun'iy intellekt asoslarini o'rganish dasturi.",
    phone: '+998 66 231 90 12',
    telegram: '@anor_aimaktab',
    image: '/src/assets/images/cat_it_ai_robotics_1794934877832.jpg',
  },
];

export const LEARNING_CENTERS: LearningCenter[] = RAW_SAMPLE_CENTERS.map((center) => ({
  ...center,
  isSample: true,
}));

export function normalizeUzbekText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[‘’`ʻʼ´]/g, "'")
    .replace(/\s+/g, ' ');
}

export function tryResolveRegionId(raw: unknown): RegionId | null {
  if (typeof raw !== 'string') return null;
  const cleaned = normalizeUzbekText(raw);
  if (!cleaned) return null;

  for (const region of REGIONS) {
    if (
      region.id === cleaned ||
      normalizeUzbekText(region.name) === cleaned ||
      normalizeUzbekText(region.shortName) === cleaned ||
      normalizeUzbekText(region.centerCity) === cleaned
    ) {
      return region.id;
    }
  }

  // Handle common variations like "navoiy viloyati", "farg'ona", "qoraqalpog'iston"
  const stripped = cleaned
    .replace(/\s+(viloyati|respublikasi|shahri)$/i, '')
    .trim();

  if (stripped === 'toshkent') return 'toshkent-sh';
  if (stripped === 'toshkent vil' || stripped === 'toshkent vil.') {
    return 'toshkent-vil';
  }
  if (stripped === 'toshkent sh' || stripped === 'toshkent sh.') {
    return 'toshkent-sh';
  }

  for (const region of REGIONS) {
    const baseName = normalizeUzbekText(region.name)
      .replace(/\s+(viloyati|respublikasi|shahri)$/i, '')
      .trim();
    if (baseName === stripped) {
      return region.id;
    }
  }

  return null;
}

export function normalizeRegionId(raw: unknown): RegionId {
  return tryResolveRegionId(raw) ?? 'toshkent-sh';
}

export function getCategoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function getRegionName(id: RegionId): string {
  const resolved = tryResolveRegionId(id) ?? id;
  return REGIONS.find((r) => r.id === resolved)?.name ?? id;
}

export interface CenterFilterOptions {
  query?: string;
  category?: CategoryId | 'all';
  region?: RegionId | 'all';
  district?: string | 'all';
  format?: LearningFormat | 'all';
  ageBracket?: AgeBracket | 'all';
  onlyApproved?: boolean;
}

export function filterCenters(
  centers: LearningCenter[],
  options: CenterFilterOptions
): LearningCenter[] {
  const q = normalizeUzbekText(options.query ?? '');
  const category = options.category ?? 'all';
  const region = options.region ?? 'all';
  const district = options.district ?? 'all';
  const format = options.format ?? 'all';
  const ageBracket = options.ageBracket ?? 'all';
  const onlyApproved = options.onlyApproved ?? false;
  const normalizedDistrictFilter =
    district !== 'all' ? normalizeUzbekText(district) : '';

  return centers.filter((center) => {
    if (onlyApproved && center.isSample) {
      return false;
    }
    if (
      category !== 'all' &&
      center.category !== category &&
      !center.categories?.includes(category)
    ) {
      return false;
    }
    if (region !== 'all') {
      const centerRegion = tryResolveRegionId(center.regionId);
      if (centerRegion !== region) {
        return false;
      }
    }
    if (normalizedDistrictFilter) {
      const centerDistrict = normalizeUzbekText(center.district || center.city);
      if (centerDistrict !== normalizedDistrictFilter) {
        return false;
      }
    }
    if (format !== 'all' && center.format !== format) {
      return false;
    }
    if (ageBracket !== 'all' && !center.ageBrackets.includes(ageBracket)) {
      return false;
    }
    if (q) {
      const matches =
        normalizeUzbekText(center.name).includes(q) ||
        normalizeUzbekText(center.city).includes(q) ||
        normalizeUzbekText(center.district ?? '').includes(q) ||
        normalizeUzbekText(getRegionName(center.regionId)).includes(q) ||
        normalizeUzbekText(center.address).includes(q) ||
        normalizeUzbekText(center.description).includes(q) ||
        center.programs.some((p) => normalizeUzbekText(p).includes(q));
      if (!matches) return false;
    }
    return true;
  });
}
