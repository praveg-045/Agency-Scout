 const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

counterSchema.statics.next = async function (name) {
  const doc = await this.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return doc.seq;
};

counterSchema.statics.syncTo = async function (name, currentMax) {
  const existing = await this.findById(name);
  const target = Math.max(0, Number(currentMax) || 0);
  if (!existing || existing.seq < target) {
    await this.findByIdAndUpdate(
      name,
      { $set: { seq: target } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }
};

module.exports = mongoose.model('Counter', counterSchema);