const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullname:{
        type: String,
        required: true,
        trim: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    role:{
        type: String,
        enum: ['Member', 'Admin'],
        default: 'Member'
    },
    password:{
        type: String,
        trim: true
    },
    otp:{
        type: String,
        trim: true,
        default: () => {
            return Math.round(Math.random() * 1e6)
            .toString()
            .padStart(6, "0");
        },
    },
    otpExpire: {
        type: Number,
        default: () => {
            return Date.now() +  (10 * 60 * 1000)
        }
    },
    profilePicture: {
        secureUrl: {
            type: String,
            trim: true
        },
        publicId: {
            type: String,
            trim: true
        },
    },
    isVerified:{
        type: Boolean,
        default: false,
    },
    bankName: {
        type: String,
        trim: true
    },
    accountNumber: {
        type: String,
        unique: true,
        trim: true,
        sparse: true
    },
    username: {
        type: String,
        default: function(){
            return `${
                this.fullname.slice(0, 4).trim() + Math.round(Math.random() * 1e3)
                .toString()
                .padStart(3, "0")
            }`
        }
    }
}, {timeStamp: true});

const userModel = mongoose.model('userInfo', userSchema)

module.exports = userModel