import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: { 
        type: String, 
        enum:['create','update','delete','login','logout','other'],
        required: true 
    }, 
    resourceType: { // Type of resource affected (ex:'Bill','User')
        type: String,
        required: true
    },
    resourceId: { // Id of the resource document affected
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    performedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    details: { 
        type: Object,
        default: {} 
    }, 
}, { timestamps: true });

export default mongoose.model("AuditLog", auditLogSchema);
