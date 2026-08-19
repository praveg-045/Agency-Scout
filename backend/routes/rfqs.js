const router = require('express').Router();
const c = require('../controllers/rfqController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('shopkeeper'), c.create);
router.get('/my', verifyToken, requireRole('shopkeeper'), c.myRfqs);
router.get('/incoming', verifyToken, requireRole('company'), c.incoming);
router.post('/:id/replies', verifyToken, requireRole('company'), c.reply);
router.patch('/replies/:replyId/award', verifyToken, requireRole('shopkeeper'), c.award);

module.exports = router;
