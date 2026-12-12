const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

router.get('/', optionalAuth, productController.getProducts);
router.get('/filters', productController.getProductFilters);
router.get('/check-pincode/:pincode', productController.checkPincode);
router.get('/:slug', optionalAuth, productController.getProductBySlug);

router.post('/', protect, authorize('admin'), productController.createProduct);
router.put('/:id', protect, authorize('admin'), productController.updateProduct);
router.delete('/:id', protect, authorize('admin'), productController.deleteProduct);

module.exports = router;
