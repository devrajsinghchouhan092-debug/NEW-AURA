const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletterController');
const { protect, authorize } = require('../middleware/auth');

router.post('/subscribe', newsletterController.subscribe);
router.get('/admin/all', protect, authorize('admin'), newsletterController.adminGetSubscribers);
router.delete('/admin/:id', protect, authorize('admin'), newsletterController.adminDeleteSubscriber);

module.exports = router;
