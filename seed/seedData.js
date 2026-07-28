require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const Sale = require('../models/Sale');

const run = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Supplier.deleteMany(),
    Product.deleteMany(),
    Purchase.deleteMany(),
    Sale.deleteMany(),
  ]);

  console.log('Creating admin user...');
  await User.create({
    name: 'Sarthak Admin',
    email: 'admin@electrostore.com',
    password: 'admin123',
    role: 'admin',
  });

  console.log('Creating categories...');
  const categories = await Category.insertMany([
    { name: 'Smartphones', icon: '📱', description: 'Mobile phones and accessories' },
    { name: 'Laptops & Computers', icon: '💻', description: 'Laptops, desktops, and parts' },
    { name: 'Audio', icon: '🎧', description: 'Headphones, earbuds, and speakers' },
    { name: 'Televisions', icon: '📺', description: 'LED, Smart, and OLED TVs' },
    { name: 'Home Appliances', icon: '🔌', description: 'Kitchen and home electronics' },
    { name: 'Wearables', icon: '⌚', description: 'Smartwatches and fitness bands' },
    { name: 'Accessories', icon: '🔋', description: 'Chargers, cables, power banks' },
    { name: 'Gaming', icon: '🎮', description: 'Consoles and gaming accessories' },
  ]);
  const catId = (name) => categories.find((c) => c.name === name)._id;

  console.log('Creating suppliers...');
  const suppliers = await Supplier.insertMany([
    {
      name: 'Bharat Electronics Distributors',
      contactPerson: 'Rajeev Malhotra',
      email: 'sales@bharatelec.in',
      phone: '9876500011',
      address: 'Naya Bazar, Meerut, UP',
      gstNumber: '09ABCDE1234F1Z5',
    },
    {
      name: 'Samsung India Wholesale',
      contactPerson: 'Anjali Sharma',
      email: 'wholesale@samsungindia.com',
      phone: '9876500022',
      address: 'Noida Sector 62, UP',
      gstNumber: '09FGHIJ5678K1Z2',
    },
    {
      name: 'Global Audio Traders',
      contactPerson: 'Vikram Singh',
      email: 'orders@globalaudio.in',
      phone: '9876500033',
      address: 'Karol Bagh, New Delhi',
      gstNumber: '07LMNOP9012Q1Z8',
    },
    {
      name: 'TechHome Appliances Pvt Ltd',
      contactPerson: 'Priya Verma',
      email: 'b2b@techhome.in',
      phone: '9876500044',
      address: 'Ghaziabad Industrial Area, UP',
      gstNumber: '09RSTUV3456W1Z1',
    },
  ]);
  const supId = (name) => suppliers.find((s) => s.name === name)._id;

  console.log('Creating products...');
  const products = await Product.insertMany([
    // Smartphones
    { name: 'Samsung Galaxy S24', sku: 'SM-S24-BLK', category: catId('Smartphones'), supplier: supId('Samsung India Wholesale'), brand: 'Samsung', costPrice: 58000, sellingPrice: 69999, stockQuantity: 14, reorderLevel: 5, unit: 'pcs' },
    { name: 'Redmi Note 13 Pro', sku: 'RM-N13P-BLU', category: catId('Smartphones'), supplier: supId('Bharat Electronics Distributors'), brand: 'Xiaomi', costPrice: 19500, sellingPrice: 23999, stockQuantity: 28, reorderLevel: 8, unit: 'pcs' },
    { name: 'Apple iPhone 15', sku: 'AP-IP15-128', category: catId('Smartphones'), supplier: supId('Bharat Electronics Distributors'), brand: 'Apple', costPrice: 68000, sellingPrice: 79900, stockQuantity: 6, reorderLevel: 5, unit: 'pcs' },
    { name: 'realme Narzo 70', sku: 'RM-N70-GRN', category: catId('Smartphones'), supplier: supId('Bharat Electronics Distributors'), brand: 'realme', costPrice: 12000, sellingPrice: 14999, stockQuantity: 3, reorderLevel: 6, unit: 'pcs' },

    // Laptops & Computers
    { name: 'HP Pavilion 15 (i5, 16GB)', sku: 'HP-PAV15-I5', category: catId('Laptops & Computers'), supplier: supId('Bharat Electronics Distributors'), brand: 'HP', costPrice: 52000, sellingPrice: 61999, stockQuantity: 9, reorderLevel: 4, unit: 'pcs' },
    { name: 'Dell Inspiron 14', sku: 'DL-INS14-R5', category: catId('Laptops & Computers'), supplier: supId('Bharat Electronics Distributors'), brand: 'Dell', costPrice: 47000, sellingPrice: 55999, stockQuantity: 7, reorderLevel: 4, unit: 'pcs' },
    { name: 'Lenovo IdeaPad Slim 3', sku: 'LN-IPS3-I3', category: catId('Laptops & Computers'), supplier: supId('Bharat Electronics Distributors'), brand: 'Lenovo', costPrice: 34000, sellingPrice: 39999, stockQuantity: 0, reorderLevel: 5, unit: 'pcs' },
    { name: 'Logitech Wireless Mouse M235', sku: 'LG-M235-BLK', category: catId('Laptops & Computers'), supplier: supId('Bharat Electronics Distributors'), brand: 'Logitech', costPrice: 500, sellingPrice: 799, stockQuantity: 60, reorderLevel: 15, unit: 'pcs' },

    // Audio
    { name: 'boAt Airdopes 141', sku: 'BT-AD141-WHT', category: catId('Audio'), supplier: supId('Global Audio Traders'), brand: 'boAt', costPrice: 900, sellingPrice: 1499, stockQuantity: 45, reorderLevel: 15, unit: 'pcs' },
    { name: 'Sony WH-CH520 Headphones', sku: 'SN-CH520-BLK', category: catId('Audio'), supplier: supId('Global Audio Traders'), brand: 'Sony', costPrice: 2800, sellingPrice: 3990, stockQuantity: 12, reorderLevel: 6, unit: 'pcs' },
    { name: 'JBL Flip 6 Bluetooth Speaker', sku: 'JBL-FL6-BLU', category: catId('Audio'), supplier: supId('Global Audio Traders'), brand: 'JBL', costPrice: 8200, sellingPrice: 10999, stockQuantity: 4, reorderLevel: 5, unit: 'pcs' },

    // Televisions
    { name: 'Mi 43" 4K Smart TV', sku: 'MI-TV43-4K', category: catId('Televisions'), supplier: supId('Bharat Electronics Distributors'), brand: 'Xiaomi', costPrice: 22000, sellingPrice: 26999, stockQuantity: 5, reorderLevel: 3, unit: 'pcs' },
    { name: 'Samsung 55" Crystal UHD TV', sku: 'SM-TV55-UHD', category: catId('Televisions'), supplier: supId('Samsung India Wholesale'), brand: 'Samsung', costPrice: 42000, sellingPrice: 49990, stockQuantity: 2, reorderLevel: 3, unit: 'pcs' },

    // Home Appliances
    { name: 'Samsung 253L Double Door Fridge', sku: 'SM-FR253-DD', category: catId('Home Appliances'), supplier: supId('Samsung India Wholesale'), brand: 'Samsung', costPrice: 24500, sellingPrice: 28990, stockQuantity: 6, reorderLevel: 3, unit: 'pcs' },
    { name: 'Havells Cooler 50L', sku: 'HV-CL50-GRY', category: catId('Home Appliances'), supplier: supId('TechHome Appliances Pvt Ltd'), brand: 'Havells', costPrice: 5200, sellingPrice: 6999, stockQuantity: 10, reorderLevel: 4, unit: 'pcs' },
    { name: 'Philips Mixer Grinder 750W', sku: 'PH-MG750-RD', category: catId('Home Appliances'), supplier: supId('TechHome Appliances Pvt Ltd'), brand: 'Philips', costPrice: 2200, sellingPrice: 2999, stockQuantity: 18, reorderLevel: 6, unit: 'pcs' },

    // Wearables
    { name: 'Noise ColorFit Pro 5', sku: 'NS-CFP5-BLK', category: catId('Wearables'), supplier: supId('Global Audio Traders'), brand: 'Noise', costPrice: 1900, sellingPrice: 2799, stockQuantity: 22, reorderLevel: 8, unit: 'pcs' },
    { name: 'Apple Watch SE (2nd Gen)', sku: 'AP-WSE2-40', category: catId('Wearables'), supplier: supId('Bharat Electronics Distributors'), brand: 'Apple', costPrice: 24000, sellingPrice: 28900, stockQuantity: 3, reorderLevel: 4, unit: 'pcs' },

    // Accessories
    { name: '20000mAh Power Bank', sku: 'PB-20K-BLK', category: catId('Accessories'), supplier: supId('Global Audio Traders'), brand: 'Mi', costPrice: 1200, sellingPrice: 1799, stockQuantity: 35, reorderLevel: 10, unit: 'pcs' },
    { name: 'Type-C Fast Charging Cable', sku: 'CB-TYPEC-1M', category: catId('Accessories'), supplier: supId('Global Audio Traders'), brand: 'Ambrane', costPrice: 150, sellingPrice: 299, stockQuantity: 80, reorderLevel: 20, unit: 'pcs' },
    { name: '65W GaN Fast Charger', sku: 'CH-65W-GAN', category: catId('Accessories'), supplier: supId('Global Audio Traders'), brand: 'Ambrane', costPrice: 900, sellingPrice: 1499, stockQuantity: 25, reorderLevel: 10, unit: 'pcs' },

    // Gaming
    { name: 'Sony PlayStation 5 Slim', sku: 'SN-PS5S-DIG', category: catId('Gaming'), supplier: supId('Samsung India Wholesale'), brand: 'Sony', costPrice: 42000, sellingPrice: 47990, stockQuantity: 2, reorderLevel: 3, unit: 'pcs' },
    { name: 'DualSense Wireless Controller', sku: 'SN-DS-WHT', category: catId('Gaming'), supplier: supId('Samsung India Wholesale'), brand: 'Sony', costPrice: 4200, sellingPrice: 5990, stockQuantity: 11, reorderLevel: 5, unit: 'pcs' },
  ]);

  const prodByName = (name) => products.find((p) => p.name === name);

  console.log('Creating purchase records...');
  await Purchase.create([
    {
      purchaseNumber: 'PO-1001',
      supplier: supId('Samsung India Wholesale'),
      items: [
        { product: prodByName('Samsung Galaxy S24')._id, quantity: 10, unitCost: 58000 },
        { product: prodByName('Samsung 55" Crystal UHD TV')._id, quantity: 3, unitCost: 42000 },
      ],
      totalAmount: 10 * 58000 + 3 * 42000,
      status: 'received',
      purchaseDate: new Date('2026-06-15'),
    },
    {
      purchaseNumber: 'PO-1002',
      supplier: supId('Global Audio Traders'),
      items: [
        { product: prodByName('boAt Airdopes 141')._id, quantity: 50, unitCost: 900 },
        { product: prodByName('20000mAh Power Bank')._id, quantity: 40, unitCost: 1200 },
      ],
      totalAmount: 50 * 900 + 40 * 1200,
      status: 'received',
      purchaseDate: new Date('2026-06-20'),
    },
    {
      purchaseNumber: 'PO-1003',
      supplier: supId('Bharat Electronics Distributors'),
      items: [{ product: prodByName('Redmi Note 13 Pro')._id, quantity: 30, unitCost: 19500 }],
      totalAmount: 30 * 19500,
      status: 'received',
      purchaseDate: new Date('2026-07-05'),
    },
  ]);

  console.log('Creating sale records...');
  await Sale.create([
    {
      invoiceNumber: 'INV-5001',
      customerName: 'Ankit Kumar',
      customerPhone: '9911223344',
      items: [
        { product: prodByName('Samsung Galaxy S24')._id, quantity: 1, unitPrice: 69999 },
        { product: prodByName('65W GaN Fast Charger')._id, quantity: 1, unitPrice: 1499 },
      ],
      totalAmount: 69999 + 1499,
      paymentMethod: 'upi',
      saleDate: new Date('2026-07-10'),
    },
    {
      invoiceNumber: 'INV-5002',
      customerName: 'Neha Gupta',
      customerPhone: '9911223355',
      items: [{ product: prodByName('boAt Airdopes 141')._id, quantity: 2, unitPrice: 1499 }],
      totalAmount: 2 * 1499,
      paymentMethod: 'cash',
      saleDate: new Date('2026-07-14'),
    },
    {
      invoiceNumber: 'INV-5003',
      customerName: 'Walk-in Customer',
      items: [
        { product: prodByName('Redmi Note 13 Pro')._id, quantity: 1, unitPrice: 23999 },
        { product: prodByName('Type-C Fast Charging Cable')._id, quantity: 2, unitPrice: 299 },
      ],
      totalAmount: 23999 + 2 * 299,
      paymentMethod: 'card',
      saleDate: new Date('2026-07-20'),
    },
    {
      invoiceNumber: 'INV-5004',
      customerName: 'Rohit Sharma',
      customerPhone: '9911223366',
      items: [{ product: prodByName('DualSense Wireless Controller')._id, quantity: 2, unitPrice: 5990 }],
      totalAmount: 2 * 5990,
      paymentMethod: 'upi',
      saleDate: new Date('2026-07-22'),
    },
  ]);

  console.log('✅ Seed complete — Electro Inventory is ready with electronics store demo data.');
  console.log('   Admin login → email: admin@electrostore.com | password: admin123');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
