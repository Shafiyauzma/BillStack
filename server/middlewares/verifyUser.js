import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

export const verifyUser = async (req, res, next) => {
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

    if (!user || user.role !== "user") {
      return res.status(403).json({ 
        success: false,
        message: "Access denied! Users only" 
      });
    }

    req.user = user;
    next();

  } catch (error) {
    res.status(401).json({ 
      success: false,
      message: "Invalid token", 
      error: error.message 
    });
  }
};
