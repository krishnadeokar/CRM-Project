const express = require('express');
const router = express.Router();
const {
    createLead,
    getLeads,
    getMyLeads,
    getLeadById,
    updateLead,
    deleteLead,
    assignLead,
    getLeadDetails,
    updateLeadStatus,
    addInterestedProduct
} = require('../controllers/lead');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
    .get(protect, getLeads)
    .post(protect, createLead);

router.get('/my-leads', protect, getMyLeads);

router.route('/:id')
    .get(protect, getLeadById)
    .put(protect, updateLead)
    .delete(protect, authorize('Admin', 'Manager'), deleteLead);

router.put('/:id/assign', protect, authorize('Admin', 'Manager'), assignLead);
router.get('/:id/details', protect, getLeadDetails);
router.put('/:id/status', protect, updateLeadStatus);
router.post('/:id/products', protect, addInterestedProduct);

module.exports = router;
