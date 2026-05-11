const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    groupName:{
        type: String,
        required: true,
        trim: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"userInfo",
        required: true
    },
    members: [{
        type: mongoose.SchemaTypes.ObjectId,
        ref: "userInfo"
    }],
    contributionAmount:{
        type: String,
        required: true,
        trim: true
    },
    contributionFreq: {
        type: String,
        enum:["daily", "weekly", "monthly"],
        required: true,
        trim: true
    },
    payoutFreq:{
        type: String,
        enum:["daily", "weekly", "monthly"],
        trim: true
    },
    describeGroup:{
        type: String,
        required: true,
        trim: true
    },
    totalMembers:{
        type: String,
        trim: true,
    },
    

}, {timeStamp: true});

const groupModel = mongoose.model('groupInfo', groupSchema)

module.exports = groupModel;