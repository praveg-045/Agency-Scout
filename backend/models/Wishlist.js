const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    shopkeeper: { type: mongoose.Schema.Types.ObjectId, ref: 'Shopkeeper', required: true, index: true },
    product:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    lastSeenPrice: { type: Number, required: true },
  },
  { timestamps: true }
);

wishlistSchema.index({ shopkeeper: 1, product: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
