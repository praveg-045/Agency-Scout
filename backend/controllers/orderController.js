const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const Shopkeeper = require('../models/Shopkeeper');
const Company = require('../models/Company');

const MIN_BOXES_PER_ORDER = 10; // wholesale minimum order quantity (boxes)

/**
 * POST /api/orders (shopkeeper)
 * Body: { companyId, items: [{ productId, quantity }], note? }
 * Creates order, sends notification to company.
 */
exports.createOrder = async (req, res) => {
  try {
    const { companyId, items, note } = req.body;
    if (!companyId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, message: 'Provide companyId and at least one item' });
    }

    // Load all products in one query
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds }, company: companyId, active: true });
    if (products.length !== items.length) {
      return res.status(400).json({ ok: false, message: 'One or more products are invalid or belong to a different company' });
    }

    const pMap = Object.fromEntries(products.map(p => [String(p._id), p]));
    const orderItems = items.map(i => {
      const p = pMap[i.productId];
      const qty = Math.max(1, Number(i.quantity) || 1); // boxes
      const unitCost = getTierPrice(p, qty);
      const subtotalCost = +(unitCost * qty).toFixed(2);
      const subtotalSelling = +(p.sellingPrice * qty).toFixed(2);
      return {
        product: p._id,
        name: p.name,
        quantity: qty,
        piecesPerBox: p.piecesPerBox || 1,
        costPrice: unitCost,
        sellingPrice: p.sellingPrice,
        subtotalCost,
        subtotalSelling,
        subtotalProfit: +(subtotalSelling - subtotalCost).toFixed(2),
      };
    });

    // ---- Minimum order quantity (boxes) check ----
    const totalBoxes = orderItems.reduce((s, i) => s + i.quantity, 0);
    if (totalBoxes < MIN_BOXES_PER_ORDER) {
      return res.status(400).json({
        ok: false,
        message: `Minimum order is ${MIN_BOXES_PER_ORDER} boxes. You currently have ${totalBoxes}.`,
        minBoxes: MIN_BOXES_PER_ORDER,
        currentBoxes: totalBoxes,
      });
    }

    const totalCost    = +orderItems.reduce((s, i) => s + i.subtotalCost, 0).toFixed(2);
    const totalSelling = +orderItems.reduce((s, i) => s + i.subtotalSelling, 0).toFixed(2);
    const totalProfit  = +(totalSelling - totalCost).toFixed(2);

    const company = await Company.findById(companyId).select('creditDays');
    const creditDays = Number(company?.creditDays || 0);
    const paymentDueDate = creditDays
      ? new Date(Date.now() + creditDays * 24 * 60 * 60 * 1000)
      : undefined;

    const order = await Order.create({
      shopkeeper: req.user.id,
      company: companyId,
      items: orderItems,
      totalCost, totalSelling, totalProfit,
      creditDays,
      paymentDueDate,
      note: note || '',
    });

    // Notification for company
    const shop = await Shopkeeper.findById(req.user.id).select('shopName ownerName');
    await Notification.create({
      recipient: companyId,
      recipientType: 'company',
      type: 'new_order',
      title: 'New order received',
      message: `${shop?.shopName || 'A shopkeeper'} ordered ${orderItems.length} product${orderItems.length > 1 ? 's' : ''} (${order.orderId}).`,
      relatedOrder: order._id,
    });

    return res.json({ ok: true, order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/orders/my (shopkeeper) */
exports.myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ shopkeeper: req.user.id })
      .populate('company', 'companyName logo color gstin creditDays')
      .populate('shopkeeper', 'shopName ownerName email mobile address city pincode gstin')
      .sort({ createdAt: -1 });
    return res.json({ ok: true, orders });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** GET /api/orders/incoming (company) */
exports.incomingOrders = async (req, res) => {
  try {
    const orders = await Order.find({ company: req.user.id })
      .populate('shopkeeper', 'shopName ownerName email city mobile')
      .sort({ createdAt: -1 });
    return res.json({ ok: true, orders });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** PATCH /api/orders/:id/status (company) Body: { status: accepted|declined|delivered } */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'declined', 'delivered'].includes(status)) {
      return res.status(400).json({ ok: false, message: 'Invalid status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ ok: false, message: 'Order not found' });
    if (String(order.company) !== String(req.user.id)) {
      return res.status(403).json({ ok: false, message: 'You can only update your own incoming orders' });
    }
    if (status === 'accepted' && order.status !== 'accepted' && !order.stockDecremented) {
      await decrementStockAndAlert(order);
      order.stockDecremented = true;
    }
    order.status = status;
    await order.save();

    const co = await Company.findById(req.user.id).select('companyName');
    const typeMap = { accepted: 'order_accepted', declined: 'order_declined', delivered: 'order_delivered' };
    const msgMap = {
      accepted:  `${co?.companyName} accepted your order ${order.orderId}. 🎉`,
      declined:  `${co?.companyName} declined your order ${order.orderId}.`,
      delivered: `${co?.companyName} marked ${order.orderId} as delivered.`,
    };
    await Notification.create({
      recipient: order.shopkeeper,
      recipientType: 'shopkeeper',
      type: typeMap[status],
      title: `Order ${status}`,
      message: msgMap[status],
      relatedOrder: order._id,
    });

    return res.json({ ok: true, order });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

function getTierPrice(product, quantity) {
  const tiers = Array.isArray(product.priceTiers)
    ? product.priceTiers.filter(t => Number(t.minQty) <= quantity).sort((a, b) => b.minQty - a.minQty)
    : [];
  return Number(tiers[0]?.pricePerBox ?? product.costPrice);
}

async function decrementStockAndAlert(order) {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    if (product.stock < item.quantity) {
      throw new Error(`${product.name} has only ${product.stock} boxes left`);
    }
    product.stock = Math.max(0, product.stock - item.quantity);
    await product.save();
    if (product.stock <= (product.lowStockThreshold || 0)) {
      await Notification.create({
        recipient: order.company,
        recipientType: 'company',
        type: 'low_stock',
        title: 'Restock soon',
        message: `${product.name} has only ${product.stock} boxes left.`,
      });
    }
  }
}
