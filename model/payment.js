const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: "userInfo",
        require: true
    },
    groupId: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: "groupInfo",
        require: true
    },
    amonunt: {
        type: Number,
        require: true
    },
    reference: {
        type: String,
        require: true
    },
    groupName: {
        type: String,
        require: true
    },
    status: {
        type: String,
        enum: ['processing', 'success', 'failed', 'abandoned'],
        default: 'processing'
    },
},{timestamps: true})

// create payment model
const paymentModel = mongoose.model('payments', paymentSchema);

module.exports = paymentModel;