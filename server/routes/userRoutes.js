import express from 'express'
import multer from 'multer'
import { verifyUser } from '../middlewares/verifyUser.js'
import { registerUser, loginUser, getUserProfile,addBill,editBill,deleteBill, getMyBills } from '../controllers/userController.js'

const userRouter = express.Router()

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


userRouter.post('/register',registerUser)
userRouter.post('/login',loginUser)

userRouter.post('/add-bill',verifyUser, upload.single("image"), addBill)
userRouter.put('/edit-bill/:id',verifyUser, upload.single("image"), editBill)
userRouter.get('/my-bills', verifyUser, getMyBills)
userRouter.delete("/delete-bill/:id", verifyUser, deleteBill);
userRouter.get('/get-user-profile',verifyUser,getUserProfile)



export default userRouter