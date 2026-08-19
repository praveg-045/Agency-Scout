const mongoose = require('mongoose');

const rfqReplySchema = new mongoose.Schema(
  {
    rfq: { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ', required: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    pricePerBox: { type: Number, required: true, min: 0 },
    etaDays: { type: Number, required: true, min: 0 },
    creditDays: { type: Number, enum: [0, 7, 15, 30], default: 0 },
    message: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

rfqReplySchema.index({ rfq: 1, company: 1 }, { unique: true });

module.exports = mongoose.model('RFQReply', rfqReplySchema);
