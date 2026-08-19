const RFQ = require('../models/RFQ');
const RFQReply = require('../models/RFQReply');
const Product = require('../models/Product');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const Shopkeeper = require('../models/Shopkeeper');

exports.create = async (req, res) => {
  try {
    const { companyId, productId, productCategory, productName, quantity, deadline, message } = req.body;
    if (!companyId || !productCategory || !quantity || !deadline) {
      return res.status(400).json({ ok: false, message: 'Company, category, quantity, and deadline are required' });
    }
    const company = await Company.findById(companyId).select('companyName');
    if (!company) return res.status(404).json({ ok: false, message: 'Company not found' });

    let product = null;
    if (productId) {
      product = await Product.findOne({ _id: productId, company: companyId, active: true }).select('name category');
      if (!product) return res.status(400).json({ ok: false, message: 'Selected product does not belong to this company' });
    }

    const rfq = await RFQ.create({
      shopkeeper: req.user.id,
      company: companyId,
      product: product?._id,
      productCategory: product?.category || productCategory,
      productName: product?.name || productName,
      quantity: Number(quantity),
      deadline,
      message,
    });

    const shop = await Shopkeeper.findById(req.user.id).select('shopName');
    await Notification.create({
      recipient: companyId,
      recipientType: 'company',
      type: 'new_rfq',
      title: 'New RFQ received',
      message: `${shop?.shopName || 'A shopkeeper'} needs ${quantity} boxes of ${rfq.productName || rfq.productCategory}.`,
    });
    return res.json({ ok: true, rfq });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.myRfqs = async (req, res) => {
  try {
    const rfqs = await RFQ.find({ shopkeeper: req.user.id })
      .populate('company', 'companyName logo color')
      .sort({ createdAt: -1 })
      .lean();
    const ids = rfqs.map(r => r._id);
    const replies = await RFQReply.find({ rfq: { $in: ids } })
      .populate('company', 'companyName logo color gstin creditDays')
      .sort({ pricePerBox: 1 })
      .lean();
    const byRfq = {};
    replies.forEach(r => (byRfq[String(r.rfq)] = byRfq[String(r.rfq)] || []).push(r));
    return res.json({ ok: true, rfqs: rfqs.map(r => ({ ...r, replies: byRfq[String(r._id)] || [] })) });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.incoming = async (req, res) => {
  try {
    const rfqs = await RFQ.find({ company: req.user.id, status: 'open' })
      .populate('shopkeeper', 'shopName ownerName city pincode mobile')
      .populate('product', 'name category costPrice stock')
      .sort({ createdAt: -1 })
      .lean();
    const replies = await RFQReply.find({ company: req.user.id, rfq: { $in: rfqs.map(r => r._id) } }).lean();
    const replied = new Set(replies.map(r => String(r.rfq)));
    return res.json({ ok: true, rfqs: rfqs.map(r => ({ ...r, alreadyReplied: replied.has(String(r._id)) })) });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.reply = async (req, res) => {
  try {
    const { pricePerBox, etaDays, creditDays, message } = req.body;
    const rfq = await RFQ.findById(req.params.id);
    if (!rfq) return res.status(404).json({ ok: false, message: 'RFQ not found' });
    if (String(rfq.company) !== String(req.user.id)) {
      return res.status(403).json({ ok: false, message: 'This RFQ was not sent to your company' });
    }
    if (rfq.status !== 'open') return res.status(400).json({ ok: false, message: 'RFQ is not open' });
    const reply = await RFQReply.findOneAndUpdate(
      { rfq: rfq._id, company: req.user.id },
      { pricePerBox: Number(pricePerBox), etaDays: Number(etaDays), creditDays: Number(creditDays || 0), message },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const co = await Company.findById(req.user.id).select('companyName');
    await Notification.create({
      recipient: rfq.shopkeeper,
      recipientType: 'shopkeeper',
      type: 'rfq_reply',
      title: 'New quote received',
      message: `${co?.companyName || 'A company'} quoted Rs ${Math.round(reply.pricePerBox)} per box for your RFQ.`,
    });
    return res.json({ ok: true, reply });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.award = async (req, res) => {
  try {
    const reply = await RFQReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ ok: false, message: 'Reply not found' });
    const rfq = await RFQ.findOne({ _id: reply.rfq, shopkeeper: req.user.id });
    if (!rfq) return res.status(404).json({ ok: false, message: 'RFQ not found' });
    rfq.status = 'awarded';
    rfq.awardedReply = reply._id;
    await rfq.save();
    await Notification.create({
      recipient: reply.company,
      recipientType: 'company',
      type: 'rfq_reply',
      title: 'Quote selected',
      message: `Your quote for ${rfq.productCategory} was selected by the shopkeeper.`,
    });
    return res.json({ ok: true, rfq });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};
