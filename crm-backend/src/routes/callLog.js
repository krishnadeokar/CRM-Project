const express = require('express');
const router = express.Router();
const { createCallLog, getCallLogsByLead, getCallLogsByLeadProduct, updateCallLog } = require('../controllers/callLog');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, createCallLog);
router.get('/lead/:leadId', protect, getCallLogsByLead);
router.get('/lead-product/:leadProductId', protect, getCallLogsByLeadProduct);
router.put('/:id', protect, updateCallLog);

module.exports = router;
