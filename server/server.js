import express from 'express';
import cors from 'cors'
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';

import connectDB from './config/mongodb.js';
import userRouter from './routes/userRoutes.js';
import adminRouter from './routes/adminRoutes.js';

dotenv.config()
const PORT = process.env.PORT || 4000
const app = express()

app.use(cookieParser());
app.use(express.json()) 
app.use("/uploads", express.static("uploads")); 
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
await connectDB()

app.use('/api/user',userRouter)
app.use('/api/admin',adminRouter)

app.get('/',(req,res)=>{
    res.send("API Working")
})

app.listen(PORT,()=>{
    console.log("Server is Running...")
})




