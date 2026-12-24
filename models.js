const {Schema,model}=require('mongoose');
const make=(n,f)=>model(n,new Schema({...f,order:{type:Number,default:0},published:{type:Boolean,default:false}},{timestamps:true}));
const S=String,L=[String];
exports.content={
 projects:make('Project',{title:{type:S,required:true},description:S,problem:S,solution:S,technologies:L,features:L,github:S,demo:S,cover:S,screenshots:L,featured:Boolean}),
 skills:make('Skill',{name:{type:S,required:true},category:S}),
 education:make('Education',{institution:{type:S,required:true},degree:S,department:S,period:S,score:S,notes:S}),
 experiences:make('Experience',{title:{type:S,required:true},organisation:S,period:S,description:S}),
 achievements:make('Achievement',{title:{type:S,required:true},kind:S,issuer:S,description:S})};
exports.Site=model('Site',new Schema({live:{type:Object,default:{}},draft:{type:Object,default:{}}},{timestamps:true,minimize:false}));
exports.Admin=model('Admin',new Schema({email:{type:S,unique:true},hash:S}));
exports.File=model('File',new Schema({name:S,type:S,data:Buffer},{timestamps:true}));
exports.Message=model('ContactMessage',new Schema({name:{type:S,required:true,maxlength:100},email:{type:S,required:true,maxlength:200,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},subject:{type:S,required:true,maxlength:200},message:{type:S,required:true,maxlength:5000},read:{type:Boolean,default:false}},{timestamps:true}));
