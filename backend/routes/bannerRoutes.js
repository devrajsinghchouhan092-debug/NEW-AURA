const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

router.get('/', optionalAuth, bannerController.getBanners);
router.post('/', protect, authorize('admin'), bannerController.createBanner);
router.put('/:id', protect, authorize('admin'), bannerController.updateBanner);
router.delete('/:id', protect, authorize('admin'), bannerController.deleteBanner);

module.exports = router;
