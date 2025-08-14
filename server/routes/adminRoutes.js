import expres from 'express';
import { adminLogin, createUser, toggleUserPermission, getAllUsers, getBills, getAllBills, addBill, editBill, deleteBill, deleteUser, updateUserByAdmin, getUserByAdmin, adminCreation  } from '../controllers/adminController.js';
import multer from 'multer';

import { verifyAdmin } from '../middlewares/verifyAdmin.js';

const adminRouter = expres.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  }
});

const upload = multer({ storage });

adminRouter.post('/create-admin', adminCreation)
adminRouter.post('/login', adminLogin);

adminRouter.post('/create-user',verifyAdmin, createUser);
adminRouter.delete('/delete-user/:userId', verifyAdmin, deleteUser);
adminRouter.patch('/update-user/:userId', verifyAdmin, updateUserByAdmin);
adminRouter.get('/get-users', verifyAdmin, getAllUsers);
adminRouter.get('/get-user/:userId', verifyAdmin, getUserByAdmin);
adminRouter.patch('/toogle-permission/:userId', verifyAdmin,toggleUserPermission);

adminRouter.get('/user-bills/:userId',verifyAdmin, getBills);
adminRouter.get('/bills',verifyAdmin, getAllBills);
adminRouter.post('/add-bill', verifyAdmin, upload.single("image"), addBill);
adminRouter.put("/edit-bill/:id", verifyAdmin, upload.single("image"), editBill);
adminRouter.delete("/delete-bill/:id", verifyAdmin, deleteBill);


export default adminRouter;