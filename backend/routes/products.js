const router = require('express').Router();
const c = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Public browsing
router.get('/',            c.listProducts);
router.get('/categories',  c.listCategories);
router.get('/best-deals',  c.bestDeals);
router.get('/companies',   c.listCompanies);

// Company-only
router.get('/mine',    verifyToken, requireRole('company'), c.myProducts);
router.post('/',       verifyToken, requireRole('company'), c.createProduct);
router.patch('/:id',   verifyToken, requireRole('company'), c.updateProduct);
router.delete('/:id',  verifyToken, requireRole('company'), c.deleteProduct);

module.exports = router;
