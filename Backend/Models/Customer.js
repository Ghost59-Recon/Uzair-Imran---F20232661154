const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    company: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: [ 'New', 'Contacted', 'In-progress', 'Closed'],
        default: 'New'
    },
    assignedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    notes: {
        type: String
    },
    data: {
        type: Date,
        default: Date.now()
    }
});

module.exports = mongoose.model('Customer', CustomerSchema);