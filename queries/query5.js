// query5.js - For each product type, determine the supplier that supplies it at the highest price
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query5() {
  console.log('TASK 5: Highest price supplier for each product category\n');
  
  try {
    await connectDb();
    
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
    const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
    
    // Get all orders with related data
    const orders = await Order.find({}).lean();
    
    if (orders.length === 0) {
      console.log('No order data found.');
      await mongoose.disconnect();
      return;
    }
    
    // Get all products and suppliers
    const allProducts = await Product.find({}).lean();
    const allSuppliers = await Supplier.find({}).lean();
    
    // Create lookup maps
    const productMap = {};
    allProducts.forEach(p => { productMap[p._id.toString()] = p; });
    
    const supplierMap = {};
    allSuppliers.forEach(s => { supplierMap[s._id.toString()] = s; });
    
    // Map to track highest price per category
    const categoryHighestPrice = {};
    
    // Process each order
    orders.forEach(order => {
      const product = order.productId ? productMap[order.productId.toString()] : null;
      const supplier = order.supplierId ? supplierMap[order.supplierId.toString()] : null;
      
      if (product && supplier && product.category && order.unitPrice) {
        const category = product.category;
        const currentPrice = order.unitPrice;
        
        // Initialize or update category record
        if (!categoryHighestPrice[category] || currentPrice > categoryHighestPrice[category].price) {
          categoryHighestPrice[category] = {
            supplierName: supplier.name,
            price: currentPrice,
            productName: product.name
          };
        }
      }
    });
    
    // Display results
    const categories = Object.keys(categoryHighestPrice);
    
    if (categories.length === 0) {
      console.log('No category price data available.');
    } else {
      // Sort categories alphabetically
      categories.sort();
      
      categories.forEach((category, index) => {
        const record = categoryHighestPrice[category];
        console.log(`${index + 1}. Category: ${category}`);
        console.log(`   Supplier: ${record.supplierName}`);
        console.log(`   Price: ${record.price.toLocaleString()} RUB`);
        console.log(`   Example Product: ${record.productName}`);
        console.log('');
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

query5();