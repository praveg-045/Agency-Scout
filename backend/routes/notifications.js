const router = require('express').Router();
const c = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/',            c.list);
router.patch('/read-all',  c.markAllRead);
router.patch('/:id/read',  c.markRead);

module.exports = router;
