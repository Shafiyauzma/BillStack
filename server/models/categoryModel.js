import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    categoryname: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }

})

const categoryModel = mongoose.model("Category", categorySchema)

export default categoryModel