const router = require('express').Router();
const c = require('../controllers/profileController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/me',              c.me);
router.patch('/me',             c.update);
router.post('/change-password', c.changePassword);

module.exports = router;
