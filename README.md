# Portfolio with admin portal

Needs Node 20.6+ and a MongoDB database (a free MongoDB Atlas cluster works).

1. `npm install`
2. Copy `.env.example` to `.env`. Set MONGODB_URI, JWT_SECRET (32+ random characters), ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).
3. `npm run seed` creates your admin account and loads your résumé content.
4. `npm start`, then open http://localhost:3000 and http://localhost:3000/admin/login

Deploy to a Node host such as Render or Railway: build `npm install`, start `node server.js`, set the same variables and NODE_ENV=production. Run the seed once from your computer against the same database.

Forgot the password? Change ADMIN_PASSWORD in `.env` and run the seed again.

Images and PDFs are stored in MongoDB (5 MB limit each). Cloudinary is not needed.
Profile and settings use Save, Preview, Publish. List entries go live when saved with "published" ticked.
