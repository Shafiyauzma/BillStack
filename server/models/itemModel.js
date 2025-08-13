import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    itemName: {
        type: String,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    status: {
        type: Number,
        enum: [0,1],
        default: 1
    },
    updatedAt: Date
}, { timestamps: true });

const ItemModel = mongoose.model("Item", itemSchema);
export default ItemModel;