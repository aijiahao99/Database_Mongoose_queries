// query1.js - Get a list of products purchased in January 2021
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query1() {
  console.log('TASK 1: Products purchased in January 2021\n');
  
  try {
    await connectDb();
    
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
    
    // Get January 2021 orders
    const januaryOrders = await Order.find({
      orderDate: {
        $gte: new Date('2021-01-01'),
        $lt: new Date('2021-02-01')
      }
    }).lean();
    
    if (januaryOrders.length === 0) {
      console.log('No products purchased in January 2021.');
      await mongoose.disconnect();
      return;
    }
    
    // Get all products
    const allProducts = await Product.find({}).lean();
    const productMap = {};
    allProducts.forEach(p => { productMap[p._id.toString()] = p; });
    
    // Collect unique product names
    const productNames = new Set();
    
    januaryOrders.forEach(order => {
      if (order.productId) {
        const product = productMap[order.productId.toString()];
        if (product && product.name) {
          productNames.add(product.name);
        }
      }
    });
    
    // Display results
    if (productNames.size === 0) {
      console.log('No product information available for January 2021 orders.');
    } else {
      console.log(`Found ${productNames.size} product(s) purchased in January 2021:\n`);
      
      const sortedNames = Array.from(productNames).sort();
      sortedNames.forEach((name, index) => {
        console.log(`${index + 1}. ${name}`);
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

query1();