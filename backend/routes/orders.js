const router = require('express').Router();
const c = require('../controllers/orderController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/',             verifyToken, requireRole('shopkeeper'), c.createOrder);
router.get('/my',            verifyToken, requireRole('shopkeeper'), c.myOrders);
router.get('/incoming',      verifyToken, requireRole('company'),    c.incomingOrders);
router.patch('/:id/status',  verifyToken, requireRole('company'),    c.updateOrderStatus);

module.exports = router;
