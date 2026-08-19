const mongoose = require('mongoose');

const rfqSchema = new mongoose.Schema(
  {
    shopkeeper: { type: mongoose.Schema.Types.ObjectId, ref: 'Shopkeeper', required: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
    productCategory: { type: String, required: true, trim: true, index: true },
    productName: { type: String, trim: true, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    message: { type: String, trim: true, default: '' },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['open', 'awarded', 'closed'], default: 'open', index: true },
    awardedReply: { type: mongoose.Schema.Types.ObjectId, ref: 'RFQReply' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RFQ', rfqSchema);
