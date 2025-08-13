import expres from 'express';
import { adminLogin, createUser, toggleUserPermission, getAllUsers, getBills, getAllBills, addBill, editBill, deleteBill, getCategories, superAdmin, deleteUser  } from '../controllers/adminController.js';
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

adminRouter.post('/create-super-admin',superAdmin)
adminRouter.post('/login', adminLogin);

adminRouter.post('/create-user',verifyAdmin, createUser);
adminRouter.patch('/toogle-permission/:userId',verifyAdmin,toggleUserPermission);
adminRouter.delete('/delete-user/:userId', verifyAdmin, deleteUser)
adminRouter.get('/users',verifyAdmin,getAllUsers);

adminRouter.get('/user-bills/:userId',verifyAdmin, getBills);
adminRouter.get('/bills',verifyAdmin, getAllBills);

adminRouter.post('/add-bill', verifyAdmin, upload.single("image"), addBill);
adminRouter.put("/edit-bill/:id", verifyAdmin, upload.single("image"), editBill);
adminRouter.delete("/delete-bill/:id", verifyAdmin, deleteBill);

adminRouter.get("/categories", verifyAdmin, getCategories);

export default adminRouter;