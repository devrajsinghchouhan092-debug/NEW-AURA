const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/dashboard', adminController.getDashboardStats);
router.get('/customers', adminController.getCustomers);
router.get('/customers/:id', adminController.getCustomerDetails);
router.put('/customers/:id/toggle-status', adminController.toggleCustomerStatus);
router.get('/inventory', adminController.getInventory);
router.put('/inventory/:id', adminController.updateProductStock);

module.exports = router;
