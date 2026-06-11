const express = require('express');
const router = express.Router();
const {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplicationStatus
} = require('../controllers/application');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
    .post(protect, authorize('Admin', 'Manager', 'Agent'), createApplication)
    .get(protect, getApplications);

router.route('/:id')
    .get(protect, getApplicationById);

router.put('/:id/status', protect, authorize('Admin', 'Manager'), updateApplicationStatus);

module.exports = router;
