const documentService = require('../services/document/document');

// @desc    Upload a document (to GridFS)
// @route   POST /api/documents
// @access  Private/Customer
const uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a file' });
        }

        const { type, applicationId } = req.body;

        const document = await documentService.uploadDocument({
            file: req.file,   // pass the full multer file object (has .buffer, .originalname, .mimetype)
            type,
            applicationId,
            userId: req.user._id
        });

        console.log('Document uploaded to GridFS:', document._id);

        res.status(201).json(document);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get documents for an application
// @route   GET /api/documents/application/:applicationId
// @access  Private
const getDocumentsByApplication = async (req, res) => {
    try {
        const documents = await documentService.getDocumentsByApplication(req.params.applicationId);
        res.json(documents);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Download/stream a document file from GridFS
// @route   GET /api/documents/:id/download
// @access  Private
const downloadDocument = async (req, res) => {
    try {
        const { stream, contentType, filename } = await documentService.getDocumentFile(req.params.id);

        res.set('Content-Type', contentType);
        res.set('Content-Disposition', `inline; filename="${filename}"`);

        stream.pipe(res);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update document status (Verify/Reject)
// @route   PUT /api/documents/:id/status
// @access  Private/Admin/Manager
const updateDocumentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const document = await documentService.updateDocumentStatus(req.params.id, status);
        res.json(document);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private/Customer/Admin/Manager
const deleteDocument = async (req, res) => {
    try {
        await documentService.deleteDocument(req.params.id, req.user);
        res.json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

module.exports = {
    uploadDocument,
    getDocumentsByApplication,
    downloadDocument,
    updateDocumentStatus,
    deleteDocument
};
