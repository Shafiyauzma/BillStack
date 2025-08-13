import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import { handleError } from "../helpers/fileResponse.js";

export const verifyAdmin = async (req, res, next) => {
  try {

    //Getting jwt token from cookie
    const token = req.cookies?.authToken;
  
    if(!token){
      return handleError(res, "No token provided", 401)
    }
    
    //Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //finding of user in db
    const user = await userModel.findById(decoded.id).select("-password");
    if (!user || user.role !== "admin") {
      return handleError(res, "Acess denied! Admins Only", 403)
    }

    //Attach user to request
    req.user = user; 
    next();

  } catch (error) {
     return handleError(res, "Invaild Token", 401, error.message)
  }
};
