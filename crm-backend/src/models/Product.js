const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a product name'],
        trim: true
    },
    description: {
        type: String
    },
    price: {
        type: Number
    },
    location: {
        type: String
    },
    thumbnail: {
        type: String
    },
    images: [{
        type: String
    }],
    address: {
        type: String
    },
    properties: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    },
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
