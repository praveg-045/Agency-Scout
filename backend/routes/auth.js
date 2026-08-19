const router = require('express').Router();
const c = require('../controllers/authController');

// Shopkeeper
router.post('/shopkeeper/register',   c.registerShopkeeper);
router.post('/shopkeeper/verify-otp', c.verifyShopkeeperOtp);
router.post('/shopkeeper/resend-otp', c.resendShopkeeperOtp);
router.post('/shopkeeper/login',      c.loginShopkeeper);

// Company
router.post('/company/register',      c.registerCompany);
router.post('/company/verify-otp',    c.verifyCompanyOtp);
router.post('/company/resend-otp',    c.resendCompanyOtp);
router.post('/company/login',         c.loginCompany);

module.exports = router;
