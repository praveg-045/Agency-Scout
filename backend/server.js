require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');

const app = express();

const allowedOrigin = process.env.NODE_ENV === 'production'
  ? (process.env.FRONTEND_URL || false)
  : true;

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));

app.get('/', (_req, res) => res.json({ ok: true, service: 'AgencyScout API', version: '1.0.0' }));

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/products',      require('./routes/products'));
app.use('/api/orders',        require('./routes/orders'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/profile',       require('./routes/profile'));
app.use('/api/wishlists',     require('./routes/wishlists'));
app.use('/api/rfqs',          require('./routes/rfqs'));

app.use((req, res) => res.status(404).json({ ok: false, message: 'Route not found' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ ok: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(async () => {
  try {
    const Order   = require('./models/Order');
    const Counter = require('./models/Counter');
    const lastOrder = await Order.findOne().sort({ orderId: -1 }).select('orderId');
    if (lastOrder && lastOrder.orderId) {
      const lastSeq = parseInt(lastOrder.orderId.replace(/\D/g, ''), 10);
      if (!isNaN(lastSeq) && lastSeq >= 1000) {
        await Counter.syncTo('order', lastSeq - 1000);
      }
    }
  } catch (err) {
    console.warn('Counter sync skipped:', err.message);
  }
  app.listen(PORT, () => console.log(`AgencyScout API running on http://localhost:${PORT}`));
});