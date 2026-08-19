const mongoose = require('mongoose');

/**
 * Atomic counter collection — used to generate sequential IDs (e.g. orderId)
 * without race conditions. `findOneAndUpdate` with $inc + upsert is atomic
 * in MongoDB, so two concurrent callers will always get distinct values.
 */
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // counter name, e.g. "order"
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

/**
 * One-time backfill: if a counter has never been used but the related
 * collection already contains documents (e.g. you ran the app before this
 * counter was added), seed `seq` to the highest existing value so the
 * next ID won't collide. Safe to call on every boot — only writes when
 * the stored seq is behind.
 */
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
