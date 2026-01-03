const mongoose = require(mongoose);

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: [ 'admin', 'crm-manager', 'team member' ],
        default: 'team member'
    },
    assignedCustomers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer'
    }],
    date: {
        type: Date,
        default: Date.now()
    }
});

module.exports = mongoose.model('User', UserSchema);