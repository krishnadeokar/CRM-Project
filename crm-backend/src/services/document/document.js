const { Readable } = require('stream');
const mongoose = require('mongoose');
const Document = require('../../models/Document');
const { getBucket } = require('../../config/gridfs');

/**
 * Upload a document to GridFS and create a DB record
 * @param {Object} docData - { file, type, applicationId, userId }
 * @returns {Object} Created document
 */
const uploadDocument = async ({ file, type, applicationId, userId }) => {
    const bucket = getBucket();

    // Create a readable stream from the file buffer
    const readableStream = new Readable();
    readableStream.push(file.buffer);
    readableStream.push(null);

    // Upload to GridFS
    const uploadStream = bucket.openUploadStream(file.originalname, {
        contentType: file.mimetype,
        metadata: {
            applicationId,
            userId,
            type
        }
    });

    await new Promise((resolve, reject) => {
        readableStream.pipe(uploadStream)
            .on('finish', resolve)
            .on('error', reject);
    });

    // Store the GridFS file ID as the URL reference
    const gridfsFileId = uploadStream.id;

    return await Document.create({
        url: `gridfs://${gridfsFileId}`,
        originalName: file.originalname,
        type,
        applicationId,
        userId
    });
};

/**
 * Get all documents for a specific application
 * @param {string} applicationId
 * @returns {Array} List of documents
 */
const getDocumentsByApplication = async (applicationId) => {
    return await Document.find({ applicationId })
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
};

/**
 * Stream a file from GridFS by its Document ID
 * @param {string} documentId - Document model ID
 * @returns {Object} { stream, contentType, filename }
 */
const getDocumentFile = async (documentId) => {
    const document = await Document.findById(documentId);
    if (!document) {
        const error = new Error('Document not found');
        error.statusCode = 404;
        throw error;
    }

    const bucket = getBucket();

    // Extract GridFS file ID from url: "gridfs://<objectId>"
    let fileId;
    if (document.url.startsWith('gridfs://')) {
        fileId = new mongoose.Types.ObjectId(document.url.replace('gridfs://', ''));
    } else {
        // Legacy local-file document — not in GridFS
        const error = new Error('Document is stored locally, not in GridFS');
        error.statusCode = 400;
        throw error;
    }

    // Get file metadata from GridFS
    const files = await bucket.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
        const error = new Error('File not found in GridFS');
        error.statusCode = 404;
        throw error;
    }

    const gridFile = files[0];
    const downloadStream = bucket.openDownloadStream(fileId);

    return {
        stream: downloadStream,
        contentType: gridFile.contentType || 'application/octet-stream',
        filename: gridFile.filename || document.originalName || 'document'
    };
};

/**
 * Update document status (Verify or Reject)
 * @param {string} id
 * @param {string} status
 * @returns {Object} Updated document
 */
const updateDocumentStatus = async (id, status) => {
    const document = await Document.findById(id);

    if (!document) {
        const error = new Error('Document not found');
        error.statusCode = 404;
        throw error;
    }

    document.status = status;
    await document.save();

    return document;
};

/**
 * Delete a document by ID (also removes from GridFS)
 * @param {string} id
 * @param {Object} user - User requesting deletion
 * @returns {Object} Deleted document
 */
const deleteDocument = async (id, user) => {
    const document = await Document.findById(id);

    if (!document) {
        const error = new Error('Document not found');
        error.statusCode = 404;
        throw error;
    }

    // Check ownership
    if (user.role === 'Customer' && document.userId.toString() !== user._id.toString()) {
        const error = new Error('Not authorized to delete this document');
        error.statusCode = 403;
        throw error;
    }

    // Delete from GridFS if stored there
    if (document.url.startsWith('gridfs://')) {
        try {
            const bucket = getBucket();
            const fileId = new mongoose.Types.ObjectId(document.url.replace('gridfs://', ''));
            await bucket.delete(fileId);
        } catch (err) {
            console.error('Failed to delete file from GridFS:', err.message);
        }
    } else {
        // Legacy: try deleting from local disk
        try {
            const fs = require('fs');
            const path = require('path');
            const filePath = path.join(__dirname, '..', '..', document.url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (err) {
            console.error('Failed to delete file:', err);
        }
    }

    await Document.findByIdAndDelete(id);
    return document;
};

module.exports = {
    uploadDocument,
    getDocumentsByApplication,
    getDocumentFile,
    updateDocumentStatus,
    deleteDocument
};
