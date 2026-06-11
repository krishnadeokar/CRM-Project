const mongoose = require('mongoose');
const { leadSources, leadStatuses } = require('../constants/statuses');

const leadSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a lead name'],
        trim: true
    },
    email: {
        type: String,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    source: {
        type: String,
        enum: leadSources,
        default: 'Manual'
    },
    status: {
        type: String,
        enum: leadStatuses,
        default: 'New'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    notes: {
        type: String
    },
    interestedProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],
    convertedToCustomer: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Lead', leadSchema);
