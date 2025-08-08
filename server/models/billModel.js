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
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    billType: {
        type: String,
        enum: ['full', 'partial'],
        default: 'full'
    },
    modeOfTransaction: {
        type: String,
        enum: ['cash', 'upi', 'bank transfer', 'card', 'other'],
        required: true
    },
    billDate: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedAt: {
        type: Date
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

const billModel = mongoose.model("Bill", billSchema);
export default billModel;
