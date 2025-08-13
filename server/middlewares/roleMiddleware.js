import { handleError } from '../helpers/fileResponse.js'; 

export const roleMiddleware = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const userRole = req.user?.role;

      if (!userRole) {
        return handleError(res, "User role not found. Unauthorized.", 401);
      }

      // Check if user role is in allowedRoles
      const hasAccess = allowedRoles.includes(userRole);

      if (hasAccess) {
        return next();
      } 
      else {
        return handleError(
          res,
          `Access denied! This resource is restricted to: ${allowedRoles.join(", ")}`,
          403
        );
      }
    } catch (error) {
      console.error("Role Middleware Error:", error);
      return handleError(res, "Internal Server Error", 500, error.message);
    }
  };
};
