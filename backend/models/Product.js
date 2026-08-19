const mongoose = require('mongoose');

/**
 * Products are sold in BOXES (wholesale unit).
 *  - costPrice    = what the shopkeeper pays per BOX
 *  - sellingPrice = MRP for the whole BOX (= mrpPerPiece × piecesPerBox)
 *  - piecesPerBox = number of pieces inside each box
 *
 * Per-piece MRP = sellingPrice / piecesPerBox  (computed virtual).
 */
const productSchema = new mongoose.Schema(
  {
    company:      { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:         { type: String, required: true, trim: true, index: true },
    category:     { type: String, required: true, trim: true, index: true },
    costPrice:    { type: Number, required: true, min: 0 },   // per BOX
    sellingPrice: { type: Number, required: true, min: 0 },   // MRP per BOX
    mrp:          { type: Number },                            // alias for sellingPrice (per box)
    piecesPerBox: { type: Number, required: true, min: 1, default: 24 },
    unit:         { type: String, default: 'box' },
    stock:        { type: Number, default: 100, min: 0 },     // boxes in stock
    lowStockThreshold: { type: Number, default: 15, min: 0 },
    priceTiers:   [{
      minQty:      { type: Number, required: true, min: 1 },
      pricePerBox: { type: Number, required: true, min: 0 },
    }],
    rating:       { type: Number, default: 4.0, min: 0, max: 5 },
    description:  { type: String, default: '' },
    active:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ---- Virtuals: per-box and per-piece economics ----

// Profit per box (box MRP − box cost)
productSchema.virtual('profit').get(function () {
  return +(this.sellingPrice - this.costPrice).toFixed(2);
});
productSchema.virtual('profitPercent').get(function () {
  if (!this.costPrice) return 0;
  return +(((this.sellingPrice - this.costPrice) / this.costPrice) * 100).toFixed(1);
});

// Per-piece breakdown
productSchema.virtual('mrpPerPiece').get(function () {
  if (!this.piecesPerBox) return this.sellingPrice;
  return +(this.sellingPrice / this.piecesPerBox).toFixed(2);
});
productSchema.virtual('costPerPiece').get(function () {
  if (!this.piecesPerBox) return this.costPrice;
  return +(this.costPrice / this.piecesPerBox).toFixed(2);
});
productSchema.virtual('profitPerPiece').get(function () {
  return +(this.mrpPerPiece - this.costPerPiece).toFixed(2);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// Indexes for search/filter performance
productSchema.index({ name: 'text', category: 'text', description: 'text' });
productSchema.index({ sellingPrice: 1 });
productSchema.index({ category: 1, sellingPrice: 1 });

module.exports = mongoose.model('Product', productSchema);
