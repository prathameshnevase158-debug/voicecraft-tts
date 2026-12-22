import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({name:{type:String,required:true,trim:true,maxLength:80},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true,select:false},role:{type:String,enum:['user','admin'],default:'user'},favoriteVoices:{type:[String],default:[]}}, {timestamps:true});
export default mongoose.model('User',userSchema);
