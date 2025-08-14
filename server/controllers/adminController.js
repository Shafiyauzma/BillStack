import userModel from "../models/userModel.js";
import billModel from '../models/billModel.js';
import categoryModel from '../models/categoryModel.js'
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import mongoose from "mongoose";
import crypto from 'crypto';

import { handleError, handleSuccess } from "../helpers/fileResponse.js";

//Admin creation
export const adminCreation = async (req, res) => {
    try {
        const existingAdmin = await userModel.findOne({ role: "admin" });
        if(existingAdmin){
            return handleError(res,"Super admin already exists", 200, existingAdmin)
        }

        //Password Encryption
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD,salt);

        //create new super admin
        const adminUser = await userModel.create({
            name: "Admin",
            email: process.env.ADMIN_EMAIL.toLowerCase(),
            password: hashedPassword,
            role:"admin",
            permissions:{
                canAddBills: true,
                canUpdateBills: true,
                canDeleteBills: true,
                canViewBills: true
            }
        })

        return handleSuccess(res, "Admin created Successfully", 201 , adminUser)

    } catch (error) {
        return handleError(res, "Error creating in admin", 500, error.message)
    }
}

//Admin Login
export const adminLogin = async (req,res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return handleError(res,"Email and password are required", 400)
        }

        //Gets the first created admin
        const admin = await userModel.findOne({ email, role: "admin" }).sort({ createdAt: 1 });
        if(!admin){
            return handleError(res, "Admin not Found",401)
        }

        if(admin.email !== email){
            return handleError(res, "Only the primary admin can login", 403)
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
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        //Storing the token in HTTP-only cookies
        res.cookie("authToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000 
        })

        return handleSuccess(res,"Admin login Successfully", 200,{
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

        //Check for admin
        if (!req.user || req.user.role !== "admin") {
            return handleError(res, 'Access denied. Only admins can create users', 403)
        }

        const { name, email, phoneNumber, role = "user", permissions = {} } = req.body || {};

        //Basic Validations
        if (!name?.trim() || !email?.trim()) {
            return handleError(res,"Name and email are required",400)
        }
        if(!phoneNumber?.trim()){
            return handleError(res, "Phone number is required", 400)
        }
        if(!["user","admin"].includes(role)) {
            return handleError(res, "Invalid role. Allowed: 'user' or 'admin'", 400);
        }

        //Double-Check if admin exists in DB
        const existingAdmin = await userModel.findById(req.user.id);
        if(!existingAdmin || existingAdmin.role !== "admin"){
            return handleError(res, "Invaild admin credentials", 403)
        }

        // Check if email already exists
        const existingUser = await userModel.findOne({ email: email.toLowerCase() })
        if(existingUser){
            return handleError(res,'User already exists',400)
        }

        //Generates a secure 12 chars password
        const systemGeneratedPassword = crypto.randomBytes(9).toString("base64"); 
        
        //Hashing password
        const salt = await bcrypt.genSalt(12)
        const hashedPassword = await bcrypt.hash(systemGeneratedPassword, salt);

        //Validate Permissions
        const validPermissions = {
            canAddBills: permissions.canAddBills || false,
            canUpdateBills: permissions.canUpdateBills || false,
            canDeleteBills: permissions.canDeleteBills || false,
            canViewBills: permissions.canViewBills || false
        }
        
        //create new user
        const newUser = await userModel.create({
            name: name.trim(),
            email: email.toLowerCase(),
            password: hashedPassword,
            phoneNumber: phoneNumber,
            role: "user",
            permissions: validPermissions,
            createdByAdmin: req.user.id
        });

        return handleSuccess(res, "User created successfully",201,{
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            phoneNumber: newUser.phoneNumber,
            role: newUser.role,
            permissions: newUser.permissions,
            generatedPassword: systemGeneratedPassword //shows only once
        })

    } catch (error) {
        console.error(error.message);
        return handleError(res, "Server Error", 500, error.message);
    }
}

// Toggle User Permission
export const toggleUserPermission = async (req, res) => {
    try {
        //Admin Check
        if (!req.user || req.user.role !== 'admin') {
            return handleError(res, 'Access denied. Admins only', 403);
        }

        const { userId } = req.params;
        const { updatedPermissions } = req.body; // an object, ex:{ canAddBills:true,canDeleteBills:false }

        //Validate request body
        if(!updatedPermissions || typeof updatedPermissions !== 'object' || Array.isArray(updatedPermissions) || Object.keys(updatedPermissions).length === 0){
            return handleError(res, "Permissions keys are required", 400)
        }

        //Finding target user
        const user = await userModel.findById(userId);
        if (!user){
            return handleError(res, "User not found",404)
        }

        //Prevent modifying own permissions
        if(user._id.toString() === req.user._id.toString()){
            return handleError(res, "You cannot modify your own permissions",400)
        }

        let isUpdated = false;
        for (const key of Object.keys(updatedPermissions)) {
            if (Object.prototype.hasOwnProperty.call(user.permissions, key)) {
                user.permissions[key] = Boolean(updatedPermissions[key]);
                isUpdated = true;
            } else {
                return handleError(res, `Invalid permission key: ${key}`, 400);
            }
        }

        if (!isUpdated) {
            return handleError(res, "No valid permissions to update", 400);
        }

        //Save the updated permissions
        user.markModified('permissions'); //mongoose detects changes
        await user.save();

        return handleSuccess(res, "User permission updated successfully", 200,{
            userId: user._id,
            permission: user.permissions,
        });

    } catch (error) {
        return handleError(res, "Failed to update user permission", 500, error.message)
    }
};

//Remove users by Admin
export const deleteUser = async (req, res) => {
    try {
        //Only admins can delete
        if(req.user.role !== "admin") {
            return handleError(res, "Access denied. Admins only", 403)
        }

        const userId  = req.params.userId;
        if(!userId){
            return handleError(res,"User ID is required", 400)
        }

        //Validate objectId format
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return handleError(res, "Invalid user ID format", 400);
        }

        //Prevent admin from deleting themselves
        if (req.user._id.toString() === userId) {
            return handleError(res, "Admins cannot delete themselves.", 400);
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return handleError(res, "User not found", 404);
        }

        //check for if already deleted
        if(user.isDeleted){
            return handleError(res, "User is already deleted", 400)
        }

        // Soft delete just mark as deleted
        await userModel.findByIdAndUpdate(userId, { isDeleted: true });

        // user.isDeleted = true;
        // await user.save();
        // await userModel.findByIdAndDelete(userId); -delets from db
        return handleSuccess(res, "User deleted successfully", 200)

    } catch (error) {
        return handleError(res, "Failed to delete user", 500, error.message); 
    }
}

// Update User by Admin
export const updateUserByAdmin = async (req,res) => {
    try {
        //Admin check
        if(req.user.role !== 'admin'){
            return handleError(res, "Access denied. Admins only.",403)
        }

        const { userId } = req.params;
        const { name, email, phoneNumber, role } = req.body;

        //Check if email already exists 
        if(email){
            const existingUser = await userModel.findOne({ email, _id: { $ne: userId } });
            if (existingUser) {
                return handleError(res, "Email already in use by another account", 400);
            }
        }
        //Find and update user
        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { name, email, phoneNumber, role },
            { new: true, runValidators: true}
        );
        if(!updatedUser){
            return handleError(res, "User not found", 404)
        }

        return handleSuccess(res, "User updated Successfully", 200, updatedUser)

    } catch (error) {
        return handleError(res, "Internal server error", 404)
    }
}


//Admin can see all users
export const getAllUsers = async (req, res) => {
    try {
        //Admin check
        if(req.user?.role !== 'admin'){
            return handleError(res, "Access denied. Admins only.",403)
        }
        //Fetching all users otherthan password field
        const users = await userModel.find().select("-password");

        return handleSuccess(res, "Users fetched successfully", 200, users)

    } catch (error) {
        return handleError(res, "Internal server error", 500, error.message)
    }
}

//Admin can see specific user
export const getUserByAdmin = async (req,res) => {
    try {
        if(req.user.role !== 'admin'){
            return handleError(res, "Access denied. Admins only.",403)
        }

        const { userId } = req.params;
        const user = await userModel.findById(userId).select("-password");

        if(!user) {
            return handleError(res, "User not found", 404)
        }

        return handleSuccess(res, "User fetched successfully", 200, user)
        
    } catch (error) {
        return handleError(res, "Server Error",500)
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

