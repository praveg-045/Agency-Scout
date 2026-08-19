const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const shopkeeperSchema = new mongoose.Schema(
  {
    shopName:  { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password:  { type: String, required: true, minlength: 6, select: false },
    mobile:    { type: String, required: true, trim: true },
    address:   { type: String, trim: true },
    city:      { type: String, trim: true },
    pincode:   { type: String, trim: true },
    gstin:     { type: String, trim: true, uppercase: true, default: '' },

    // Email verification
    isVerified:    { type: Boolean, default: false },
    otp:           { type: String, select: false },
    otpExpires:    { type: Date,   select: false },
  },
  { timestamps: true }
);

// Hash password before save if modified
shopkeeperSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

shopkeeperSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('Shopkeeper', shopkeeperSchema);
