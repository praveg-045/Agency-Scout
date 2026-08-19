/**
 * Seed script — creates 25 companies + ~1500 box-based products across 9 categories:
 *   Beverages, Biscuits, Candies, Chocolates, Dairy, Haircare, Personal Care, Snacks, Stationery.
 *
 * Run with: npm run seed
 *
 * NOTE: This wipes existing Company/Product collections. Orders/Shopkeepers/Notifications are kept.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const connectDB = require('../config/db');
const Company = require('../models/Company');
const Product = require('../models/Product');

const COMPANIES = [
  { companyName: 'Nestle India',      color: '#dc2626', logo: 'N',  tag: '🔥 Best Profit' },
  { companyName: 'Cadbury',           color: '#7c3aed', logo: 'C',  tag: '⭐ High Demand' },
  { companyName: 'Amul',              color: '#2563eb', logo: 'A',  tag: '✅ Trusted Supplier' },
  { companyName: 'Parle Products',    color: '#f59e0b', logo: 'P',  tag: '🚚 Fast Delivery' },
  { companyName: 'Britannia',         color: '#059669', logo: 'B',  tag: '✅ Verified' },
  { companyName: 'ITC Foods',         color: '#b91c1c', logo: 'I',  tag: '🏆 Premium' },
  { companyName: 'Haldiram',          color: '#ea580c', logo: 'H',  tag: '🔥 Snacks Leader' },
  { companyName: 'Bikaji',            color: '#ca8a04', logo: 'Bk', tag: '🏜️ Authentic' },
  { companyName: 'Mother Dairy',      color: '#0891b2', logo: 'M',  tag: '🥛 Fresh' },
  { companyName: 'PepsiCo',           color: '#1d4ed8', logo: 'Pe', tag: '🥤 Global' },
  { companyName: 'Coca-Cola',         color: '#b91c1c', logo: 'Co', tag: '🥤 Worldwide' },
  { companyName: 'Dabur',             color: '#16a34a', logo: 'D',  tag: '🌿 Ayurvedic' },
  { companyName: 'Patanjali',         color: '#15803d', logo: 'Pa', tag: '🌱 Natural' },
  { companyName: 'Hindustan Unilever',color: '#0369a1', logo: 'HU', tag: '🧼 FMCG Giant' },
  { companyName: 'Godrej',            color: '#9333ea', logo: 'G',  tag: '🏠 Household' },
  { companyName: 'Marico',            color: '#0d9488', logo: 'Ma', tag: '💇 Personal Care' },
  { companyName: 'Colgate-Palmolive', color: '#dc2626', logo: 'Cp', tag: '🦷 Oral Care' },
  { companyName: "Kellogg's",         color: '#b45309', logo: 'K',  tag: '🥣 Cereals' },
  { companyName: 'MTR Foods',         color: '#be185d', logo: 'Mt', tag: '🍛 Ready Meals' },
  { companyName: 'Everest Spices',    color: '#dc2626', logo: 'E',  tag: '🌶️ Spice King' },
  { companyName: 'MDH',               color: '#ea580c', logo: 'Md', tag: '🌶️ Classic' },
  { companyName: 'Tata Consumer',     color: '#1e40af', logo: 'T',  tag: '☕ Beverages' },
  { companyName: 'Bisleri',           color: '#0891b2', logo: 'Bi', tag: '💧 Water Leader' },
  { companyName: 'Perfetti Van Melle',color: '#16a34a', logo: 'Pv', tag: '🍭 Candies' },
  { companyName: 'Mondelez India',    color: '#7c3aed', logo: 'Mo', tag: '🍫 Chocolate Hub' },
];

/**
 * Per-piece MRPs are MULTIPLES OF 10 across all categories (₹10, ₹20, ₹50, …).
 * Box prices are always integers — no decimals. Cost is rounded to the nearest ₹.
 */
const CATEGORY_DEFS = {
  Chocolates: {
    names: [
      'Dairy Milk Classic', 'Dairy Milk Silk', 'Dairy Milk Fruit & Nut', '5 Star', '5 Star Crunchy',
      'Perk', 'Perk XL', 'Gems', 'Gems Tube', 'Munch', 'Munch Pop Choc', 'KitKat 2-Finger',
      'KitKat 4-Finger', 'MilkyBar', 'MilkyBar Crispy', 'Bournville Rich Cocoa', 'Bournville Almond',
      'Bar One', 'Bar One Mini', 'Éclairs Original', 'Éclairs Choco', 'Temptations', 'Fuse',
      'Snickers', 'Snickers Mini', 'Mars', 'Mars Mini', 'Galaxy', 'Galaxy Smooth', 'Amul Chocolate',
      'Amul Dark', 'Choco Fills', 'Oreo Choco', 'Bournvita Bar', 'Cadbury Roast Almond',
      'Lindt Mini', 'Toblerone Mini', 'Ferrero Rocher Solo', 'Hershey Bar', 'Nestle Crunch',
    ],
    pieceMrp: [10, 20, 30, 50, 100, 150],
    piecesPerBoxRange: [10, 30],
  },
  Biscuits: {
    names: [
      'Parle-G Original', 'Parle-G Gold', 'Hide & Seek Choco', 'Hide & Seek Bourbon', 'Monaco Classic',
      'Monaco Pizza', 'Krack Jack', 'Marie Gold', 'Good Day Cashew', 'Good Day Pista Badam', '50-50',
      '50-50 Sweet & Salty', 'Bourbon Cream', 'Nutri Choice Digestive', 'Nutri Choice Hi-Fibre',
      'Milk Bikis', 'Cream Treat', 'Jim Jam', 'Little Hearts', 'Digestive', 'Oreo Original',
      'Oreo Strawberry', 'Treat Choco', 'Treat Pineapple', 'McVities Digestive', 'Tiger Glucose',
      'Tiger Krunch', 'Sunfeast Dark Fantasy', 'Sunfeast Marie Light', 'Britannia Pure Magic',
    ],
    pieceMrp: [10, 20, 30, 50],
    piecesPerBoxRange: [10, 30],
  },
  Snacks: {
    names: [
      'Lays Classic Salted', 'Lays American Style', 'Lays Magic Masala', 'Lays Tomato Tango',
      'Kurkure Masala Munch', 'Kurkure Green Chutney', 'Kurkure Solid Masti', 'Bhujia Sev',
      'Aloo Bhujia', 'Namkeen Mix', 'Peanuts Masala', 'Chakli', 'Murukku', 'Soya Chips Masala',
      'Bingo Mad Angles', 'Bingo Tedhe Medhe', 'Cheetos Masala Balls', 'Uncle Chipps',
      'Haldiram Bhelpuri', 'Haldiram Aloo Lachha', 'Aloo Sev', 'Corn Flakes Mix', 'Pretzels',
      'Salted Cashews', 'Roasted Almonds', 'Dal Moth', 'Chana Jor Garam', 'Khari Biscuit',
    ],
    pieceMrp: [10, 20, 30, 50, 100],
    piecesPerBoxRange: [10, 24],
  },
  Beverages: {
    names: [
      'Pepsi 600ml', 'Pepsi 250ml', 'Coca-Cola 600ml', 'Coca-Cola 250ml', 'Thums Up 600ml',
      'Sprite 600ml', 'Fanta 600ml', 'Mountain Dew 600ml', 'Maaza 600ml', 'Maaza 250ml',
      'Frooti 250ml', 'Frooti 1L', 'Real Mixed Fruit 1L', 'Tropicana Orange 1L', 'Appy Fizz 250ml',
      'Limca 600ml', 'Bisleri 1L', 'Bisleri 500ml', 'Kinley 1L', 'Amul Lassi 200ml',
      'Amul Kool 200ml', 'Tata Tea Premium', 'Nescafe Classic Jar', 'Bru Gold', 'Red Bull 250ml',
      'Sting 250ml', 'Bovonto 600ml',
    ],
    pieceMrp: [10, 20, 30, 50, 100, 150],
    piecesPerBoxRange: [12, 24],
  },
  Dairy: {
    names: [
      'Butter 100g', 'Butter 500g', 'Cheese Slice 100g', 'Cheese Slice 200g', 'Cheese Block 200g',
      'Cheese Spread 180g', 'Ghee 500ml', 'Ghee 1L', 'Milk 500ml UHT', 'Milk 1L UHT', 'Paneer 200g',
      'Paneer 500g', 'Dahi 400g', 'Dahi 200g', 'Chaas 200ml', 'Cream 200ml', 'Mishti Doi 100g',
      'Flavoured Milk 200ml', 'Milkmaid 400g', 'Condensed Milk 200g',
    ],
    pieceMrp: [20, 30, 50, 100, 200, 300, 500],
    piecesPerBoxRange: [10, 24],
  },
  Candies: {
    names: [
      'Alpenliebe Original', 'Alpenliebe Lollypop', 'Mentos Mint', 'Mentos Pure Fruit',
      'Center Fresh Mint', 'Center Fruit', 'Happydent White', 'Kismi', 'Pulse Kacha Aam',
      'Pulse Orange', 'Melody Chocolaty', 'Coffee Bite', 'Eclairs Classic', 'Chocolairs',
      'Poppins', 'Chupa Chups', 'Hajmola Pudina', 'Rasna Frooti',
    ],
    pieceMrp: [10, 20, 30],
    piecesPerBoxRange: [50, 200],
  },
  'Personal Care': {
    names: [
      'Colgate MaxFresh 100g', 'Colgate Total 100g', 'Close-Up Red 100g', 'Close-Up Menthol 100g',
      'Pepsodent 100g', 'Sensodyne Original 70g', 'Dove Beauty Bar 100g', 'Lifebuoy Total 125g',
      'Lux Soft Touch 100g', 'Cinthol Original 100g', 'Dettol Original 75g', 'Santoor Sandal 125g',
      'Hamam 100g', 'Mysore Sandal 75g', 'Pears Soft & Fresh 75g', 'Liril Lime 75g',
      'Vivel Sandal 75g', 'Nivea Crème 60ml', 'Pond\'s White Beauty 75g', 'Vaseline Lotion 100ml',
    ],
    pieceMrp: [10, 20, 30, 50, 100, 150, 200],
    piecesPerBoxRange: [12, 48],
  },
  Haircare: {
    names: [
      'Parachute Coconut Oil 100ml', 'Parachute Coconut Oil 250ml', 'Parachute Coconut Oil 500ml',
      'Bajaj Almond Drops 100ml', 'Bajaj Almond Drops 200ml', 'Dabur Amla 100ml', 'Dabur Amla 200ml',
      'Vatika Hair Oil 100ml', 'Vatika Hair Oil 200ml', 'Clinic Plus Shampoo 80ml',
      'Clinic Plus Shampoo 175ml', 'Head & Shoulders 180ml', 'Dove Shampoo 180ml',
      'Sunsilk Shampoo 180ml', 'Pantene 180ml', "L'Oréal Total Repair 180ml", 'Tresemmé 185ml',
    ],
    pieceMrp: [20, 30, 50, 100, 200, 300],
    piecesPerBoxRange: [12, 30],
  },
  Stationery: {
    names: [
      'Camlin Geometry Box', 'Reynolds 045 Pen', 'Reynolds Trimax Pen', 'Cello Butterflow Pen',
      'Natraj Pencil HB', 'Apsara Eraser', 'Faber-Castell Crayons 12', 'Sketch Pens 12 Set',
      'Notebook 200 pages', 'Notebook 100 pages', 'A4 Sheets 100', 'Glue Stick 8g',
      'Stapler Mini', 'Scotch Tape 1in', 'Highlighter Yellow', 'Marker Black',
    ],
    pieceMrp: [10, 20, 30, 50, 100, 150],
    piecesPerBoxRange: [20, 50],
  },
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rnd(min, max) { return +(Math.random() * (max - min) + min).toFixed(2); }
function rndInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

/**
 * Build all products. Every company gets every category × multiple SKUs each.
 * Result: ~25 companies × 9 categories × ~7 SKUs = ~1,500+ products.
 * Plus 12 forced "Chocolate Bar 20₹" SKUs to keep the demo search working.
 */
function buildProducts(companies) {
  const products = [];

  // ---- Forced demo SKUs: 12 chocolate-bar boxes priced at ₹20 per piece ----
  // Following the user's example: MRP/pc = 20, pieces = 10, box MRP = 200, box cost = 175, profit = 25.
  const chocoAt20 = [
    'Chocolate Bar 20₹ — Milk', 'Chocolate Bar 20₹ — Dark', 'Chocolate Bar 20₹ — Hazelnut',
    'Chocolate Bar 20₹ — Almond', 'Chocolate Bar 20₹ — Fruit & Nut', 'Chocolate Bar 20₹ — White',
    'Chocolate Bar 20₹ — Crunch', 'Chocolate Bar 20₹ — Truffle', 'Chocolate Bar 20₹ — Caramel',
    'Chocolate Bar 20₹ — Orange', 'Chocolate Bar 20₹ — Mint', 'Chocolate Bar 20₹ — Coffee',
  ];
  const chocoCompanies = companies.filter(c =>
    ['Cadbury','Nestle India','Amul','Mondelez India','Parle Products','ITC Foods','Britannia','Perfetti Van Melle']
      .includes(c.companyName)
  );
  chocoAt20.forEach((name, i) => {
    const co = chocoCompanies[i % chocoCompanies.length];
    const piecesPerBox = pick([10, 12, 20, 24, 30]);
    const mrpPerPiece = 20;
    const sellingPrice = mrpPerPiece * piecesPerBox;       // box MRP — integer
    // Margin between 10% and 25% — round box cost to whole rupees so no decimals.
    const margin = pick([0.10, 0.125, 0.15, 0.20, 0.25]);
    const costPrice = Math.round(sellingPrice * (1 - margin));
    products.push({
      company: co._id,
      name,
      category: 'Chocolates',
      costPrice,
      sellingPrice,
      mrp: sellingPrice,
      piecesPerBox,
      stock: rndInt(50, 500),
      rating: rnd(4.0, 4.9),
      description: `${co.companyName} — box of ${piecesPerBox} chocolate bars (MRP ₹${mrpPerPiece}/piece).`,
    });
  });

  // ---- Full catalog: every company × every category × ~6 SKUs ----
  companies.forEach((co) => {
    Object.entries(CATEGORY_DEFS).forEach(([category, def]) => {
      // 6–10 different SKUs per category per company (richer catalog after pruning)
      const n = rndInt(6, 10);
      const chosen = [...def.names].sort(() => 0.5 - Math.random()).slice(0, Math.min(n, def.names.length));
      chosen.forEach((name) => {
        const mrpPerPiece = pick(def.pieceMrp);                                   // multiple of 10
        const piecesPerBox = rndInt(def.piecesPerBoxRange[0], def.piecesPerBoxRange[1]);
        const sellingPrice = mrpPerPiece * piecesPerBox;                          // integer
        // Margin in clean steps so cost stays close to a clean integer; round to whole ₹.
        const margin = pick([0.10, 0.125, 0.15, 0.20, 0.25, 0.30]);
        const costPrice = Math.round(sellingPrice * (1 - margin));                // integer
        products.push({
          company: co._id,
          name,
          category,
          costPrice,
          sellingPrice,
          mrp: sellingPrice,
          piecesPerBox,
          stock: rndInt(50, 1500),
          rating: rnd(3.8, 4.9),
          description: `${name} — ${co.companyName}. Box of ${piecesPerBox} pieces, MRP ₹${mrpPerPiece}/pc.`,
        });
      });
    });
  });

  return products;
}

async function run() {
  await connectDB();

  console.log('🧹 Wiping Companies and Products...');
  await Company.deleteMany({});
  await Product.deleteMany({});

  console.log(`🏢 Creating ${COMPANIES.length} companies...`);
  const password = await bcrypt.hash('Company@123', 10);
  const companyDocs = await Company.insertMany(
    COMPANIES.map((c, i) => ({
      ...c,
      ownerName: `${c.companyName} Admin`,
      email: `${c.companyName.toLowerCase().replace(/[^a-z]/g, '')}@agencyscout.dev`,
      password,
      mobile: `9000000${String(i).padStart(3, '0')}`,
      address: 'Corporate HQ, India',
      isVerified: true,
      rating: rnd(4.0, 4.9),
    })),
    { validateBeforeSave: false }
  );
  console.log('   ↳ Default company login password: Company@123');

  const products = buildProducts(companyDocs);
  console.log(`📦 Creating ${products.length} products (boxes)...`);
  // Insert in chunks to avoid hitting BSON limits
  const CHUNK = 500;
  for (let i = 0; i < products.length; i += CHUNK) {
    await Product.insertMany(products.slice(i, i + CHUNK));
  }

  console.log('✅ Seed complete.');
  console.log(`   ${companyDocs.length} companies, ${products.length} products.`);
  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
