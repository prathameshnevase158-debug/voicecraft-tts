import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const protect = async (req,res,next)=>{try{const header=req.headers.authorization;if(!header?.startsWith('Bearer '))return res.status(401).json({success:false,message:'Authentication required'});const payload=jwt.verify(header.slice(7),process.env.JWT_SECRET);const user=await User.findById(payload.id);if(!user)return res.status(401).json({success:false,message:'Account not found'});req.user=user;next();}catch{return res.status(401).json({success:false,message:'Invalid or expired token'});}};
export const adminOnly=(req,res,next)=>req.user?.role==='admin'?next():res.status(403).json({success:false,message:'Admin access required'});
