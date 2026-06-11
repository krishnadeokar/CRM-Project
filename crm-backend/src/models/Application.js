const mongoose = require('mongoose');
const { applicationStatuses } = require('../constants/statuses');

const applicationSchema = new mongoose.Schema({
    leadProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LeadProduct',
        required: true
    },
    status: {
        type: String,
        enum: applicationStatuses,
        default: 'Pending'
    },
    amount: {
        type: Number,
        required: [true, 'Please add an amount']
    },
    leadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lead',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Application', applicationSchema);
