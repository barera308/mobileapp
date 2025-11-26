// --- Run this file once using 'node insert_test_data.js' ---
// Requires: dotenv, mongoose, and the ./models/Item.js file

require('dotenv').config(); 
const mongoose = require('mongoose');
const Item = require('./models/Item'); // Make sure the path to Item.js is correct (assuming ./models/Item.js)

const MONGO_URI = process.env.MONGO_URI; 

const itemsToInsert = [
    { name: 'Red T-Shirt', description: 'A soft, cotton t-shirt.', price: 25.99 },
    { name: 'Blue Jeans', description: 'Classic straight-leg denim.', price: 59.99 },
    { name: 'Green Backpack', description: 'Waterproof bag for hiking.', price: 85.00 },
    { name: 'Laptop Charger', description: 'Universal 65W power adapter.', price: 30.50 }
];

/**
 * Connects to MongoDB, clears existing data, and inserts the test items.
 */
async function seedItems() {
    // Check if URI is available
    if (!MONGO_URI) {
        console.error('❌ Error: MONGO_URI is not defined in the .env file.');
        return;
    }

    console.log('Connecting to MongoDB...');
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected. Starting data insertion...');

        // Clear existing items (optional, but good for testing)
        await Item.deleteMany({});
        console.log('Existing items cleared.');

        // Insert new items
        const result = await Item.insertMany(itemsToInsert);
        console.log(`✅ Successfully inserted ${result.length} test items!`);
        
    } catch (error) {
        console.error('❌ Data seeding failed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

seedItems();