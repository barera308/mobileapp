// server.js (Complete setup with frontend support)

// 1. Load Environment Variables
require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const app = express();

const userRoutes = require('./routes/userRoutes');

// 2. Retrieve values from .env
const MONGO_URI = process.env.MONGO_URI; 
const PORT = process.env.PORT || 3000;

// 3. Middleware to parse JSON bodies
app.use(express.json()); 

// ✅ 4. Serve frontend static files (public folder)
app.use(express.static('public'));

// 5. Use the User routes for API endpoints
app.use('/user', userRoutes); 
const Item = require('./models/UserModel.js');
// ✅ 6. Optional: Handle root route (for browser access)
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});
//const res = await fetch(`/items?q=${keyword}`);
//const data = await res.json();
app.get('/user/search', async (req, res) => {
 const keyword = req.query.q;
  const items = await Item.find({ 
   name: { $regex: keyword, $options: 'i' } 
  });
  res.json(items);
});
// --- 7. Connection Logic ---
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB successfully connected!');
        
        // Start server only after DB is ready
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ FATAL: MongoDB connection error:', err.message);
        process.exit(1); 
    });

    