// query4.js - Obtain information about who supplied goods for a total amount of more than 70,000 rubles
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query4() {
  console.log('TASK 4: Suppliers with total amount more than 70,000 rubles\n');
  
  try {
    await connectDb();
    
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
    
    // Get all orders
    const orders = await Order.find({}).lean();
    
    if (orders.length === 0) {
      console.log('No order data found.');
      await mongoose.disconnect();
      return;
    }
    
    // Get all suppliers
    const allSuppliers = await Supplier.find({}).lean();
    const supplierMap = {};
    allSuppliers.forEach(s => { supplierMap[s._id.toString()] = s; });
    
    // Calculate total amount per supplier
    const supplierTotals = {};
    
    orders.forEach(order => {
      if (order.supplierId && order.totalAmount) {
        const supplierId = order.supplierId.toString();
        if (!supplierTotals[supplierId]) {
          supplierTotals[supplierId] = {
            totalAmount: 0,
            orderCount: 0
          };
        }
        supplierTotals[supplierId].totalAmount += order.totalAmount;
        supplierTotals[supplierId].orderCount++;
      }
    });
    
    // Filter suppliers with total amount > 70,000 rubles
    const qualifyingSuppliers = [];
    
    Object.entries(supplierTotals).forEach(([supplierId, data]) => {
      if (data.totalAmount > 70000) {
        const supplier = supplierMap[supplierId];
        if (supplier) {
          qualifyingSuppliers.push({
            name: supplier.name,
            totalAmount: data.totalAmount,
            orderCount: data.orderCount
          });
        }
      }
    });
    
    // Display results
    if (qualifyingSuppliers.length === 0) {
      console.log('No suppliers found with total amount more than 70,000 rubles.');
    } else {
      console.log(`Found ${qualifyingSuppliers.length} supplier(s) with total amount > 70,000 rubles:\n`);
      
      // Sort by total amount (descending)
      qualifyingSuppliers.sort((a, b) => b.totalAmount - a.totalAmount);
      
      qualifyingSuppliers.forEach((supplier, index) => {
        console.log(`${index + 1}. ${supplier.name}`);
        console.log(`   Total Amount: ${supplier.totalAmount.toLocaleString()} RUB`);
        console.log(`   Number of Orders: ${supplier.orderCount}`);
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

query4();