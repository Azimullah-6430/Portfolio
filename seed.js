const mongoose=require('mongoose'),bcrypt=require('bcryptjs'),fs=require('fs');
const {content:c,Site,Admin,File}=require('./models');
(async()=>{
const {MONGODB_URI,ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<12)throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters)');
await mongoose.connect(MONGODB_URI);
// Running again resets the admin password; content is only added to an empty database.
await Admin.findOneAndUpdate({email:ADMIN_EMAIL.toLowerCase()},{hash:await bcrypt.hash(ADMIN_PASSWORD,12)},{upsert:true});
if(!await Site.findOne()){
 const f=await File.create({name:'Azimullah_A_Resume.pdf',type:'application/pdf',data:fs.readFileSync('resume.pdf')});
 const s={name:'Azimullah A',headline:'Turning Ideas Into Meaningful Digital Experiences.',intro:'Information Technology student with a foundation in programming, software development and problem-solving, and project experience in Agentic AI and OCR.',about:'I am studying Information Technology and enjoy building solutions to real-world challenges. My projects combine web development with OCR and AI. I am eager to gain hands-on industry experience.',status:'B.Tech IT student, 2024 to 2028',interests:'Web development, Agentic AI, OCR, Machine Learning',email:'azim44667@gmail.com',github:'https://github.com/Azimullah-6430',linkedin:'https://www.linkedin.com/in/azimullah-a',resume:'/api/files/'+f.id,navLabels:'About, Skills, Projects, Experience, Contact',hidden:'',footer:'Azimullah A, Chennai',theme:'lavender'};
 await Site.create({live:s,draft:s});
 const add=(M,a)=>M.insertMany(a.map((x,order)=>({...x,order,published:true})));
 await add(c.projects,[{title:'LearnSphere AI',description:'AI-driven education platform with Teacher and Student portals.',problem:'Evaluating handwritten answers and tracking performance takes repeated manual effort.',solution:'OCR-based evaluation, study help and analytics in one platform.',technologies:['React.js','Node.js','MongoDB','Python'],features:['Role-based portals','Handwritten answer evaluation','Plagiarism detection','AI study assistant','Performance dashboards'],featured:true},
 {title:'Smart Library Management System',description:'Web application that automates library operations.',problem:'Cataloguing books and tracking physical copies by hand is slow.',solution:'OCR and multimodal vision models read cover images; a librarian verifies details before saving.',technologies:['React.js','Node.js','Express.js','MongoDB'],features:['Cover image extraction','Unique QR codes','Shelf and movement tracking','Inventory auditing','Excel reports'],featured:true}]);
 const skills={Languages:'Python,Java,C/C++,SQL,JavaScript',Frontend:'React.js,HTML5,CSS3',Backend:'Node.js,Express.js',Database:'MongoDB','AI and ML':'Machine Learning,Agentic AI,OCR',Tools:'Figma,Canva',Other:'Communication,Problem Solving,Leadership,Analytical Thinking,Team Collaboration,Adaptability,Time Management'};
 await add(c.skills,Object.entries(skills).flatMap(([category,v])=>v.split(',').map(name=>({name,category}))));
 await add(c.education,[{institution:'B.S. Abdur Rahman Crescent Institute of Science & Technology',degree:'Bachelor of Technology',department:'Information Technology',period:'2024 - 2028',score:'CGPA 9.60/10'},{institution:'Peace on Green Earth Public School',degree:'Higher Secondary (Class XII), CBSE',period:'2024',score:'76.2%'},{institution:'Peace on Green Earth Public School',degree:'Secondary (Class X), CBSE',period:'2022',score:'86.4%'}]);
 await add(c.experiences,[{title:'Intern, Web and Application Development',organisation:'Centre for Entrepreneurship Development, Anna University',period:'15 days',description:'Completed an on-site internship.'}]);
 await add(c.achievements,[{title:'Second prize, TechFusion 26',kind:'Award',description:'LearnSphere AI, National Level Project Expo'},{title:'Third prize, IT Innovision’26',kind:'Award',description:'LearnSphere AI'},...[['Prompt Engineering for GenAI','Internshala'],['AI Powered Full Stack Development using Python','SPDC, 2026'],['SQL & Relational Databases','IBM'],['Artificial Intelligence Essentials','University of Pennsylvania (Coursera)']].map(([title,issuer])=>({title,issuer,kind:'Certification'}))]);
}
console.log('Done');await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
