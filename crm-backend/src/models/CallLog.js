const mongoose = require('mongoose');

const callLogSchema = new mongoose.Schema({
    leadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lead',
        required: true
    },
    agentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    notes: {
        type: String
    },
    followupDate: {
        type: Date,
        default: Date.now
    },
    leadProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LeadProduct'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('CallLog', callLogSchema);
