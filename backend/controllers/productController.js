const Product = require('../models/Product');
const Company = require('../models/Company');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');

const MIN_BOXES_PER_ORDER = 10;

/**
 * Parse a natural-language query like "chocolate 20rs", "biscuits ₹15", "noodles @ 12"
 * into { keywords, perPiecePrice }.
 *  - perPiecePrice picks up "20rs", "20 rs", "20 rupees", "₹20", "@20"
 *  - keywords is the remaining text (used for name/category/description regex)
 */
function parseQuery(raw) {
  if (!raw) return { keywords: '', perPiecePrice: null };
  let q = String(raw).trim();
  let perPiecePrice = null;

  // ₹20 or Rs 20 or 20rs / 20 rupees / @20
  const priceRegex = /(?:₹\s*(\d+(?:\.\d+)?))|(?:rs\.?\s*(\d+(?:\.\d+)?))|(?:(\d+(?:\.\d+)?)\s*(?:rs|rupees?|inr|₹)\b)|(?:@\s*(\d+(?:\.\d+)?))/i;
  const m = q.match(priceRegex);
  if (m) {
    perPiecePrice = Number(m[1] || m[2] || m[3] || m[4]);
    q = q.replace(priceRegex, ' ').trim();
  }

  return { keywords: q.replace(/\s+/g, ' ').trim(), perPiecePrice };
}

/**
 * Build a Mongo $or filter that matches keywords against name, category, or description.
 * Splits the query into tokens so "dairy milk" matches even if the order differs.
 */
function keywordFilter(keywords) {
  if (!keywords) return null;
  const tokens = keywords.split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  // Each token must appear in at least one of the 3 fields
  return {
    $and: tokens.map(t => {
      const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return { $or: [{ name: re }, { category: re }, { description: re }] };
    }),
  };
}

/**
 * GET /api/products
 * Query:
 *   q                    — free-text search ("chocolate 20rs")
 *   category             — exact category match
 *   company              — company id
 *   minPrice, maxPrice   — per-PIECE MRP range
 *   sort                 — profit | price_asc | price_desc | rating | newest
 *   groupBy              — 'company' to return { companyName: { products: [...] } }
 *   limit                — default 200
 */
exports.listProducts = async (req, res) => {
  try {
    const { q, category, company, minPrice, maxPrice, sort = 'profit', groupBy, limit = 200 } = req.query;
    const { keywords, perPiecePrice } = parseQuery(q);

    const baseFilter = { active: true };
    if (category) baseFilter.category = category;
    if (company)  baseFilter.company = company;

    const kw = keywordFilter(keywords);
    const filter = kw ? { $and: [baseFilter, kw] } : baseFilter;

    let query = Product.find(filter).populate('company', 'companyName logo color rating tag gstin creditDays serviceablePincodes etaDaysByZone');

    const sortMap = {
      price_asc:  { sellingPrice: 1 },
      price_desc: { sellingPrice: -1 },
      rating:     { rating: -1 },
      newest:     { createdAt: -1 },
    };
    if (sort !== 'profit' && sortMap[sort]) query = query.sort(sortMap[sort]);

    query = query.limit(Number(limit));
    let products = await query.exec();

    // Per-piece MRP filtering happens in JS because mrpPerPiece is a virtual.
    const minPiece = perPiecePrice != null ? perPiecePrice - 0.5 : (minPrice ? Number(minPrice) : null);
    const maxPiece = perPiecePrice != null ? perPiecePrice + 0.5 : (maxPrice ? Number(maxPrice) : null);
    if (minPiece != null) products = products.filter(p => p.mrpPerPiece >= minPiece);
    if (maxPiece != null) products = products.filter(p => p.mrpPerPiece <= maxPiece);

    // Profit sort uses the virtual
    if (sort === 'profit') products = products.sort((a, b) => b.profit - a.profit);

    const maxProfit = products.length ? Math.max(...products.map(p => p.profit)) : 0;
    const enriched = products.map(p => {
      const obj = p.toJSON();
      obj.isBest = obj.profit === maxProfit && maxProfit > 0;
      return obj;
    });

    if (groupBy === 'company') {
      const grouped = {};
      enriched.forEach(p => {
        const name = p.company?.companyName || 'Unknown';
        if (!grouped[name]) grouped[name] = { company: p.company, products: [] };
        grouped[name].products.push(p);
      });
      return res.json({ ok: true, count: enriched.length, groups: grouped, parsed: { keywords, perPiecePrice } });
    }

    return res.json({ ok: true, count: enriched.length, products: enriched, parsed: { keywords, perPiecePrice } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/products/categories */
exports.listCategories = async (_req, res) => {
  try {
    const categories = await Product.distinct('category', { active: true });
    return res.json({ ok: true, categories: categories.sort() });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/products/best-deals — top N highest-profit boxes */
exports.bestDeals = async (req, res) => {
  try {
    const limit = Number(req.query.limit || 24);
    const products = await Product.find({ active: true }).populate('company', 'companyName logo color creditDays serviceablePincodes etaDaysByZone');
    const sorted = products.sort((a, b) => b.profit - a.profit).slice(0, limit).map(p => p.toJSON());
    return res.json({ ok: true, products: sorted });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/products/companies */
exports.listCompanies = async (_req, res) => {
  try {
    const companies = await Company.find({ isVerified: true }).select('companyName logo color rating tag creditDays serviceablePincodes etaDaysByZone');
    const counts = await Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map(c => [String(c._id), c.count]));
    const out = companies.map(c => ({ ...c.toObject(), productCount: countMap[String(c._id)] || 0 }));
    return res.json({ ok: true, companies: out });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/* ---------- Company-only CRUD ---------- */

/** POST /api/products (company) */
exports.createProduct = async (req, res) => {
  try {
    const { name, category, costPrice, sellingPrice, piecesPerBox, stock, rating, description, priceTiers, lowStockThreshold } = req.body;
    if (!name || !category || costPrice == null || sellingPrice == null) {
      return res.status(400).json({ ok: false, message: 'Missing required fields' });
    }
    if (Number(sellingPrice) < Number(costPrice)) {
      return res.status(400).json({ ok: false, message: 'Box MRP must be greater than box cost' });
    }
    if (piecesPerBox != null && Number(piecesPerBox) < 1) {
      return res.status(400).json({ ok: false, message: 'Pieces per box must be at least 1' });
    }
    const product = await Product.create({
      company: req.user.id,
      name, category,
      costPrice: Number(costPrice),
      sellingPrice: Number(sellingPrice),
      mrp: Number(sellingPrice),
      piecesPerBox: Number(piecesPerBox) || 24,
      stock, rating, description,
      lowStockThreshold,
      priceTiers: normalizePriceTiers(priceTiers, Number(costPrice)),
    });
    return res.json({ ok: true, product: product.toJSON() });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** PATCH /api/products/:id (company) */
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ ok: false, message: 'Product not found' });
    if (String(product.company) !== String(req.user.id)) {
      return res.status(403).json({ ok: false, message: 'You can only edit your own products' });
    }
    const oldPrice = Number(product.costPrice);
    const fields = ['name','category','costPrice','sellingPrice','piecesPerBox','stock','rating','description','active','lowStockThreshold'];
    fields.forEach(f => { if (req.body[f] !== undefined) product[f] = req.body[f]; });
    if (req.body.priceTiers !== undefined) product.priceTiers = normalizePriceTiers(req.body.priceTiers, Number(product.costPrice));
    if (req.body.sellingPrice !== undefined) product.mrp = Number(req.body.sellingPrice);

    if (Number(product.sellingPrice) < Number(product.costPrice)) {
      return res.status(400).json({ ok: false, message: 'Box MRP must be greater than box cost' });
    }
    if (Number(product.piecesPerBox) < 1) {
      return res.status(400).json({ ok: false, message: 'Pieces per box must be at least 1' });
    }

    await product.save();
    if (req.body.costPrice !== undefined && Number(product.costPrice) < oldPrice) {
      await notifyPriceDrop(product, oldPrice);
    }
    return res.json({ ok: true, product: product.toJSON() });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** DELETE /api/products/:id */
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ ok: false, message: 'Product not found' });
    if (String(product.company) !== String(req.user.id)) {
      return res.status(403).json({ ok: false, message: 'You can only delete your own products' });
    }
    await product.deleteOne();
    return res.json({ ok: true, message: 'Product deleted' });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/products/mine */
exports.myProducts = async (req, res) => {
  try {
    const products = await Product.find({ company: req.user.id }).sort({ createdAt: -1 });
    return res.json({ ok: true, products: products.map(p => p.toJSON()) });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.MIN_BOXES_PER_ORDER = MIN_BOXES_PER_ORDER;

function normalizePriceTiers(tiers, fallbackPrice) {
  if (!Array.isArray(tiers)) return [];
  return tiers
    .map(t => ({ minQty: Number(t.minQty), pricePerBox: Number(t.pricePerBox) }))
    .filter(t => t.minQty >= 1 && t.pricePerBox >= 0)
    .sort((a, b) => a.minQty - b.minQty)
    .map((t, idx, arr) => ({
      minQty: t.minQty,
      pricePerBox: t.pricePerBox || (idx === 0 ? fallbackPrice : arr[idx - 1].pricePerBox),
    }));
}

async function notifyPriceDrop(product, oldPrice) {
  const wishes = await Wishlist.find({ product: product._id }).select('shopkeeper');
  if (!wishes.length) return;
  await Notification.insertMany(wishes.map(w => ({
    recipient: w.shopkeeper,
    recipientType: 'shopkeeper',
    type: 'price_drop',
    title: 'Price drop on saved product',
    message: `${product.name} dropped from Rs ${Math.round(oldPrice)} to Rs ${Math.round(product.costPrice)} per box.`,
  })));
  await Wishlist.updateMany({ product: product._id }, { $set: { lastSeenPrice: product.costPrice } });
}
