import userModel from "../models/userModel.js";
import billModel from '../models/billModel.js';
import categoryModel from '../models/categoryModel.js'
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import mongoose from "mongoose";
import crypto from 'crypto';
import { handleError, handleSuccess } from "../helpers/fileResponse.js";

//Admin creation
export const superAdmin = async (req, res) => {
    try {
        const existingAdmin = await userModel.findOne({ role: "admin" });
        if(existingAdmin){
            return handleError(res, "Super admin already exists",200, existingAdmin)
        }

        //Password Encryption
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash("SuperAdmin@123",salt);

        //create new super admin
        const superAdmin = await userModel.create({
            name: "Admin",
            email: "admin@example.com",
            password: hashedPassword,
            role:"admin",
            permissions:{
                canAddBills: true,
                canUpdateBills: true,
                canDeleteBills: true,
                canViewBills: true
            }
        })

        return handleSuccess(res, "Super admin created Successfully", 201 , superAdmin)

    } catch (error) {
        return handleError(res, "Error creating super admin", 500, error.message)
    }
}

//Admin Login
export const adminLogin = async (req,res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return handleError(res,"Email and password are required", 400)
        }

        const admin = await userModel.findOne({ email, role: "admin" });
        if(!admin){
            return handleError(res, "Admin not Found",401)
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if(!isMatch){
            return handleError(res,"Invaild credentials",401)
        }

        //Generate jwt token
        const token = jwt.sign(
            { 
                id: admin._id, 
                role: admin.role, 
                permissions: admin.permissions || {}  
            },  
            process.env.JWT_SECRET, 
            { expiresIn: "1d" }
        );

        return handleSuccess(res,"Admin login Successfully",200,{
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                permissions: admin.permissions || {}
            }
        });

    } catch (error) {
        return handleError(res, "Server Error", 500 , error.message)
    }
}

// Create User by Admin
export const createUser = async (req, res) =>{
    try {
        const body = req.body || {};

        if (req.user.role !== "admin") {
            return handleError(res, 'Access denied', 403)
        }
        const { name, email, permissions = {} } = body;

        if (!name || !email) {
            return handleError(res,"Name and email are required",400)
        }

        const existingUser = await userModel.findOne({ email })
        if(existingUser){
            return handleError(res,'User already exists',400)
        }

        const systemGeneratedPassword = crypto.randomBytes(9).toString("base64"); 
        
        //Hashing password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(systemGeneratedPassword, salt);

        const newUser = await userModel.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            permissions: { 
                canAddBills: permissions.canAddBills || false,
                canUpdateBills: permissions.canUpdateBills || false,
                canDeleteBills: permissions.canDeleteBills || false,
                canViewBills: permissions.canViewBills || false
            },
            createdByAdmin: req.user.id
        });

        return handleSuccess(res, "User created successfully",201,{
            _id: newUser._id,
            email: newUser.email,
            role: newUser.role,
            permissions: newUser.permissions,
            generatedPassword: systemGeneratedPassword
        })

    } catch (error) {
        console.error(error.message);
        return handleError(res, "Server Error", 500, error.message);
    }
}

// Toggle User Permission
export const toggleUserPermission = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return handleError(res, 'Access denied. Admins only', 403);
        }
        const { userId } = req.params;
        const updatedPermissions = req.body.permissions; // an object, ex:{ canAddBills:true,canDeleteBills:false }

        if(!updatedPermissions || typeof updatedPermissions !== 'object' || Array.isArray(updatedPermissions)){
            return handleError(res, "Permission key is required", 400)
        }

        const user = await userModel.findById(userId);
        if (!user){
            return handleError(res, "User not found",404)
        }

        // Validate permission keys and update only valid keys
        for (const key of Object.keys(updatedPermissions)) {
        if (Object.prototype.hasOwnProperty.call(user.permissions, key)) {
            user.permissions[key] = Boolean(updatedPermissions[key]); 
        } else {
            return handleError(res, `Invalid permission key: ${key}`, 400);
        }
        }
        
        user.markModified('permissions'); //mongoose detects changes
        await user.save();

        return handleSuccess(res, "User permission updated", 200,{
            userId: user._id,
            permission: user.permissions,
        })
    } catch (error) {
        return handleError(res, "Failed to update user permission", 500, error.message)
    }
};

//Remove users by Admin
export const deleteUser = async (req, res) => {
    try {
        if(req.user.role !== "admin") {
            return handleError(res, "Access denied. Admins only", 403)
        }
        const userId  = req.params.userId;
        if(!userId){
            return handleError(res,"User ID is required", 400)
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return handleError(res, "Invalid user ID format", 400);
        }

        if (req.user._id.toString() === userId) {
            return handleError(res, "Admins cannot delete themselves.", 400);
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return handleError(res, "User not found", 404);
        }

        await userModel.findByIdAndDelete(userId);
        return handleSuccess(res, "User deleted successfully", 200)

    } catch (error) {
        return handleError(res, "Failed to delete user", 500, error.message); 
    }
}




//Admin can see all users
export const getAllUsers = async (req, res) => {
    try {
        if(req.user.role !== 'admin'){
            return res.status(403).json({
                success: false,
                message: "Access denied"
            })
        }
        const users = await userModel.find().select("-password");
        res.status(200).json(users)
    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}

// Admin can Track User Bills - specific user
export const getBills = async (req,res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required in the URL",
            });
        }

        const bills = await billModel.find({ userId }).populate("categoryId","categoryname").sort({ billDate: -1 })
        res.status(200).json({
            success: true,
            count: bills.length,
            bills,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}

// View All Bills
export const getAllBills = async (req, res) => {
  try {
    const bills = await billModel.find()
      .populate('userId', 'name email')
      .populate('categoryId', 'categoryname')
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .sort({ billDate: -1});

    res.status(200).json({
      success: true,
      count: bills.length,
      bills,
    });

  } catch (error) {
    res.status(500).json({
        success: false,
        message: "Error fetching all bills",
        error: error.message,
    });
  }
};


// Admin Add Bill
export const addBill = async (req,res) => {
    try {
        const { categoryId, reason, billType, modeOfTransaction, billDate } = req.body;
        const imageUrl = req.file?.path;

        if(!imageUrl){
            return res.status(400).json({
                success: false,
                message: "Receipe file is Required"
            })
        }
        const bill = await billModel.create({
           categoryId,
           reason,
           billType,
           modeOfTransaction,
           billDate,
           imageUrl,
           createdBy: req.user.id
        })
        res.status(201).json({ 
            success: true,
            message: "Bill added", 
            bill 
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}

// Admin can Edit Bill
export const editBill = async (req,res) => {
    try {
        const { id } = req.params;
        const updateData = {
            ...req.body,
        }
        if(req.file?.path){
            updateData.imageUrl = req.file.path
        }
        const updated = await billModel.findByIdAndUpdate(id, updateData, { new:true})
        res.status(200).json({
            success: true,
            message: "Bill updated",
            updated
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}

// Admin can delete Bill 
export const deleteBill = async (req, res) => {
    try {
        const { id } = req.params;
        const bill = await billModel.findByIdAndDelete(id);
        if(!bill){
            return res.status(404).json({
                success: false,
                message: "Bill not found"
            })
        }
        res.status(200).json({
            success: true,
            message: "Bill deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}

// Get predefined categories
export const getCategories = async (req, res) => {
    try {
        const categories = await categoryModel.find();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({
            success: false,
            message:"Server Error",
            error:error.message
        })
    }
}
