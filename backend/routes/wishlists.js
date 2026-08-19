const router = require('express').Router();
const c = require('../controllers/wishlistController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('shopkeeper'), c.list);
router.post('/:productId/toggle', verifyToken, requireRole('shopkeeper'), c.toggle);

module.exports = router;
