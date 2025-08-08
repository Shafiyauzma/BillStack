import userModel from "../models/userModel.js";
import billModel from '../models/billModel.js';
import categoryModel from '../models/categoryModel.js'
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';

//Admin Registration- only once allowed
export const registerAdmin = async (req, res) => {
    try {
        const existingAdmin = await userModel.find({ role: "admin" });
        if(existingAdmin.length){
            return res.status(403).json({
                success:false,
                message:"Admin already Exists.Cannot create more"
            })
        }

        const { name, email, password} = req.body;

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const admin = await userModel.create({
            name,
            email,
            password: hashedPassword,
            role:"admin"
        })
        await admin.save();
        res.status(201).json({
            success: true,
            message:"Admin created successfully",
            admin:{
                id:admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error"
        })
    }
}


//Admin Login
export const adminLogin = async (req,res) => {
    try {
        const { email, password } = req.body;
        const admin = await userModel.findOne({ email, role: "admin" });
        if(!admin){
            return res.status(401).json({
                success: false,
                message: "Admin not Found"
            })
        }
        const isMatch = await bcrypt.compare(password, admin.password);
        if(!isMatch){
            return res.status(401).json({
                success: false,
                message: "Invaild credentials"
            })
        }
        const token = jwt.sign({ id: admin._id, role: 'admin' },  process.env.JWT_SECRET, {
            expiresIn: "1d"
        })
        res.status(200).json({
            success: true,
            message:"Login Successful",
            token,
            user:{
                id: admin._id,
                name: admin.name,
                role: admin.role
            }
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error"
        })
    }
}

// Create User by Admin
export const createUser = async (req, res) =>{
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ 
                success: false, 
                message: "Access denied" 
            });
        }
        const { name, email, password, canAddBills = false } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required"
            });
        }

        const existingUser = await userModel.findOne({ email })
        if(existingUser){
            return res.status(409).json({
                success: false,
                message: "User already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await userModel.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            permissions: { canAddBills },
            createdByAdmin: req.user.id
        })
        // await newUser.save();
        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: { _id: newUser._id, email: newUser.email}
        })
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message:"Server Error"
        })
    }
}

// Toggle User Permission
export const toggleUserPermission = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await userModel.findById(userId);
    if (!user){
        return res.status(404).json({ 
            success: false,
            message: 'User not found' 
        });
    }
    user.permissions.canAddBills = !user.permissions.canAddBills;
    await user.save();
    res.status(200).json({ 
        success: true,
        message: 'User permission updated', 
        canAddBills: user.permissions.canAddBills 
    });
  } catch (error) {
    res.status(500).json({ 
        success: false,
        message: 'Failed to update user permission', 
        error 
    });
  }
};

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
