import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import { handleError } from "../helpers/fileResponse.js";

export const verifyAdmin = async (req, res, next) => {
  try {
    // Extracting token from "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;
    if(!authHeader?.startsWith("Bearer ")){
      return handleError(res, "No token provided", 401)
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.id).select("-password");
    if (!user || user.role !== "admin") {
      return handleError(res, "Acess denied! Admins Only", 403)
    }
    
    req.user = user; 
    next();

  } catch (error) {
     return handleError(res, "Invaild Token", 401, error.message)
  }
};
