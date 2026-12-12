const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');

router.get('/public', couponController.getPublicCoupons);
router.post('/validate', protect, couponController.validateCoupon);

router.get('/', protect, authorize('admin'), couponController.adminGetCoupons);
router.post('/', protect, authorize('admin'), couponController.createCoupon);
router.put('/:id', protect, authorize('admin'), couponController.updateCoupon);
router.delete('/:id', protect, authorize('admin'), couponController.deleteCoupon);

module.exports = router;
