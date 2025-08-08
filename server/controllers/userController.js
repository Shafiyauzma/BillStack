import userModel from "../models/userModel.js";
import billModel from "../models/billModel.js";
import categoryModel from "../models/categoryModel.js";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'


//User Registration
export const registerUser = async (req,res) =>{
    try {
        const { name, email, password, createdByAdmin } = req.body;

        if(!name || !email || !password) {
            return res.json({
                success: false,
                message: "missing Details! Please Fill all the Fields"
            })
        }

        const existingUser = await userModel.findOne({ email });
        if(existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already Exists with this email"
            })
        }

        //password encryption
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword,
            createdByAdmin: createdByAdmin || null,
        });

        await newUser.save();
        res.status(201).json({
            success: true,
            message: "User Registered Successfully",
            user: newUser
        })
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error"
        })
    }
}

// Login User
export const loginUser = async (req,res) => {
   try {
    const { email, password } = req.body;
    
    const user = await userModel.findOne({ email });
    if(!user){
        return res.status(404).json({
            success: false,
            message: "User not Found"
        })
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
        return res.json(401).json({
            success: false,
            message: "Invalid credentials"
        })
    }

    const token = jwt.sign({ userId: user._id, role: user.role}, process.env.JWT_SECRET, {
        expiresIn: "1d"
    })

    res.status(200).json({
        success: true,
        message: "Login Successfull",
        token,
        user
    })

   } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error
        })  
   }
}

// user can add bills
export const addBill = async (req, res) => {
    try {
        const { categoryId, reason, billType, modeOfTransaction, billDate} = req.body;
        const imageUrl = req.file?.path;

        if(!imageUrl){
            return res.status(400).json({
                success: false,
                message: "Receipt file is required"
            })
        }
        const bill = await billModel.create({
            categoryId,
            reason,
            billType,
            modeOfTransaction,
            billDate,
            imageUrl,
            createdBy: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: "Bill added successfully",
            bill,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });

    }
}

// Edit Bill
export const editBill = async (req, res) => {
    try {
        const { id } = req.params;
        const bill = await billModel.findById(id);

        if (!bill || bill.createdBy.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "You are not authorized to edit this bill",
        });
        }

        const updates = {
            ...req.body,
            imageUrl: req.file?.path || bill.imageUrl,
         };

        const updatedBill = await billModel.findByIdAndUpdate(id, updates, { new: true });

        res.status(200).json({
            success: true,
            message: "Bill updated successfully",
            bill: updatedBill,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating bill",
            error: error.message,
        });
    }
};


// Get Bills Uploaded by Logged-in User
export const getMyBills = async (req, res) => {
    try {

        const bills = await billModel.find({ createdBy: req.user.id }).populate("categoryId");

        res.status(200).json({
            success: true,
            bills,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch bills",
            error: error.message,
        });
    }
};

// Delete Bill
export const deleteBill = async (req, res) =>{
    try {
        const billId = req.params.id;

        const bill = await billModel.findById(billId);
        if (!bill) {
            return res.status(404).json({ 
                success: false, 
                message: "Bill not found" 
            });
        }
        // only delete his bills
        if (bill.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ 
                success: false, 
                message: "Unauthorized to delete this bill" 
            });
        }
        await billModel.findByIdAndDelete(billId);

        res.status(200).json({ 
            success: true, 
            message: "Bill deleted successfully" 
        });
    
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Error deleting bill", 
            error: error.message 
        });
    }
}


//To get user profile
export const getUserProfile = async (req,res) => {
    try {
        const user = await userModel.findById(req.user.userId).select("-password")
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        res.status(200).json({
            success: true,
            message: "User profile fetched successfully",
            data: user
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        })
    }
}
