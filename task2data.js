// addDataForTask2.js - Insert data to satisfy Task 2 requirements
const mongoose = require('mongoose');
const connectDb = require('./dbConnection.js');

async function addDataForTask2() {
  console.log('=== ADDING DATA FOR TASK 2 ===\n');
  
  try {
    // Connect to database
    await connectDb();
    
    // Define models
    const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
    const Supplier = mongoose.model('Supplier', new mongoose.Schema({}, { strict: false }));
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    
    // Find existing data to use
    const printers = await Product.find({ category: 'Printer' }).limit(2);
    const computers = await Product.find({ category: 'Computer' }).limit(2);
    const suppliers = await Supplier.find({}).limit(3);
    
    console.log(`Found ${printers.length} printer(s), ${computers.length} computer(s), and ${suppliers.length} supplier(s).\n`);
    
    if (printers.length === 0 || computers.length === 0 || suppliers.length === 0) {
      console.log('ERROR: Need at least 1 printer, 1 computer, and 1 supplier to create test data.');
      await mongoose.disconnect();
      return;
    }
    
    // Create orders for printers in 2021
    const printerOrders = [];
    for (let i = 0; i < printers.length && i < suppliers.length; i++) {
      printerOrders.push({
        orderNumber: `PRINTER-2021-${String(i + 1).padStart(3, '0')}`,
        productId: printers[i]._id,
        supplierId: suppliers[i]._id,
        orderDate: new Date(`2021-${String(i + 3).padStart(2, '0')}-15`), // March, April, etc.
        quantity: Math.floor(Math.random() * 5) + 1,
        unitPrice: printers[i].price,
        totalAmount: (Math.floor(Math.random() * 5) + 1) * printers[i].price,
        status: 'Delivered'
      });
    }
    
    // Create orders for computers in 2021
    const computerOrders = [];
    for (let i = 0; i < computers.length && i < suppliers.length; i++) {
      const supplierIndex = (i + 1) % suppliers.length; // Use different supplier
      computerOrders.push({
        orderNumber: `COMPUTER-2021-${String(i + 1).padStart(3, '0')}`,
        productId: computers[i]._id,
        supplierId: suppliers[supplierIndex]._id,
        orderDate: new Date(`2021-${String(i + 6).padStart(2, '0')}-20`), // June, July, etc.
        quantity: Math.floor(Math.random() * 3) + 1,
        unitPrice: computers[i].price,
        totalAmount: (Math.floor(Math.random() * 3) + 1) * computers[i].price,
        status: 'Delivered'
      });
    }
    
    // Combine all orders
    const allOrders = [...printerOrders, ...computerOrders];
    
    // Insert orders into database
    const result = await Order.insertMany(allOrders);
    
    console.log(`SUCCESS: Inserted ${result.length} new orders for Task 2.\n`);
    
    console.log('DETAILS OF INSERTED ORDERS:');
    console.log('===========================\n');
    
    // Display printer orders
    console.log('PRINTER ORDERS (2021):');
    printerOrders.forEach((order, index) => {
      const product = printers.find(p => p._id.toString() === order.productId.toString());
      const supplier = suppliers.find(s => s._id.toString() === order.supplierId.toString());
      console.log(`${index + 1}. ${order.orderNumber}`);
      console.log(`   Product: ${product ? product.name : 'Unknown Printer'}`);
      console.log(`   Supplier: ${supplier ? supplier.name : 'Unknown Supplier'}`);
      console.log(`   Date: ${order.orderDate.toISOString().split('T')[0]}`);
      console.log(`   Quantity: ${order.quantity}`);
      console.log(`   Total: ${order.totalAmount.toLocaleString()} RUB\n`);
    });
    
    // Display computer orders
    console.log('COMPUTER ORDERS (2021):');
    computerOrders.forEach((order, index) => {
      const product = computers.find(p => p._id.toString() === order.productId.toString());
      const supplier = suppliers.find(s => s._id.toString() === order.supplierId.toString());
      console.log(`${index + 1}. ${order.orderNumber}`);
      console.log(`   Product: ${product ? product.name : 'Unknown Computer'}`);
      console.log(`   Supplier: ${supplier ? supplier.name : 'Unknown Supplier'}`);
      console.log(`   Date: ${order.orderDate.toISOString().split('T')[0]}`);
      console.log(`   Quantity: ${order.quantity}`);
      console.log(`   Total: ${order.totalAmount.toLocaleString()} RUB\n`);
    });
    
    // Summary
    console.log('SUMMARY:');
    console.log('========');
    console.log(`Total printers: ${printers.length}`);
    console.log(`Total computers: ${computers.length}`);
    console.log(`Total suppliers used: ${new Set(allOrders.map(o => o.supplierId.toString())).size}`);
    console.log(`New orders created: ${allOrders.length}`);
    console.log(`  - Printer orders: ${printerOrders.length}`);
    console.log(`  - Computer orders: ${computerOrders.length}`);
    console.log('\nTask 2 query should now return meaningful results.');
    
    await mongoose.disconnect();
    console.log('\nDatabase connection closed.');
    console.log('\n=== DATA INSERTION COMPLETED ===');
    
  } catch (error) {
    console.error('ERROR inserting data:', error.message);
  }
}

// Execute the function
addDataForTask2();