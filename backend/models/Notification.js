const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient:     { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    recipientType: { type: String, enum: ['company', 'shopkeeper'], required: true, index: true },
    type:          { type: String, enum: ['new_order', 'order_accepted', 'order_declined', 'order_delivered', 'new_rfq', 'rfq_reply', 'price_drop', 'low_stock'], required: true },
    title:         { type: String, required: true },
    message:       { type: String, required: true },
    relatedOrder:  { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    isRead:        { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
