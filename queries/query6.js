// query6.js - Get statistics on the number of orders made in 2021
const mongoose = require('mongoose');
const connectDb = require('../dbConnection.js');

async function query6() {
  console.log('TASK 6: Statistics on the number of orders made in 2021\n');
  
  try {
    await connectDb();
    
    const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
    
    // Aggregate orders by month in 2021
    const monthlyStats = await Order.aggregate([
      {
        $match: {
          orderDate: {
            $gte: new Date('2021-01-01'),
            $lt: new Date('2022-01-01')
          }
        }
      },
      {
        $group: {
          _id: { $month: '$orderDate' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);
    
    if (monthlyStats.length === 0) {
      console.log('No orders found for 2021.');
      await mongoose.disconnect();
      return;
    }
    
    // Calculate total orders
    const totalOrders = monthlyStats.reduce((sum, month) => sum + month.orderCount, 0);
    
    // Display results
    console.log(`Total orders in 2021: ${totalOrders}\n`);
    
    // Month names for display
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    // Display monthly statistics
    monthlyStats.forEach(month => {
      const monthName = monthNames[month._id - 1];
      console.log(`${monthName}: ${month.orderCount} order(s)`);
    });
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('Error:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

query6();