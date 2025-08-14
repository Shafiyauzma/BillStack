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
    phoneNumber: {
        type: String,
        required:true,
        unique:true,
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
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })


//Automatically filter out the deleted users in all find queries
function excludeDeleted(next) {
    this.where({ isDeleted: false });
    next();
}
//Applying it to all find queries
userSchema.pre(/^find/, excludeDeleted)

const userModel = mongoose.model("User",userSchema)

export default userModel