const express = require('express');
const router = express.Router();
const { getLeadProductList, getLeadProductDetail, updateLeadProductStatus } = require('../controllers/leadProduct');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getLeadProductList);
router.put('/:id/status', protect, updateLeadProductStatus);
router.get('/:id', protect, getLeadProductDetail);

module.exports = router;
