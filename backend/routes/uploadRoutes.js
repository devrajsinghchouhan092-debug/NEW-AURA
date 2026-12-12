const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { upload } = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/library', uploadController.getMediaLibrary);
router.post('/single', upload.single('image'), uploadController.uploadSingle);
router.post('/multiple', upload.array('images', 8), uploadController.uploadMultiple);
router.delete('/library/:id', uploadController.deleteMediaAsset);

module.exports = router;
