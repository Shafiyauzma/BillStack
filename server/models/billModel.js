import mongoose from "mongoose";

const billSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    category:{
        type: String,
        required: true,
        enum: ['food','travel','house-keeping','event-management','medical','stationary','fuel','goodies','others']
    },
    amountPaid: {
        type: Number,
        required: true
    },
    modeOfTransaction: {
        type: String,
        enum: ['cash','bank transfer', 'card'],
        required: true
    },
    purpose : { 
        type: String, 
        trim: true 
    },
    billDate: {
        type: Date,
        default: Date.now
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['pending','approved','rejected'],
        default:'pending'
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref:'User'
    },
    approvedAt: {
        type: Date
    },
    rejectionReason:{
        type: String
    },
},{ timestamps: true});

const billModel = mongoose.model("bill", billSchema)

export default billModel