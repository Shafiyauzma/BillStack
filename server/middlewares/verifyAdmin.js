import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

export const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: "No token provided" 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.id);

    if (!user || user.role !== "admin") {
      return res.status(401).json({ 
        success: false,
        message: "Access denied! Admins Only" 
      });
    }
    
    req.user = user; 
    next();

  } catch (error) {
    res.status(401).json({ 
        success: false,
        message: "Invalid Token", 
        error: error.message 
    });
  }
};
