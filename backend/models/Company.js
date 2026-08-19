const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, unique: true },
    ownerName:   { type: String, required: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password:    { type: String, required: true, minlength: 6, select: false },
    mobile:      { type: String, required: true, trim: true },
    address:     { type: String, trim: true },

    // Display
    logo:  { type: String, default: 'AS' },      // one or two-letter badge
    color: { type: String, default: '#6366f1' }, // hex color for logo background
    rating:{ type: Number, default: 4.0, min: 0, max: 5 },
    tag:   { type: String, default: 'Verified supplier' },
    gstin: { type: String, trim: true, uppercase: true, default: '' },
    creditDays: { type: Number, enum: [0, 7, 15, 30], default: 0 },
    serviceablePincodes: [{ type: String, trim: true }],
    etaDaysByZone: { type: Map, of: Number, default: {} },

    // Verification
    isVerified: { type: Boolean, default: false },
    otp:        { type: String, select: false },
    otpExpires: { type: Date,   select: false },
  },
  { timestamps: true }
);

companySchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

companySchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('Company', companySchema);
