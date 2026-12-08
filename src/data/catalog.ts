export type ProductCategory =
  | 'all'
  | 'tshirts'
  | 'hoodies'
  | 'trousers'
  | 'custom-printed'
  | 'mugs';

export interface DisplaySectionMeta {
  id: Exclude<ProductCategory, 'all'>;
  index: string;
  title: string;
  subtitle: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  defaultSize: string;
  sizes: string[];
  printOptions?: string[];
  badge: string;
  badgeVariant: 'neutral' | 'accent';
  frontImg: string;
  frontAlt: string;
  shortDesc: string;
  fullDesc: string;
  fabricSpec: string;
  riderSpecs: string[];
  editionNote: string;
  specGrid?: { label: string; value: string }[];
}

export interface CartItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  size: string;
  printOption?: string;
  img: string;
  qty: number;
}

export interface LookbookFrame {
  id: string;
  index: string;
  location: string;
  title: string;
  img: string;
  alt: string;
}

export interface ArmorZone {
  id: string;
  code: string;
  title: string;
  rating: string;
  detail: string;
  x: number;
  y: number;
}

export type RecommendationGenre = 'all' | 'anime' | 'movie' | 'meme';

export interface DropRecommendation {
  id: string;
  genre: Exclude<RecommendationGenre, 'all'>;
  genreLabel: string;
  title: string;
  vibe: string;
  suggestedMerch: 'T-Shirt' | 'Hoodie' | 'Printed Mug';
  votes: number;
}

export const HERO_MEDIA = {
  src: '/src/assets/images/hero_hoodie_merch_1796731833278.jpg',
  alt: 'Rider wearing heavyweight matte black pullover hoodie with reflective piping, riding cargo trousers, and ceramic mug on concrete bench',
};

export const POSTER_MEDIA = {
  src: '/src/assets/images/hero_hoodie_merch_1796731833278.jpg',
  alt: 'Concrete architectural studio showcase for upcoming rider merch editions',
};

export const DISPLAY_SECTIONS: DisplaySectionMeta[] = [
  {
    id: 'tshirts',
    index: '01',
    title: 'T-Shirts',
    subtitle: '310GSM Oversized Western-Cut Tees · Built for Indian Roads & Anime Drops',
  },
  {
    id: 'hoodies',
    index: '02',
    title: 'Hoodies',
    subtitle: '520GSM Aramid-Lined Rider Hoodies for Dawn Nandi & Highway Runs',
  },
  {
    id: 'trousers',
    index: '03',
    title: 'Trousers',
    subtitle: 'Kevlar®-Reinforced Street Cargo Trousers Engineered for All-Day Riding',
  },
  {
    id: 'custom-printed',
    index: '04',
    title: 'Custom Printed T-Shirts & Hoodies',
    subtitle: 'Custom Anime, Desi Street Culture & Chassis Blueprint Screen-Print Drops',
  },
  {
    id: 'mugs',
    index: '05',
    title: 'Printed Mugs',
    subtitle: 'Kiln-Fired Matte Stoneware Mugs for 5AM Chai & Filter Coffee Prep',
  },
];

export const DROP_RECOMMENDATIONS: DropRecommendation[] = [
  {
    id: 'rec-naruto',
    genre: 'anime',
    genreLabel: 'Trending Anime',
    title: 'Akatsuki Redline Cloud',
    vibe: 'Crimson-stitched cloud vector back print on 520GSM charcoal hoodie',
    suggestedMerch: 'Hoodie',
    votes: 168,
  },
  {
    id: 'rec-jjk-gojo',
    genre: 'anime',
    genreLabel: 'Trending Anime',
    title: 'Gojo "Infinite Void" Ink',
    vibe: 'High-contrast monochrome domain linework on 310GSM rider tee',
    suggestedMerch: 'T-Shirt',
    votes: 154,
  },
  {
    id: 'rec-solo-arise',
    genre: 'anime',
    genreLabel: 'Trending Anime',
    title: 'Solo Leveling "ARISE"',
    vibe: 'Shadow monarch glow typography & blade sketch on heavy pullover',
    suggestedMerch: 'Hoodie',
    votes: 141,
  },
  {
    id: 'rec-goku-ui',
    genre: 'anime',
    genreLabel: 'Trending Anime',
    title: 'Dragon Ball Ultra Instinct',
    vibe: 'Silver aura monochrome stencil wrapped on matte obsidian mug',
    suggestedMerch: 'Printed Mug',
    votes: 129,
  },
  {
    id: 'rec-kgf',
    genre: 'movie',
    genreLabel: 'Movie Sensation',
    title: 'KGF "Rocky Bhai" Monolith',
    vibe: 'Stealth black & antique-red mechanical crest on 520GSM hoodie',
    suggestedMerch: 'Hoodie',
    votes: 186,
  },
  {
    id: 'rec-pushpa',
    genre: 'movie',
    genreLabel: 'Movie Sensation',
    title: 'Pushpa "Jhukega Nahi" Cut',
    vibe: 'Distressed vintage poster stamp & bold collar print on 310GSM tee',
    suggestedMerch: 'T-Shirt',
    votes: 172,
  },
  {
    id: 'rec-kalki',
    genre: 'movie',
    genreLabel: 'Movie Sensation',
    title: 'Kalki 2898 AD "Bujji" Mech',
    vibe: 'Futuristic armored chassis schematic print on heavyweight rider tee',
    suggestedMerch: 'T-Shirt',
    votes: 149,
  },
  {
    id: 'rec-vikram',
    genre: 'movie',
    genreLabel: 'Movie Sensation',
    title: 'Vikram "Ghost" Night Dial',
    vibe: 'Minimalist redline mask & LCU emblem baked onto matte ceramic mug',
    suggestedMerch: 'Printed Mug',
    votes: 138,
  },
  {
    id: 'rec-chai-ride',
    genre: 'meme',
    genreLabel: 'Social & Meme',
    title: '5AM Tapri Cutting Chai',
    vibe: 'Dawn highway ride & cutting-chai glass graphic on stoneware mug',
    suggestedMerch: 'Printed Mug',
    votes: 194,
  },
  {
    id: 'rec-moye-pothole',
    genre: 'meme',
    genreLabel: 'Social & Meme',
    title: '"Moye Moye" Speedbreaker',
    vibe: 'Deadpan rider suspension meme & redline stamp on 310GSM tee',
    suggestedMerch: 'T-Shirt',
    votes: 161,
  },
  {
    id: 'rec-systumm',
    genre: 'meme',
    genreLabel: 'Social & Meme',
    title: '"Systumm Hang" Highway POV',
    vibe: 'Viral desi reel catchphrase back graphic on oversized riding hoodie',
    suggestedMerch: 'Hoodie',
    votes: 152,
  },
  {
    id: 'rec-aayein-visor',
    genre: 'meme',
    genreLabel: 'Social & Meme',
    title: '"Aayein?" Tinted Visor Meme',
    vibe: 'Trending Indian internet expression printed for tees & garage mugs',
    suggestedMerch: 'Printed Mug',
    votes: 133,
  },
];

export const LOOKBOOK_FRAMES: LookbookFrame[] = [
  {
    id: 'look-01',
    index: '01 / 04',
    location: 'MYSORE – BANGALORE // HOODIE & TROUSERS',
    title: 'Apex Hoodie & Tarmac Trousers',
    img: '/src/assets/images/lookbook_hoodie_tee_1796731832745.jpg',
    alt: 'Rider wearing charcoal heavyweight pullover hoodie over graphic tee and riding trousers in concrete corridor',
  },
  {
    id: 'look-02',
    index: '02 / 04',
    location: 'WESTERN STREETWEAR // CUSTOM PRINT TEE',
    title: 'Chassis Blueprint Custom Tee',
    img: '/src/assets/images/prod_custom_tee_1796731598097.jpg',
    alt: 'Custom printed motorcycle chassis blueprint rider t-shirt on basalt',
  },
  {
    id: 'look-03',
    index: '03 / 04',
    location: 'YOUTH CULTURE // STREETFIGHTER HOODIE',
    title: 'Streetfighter Custom Hoodie',
    img: '/src/assets/images/prod_custom_hoodie_1796731598945.jpg',
    alt: 'Custom printed streetfighter graphic motorcycle hoodie',
  },
  {
    id: 'look-04',
    index: '04 / 04',
    location: 'DAWN PITSTOP // KILN-FIRED PRINTED MUGS',
    title: 'Tread & Redline Printed Mug',
    img: '/src/assets/images/prod_printed_mug_2_1796731599230.jpg',
    alt: 'Gunmetal ceramic mug with wrap-around tire tread and redline stripe print',
  },
];

export const ARMOR_ZONES: ArmorZone[] = [
  {
    id: 'elbows',
    code: 'ZONE 01 // HOODIE IMPACT',
    title: 'D3O® Elbow & Shoulder Pockets',
    rating: 'CE LEVEL 2 READY',
    detail:
      'Internal stretch-mesh sleeves inside our riding hoodies hold low-profile viscoelastic pads flush without bulky off-bike distortion.',
    x: 28,
    y: 34,
  },
  {
    id: 'jersey',
    code: 'ZONE 02 // RIDER TEE CUT',
    title: '310GSM Drop-Tail Rider Tee',
    rating: 'PRE-SHRUNK COMBED JERSEY',
    detail:
      'Extended rear hem stays tucked in forward riding posture while breathable heavyweight cotton stays comfortable all day.',
    x: 68,
    y: 36,
  },
  {
    id: 'reflective',
    code: 'ZONE 03 // NIGHT VIS',
    title: '3M™ Scotchlite Seam Piping',
    rating: '360° HEADLIGHT RETURN',
    detail:
      'Stealth charcoal trim on hoodies and tees that fires crisp silver telemetry lines under oncoming headlights after dark.',
    x: 50,
    y: 48,
  },
  {
    id: 'knee',
    code: 'ZONE 04 // TROUSER FLEX',
    title: 'Kevlar® Accordion Knee Chassis',
    rating: 'TUCK-POSITION CUT',
    detail:
      'Ribbed stretch bellows on our riding trousers prevent seam pull in riding stance while lining impact zones with woven aramid fiber.',
    x: 42,
    y: 78,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'sw-tee',
    sku: 'SW-04-TS1',
    name: 'Night-Run 310G Rider Tee',
    category: 'tshirts',
    price: 1499,
    defaultSize: 'M',
    sizes: ['S', 'M', 'L', 'XL'],
    badge: '310GSM',
    badgeVariant: 'neutral',
    frontImg: '/src/assets/images/prod_rider_tee_1796473044577.jpg',
    frontAlt: 'Night-Run 310G Rider Tee with geometric chassis print on dark basalt',
    shortDesc: 'Heavyweight Western-drop combed jersey T-shirt with 3M reflective print and drop tail.',
    fullDesc:
      '310GSM enzyme-washed combed cotton T-shirt crafted for Indian highway heat and street style—oversized Western drop-shoulder silhouette, reflective ink lines, and a 2-inch extended riding hem.',
    fabricSpec: '310GSM Heavy Combed Jersey · 3M Print',
    riderSpecs: ['310GSM JERSEY', '3M GRAPHIC', 'EXTENDED TAIL'],
    editionNote: 'Mysore–Bangalore Batch · Numbered 001–250',
    specGrid: [
      { label: 'Fabric Weight', value: '310GSM Combed Cotton' },
      { label: 'Visibility', value: '3M™ Reflective Chest Geometry' },
      { label: 'Posture Cut', value: '+5cm Extended Drop Tail' },
      { label: 'Collar Spec', value: 'High-Density 1x1 Rib Mock' },
    ],
  },
  {
    id: 'sw-hoodie',
    sku: 'SW-04-HD1',
    name: 'Apex Kevlar Riding Hoodie',
    category: 'hoodies',
    price: 3499,
    defaultSize: 'M',
    sizes: ['S', 'M', 'L', 'XL'],
    badge: 'CE-READY',
    badgeVariant: 'neutral',
    frontImg: '/src/assets/images/prod_rider_hoodie_1796473042721.jpg',
    frontAlt: 'Apex Kevlar Riding Hoodie with armored elbow panels and reflective chest piping',
    shortDesc: 'Aramid-lined 520GSM fleece with reflective piping and elbow armor pockets.',
    fullDesc:
      'Built for misty Mysore–Bengaluru dawn rides and ghat runs: 520GSM heavyweight French terry backed with woven Kevlar® impact zones, concealed CE-2 elbow sleeves, and 3M reflective chest piping.',
    fabricSpec: '520GSM Cotton / Aramid Lining · 3M Piping',
    riderSpecs: ['CE-2 ELBOW POCKETS', '3M PIPING', 'WIND CUFFS'],
    editionNote: 'Numbered 001–250 · Drop-Tail Riding Cut',
    specGrid: [
      { label: 'Fleece Density', value: '520GSM French Terry + Aramid' },
      { label: 'Armor Pockets', value: 'D3O® CE Level 2 Elbow Ready' },
      { label: 'Night Trim', value: '360° Reflective Seam Piping' },
      { label: 'Cuff Closure', value: 'Wind-Seal Ribbed Thumb Loops' },
    ],
  },
  {
    id: 'sw-trousers',
    sku: 'SW-04-TR1',
    name: 'Tarmac Kevlar Riding Trousers',
    category: 'trousers',
    price: 4299,
    defaultSize: '32',
    sizes: ['28', '30', '32', '34'],
    badge: 'KEVLAR®',
    badgeVariant: 'neutral',
    frontImg: '/src/assets/images/prod_rider_cargo_1796473043910.jpg',
    frontAlt: 'Tarmac Kevlar Riding Trousers with accordion knee panels and magnetic pockets',
    shortDesc: 'Accordion knee stretch, Kevlar® seat & knee lining, magnetic glove flaps.',
    fullDesc:
      'Abrasion-rated Western-fit cargo riding trousers engineered with articulated accordion knee gussets for Indian city commutes and weekend highway tours, aramid impact lining, and magnetic pocket latches.',
    fabricSpec: 'Ripstop Cordura / Woven Kevlar® Lining',
    riderSpecs: ['KEVLAR® LINED', 'ACCORDION KNEE', 'MAG-LOCK'],
    editionNote: 'Numbered 001–250 · Boot-Cuff Zip Gusset',
    specGrid: [
      { label: 'Impact Lining', value: 'Woven Kevlar® Seat & Knees' },
      { label: 'Articulation', value: 'Pleated Accordion Knee Bellows' },
      { label: 'Storage', value: '6-Pocket Magnetic Glove Flaps' },
      { label: 'Hem Fit', value: 'Concealed Boot-Cuff Zip Gusset' },
    ],
  },
  {
    id: 'sw-custom-tee',
    sku: 'SW-04-CP1',
    name: 'Chassis Blueprint Custom Tee',
    category: 'custom-printed',
    price: 1699,
    defaultSize: 'M',
    sizes: ['S', 'M', 'L', 'XL'],
    printOptions: ['CHASSIS BLUEPRINT', 'NEO-TOKYO ANIME INK', 'MYSORE–BLR NIGHT RUN'],
    badge: 'CUSTOM PRINT',
    badgeVariant: 'accent',
    frontImg: '/src/assets/images/prod_custom_tee_1796731598097.jpg',
    frontAlt: 'Heavyweight black custom printed rider t-shirt with engineering chassis blueprint',
    shortDesc: 'Custom screen-printed anime & chassis graphics on 310GSM obsidian cotton.',
    fullDesc:
      'Made-to-order screen-printed heavyweight Western streetwear tee featuring multi-layer discharge and high-build redline ink—pick chassis blueprints, anime linework, or Mysore–BLR night-run graphics.',
    fabricSpec: '310GSM Combed Cotton · High-Build Ink',
    riderSpecs: ['CUSTOM BACK PRINT', 'HIGH-BUILD INK', '310GSM TEE'],
    editionNote: 'Printed in Mysore · Select Graphic in Quick View',
  },
  {
    id: 'sw-custom-hoodie',
    sku: 'SW-04-CP2',
    name: 'Streetfighter Custom Hoodie',
    category: 'custom-printed',
    price: 3799,
    defaultSize: 'L',
    sizes: ['S', 'M', 'L', 'XL'],
    printOptions: ['STREETFIGHTER ANIME', 'AKATSUKI REDLINE', 'NIGHT DIVISION'],
    badge: 'CUSTOM PRINT',
    badgeVariant: 'accent',
    frontImg: '/src/assets/images/prod_custom_hoodie_1796731598945.jpg',
    frontAlt: 'Charcoal heavyweight rider hoodie with custom streetfighter graphic',
    shortDesc: 'Custom printed anime & streetfighter graphic on 520GSM heavy fleece.',
    fullDesc:
      'Oversized double-hooded Western streetwear pullover finished in our Mysore studio with vivid multi-pass screen-printed anime/streetfighter artwork and redline vector typography.',
    fabricSpec: '520GSM Heavy Fleece · Multi-Pass Print',
    riderSpecs: ['CUSTOM BACK PRINT', 'DOUBLE HOOD', '520GSM FLEECE'],
    editionNote: 'Printed in Mysore · Select Graphic in Quick View',
  },
  {
    id: 'sw-mug-tach',
    sku: 'SW-04-MG1',
    name: 'Redline Tachometer Printed Mug',
    category: 'mugs',
    price: 699,
    defaultSize: '350ML',
    sizes: ['350ML', '450ML'],
    badge: 'LOW STOCK',
    badgeVariant: 'accent',
    frontImg: '/src/assets/images/prod_rider_mug_1796473328907.jpg',
    frontAlt: 'Matte obsidian ceramic rider mug with knurled grip band and tachometer dial',
    shortDesc: 'Matte obsidian stoneware mug with knurled grip band and kiln-fired tachometer dial.',
    fullDesc:
      'Heavy-walled matte black ceramic built for early-morning filter coffee, cutting chai, and garage wrenching before hitting the highway. Features a tactile diamond-knurled grip ring and 13k RPM dial.',
    fabricSpec: 'High-Fire Matte Stoneware · Kiln-Fired Dial',
    riderSpecs: ['KNURLED GRIP', '13K RPM PRINT', 'THERMAL WALL'],
    editionNote: 'Numbered 001–250 · Matte Basalt Glaze',
  },
  {
    id: 'sw-mug-tread',
    sku: 'SW-04-MG2',
    name: 'Tread & Redline Printed Mug',
    category: 'mugs',
    price: 749,
    defaultSize: '350ML',
    sizes: ['350ML', '450ML'],
    badge: 'PRINTED',
    badgeVariant: 'neutral',
    frontImg: '/src/assets/images/prod_printed_mug_2_1796731599230.jpg',
    frontAlt: 'Gunmetal matte ceramic mug with wrap-around tire tread and redline stripe print',
    shortDesc: 'Gunmetal stoneware mug wrapped in custom tire-tread & redline stripe print.',
    fullDesc:
      'Thick-walled gunmetal ceramic finished with a 360-degree wrap-around matte tread and redline stripe transfer baked at 820°C—built for Indian desks, hostel rooms, and rider clubhouses.',
    fabricSpec: '820°C Kiln-Cured Transfer · Gunmetal Stoneware',
    riderSpecs: ['WRAP PRINT', 'SCRATCH RESISTANT', 'GUNMETAL GLAZE'],
    editionNote: 'Numbered 001–250 · Dishwasher Safe',
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    id: PRODUCTS[1].id,
    sku: PRODUCTS[1].sku,
    name: PRODUCTS[1].name,
    price: PRODUCTS[1].price,
    size: PRODUCTS[1].defaultSize,
    img: PRODUCTS[1].frontImg,
    qty: 1,
  },
  {
    id: PRODUCTS[5].id,
    sku: PRODUCTS[5].sku,
    name: PRODUCTS[5].name,
    price: PRODUCTS[5].price,
    size: PRODUCTS[5].defaultSize,
    img: PRODUCTS[5].frontImg,
    qty: 1,
  },
];
