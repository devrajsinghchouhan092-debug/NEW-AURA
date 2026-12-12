const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, orderController.createOrder);
router.get('/my', protect, orderController.getMyOrders);
router.get('/my/:id', protect, orderController.getMyOrderById);
router.put('/my/:id/cancel', protect, orderController.cancelMyOrder);

router.get('/admin/all', protect, authorize('admin'), orderController.adminGetOrders);
router.get('/admin/:id', protect, authorize('admin'), orderController.adminGetOrderById);
router.put('/admin/:id/status', protect, authorize('admin'), orderController.adminUpdateOrderStatus);

module.exports = router;
