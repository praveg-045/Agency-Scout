const Product = require('../models/Product');
const Wishlist = require('../models/Wishlist');

exports.list = async (req, res) => {
  try {
    const wishes = await Wishlist.find({ shopkeeper: req.user.id })
      .populate({ path: 'product', populate: { path: 'company', select: 'companyName logo color creditDays serviceablePincodes etaDaysByZone' } })
      .sort({ createdAt: -1 });
    return res.json({ ok: true, items: wishes });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.toggle = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ ok: false, message: 'Product not found' });
    const existing = await Wishlist.findOne({ shopkeeper: req.user.id, product: product._id });
    if (existing) {
      await existing.deleteOne();
      return res.json({ ok: true, saved: false });
    }
    await Wishlist.create({ shopkeeper: req.user.id, product: product._id, lastSeenPrice: product.costPrice });
    return res.json({ ok: true, saved: true });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};
