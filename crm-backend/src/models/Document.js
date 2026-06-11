const mongoose = require('mongoose');
const { documentTypes, documentStatuses } = require('../constants/statuses');

const documentSchema = new mongoose.Schema({
    url: {
        type: String,
        required: [true, 'Please add a document URL']
    },
    originalName: {
        type: String
    },
    type: {
        type: String,
        enum: documentTypes,
        required: [true, 'Please add a document type']
    },
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: documentStatuses,
        default: 'Pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Document', documentSchema);
