/**
 * Metro Times - Data Store & Client Sync Layer
 * Official Contact: +91 63543 10153 (WhatsApp: 916354310153)
 */

const STORE_CONFIG = {
  name: "Metro Times",
  since: 1995,
  tagline: "Horology & Boutique",
  phone: "+91 63543 10153",
  waPhone: "916354310153",
  deliveryPartner: "Porter Express Delivery",
  address: "Metro Times, Near Central Market, Surat, Gujarat, India",
  mapsUrl: "https://maps.app.goo.gl/R1JGJWJaqTsx593r5",
  hours: "Monday – Sunday: 10:00 AM – 9:30 PM",
  facebookUrl: "https://www.facebook.com/discoverywatchcompany/",
  cronyUrl: "https://cronywatches.com/"
};

const INITIAL_WATCHES = [
  {
    id: "CW-101",
    name: "Crony Royal Sovereign IPG Automatic",
    brand: "Crony Watches",
    category: "Automatic",
    price: "₹ 12,850",
    rawPrice: 12850,
    movement: "Japanese Miyota 8215 Automatic (21 Jewels, 42h Reserve)",
    dialSize: "41mm",
    caseThickness: "11.5mm",
    glass: "Sapphire Crystal with Anti-Reflective Coating",
    strap: "Solid 316L Stainless Steel with IPG Ion Gold Plating",
    waterResistance: "50M (5 ATM)",
    tag: "Flagship Signature",
    description: "Deep emerald sunburst guilloché dial with exhibition caseback and triple-row solid gold jubilee bracelet.",
    image: "images/crony_hero.webp",
    images: [
      "images/crony_hero.webp",
      "images/crony_gold_skeleton.jpg",
      "images/crony_black_openheart.jpg"
    ],
    inStock: true,
    featured: true
  },
  {
    id: "CW-102",
    name: "Crony Celestial Skeleton Gold",
    brand: "Crony Watches",
    category: "Automatic",
    price: "₹ 15,400",
    rawPrice: 15400,
    movement: "Openwork Skeleton Caliber with Heat-Blued Screws",
    dialSize: "42mm",
    caseThickness: "12.2mm",
    glass: "Dual-sided Sapphire Crystal",
    strap: "Integrated IPG 18K Gold PVD Stainless Steel",
    waterResistance: "50M (5 ATM)",
    tag: "Masterpiece Skeleton",
    description: "Fully openworked architectural dial displaying the beating balance wheel and mainspring barrel in 18K gold casing.",
    image: "images/crony_gold_skeleton.jpg",
    images: [
      "images/crony_gold_skeleton.jpg",
      "images/crony_black_openheart.jpg",
      "images/crony_hero.webp"
    ],
    inStock: true,
    featured: true
  },
  {
    id: "CW-104",
    name: "Crony Phantom Open-Heart Automatic",
    brand: "Crony Watches",
    category: "Automatic",
    price: "₹ 14,800",
    rawPrice: 14800,
    movement: "Japanese 21-Jewels Open-Heart Caliber",
    dialSize: "43mm",
    caseThickness: "12.5mm",
    glass: "Domed Scratch-Proof Sapphire Crystal",
    strap: "Matte Black PVD Solid 316L Stainless Steel",
    waterResistance: "100M (10 ATM)",
    tag: "Open-Heart Edition",
    description: "Carbon-textured dial featuring visible front balance wheel window, gold indices, and blackout PVD casing.",
    image: "images/crony_black_openheart.jpg",
    images: [
      "images/crony_black_openheart.jpg",
      "images/crony_gold_skeleton.jpg",
      "images/crony_hero.webp"
    ],
    inStock: true,
    featured: true
  },
  {
    id: "DW-201",
    name: "Discovery Chrono Master Heritage Edition",
    brand: "Discovery Watch Co",
    category: "Chronograph",
    price: "₹ 8,950",
    rawPrice: 8950,
    movement: "Seiko VK64 Mecha-Quartz Chronograph Movement",
    dialSize: "43mm",
    caseThickness: "12mm",
    glass: "Domed Hardlex Mineral Shield",
    strap: "Hand-stitched Italian Horween Calfskin Leather",
    waterResistance: "100M (10 ATM)",
    tag: "Bestseller Chrono",
    description: "Vintage racing chronograph with 1/5th second sweep chronograph hand and tachymeter bezel scale.",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
    ],
    inStock: true,
    featured: true
  },
  {
    id: "DW-202",
    name: "Discovery Voyager Dual-Time GMT",
    brand: "Discovery Watch Co",
    category: "Sport",
    price: "₹ 11,200",
    rawPrice: 11200,
    movement: "Japanese Seiko NH34 GMT Automatic",
    dialSize: "41mm",
    caseThickness: "12.5mm",
    glass: "Scratch-resistant Flat Sapphire Glass",
    strap: "Brushed & Polished Oyster-style Steel Bracelet",
    waterResistance: "200M (20 ATM - Divers Grade)",
    tag: "Explorer Series",
    description: "Bi-directional 24-hour ceramic bezel with independent red GMT second timezone arrow hand.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80"
    ],
    inStock: true,
    featured: true
  },
  {
    id: "CW-103",
    name: "Crony Imperial Diamond Lady",
    brand: "Crony Watches",
    category: "Women",
    price: "₹ 9,600",
    rawPrice: 9600,
    movement: "Swiss Ronda 762 Slim Quartz Caliber",
    dialSize: "32mm",
    caseThickness: "7.8mm",
    glass: "Sapphire Crystal",
    strap: "Jewelry Clasp Rose Gold & Silver Two-Tone",
    waterResistance: "30M (3 ATM)",
    tag: "Women's Luxury",
    description: "Natural mother-of-pearl dial adorned with 12 brilliant-cut zirconia hour indices and flute bezel.",
    image: "images/crony_gold_skeleton.jpg",
    images: [
      "images/crony_gold_skeleton.jpg",
      "images/crony_hero.webp",
      "images/crony_black_openheart.jpg"
    ],
    inStock: true,
    featured: false
  },
  {
    id: "DW-203",
    name: "Discovery Aviator Flieger B-Uhr",
    brand: "Discovery Watch Co",
    category: "Men",
    price: "₹ 7,800",
    rawPrice: 7800,
    movement: "High-Beat Precision Quartz",
    dialSize: "44mm",
    caseThickness: "10.8mm",
    glass: "Anti-Glare Treated Mineral Crystal",
    strap: "Distressed Military Saddle Leather with Steel Rivets",
    waterResistance: "50M (5 ATM)",
    tag: "Pilot Classic",
    description: "Ultra-high legibility type-B pilot dial with SuperLumiNova photoluminescent hour markers.",
    image: "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
    ],
    inStock: true,
    featured: false
  }
];

const INITIAL_SERVICES = [
  {
    id: "SRV-01",
    name: "Swiss / Japanese Battery Renewal",
    tagline: "15-Minute Walk-In Express Service",
    priceEstimate: "₹ 250 - ₹ 450",
    turnaround: "15 - 30 Minutes",
    features: [
      "Original Renata Swiss / Sony Japanese Silver Oxide Cells",
      "Case Back O-Ring Gasket Lubrication with Silicon Grease",
      "Digital Quartz Rate & Current Consumption Diagnosis",
      "Basic Ultrasonic Bracelet Dust Clean"
    ],
    icon: "battery-charging"
  },
  {
    id: "SRV-02",
    name: "Sapphire & Mineral Crystal Replacement",
    tagline: "Factory Specification Bevel Fitting",
    priceEstimate: "₹ 650 - ₹ 1,400",
    turnaround: "24 - 48 Hours",
    features: [
      "Scratch-Proof Synthetic Sapphire (Mohs 9 Hardness)",
      "High-Clarity Anti-Reflective (AR) Undercoating",
      "Custom Gasket Fitting & Pressure Bevel Press",
      "Dial & Hands Micro-Vacuum Dust Extraction"
    ],
    icon: "shield"
  },
  {
    id: "SRV-03",
    name: "Automatic Movement Full Overhaul",
    tagline: "Master Horologist Mechanical Teardown",
    priceEstimate: "₹ 1,500 - ₹ 2,800",
    turnaround: "3 - 5 Working Days",
    features: [
      "100% Component Teardown & Inspection",
      "4-Stage Ultrasonic Chemical Cleaning Bath",
      "Swiss Moebius Synthetic 9010/HP1300 Lubrication",
      "48-Hour Multi-Position Timegrapher Rate Regulation"
    ],
    icon: "settings"
  },
  {
    id: "SRV-04",
    name: "Bracelet Link Adjustment & Refit",
    tagline: "Complimentary for All Metro Times Visitors",
    priceEstimate: "Free (Purchased / Tray Pass)",
    turnaround: "10 Minutes",
    features: [
      "Precision Pin & Screw-Link Removal Tooling",
      "Micro-Adjustment Clasp Balancing",
      "Spring Bar Tension & Wear Inspection",
      "Complimentary Link Storage Pouch"
    ],
    icon: "scissors"
  },
  {
    id: "SRV-05",
    name: "Case & Bezel Precision Laser Polishing",
    tagline: "Restore Showroom Mirror & Satin Finishes",
    priceEstimate: "₹ 800 - ₹ 1,600",
    turnaround: "2 Working Days",
    features: [
      "Deep Scratch Laser Weld Fill",
      "Alternating Brushed Satin & High-Polish Bevels",
      "IPG Gold Ultrasonic Deep Cleansing",
      "Preservation of Original Sharp Factory Chamfers"
    ],
    icon: "award"
  }
];

const INITIAL_JOB_CARDS = [
  {
    id: "MT-1042",
    customerName: "Rahul Sharma",
    phone: "9825012345",
    watchModel: "Crony Sovereign Gold Automatic",
    serviceType: "Full Movement Ultrasonic Overhaul & De-magnetization",
    dropDate: "2026-08-16",
    estimatedReady: "2026-08-19",
    status: "calibrating",
    statusNotes: "Ultrasonic cleaning completed. Currently on 48h Timegrapher rate calibration bench (+2s/day).",
    progressPct: 75
  },
  {
    id: "MT-1043",
    customerName: "Pooja Desai",
    phone: "9879100223",
    watchModel: "Discovery Chrono Heritage",
    serviceType: "Sapphire Crystal Fit & Gasket Waterproof Reseal",
    dropDate: "2026-08-17",
    estimatedReady: "2026-08-18",
    status: "ready",
    statusNotes: "Sapphire glass replaced, 10-Bar pressure vacuum tested OK. Ready for collection at Surat showroom!",
    progressPct: 100
  },
  {
    id: "MT-1044",
    customerName: "Vikram Singhania",
    phone: "9904255110",
    watchModel: "Crony Celestial Skeleton",
    serviceType: "Laser Spot Polishing & Bezel Gasket Refresh",
    dropDate: "2026-08-18",
    estimatedReady: "2026-08-20",
    status: "in-progress",
    statusNotes: "Micro-scratches removed via diamond paste lapping. Entering ultrasonic rinse.",
    progressPct: 40
  }
];

const INITIAL_ONLINE_ORDERS = [
  {
    orderId: "ORD-MT-8021",
    customerName: "Dharmesh Shah",
    phone: "9898011223",
    address: "B-402, Royal Palace, Vesu",
    city: "Surat",
    pincode: "395007",
    paymentMethod: "Cash on Delivery",
    deliveryPartner: "Porter Express",
    items: [
      { id: "CW-101", name: "Crony Royal Sovereign IPG Automatic", price: "₹ 12,850", qty: 1 }
    ],
    totalAmount: "₹ 12,850",
    status: "dispatched",
    porterTracking: "PORTR-SURAT-8021",
    timestamp: "2026-08-18T09:30:00.000Z"
  }
];

// Local / Cache storage helper
const MetroStorage = {
  getWatches() {
    try {
      const stored = localStorage.getItem('metro_watches_catalog');
      if (stored) {
        const parsed = JSON.parse(stored);
        let updated = false;
        parsed.forEach(w => {
          if (w.id === 'CW-101' && (w.image.includes('unsplash') || !w.image)) {
            w.image = 'images/crony_hero.webp';
            updated = true;
          }
          if (w.id === 'CW-102' && (w.image.includes('unsplash') || !w.image)) {
            w.image = 'images/crony_gold_skeleton.jpg';
            updated = true;
          }
          if (w.id === 'CW-103' && (w.image.includes('unsplash') || !w.image)) {
            w.image = 'images/crony_gold_skeleton.jpg';
            w.images = ['images/crony_gold_skeleton.jpg', 'images/crony_hero.webp', 'images/crony_black_openheart.jpg'];
            updated = true;
          }
          if (!w.images || !Array.isArray(w.images) || w.images.length === 0) {
            const initialMatch = INITIAL_WATCHES.find(initW => initW.id === w.id);
            if (initialMatch && initialMatch.images) {
              w.images = initialMatch.images;
            } else {
              w.images = [w.image];
            }
            updated = true;
          }
          if (w.image && Array.isArray(w.images) && !w.images.includes(w.image)) {
            w.images.unshift(w.image);
            updated = true;
          }
        });
        if (!parsed.some(w => w.id === 'CW-104')) {
          const cw104 = INITIAL_WATCHES.find(w => w.id === 'CW-104');
          if (cw104) {
            parsed.splice(2, 0, cw104);
            updated = true;
          }
        }
        if (updated) {
          localStorage.setItem('metro_watches_catalog', JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch(e) {}
    localStorage.setItem('metro_watches_catalog', JSON.stringify(INITIAL_WATCHES));
    return INITIAL_WATCHES;
  },

  saveWatches(watches) {
    localStorage.setItem('metro_watches_catalog', JSON.stringify(watches));
    window.dispatchEvent(new Event('metro_catalog_updated'));
  },

  getJobCards() {
    try {
      const stored = localStorage.getItem('metro_service_job_cards');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    localStorage.setItem('metro_service_job_cards', JSON.stringify(INITIAL_JOB_CARDS));
    return INITIAL_JOB_CARDS;
  },

  saveJobCards(jobCards) {
    localStorage.setItem('metro_service_job_cards', JSON.stringify(jobCards));
    window.dispatchEvent(new Event('metro_jobs_updated'));
  },

  getOnlineOrders() {
    try {
      const stored = localStorage.getItem('metro_online_orders');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    localStorage.setItem('metro_online_orders', JSON.stringify(INITIAL_ONLINE_ORDERS));
    return INITIAL_ONLINE_ORDERS;
  },

  saveOnlineOrder(order) {
    let orders = this.getOnlineOrders();
    const existingIdx = orders.findIndex(o => o.orderId === order.orderId);
    if (existingIdx !== -1) {
      orders[existingIdx] = order;
    } else {
      orders.unshift(order);
    }
    localStorage.setItem('metro_online_orders', JSON.stringify(orders));
    window.dispatchEvent(new Event('metro_orders_updated'));
  },

  getReservations() {
    try {
      const stored = localStorage.getItem('metro_tray_reservations');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return [];
  },

  saveReservation(res) {
    const list = this.getReservations();
    list.unshift(res);
    localStorage.setItem('metro_tray_reservations', JSON.stringify(list));
    window.dispatchEvent(new Event('metro_reservations_updated'));
  }
};

window.STORE_CONFIG = STORE_CONFIG;
window.INITIAL_WATCHES = INITIAL_WATCHES;
window.INITIAL_SERVICES = INITIAL_SERVICES;
window.INITIAL_JOB_CARDS = INITIAL_JOB_CARDS;
window.INITIAL_ONLINE_ORDERS = INITIAL_ONLINE_ORDERS;
window.MetroStorage = MetroStorage;

// Async MongoDB background synchronization
if (typeof window !== 'undefined' && window.MetroAPI) {
  setTimeout(async () => {
    try {
      const res = await window.MetroAPI.getWatches();
      if (res.ok && res.data && res.data.watches && res.data.watches.length > 0) {
        MetroStorage.saveWatches(res.data.watches);
      }
    } catch (e) {}
  }, 100);
}
