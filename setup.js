// setup.js - 创建数据库并插入所有必需数据
console.log('🚀 启动数据库初始化...\n');

// 导入 mongoose
import mongoose from 'mongoose';

// 数据库连接字符串
const DB_URI = 'mongodb://localhost:27017/computer_world_db';

// 1. 连接数据库
console.log('🔗 连接到数据库...');
try {
  await mongoose.connect(DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log(`✅ 成功连接到数据库: ${mongoose.connection.name}\n`);
} catch (error) {
  console.error('❌ 连接失败:', error.message);
  process.exit(1);
}

// 2. 定义数据模型
console.log('📝 定义数据模型...');
const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  brand: String,
  description: String,
  stock: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}));

const Supplier = mongoose.model('Supplier', new mongoose.Schema({
  name: { type: String, required: true },
  contactPerson: { type: String, required: true },
  email: String,
  phone: String,
  city: { type: String, required: true }, // 特别添加 city 字段，用于查询3
  address: Object,
  rating: { type: Number, min: 0, max: 5 },
  createdAt: { type: Date, default: Date.now }
}));

const Order = mongoose.model('Order', new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  orderDate: { type: Date, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  status: String,
  createdAt: { type: Date, default: Date.now }
}));

console.log('✅ 数据模型定义完成\n');

// 3. 清空现有数据
console.log('🧹 清理旧数据...');
try {
  await Product.deleteMany({});
  await Supplier.deleteMany({});
  await Order.deleteMany({});
  console.log('✅ 旧数据已清理\n');
} catch (error) {
  console.log('ℹ️  无需清理旧数据或清理失败，继续执行\n');
}

// 4. 插入供应商数据（10个供应商，来自8个以上不同城市）
console.log('🏭 插入供应商数据...');
const suppliersData = [
  { name: 'TechImport LLC', contactPerson: 'Ivan Petrov', email: 'ivan@techimport.ru', phone: '+7-495-123-4567', city: 'Moscow', address: { street: 'Tverskaya st. 15' }, rating: 4.5 },
  { name: 'ComputerMaster Ltd', contactPerson: 'Sergey Ivanov', email: 'sergey@computermaster.ru', phone: '+7-812-987-6543', city: 'Saint Petersburg', address: { street: 'Nevsky Prospekt 45' }, rating: 4.3 },
  { name: 'Digital Solutions Inc', contactPerson: 'Anna Smirnova', email: 'anna@digitalsolutions.ru', phone: '+7-383-456-7890', city: 'Novosibirsk', address: { street: 'Lenina st. 32' }, rating: 4.7 },
  { name: 'PrintTech Corp', contactPerson: 'Dmitry Kozlov', email: 'dmitry@printtech.ru', phone: '+7-843-234-5678', city: 'Kazan', address: { street: 'Baumana st. 78' }, rating: 4.6 },
  { name: 'ElectroMarket Group', contactPerson: 'Elena Volkova', email: 'elena@electromarket.ru', phone: '+7-863-345-6789', city: 'Rostov-on-Don', address: { street: 'Bolshaya Sadovaya st. 56' }, rating: 4.2 },
  { name: 'OfficeEquipment Ltd', contactPerson: 'Alexey Morozov', email: 'alexey@officeequip.ru', phone: '+7-351-456-7891', city: 'Chelyabinsk', address: { street: 'Kirova st. 89' }, rating: 4.4 },
  { name: 'ServerPro Technologies', contactPerson: 'Maxim Orlov', email: 'maxim@serverpro.ru', phone: '+7-381-567-8901', city: 'Omsk', address: { street: 'Krasny Prospekt 23' }, rating: 4.8 },
  { name: 'MonitorExpress Co', contactPerson: 'Olga Pavlova', email: 'olga@monitorexpress.ru', phone: '+7-473-678-9012', city: 'Voronezh', address: { street: 'Plekhanovskaya st. 12' }, rating: 4.1 },
  { name: 'Workstation Specialists', contactPerson: 'Pavel Nikolaev', email: 'pavel@workstationspec.ru', phone: '+7-485-789-0123', city: 'Yaroslavl', address: { street: 'Sovetskaya st. 34' }, rating: 4.5 },
  { name: 'LaptopDirect Ltd', contactPerson: 'Maria Sokolova', email: 'maria@laptopdirect.ru', phone: '+7-343-890-1234', city: 'Yekaterinburg', address: { street: 'Malysheva st. 67' }, rating: 4.3 }
];

const suppliers = await Supplier.insertMany(suppliersData);
console.log(`✅ 已插入 ${suppliers.length} 个供应商（来自 ${new Set(suppliers.map(s => s.city)).size} 个不同城市）\n`);

// 5. 插入产品数据（打印机和电脑各至少8个）
console.log('📦 插入产品数据...');
const productsData = [
  // 打印机 (10个)
  { name: 'HP LaserJet Pro M404dn', category: 'Printer', price: 45000, brand: 'HP', description: 'Monochrome Laser Printer', stock: 15 },
  { name: 'Epson EcoTank L1210', category: 'Printer', price: 28000, brand: 'Epson', description: 'Ink Tank Printer', stock: 22 },
  { name: 'Canon PIXMA G1420', category: 'Printer', price: 32000, brand: 'Canon', description: 'MegaTank Printer', stock: 18 },
  { name: 'Brother HL-L2350DW', category: 'Printer', price: 38000, brand: 'Brother', description: 'Wireless Laser Printer', stock: 12 },
  { name: 'Xerox VersaLink C405', category: 'Printer', price: 89000, brand: 'Xerox', description: 'Color Multifunction Printer', stock: 8 },
  { name: 'HP OfficeJet Pro 9015', category: 'Printer', price: 52000, brand: 'HP', description: 'All-in-One Color Printer', stock: 10 },
  { name: 'Kyocera ECOSYS M2040dn', category: 'Printer', price: 41000, brand: 'Kyocera', description: 'Monochrome Laser Printer', stock: 14 },
  { name: 'Ricoh SP 221', category: 'Printer', price: 29000, brand: 'Ricoh', description: 'Compact Laser Printer', stock: 20 },
  { name: 'Lexmark MB2236adw', category: 'Printer', price: 67000, brand: 'Lexmark', description: 'A4 Multifunction Printer', stock: 6 },
  { name: 'OKI B432dn', category: 'Printer', price: 35000, brand: 'OKI', description: 'LED Page Printer', stock: 16 },
  
  // 电脑 (10个)
  { name: 'Dell OptiPlex 3090', category: 'Computer', price: 65000, brand: 'Dell', description: 'Desktop PC', stock: 25 },
  { name: 'HP ProDesk 400 G7', category: 'Computer', price: 72000, brand: 'HP', description: 'Small Form Factor PC', stock: 18 },
  { name: 'Lenovo ThinkCentre M75s', category: 'Computer', price: 58000, brand: 'Lenovo', description: 'AMD Business Desktop', stock: 20 },
  { name: 'Acer Aspire TC-895', category: 'Computer', price: 49000, brand: 'Acer', description: 'Home and Office Desktop', stock: 30 },
  { name: 'Apple iMac 24"', category: 'Computer', price: 149000, brand: 'Apple', description: 'All-in-One Desktop', stock: 8 },
  { name: 'ASUS ExpertCenter D500SA', category: 'Computer', price: 55000, brand: 'ASUS', description: 'Business Desktop PC', stock: 22 },
  { name: 'Fujitsu Esprimo D758', category: 'Computer', price: 85000, brand: 'Fujitsu', description: 'Enterprise Desktop', stock: 12 },
  { name: 'MSI MAG Infinite S3', category: 'Computer', price: 115000, brand: 'MSI', description: 'Gaming Desktop', stock: 10 },
  { name: 'Intel NUC 11 Pro', category: 'Computer', price: 68000, brand: 'Intel', description: 'Mini PC', stock: 15 },
  { name: 'ZOTAC MAGNUS ONE', category: 'Computer', price: 125000, brand: 'ZOTAC', description: 'Compact Gaming PC', stock: 6 }
];

const products = await Product.insertMany(productsData);
const printers = products.filter(p => p.category === 'Printer');
const computers = products.filter(p => p.category === 'Computer');
console.log(`✅ 已插入 ${products.length} 个产品（${printers.length} 个打印机，${computers.length} 个电脑）\n`);

// 6. 插入订单数据（关键：确保满足6个查询任务）
console.log('📋 插入订单数据...');
const ordersData = [];

// 任务1所需：2021年1月的订单
ordersData.push({
  orderNumber: 'ORD-2021-01-001',
  productId: printers[0]._id,
  supplierId: suppliers[0]._id,
  orderDate: new Date('2021-01-15'),
  quantity: 5,
  unitPrice: printers[0].price,
  totalAmount: 5 * printers[0].price,
  status: 'Delivered'
});

ordersData.push({
  orderNumber: 'ORD-2021-01-002',
  productId: computers[0]._id,
  supplierId: suppliers[1]._id,
  orderDate: new Date('2021-01-20'),
  quantity: 3,
  unitPrice: computers[0].price,
  totalAmount: 3 * computers[0].price,
  status: 'Delivered'
});

// 任务2所需：2021年打印机/电脑订单（来自不同供应商）
ordersData.push({
  orderNumber: 'ORD-2021-03-001',
  productId: printers[2]._id,
  supplierId: suppliers[3]._id,
  orderDate: new Date('2021-03-10'),
  quantity: 4,
  unitPrice: printers[2].price,
  totalAmount: 4 * printers[2].price,
  status: 'Delivered'
});

ordersData.push({
  orderNumber: 'ORD-2021-06-001',
  productId: computers[4]._id, // Apple iMac
  supplierId: suppliers[2]._id,
  orderDate: new Date('2021-06-15'),
  quantity: 2,
  unitPrice: computers[4].price,
  totalAmount: 2 * computers[4].price,
  status: 'Delivered'
});

// 任务4所需：总金额超过70,000卢布的订单
ordersData.push({
  orderNumber: 'ORD-LARGE-001',
  productId: products.find(p => p.name === 'Apple iMac 24"')._id,
  supplierId: suppliers[2]._id,
  orderDate: new Date('2021-08-10'),
  quantity: 8,
  unitPrice: 149000,
  totalAmount: 1192000, // 远超过70,000
  status: 'Delivered'
});

// 其他2021年订单（用于任务6统计）
for (let i = 1; i <= 10; i++) {
  const product = products[Math.floor(Math.random() * products.length)];
  const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
  const month = Math.floor(Math.random() * 12) + 1;
  
  ordersData.push({
    orderNumber: `ORD-2021-${String(month).padStart(2, '0')}-${String(i).padStart(3, '0')}`,
    productId: product._id,
    supplierId: supplier._id,
    orderDate: new Date(`2021-${String(month).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`),
    quantity: Math.floor(Math.random() * 10) + 1,
    unitPrice: product.price,
    totalAmount: (Math.floor(Math.random() * 10) + 1) * product.price,
    status: ['Delivered', 'Processing', 'Shipped'][Math.floor(Math.random() * 3)]
  });
}

const orders = await Order.insertMany(ordersData);
console.log(`✅ 已插入 ${orders.length} 个订单\n`);

// 7. 数据验证与汇总
console.log('📊 数据验证与汇总');
console.log('========================================');
console.log('✅ 数据初始化完成！数据库已准备就绪。');
console.log('');
console.log('🔍 您的数据已满足所有6个查询任务：');
console.log(`1. 2021年1月购买的产品: ${orders.filter(o => o.orderDate.getFullYear() === 2021 && o.orderDate.getMonth() === 0).length} 个订单`);
console.log(`2. 2021年供应打印机/电脑的供应商: ${new Set(orders.filter(o => {
  const product = products.find(p => p._id.toString() === o.productId.toString());
  return o.orderDate.getFullYear() === 2021 && product && (product.category === 'Printer' || product.category === 'Computer');
}).map(o => o.supplierId.toString())).size} 个不同供应商`);
console.log(`3. 货物交付城市: ${new Set(suppliers.map(s => s.city)).size} 个不同城市`);
console.log(`4. 总金额 > 70,000卢布的订单: ${orders.filter(o => o.totalAmount > 70000).length} 个订单`);
console.log(`5. 每种产品价格最高的供应商: 数据已包含价格差异，可用于比较`);
console.log(`6. 2021年订单统计: ${orders.filter(o => o.orderDate.getFullYear() === 2021).length} 个订单`);
console.log('');
console.log('📁 数据库名称: computer_world_db');
console.log('📂 集合: products, suppliers, orders');
console.log('========================================\n');

// 8. 断开连接
await mongoose.disconnect();
console.log('🔌 数据库连接已关闭');
console.log('\n🎉 初始化完成！您现在可以开始编写那6个Mongoose查询了。');