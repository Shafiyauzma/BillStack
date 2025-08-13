import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
    },
    permissions: {
        type: Object,
        default: {
            canAddBills: true,
            canUpdateBills: true,
            canDeleteBills: true,
            canViewBills: true
        }
    },
    role: { 
        type: String, 
        enum: ['admin', 'user'], 
        default: 'user' 
    },
    createdByAdmin: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'User',
       default: null
    },
    resetPasswordToken: { 
        type: String, 
        default: null 
    },
    resetPasswordExpires: { 
        type: Date, 
        default: null 
    }

}, { timestamps: true })

const userModel = mongoose.model("User",userSchema)

export default userModel