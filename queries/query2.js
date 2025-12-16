// query2.js - Vendors that supplied printers or computers during 2021
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query2() {
  console.log('TASK 2: Vendors that supplied printers or computers during 2021\n');
  
  try {
    await connectDb();
    
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
    const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
    
    // Get all 2021 orders
    const orders2021 = await Order.find({
      orderDate: {
        $gte: new Date('2021-01-01'),
        $lt: new Date('2022-01-01')
      }
    }).lean();
    
    if (orders2021.length === 0) {
      console.log('No orders found for 2021.');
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
    
    // Find suppliers of printers/computers
    const supplierNames = new Set();
    
    orders2021.forEach(order => {
      const product = order.productId ? productMap[order.productId.toString()] : null;
      const supplier = order.supplierId ? supplierMap[order.supplierId.toString()] : null;
      
      if (product && supplier && (product.category === 'Printer' || product.category === 'Computer')) {
        supplierNames.add(supplier.name);
      }
    });
    
    // Display results
    if (supplierNames.size === 0) {
      console.log('No suppliers found for printers or computers in 2021.');
    } else {
      console.log(`Found ${supplierNames.size} supplier(s):\n`);
      
      const sortedNames = Array.from(supplierNames).sort();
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

query2();