import mongoose from 'mongoose';
const speechSchema = new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},text:{type:String,required:true,maxLength:5000},language:{type:String,required:true},voice:{type:String,required:true},speed:{type:Number,default:1},pitch:{type:Number,default:1},audioUrl:{type:String,default:''},provider:{type:String,default:'browser'},favorite:{type:Boolean,default:false}}, {timestamps:true});
speechSchema.index({user:1,createdAt:-1});
export default mongoose.model('Speech',speechSchema);
