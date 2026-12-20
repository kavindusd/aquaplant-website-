/**
 * Stillwater Aqua — Structured Store & Admin-Ready Data Layer
 *
 * Canonical JSON copy lives at ./data/catalog.json so a demo admin panel
 * or future backend API can consume the exact same schema.
 * Sync globals below guarantee instant zero-flash rendering and file:// compatibility.
 */

window.AQUA_CONFIG = {
  brandName: 'Stillwater',
  brandTag: 'AQUASCAPING STUDIO',
  currency: 'Rs.',
  supportHours: 'Daily 9 AM – 8 PM · Island-wide Safe Delivery',
  phone: '+94 77 000 0000',
  email: 'hello@stillwateraqua.example',
  location: 'Kandy, Sri Lanka',
  whatsappChannelUrl: 'https://whatsapp.com/channel/example',
  freeShippingThreshold: 4500,
};

window.AQUA_HERO_SLIDES = [
  {
    id: 'slide-main',
    image: './assets/images/hero/hero-main.png',
    alt: 'Planted aquarium with natural rocks and schooling neon tetras',
    objectPosition: 'object-bottom',
    theme: 'dark',
    titleLine1: 'Everything for a',
    titleItalic: 'Planted',
    titleLine2: 'Tank.',
    subtitle: 'Healthy live plants and aquarium gear, delivered to your door.',
    primaryCta: { label: 'Shop Plants', href: './plants.html' },
    secondaryCta: { label: 'Shop Accessories', href: './accessories.html' },
  },
  {
    id: 'slide-plants',
    image: './assets/images/hero/hero-plants.jpeg',
    alt: 'Sunlit planted aquarium with bright green and red aquatic plants',
    objectPosition: 'object-bottom',
    theme: 'light',
    titleLine1: 'Fresh',
    titleItalic: 'Live',
    titleLine2: 'Plants.',
    subtitle: 'Clean, algae-free plants ready to grow in your aquarium.',
    primaryCta: { label: 'Shop Plants', href: './plants.html' },
    secondaryCta: { label: 'Easy Picks', href: './plants.html?filter=low-tech' },
  },
  {
    id: 'slide-accessories',
    image: './assets/images/hero/hero-accessories.jpeg',
    alt: 'Aquarium CO2 cylinder, stainless tools, lily pipes, filter and soil',
    objectPosition: 'object-center',
    theme: 'light',
    titleLine1: 'Simple',
    titleItalic: 'Tank',
    titleLine2: 'Essentials.',
    subtitle: 'Filters, tools, soil, and CO₂ kits for an easy setup.',
    primaryCta: { label: 'View Gear', href: './accessories.html' },
    secondaryCta: { label: 'Shop Plants', href: './plants.html' },
  },
];

window.AQUA_PRODUCTS = [
  {
    id: 'hygrophila-rosanervig',
    sku: 'PLT-001',
    name: "Hygrophila polysperma 'Rosanervig'",
    commonName: 'Sunset Hygro',
    category: 'plants',
    placement: 'midground',
    tags: ['best-seller', 'midground', 'low-tech'],
    popularPick: true,
    price: 250,
    stock: 42,
    unit: 'Pot (5–6 stems)',
    image: './assets/images/plants/hygrophila-rosanervig.jpeg',
    light: 'Medium',
    co2: 'Optional',
    growth: 'Fast',
    difficulty: 'Easy',
    temp: '20–28°C',
    height: '15–30 cm',
    featured: true,
    inStock: true,
    description:
      'A classic rosy-veined stem plant that shifts from soft olive green to pastel pink under moderate lighting. Ideal for filling midground depth quickly.',
  },
  {
    id: 'limnophila-sessiliflora',
    sku: 'PLT-002',
    name: 'Limnophila sessiliflora',
    commonName: 'Asian Ambulia',
    category: 'plants',
    placement: 'background',
    tags: ['best-seller', 'background', 'low-tech'],
    popularPick: false,
    price: 280,
    stock: 35,
    unit: 'Bunch (6–8 stems)',
    image: './assets/images/plants/limnophila-sessiliflora.jpeg',
    light: 'Low – Medium',
    co2: 'Optional',
    growth: 'Very Fast',
    difficulty: 'Easy',
    temp: '22–28°C',
    height: '20–40 cm',
    featured: true,
    inStock: true,
    description:
      'Fine, feathery lime-green whorls that sway naturally in gentle filter flow. Naturally absorbs excess nutrients to help keep new tanks balanced.',
  },
  {
    id: 'ludwigia-rubin',
    sku: 'PLT-003',
    name: "Ludwigia repens 'Rubin'",
    commonName: 'Ruby Ludwigia',
    category: 'plants',
    placement: 'background',
    tags: ['best-seller', 'background'],
    popularPick: false,
    price: 300,
    stock: 28,
    unit: 'Bunch (5–6 stems)',
    image: './assets/images/plants/ludwigia-rubin.jpeg',
    light: 'Medium – High',
    co2: 'Recommended',
    growth: 'Fast',
    difficulty: 'Moderate',
    temp: '18–28°C',
    height: '20–45 cm',
    featured: true,
    inStock: true,
    description:
      'Rich burgundy-red foliage that creates a bold focal contrast against bright green stem clusters. Colors deepen noticeably with steady iron dosing.',
  },
  {
    id: 'rotala-green',
    sku: 'PLT-004',
    name: "Rotala rotundifolia 'Green'",
    commonName: 'Green Rotala',
    category: 'plants',
    placement: 'background',
    tags: ['best-seller', 'background', 'low-tech'],
    popularPick: false,
    price: 260,
    stock: 50,
    unit: 'Bunch (10–12 stems)',
    image: './assets/images/plants/rotala-green.jpeg',
    light: 'Medium',
    co2: 'Optional',
    growth: 'Fast',
    difficulty: 'Easy',
    temp: '20–28°C',
    height: '20–40 cm',
    featured: true,
    inStock: true,
    description:
      'Dense emerald shoots that bush out into lush cascading curtains after simple trimming. A signature choice for nature-style aquascapes.',
  },
  {
    id: 'alternanthera-mini',
    sku: 'PLT-005',
    name: "Alternanthera reineckii 'Mini'",
    commonName: 'Scarlet Temple Mini',
    category: 'plants',
    placement: 'midground',
    tags: ['best-seller', 'midground'],
    popularPick: true,
    price: 650,
    stock: 19,
    unit: 'Tissue Culture Cup',
    image: './assets/images/plants/alternanthera-mini.jpeg',
    light: 'Medium – High',
    co2: 'Recommended',
    growth: 'Moderate',
    difficulty: 'Moderate',
    temp: '20–27°C',
    height: '5–12 cm',
    featured: true,
    inStock: true,
    description:
      'Compact magenta-crimson leaves bred for foreground and midground accents in nano or rimless layouts. Stays bushy with regular pruning.',
  },
  {
    id: 'anubias-nana',
    sku: 'PLT-006',
    name: 'Anubias barteri var. nana',
    commonName: 'Dwarf Anubias',
    category: 'plants',
    placement: 'midground',
    tags: ['best-seller', 'midground', 'epiphyte', 'low-tech'],
    popularPick: true,
    price: 850,
    stock: 24,
    unit: 'Mounted Portion',
    image: './assets/images/plants/anubias-nana.jpeg',
    light: 'Low',
    co2: 'Not Required',
    growth: 'Slow',
    difficulty: 'Very Easy',
    temp: '20–28°C',
    height: '8–15 cm',
    featured: true,
    inStock: true,
    description:
      'Thick, glossy deep-green leaves anchored directly to lava stone or driftwood. Practically indestructible and completely shrimp-safe.',
  },
  {
    id: 'java-fern',
    sku: 'PLT-007',
    name: 'Microsorum pteropus',
    commonName: 'Java Fern on Driftwood',
    category: 'plants',
    placement: 'background',
    tags: ['best-seller', 'background', 'epiphyte', 'low-tech'],
    popularPick: false,
    price: 1150,
    stock: 14,
    unit: 'Driftwood Mat',
    image: './assets/images/plants/java-fern.jpeg',
    light: 'Low – Medium',
    co2: 'Not Required',
    growth: 'Slow',
    difficulty: 'Very Easy',
    temp: '18–28°C',
    height: '15–30 cm',
    featured: true,
    inStock: true,
    description:
      'Textured emerald fronds pre-established on natural dark wood so you can drop instant mature structure into any aquarium.',
  },
  {
    id: 'bucephalandra-wavy',
    sku: 'PLT-008',
    name: "Bucephalandra sp. 'Wavy Green'",
    commonName: 'Wavy Buce on Lava Rock',
    category: 'plants',
    placement: 'foreground',
    tags: ['best-seller', 'foreground', 'epiphyte', 'low-tech'],
    popularPick: false,
    price: 1450,
    stock: 11,
    unit: 'Lava Rock Cluster',
    image: './assets/images/plants/bucephalandra-wavy.jpeg',
    light: 'Low – Medium',
    co2: 'Optional',
    growth: 'Slow',
    difficulty: 'Easy',
    temp: '20–27°C',
    height: '5–10 cm',
    featured: true,
    inStock: true,
    description:
      'Collectors’ favorite with subtly ruffled metallic blue-green leaves that shimmer underwater. Thrives effortlessly attached to hardscape crevices.',
  },
  {
    id: 'cryptocoryne-brown',
    sku: 'PLT-009',
    name: "Cryptocoryne wendtii 'Brown'",
    commonName: 'Bronze Crypt',
    category: 'plants',
    placement: 'midground',
    tags: ['midground', 'low-tech'],
    popularPick: false,
    price: 420,
    stock: 31,
    unit: 'Rooted Rosette',
    image: './assets/images/plants/cryptocoryne-brown.jpeg',
    light: 'Low – Medium',
    co2: 'Not Required',
    growth: 'Slow – Moderate',
    difficulty: 'Easy',
    temp: '20–28°C',
    height: '10–20 cm',
    featured: true,
    inStock: true,
    description:
      'Warm bronze-brown rippled leaves that frame wood and stone transitions with earthy tone and low-maintenance reliability.',
  },
  {
    id: 'monte-carlo',
    sku: 'PLT-010',
    name: "Micranthemum 'Monte Carlo'",
    commonName: 'Monte Carlo Carpet',
    category: 'plants',
    placement: 'foreground',
    tags: ['foreground', 'carpet'],
    popularPick: true,
    price: 780,
    stock: 22,
    unit: 'Shallow Cup',
    image: './assets/images/plants/monte-carlo.jpeg',
    light: 'Medium – High',
    co2: 'Recommended',
    growth: 'Moderate',
    difficulty: 'Moderate',
    temp: '20–26°C',
    height: '2–5 cm',
    featured: true,
    inStock: true,
    description:
      'Lush micro-leaved foreground carpet that creeps tightly across aquasoil and pearls brightly with oxygen under healthy lighting.',
  },
];

window.AQUA_ACCESSORIES = [
  {
    id: 'co2-cylinder-kit',
    sku: 'ACC-001',
    name: 'Stainless CO₂ Cylinder Kit',
    commonName: 'Dual-Gauge Regulator Set',
    category: 'accessories',
    placement: 'co2',
    badge: 'CO₂',
    tags: ['co2', 'popular'],
    popularPick: true,
    price: 18500,
    stock: 7,
    unit: '1L Cylinder + Regulator',
    image: './assets/images/accessories/co2-kit.jpg',
    spec1Label: 'Material',
    spec1Value: 'Brushed Steel',
    spec2Label: 'Gauge',
    spec2Value: 'Dual Pressure',
    spec3Label: 'Capacity',
    spec3Value: '1 Liter',
    spec4Label: 'Fit',
    spec4Value: 'Rimless / Standard',
    inStock: true,
    description:
      'Compact stainless CO₂ cylinder paired with a smooth dual-gauge regulator for steady, plant-boosting carbon dosing in planted tanks.',
  },
  {
    id: 'aquascaping-tool-set',
    sku: 'ACC-002',
    name: 'Curved Tweezers & Scissors Set',
    commonName: 'Stainless Tool Kit',
    category: 'accessories',
    placement: 'tools',
    badge: 'Tools',
    tags: ['tools', 'popular'],
    popularPick: true,
    price: 2950,
    stock: 18,
    unit: '2-Piece Set',
    image: './assets/images/accessories/tool-set.jpg',
    spec1Label: 'Material',
    spec1Value: 'Rust-Free Steel',
    spec2Label: 'Tweezers',
    spec2Value: '27 cm Curved',
    spec3Label: 'Scissors',
    spec3Value: '25 cm Wave',
    spec4Label: 'Use',
    spec4Value: 'Planting & Trim',
    inStock: true,
    description:
      'Slim, balanced stainless tools made for effortless stem planting and crisp carpet trimming without disturbing your substrate.',
  },
  {
    id: 'nutrient-aquasoil',
    sku: 'ACC-003',
    name: 'Active Planted Aquasoil',
    commonName: 'Fine Black Soil',
    category: 'accessories',
    placement: 'substrates',
    badge: 'Soil',
    tags: ['substrates', 'popular'],
    popularPick: true,
    price: 3400,
    stock: 26,
    unit: '3L Stand-Up Bag',
    image: './assets/images/accessories/aquasoil.jpg',
    spec1Label: 'Grain Size',
    spec1Value: '2–3 mm Fine',
    spec2Label: 'Volume',
    spec2Value: '3 Liters',
    spec3Label: 'pH Effect',
    spec3Value: 'Slightly Soft',
    spec4Label: 'Use',
    spec4Value: 'Rooted & Carpet',
    inStock: true,
    description:
      'Nutrient-rich porous soil granules that hold plant roots firmly and gently lower water hardness for lush, healthy root growth.',
  },
  {
    id: 'glass-lily-pipes',
    sku: 'ACC-004',
    name: 'Crystal Glass Lily Pipe Set',
    commonName: 'Inflow & Outflow Pipes',
    category: 'accessories',
    placement: 'glassware',
    badge: 'Glass',
    tags: ['glassware', 'popular'],
    popularPick: true,
    price: 4800,
    stock: 10,
    unit: 'Pair (12/16 mm)',
    image: './assets/images/accessories/lily-pipe.jpg',
    spec1Label: 'Material',
    spec1Value: 'Borosilicate Glass',
    spec2Label: 'Hose Fit',
    spec2Value: '12 / 16 mm',
    spec3Label: 'Flow',
    spec3Value: 'Gentle Fan',
    spec4Label: 'Style',
    spec4Value: 'Frameless Tanks',
    inStock: true,
    description:
      'Hand-blown clear glass inflow and flared outflow pipes that disappear visually on rimless tanks while delivering smooth, gentle circulation.',
  },
];

window.AQUA_SERVICES = [
  {
    id: 'svc-setup',
    number: '01',
    title: 'Custom Tank Setup',
    description:
      'We plan the hardscape, pick the right plants, install lighting and filters, and set up your tank ready to enjoy.',
  },
  {
    id: 'svc-maintenance',
    number: '02',
    title: 'Regular Maintenance',
    description:
      'Water changes, glass cleaning, filter checks, and plant trimming on a weekly or monthly schedule.',
  },
  {
    id: 'svc-refresh',
    number: '03',
    title: 'Tank Refresh & Care',
    description:
      'Dealing with algae or overgrown stems? We bring your existing aquarium back to a clean, balanced look.',
  },
];

window.AQUA_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Dineth Perera',
    initials: 'DP',
    location: 'Kandy',
    platform: 'google',
    rating: 5,
    date: '2026-11-18',
    text: 'Every single stem arrived crisp, cold-packed, and completely snail-free. The Monte Carlo filled in my 45cm rimless tank within three weeks.',
    verified: true,
  },
  {
    id: 'rev-2',
    author: 'Amaya Wickramasinghe',
    initials: 'AW',
    location: 'Colombo 07',
    platform: 'facebook',
    rating: 5,
    date: '2026-10-29',
    text: 'Ordered the Anubias and Bucephalandra mounted on lava rock. They looked even richer than the photos and settled immediately with zero melt.',
    verified: true,
  },
  {
    id: 'rev-3',
    author: 'Tharindu Jayasinghe',
    initials: 'TJ',
    location: 'Galle',
    platform: 'google',
    rating: 5,
    date: '2026-10-04',
    text: 'Super helpful guidance on choosing low-tech species for my first planted shrimp tank. Fast next-day delivery and spotless packaging.',
    verified: true,
  },
  {
    id: 'rev-4',
    author: 'Nethmi Fernando',
    initials: 'NF',
    location: 'Negombo',
    platform: 'facebook',
    rating: 5,
    date: '2026-09-16',
    text: 'The Ruby Ludwigia and Rosanervig brought real color to my background layout. Easily the cleanest aquatic plants I have ordered locally.',
    verified: true,
  },
];

window.AQUA_ACCESSORIES_LIST = [
  {
    title: 'CO₂ Systems & Glassware',
    subtitle: 'Cylinders, regulators, diffusers & lily pipes',
    count: '14 items',
  },
  {
    title: 'Aquascaping Tools',
    subtitle: 'Stainless curved tweezers, wave scissors & sand flatteners',
    count: '9 items',
  },
  {
    title: 'Substrates & Fertilizers',
    subtitle: 'Nutrient aquasoil, root tabs & daily liquid macros',
    count: '12 items',
  },
  {
    title: 'Lighting & Filtration',
    subtitle: 'Full-spectrum LEDs & quiet rimless hang-on filters',
    count: '11 items',
  },
];

// Demo records ready for a future Admin Dashboard view
window.AQUA_DEMO_ORDERS = [
  {
    id: 'ORD-1042',
    customer: 'Sahan Bandara',
    city: 'Kandy',
    itemsCount: 3,
    total: 4230,
    payment: 'Cash on Delivery',
    status: 'Packing',
    date: '2026-12-20',
  },
  {
    id: 'ORD-1041',
    customer: 'Ishara De Silva',
    city: 'Peradeniya',
    itemsCount: 2,
    total: 3400,
    payment: 'Bank Transfer',
    status: 'Delivered',
    date: '2026-12-18',
  },
  {
    id: 'ORD-1040',
    customer: 'Ravin Perera',
    city: 'Colombo',
    itemsCount: 1,
    total: 18500,
    payment: 'Bank Transfer',
    status: 'Shipped',
    date: '2026-12-17',
  },
];

window.AQUA_DEMO_CONSULTATIONS = [
  {
    id: 'CON-208',
    name: 'Malith Senanayake',
    phone: '+94 77 123 4567',
    date: '2026-12-22',
    topic: 'New Tank Setup',
    status: 'Pending',
  },
  {
    id: 'CON-207',
    name: 'Dilini Jayawardena',
    phone: '+94 71 987 6543',
    date: '2026-12-21',
    topic: 'Maintenance & Care',
    status: 'Confirmed',
  },
];

// Unified helper object for demo admin views to consume ./data/catalog.json cleanly
window.AQUA_ADMIN_STORAGE_KEY = 'stillwater_aqua_admin_db_v1';

window.AQUA_DB = {
  sourceUrl: './data/catalog.json',
  getDefaults() {
    return {
      meta: { ...window.AQUA_CONFIG },
      heroSlides: [...window.AQUA_HERO_SLIDES],
      plants: [...window.AQUA_PRODUCTS],
      accessories: [...window.AQUA_ACCESSORIES],
      services: [...window.AQUA_SERVICES],
      reviews: [...window.AQUA_REVIEWS],
      demoOrders: [...window.AQUA_DEMO_ORDERS],
      demoConsultations: [...window.AQUA_DEMO_CONSULTATIONS],
    };
  },
  applyToWindow(db) {
    if (!db || typeof db !== 'object') return;
    if (db.meta) window.AQUA_CONFIG = db.meta;
    if (Array.isArray(db.heroSlides)) window.AQUA_HERO_SLIDES = db.heroSlides;
    if (Array.isArray(db.plants)) window.AQUA_PRODUCTS = db.plants;
    if (Array.isArray(db.accessories)) window.AQUA_ACCESSORIES = db.accessories;
    if (Array.isArray(db.services)) window.AQUA_SERVICES = db.services;
    if (Array.isArray(db.reviews)) window.AQUA_REVIEWS = db.reviews;
    if (Array.isArray(db.demoOrders)) window.AQUA_DEMO_ORDERS = db.demoOrders;
    if (Array.isArray(db.demoConsultations)) window.AQUA_DEMO_CONSULTATIONS = db.demoConsultations;
  },
  loadSaved() {
    try {
      const raw = localStorage.getItem(window.AQUA_ADMIN_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  save(db) {
    try {
      localStorage.setItem(window.AQUA_ADMIN_STORAGE_KEY, JSON.stringify(db));
      this.applyToWindow(db);
    } catch {
      // ignore storage errors
    }
  },
  reset() {
    try {
      localStorage.removeItem(window.AQUA_ADMIN_STORAGE_KEY);
    } catch {
      // ignore
    }
  },
  async fetchCatalog() {
    const saved = this.loadSaved();
    if (saved) return saved;
    try {
      const res = await fetch('./data/catalog.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return this.getDefaults();
    }
  },
};

// Immediately hydrate any live admin edits saved in localStorage before app.js renders
(function hydrateFromAdminStorage() {
  const saved = window.AQUA_DB.loadSaved();
  if (saved) window.AQUA_DB.applyToWindow(saved);
})();
