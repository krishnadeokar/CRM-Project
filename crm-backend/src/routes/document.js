const express = require('express');
const router = express.Router();
const {
    uploadDocument,
    getDocumentsByApplication,
    downloadDocument,
    updateDocumentStatus,
    deleteDocument
} = require('../controllers/document');
const { protect, authorize } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload');

// Customer uploads a document (multipart form → GridFS)
router.post('/', protect, authorize('Customer'), upload.single('file'), uploadDocument);

// Get documents for an application
router.get('/application/:applicationId', protect, getDocumentsByApplication);

// Download/stream a document file from GridFS
router.get('/:id/download', protect, downloadDocument);

// Admin/Manager/Agent verifies or rejects a document
router.put('/:id/status', protect, authorize('Admin', 'Manager', 'Agent'), updateDocumentStatus);

// Delete a document
router.delete('/:id', protect, authorize('Customer', 'Admin', 'Manager'), deleteDocument);

module.exports = router;
