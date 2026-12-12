const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/product/:productId', protect, reviewController.createReview);

router.get('/admin/all', protect, authorize('admin'), reviewController.adminGetReviews);
router.put('/admin/:id', protect, authorize('admin'), reviewController.adminUpdateReview);
router.delete('/admin/:id', protect, authorize('admin'), reviewController.adminDeleteReview);

module.exports = router;
