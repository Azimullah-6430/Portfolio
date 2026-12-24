const express=require('express'),mongoose=require('mongoose'),jwt=require('jsonwebtoken'),bcrypt=require('bcryptjs'),cookies=require('cookie-parser'),limit=require('express-rate-limit'),multer=require('multer'),path=require('path');
const {content,Site,Admin,File,Message}=require('./models');
const {MONGODB_URI,JWT_SECRET,PORT=3000,NODE_ENV}=process.env;
const app=express(),pub=f=>(q,r)=>r.sendFile(path.join(__dirname,'public',f));
let dbReady;const ensureDb=()=>{
 if(!MONGODB_URI)throw Error('Missing MONGODB_URI environment variable.');
 if(!JWT_SECRET||JWT_SECRET.length<32)throw Error('Missing or short JWT_SECRET environment variable (32+ characters).');
 return dbReady||(dbReady=mongoose.connect(MONGODB_URI,{serverSelectionTimeoutMS:8000}).catch(e=>{dbReady=null;throw e;}));
};
app.set('trust proxy',1);app.use(express.json({limit:'200kb'}),cookies());
app.use('/api',async(q,r,n)=>{try{await ensureDb();n()}catch(e){console.error('DB/Config error:',e.message);r.status(500).json({error:e.message||'Database connection failed.'})}});
const user=q=>{try{return jwt.verify(q.cookies.token,JWT_SECRET)}catch{return null}};
const auth=(q,r,n)=>user(q)?n():r.status(401).json({error:'Please log in again.'});
const site=async()=>await Site.findOne()||Site.create({});
const cookie={httpOnly:true,sameSite:'strict',secure:NODE_ENV==='production'};

app.post('/api/login',limit({windowMs:9e5,limit:8,message:{error:'Too many attempts. Try again in 15 minutes.'}}),async(q,r)=>{
 const a=await Admin.findOne({email:String(q.body.email).toLowerCase()});
 if(!a||!await bcrypt.compare(String(q.body.password),a.hash))return r.status(401).json({error:'Wrong email or password.'});
 r.cookie('token',jwt.sign({id:a.id},JWT_SECRET,{expiresIn:'8h'}),{...cookie,maxAge:288e5}).json({ok:true});});
app.post('/api/logout',(q,r)=>r.clearCookie('token',cookie).json({ok:true}));

app.get('/api/portfolio',async(q,r)=>{
 const preview=!!(q.query.preview&&user(q)),entries=Object.entries(content);
 const [s,...lists]=await Promise.all([site(),...entries.map(([,M])=>M.find(preview?{}:{published:true}).sort('order createdAt').lean())]);
 const out={site:preview?s.draft:s.live};
 entries.forEach(([k],i)=>out[k]=lists[i]);
 if(!preview)r.set('Cache-Control','public, max-age=30, stale-while-revalidate=300');
 r.json(out);});
app.post('/api/contact',limit({windowMs:36e5,limit:5,message:{error:'Too many messages. Try again later.'}}),async(q,r)=>{
 const {name,email,subject,message}=q.body;await Message.create({name,email,subject,message});r.status(201).json({ok:true});});
const send=(r,f)=>f?r.set('X-Content-Type-Options','nosniff').type(f.type).send(f.data):r.sendStatus(404);
app.get('/api/files/:id',async(q,r)=>send(r,await File.findById(q.params.id)));
app.get('/api/resume',async(q,r)=>{const s=await site(),id=(q.query.preview&&user(q)?s.draft:s.live).resume?.split('/').pop();
 const f=id&&await File.findById(id);if(f&&q.query.download)r.attachment(f.name);send(r,f);});

const admin=express.Router();app.use('/api/admin',auth,admin);
const kind=d=>d.subarray(0,4).toString()==='%PDF'?'application/pdf':d.subarray(1,4).toString()==='PNG'?'image/png':d[0]===255&&d[1]===216?'image/jpeg':d.subarray(8,12).toString()==='WEBP'?'image/webp':null;
admin.post('/upload',multer({limits:{fileSize:5e6}}).single('file'),async(q,r)=>{
 const type=q.file&&kind(q.file.buffer);if(!type)return r.status(400).json({error:'Upload a PNG, JPG, WEBP or PDF under 5 MB.'});
 const f=await File.create({name:q.file.originalname,type,data:q.file.buffer});r.json({url:'/api/files/'+f.id});});
admin.get('/overview',async(q,r)=>{const P=content.projects,recent=[];
 for(const [k,M] of Object.entries(content))for(const d of await M.find().sort('-updatedAt').limit(5))recent.push({type:k,name:d.title||d.name||d.institution,at:d.updatedAt});
 r.json({projects:await P.countDocuments(),published:await P.countDocuments({published:true}),drafts:await P.countDocuments({published:false}),skills:await content.skills.countDocuments(),messages:await Message.countDocuments(),recent:recent.sort((a,b)=>b.at-a.at).slice(0,8)});});
admin.get('/site',async(q,r)=>r.json((await site()).draft));
admin.put('/site',async(q,r)=>{const s=await site();s.draft={...s.draft,...q.body};await s.save();r.json(s.draft);});
admin.post('/site/publish',async(q,r)=>{const s=await site();s.live=s.draft;s.markModified('live');await s.save();r.json({ok:true});});
admin.get('/messages',async(q,r)=>r.json(await Message.find().sort('-createdAt')));
admin.patch('/messages/:id',async(q,r)=>r.json(await Message.findByIdAndUpdate(q.params.id,{read:!!q.body.read},{new:true})));
admin.delete('/messages/:id',async(q,r)=>{await Message.findByIdAndDelete(q.params.id);r.json({ok:true});});
const model=(q,r,n)=>Object.hasOwn(content,q.params.type)?n():r.sendStatus(404);
admin.get('/:type',model,async(q,r)=>r.json(await content[q.params.type].find().sort('order createdAt')));
admin.post('/:type',model,async(q,r)=>r.status(201).json(await content[q.params.type].create(q.body)));
admin.put('/:type/:id',model,async(q,r)=>r.json(await content[q.params.type].findByIdAndUpdate(q.params.id,q.body,{new:true,runValidators:true})));
admin.delete('/:type/:id',model,async(q,r)=>{await content[q.params.type].findByIdAndDelete(q.params.id);r.json({ok:true});});

app.get('/favicon.ico',(q,r)=>r.status(204).end());
app.get('/admin/login',pub('admin.html'));
app.get('/admin',(q,r)=>user(q)?pub('admin.html')(q,r):r.redirect('/admin/login'));
app.get('/',pub('index.html'));
app.use(express.static(path.join(__dirname,'public')));
app.use((e,q,r,n)=>{const bad=e.name==='ValidationError'||e.name==='CastError'||e.name==='MulterError';if(!bad)console.error(e);r.status(bad?400:e.status||500).json({error:bad?'Please check the fields and file size.':'Something went wrong.'});});
if(require.main===module)ensureDb().then(()=>app.listen(PORT,()=>console.log('http://localhost:'+PORT)));
module.exports=app;
