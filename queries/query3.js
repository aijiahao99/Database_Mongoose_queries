// query3.js - Get a list of cities from which goods were delivered
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query3() {
  console.log('TASK 3: List of cities from which goods were delivered\n');
  
  try {
    await connectDb();
    
    const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
    
    // Get all suppliers
    const suppliers = await Supplier.find({}).lean();
    
    if (suppliers.length === 0) {
      console.log('No supplier data found.');
      await mongoose.disconnect();
      return;
    }
    
    // Extract unique cities
    const cities = new Set();
    
    suppliers.forEach(supplier => {
      if (supplier.city) {
        cities.add(supplier.city);
      }
    });
    
    // Display results
    if (cities.size === 0) {
      console.log('No city information available in supplier data.');
    } else {
      console.log(`Found ${cities.size} unique city/cities:\n`);
      
      const sortedCities = Array.from(cities).sort();
      sortedCities.forEach((city, index) => {
        console.log(`${index + 1}. ${city}`);
      });
    }
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('Error:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

query3();