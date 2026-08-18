/**
 * Metro Times Watch Boutique & Horology Clinic
 * Full-Stack Node.js, Express & MongoDB Backend Server
 * Contact: +91 63543 10153 (WhatsApp: 916354310153)
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/metrotimes';

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static frontend files directly
app.use(express.static(path.join(__dirname)));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/watches', require('./routes/watches'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/reservations', require('./routes/reservations'));

// Health & Info Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({
    status: 'online',
    store: 'Metro Times Watch Boutique (Since 1995)',
    contact: '+91 63543 10153',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Default initial seed data
const SEED_WATCHES = [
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
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80"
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

const SEED_JOB_CARDS = [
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
  }
];

// Seed MongoDB database with initial inventory & admin
async function seedDatabase() {
  try {
    const Watch = require('./models/Watch');
    const User = require('./models/User');
    const JobCard = require('./models/JobCard');

    const watchCount = await Watch.countDocuments();
    if (watchCount === 0) {
      console.log('Seeding initial watch catalog into MongoDB...');
      await Watch.insertMany(SEED_WATCHES);
      console.log('Watch catalog seeded successfully!');
    }

    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('Creating default Admin user (admin@metrotimes.com / admin123)...');
      const admin = new User({
        id: 'ADMIN-001',
        name: 'Metro Times Staff Admin',
        phone: '6354310153',
        email: process.env.ADMIN_EMAIL || 'admin@metrotimes.com',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'admin',
        joinDate: '1995-08-18'
      });
      await admin.save();
      console.log('Admin user created successfully!');
    }

    const demoUser = await User.findOne({ phone: '9825012345' });
    if (!demoUser) {
      const user = new User({
        id: 'USR-101',
        name: 'Aarav Patel',
        phone: '9825012345',
        email: 'aarav@gmail.com',
        password: 'password123',
        role: 'user',
        joinDate: '2026-08-10'
      });
      await user.save();
      console.log('Demo user (Aarav Patel) created.');
    }

    const jobCount = await JobCard.countDocuments();
    if (jobCount === 0) {
      await JobCard.insertMany(SEED_JOB_CARDS);
      console.log('Initial service job cards seeded.');
    }
  } catch (err) {
    console.error('Database seed warning:', err.message);
  }
}

// Database Connection & Server Startup
async function startServer() {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected successfully!');
    await seedDatabase();
  } catch (err) {
    console.warn('MongoDB connection failed or MongoDB is not running locally:', err.message);
    console.log('Server will continue running in hybrid mode with local storage sync.');
  }

  app.listen(PORT, () => {
    console.log('===============================================================');
    console.log(`  METRO TIMES FULL-STACK SERVER IS RUNNING ON PORT ${PORT}`);
    console.log(`  Storefront URL:  http://localhost:${PORT}`);
    console.log(`  Admin Hub URL:   http://localhost:${PORT}/admin.html`);
    console.log(`  Health Endpoint: http://localhost:${PORT}/api/health`);
    console.log('===============================================================');
  });
}

startServer();

module.exports = app;
