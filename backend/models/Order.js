const mongoose = require('mongoose');
const Counter = require('./Counter');

const orderItemSchema = new mongoose.Schema(
  {
    product:         { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name:            { type: String, required: true },
    quantity:        { type: Number, required: true, min: 1 },
    piecesPerBox:    { type: Number, default: 1 },
    costPrice:       { type: Number, required: true },
    sellingPrice:    { type: Number, required: true },
    subtotalCost:    { type: Number, required: true },
    subtotalSelling: { type: Number, required: true },
    subtotalProfit:  { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId:          { type: String, unique: true },
    invoiceNumber:    { type: String, unique: true, sparse: true },
    shopkeeper:       { type: mongoose.Schema.Types.ObjectId, ref: 'Shopkeeper', required: true, index: true },
    company:          { type: mongoose.Schema.Types.ObjectId, ref: 'Company',    required: true, index: true },
    items:            { type: [orderItemSchema], required: true, validate: v => v.length >= 1 },
    totalCost:        { type: Number, required: true },
    totalSelling:     { type: Number, required: true },
    totalProfit:      { type: Number, required: true },
    status:           { type: String, enum: ['pending', 'accepted', 'declined', 'delivered'], default: 'pending' },
    creditDays:       { type: Number, enum: [0, 7, 15, 30], default: 0 },
    paymentDueDate:   { type: Date },
    stockDecremented: { type: Boolean, default: false },
    note:             { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.pre('validate', async function (next) {
  try {
    if (!this.orderId) {
      const seq = await Counter.next('order');
      this.orderId = `AS-${String(1000 + seq).padStart(4, '0')}`;
    }
    if (this.status === 'delivered' && !this.invoiceNumber) {
      this.invoiceNumber = `INV-${new Date().getFullYear()}-${this.orderId.replace(/\D/g, '')}`;
    }
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('Order', orderSchema);