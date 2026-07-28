const express = require('express');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const Purchase = require('../models/Purchase');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/dashboard/summary
router.get('/summary', async (req, res) => {
  const [productCount, categoryCount, supplierCount, products, sales, purchases] =
    await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Supplier.countDocuments(),
      Product.find(),
      Sale.find(),
      Purchase.find(),
    ]);

  const inventoryValue = products.reduce((sum, p) => sum + p.costPrice * p.stockQuantity, 0);
  const lowStockCount = products.filter(
    (p) => p.stockQuantity > 0 && p.stockQuantity <= p.reorderLevel
  ).length;
  const outOfStockCount = products.filter((p) => p.stockQuantity === 0).length;
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalPurchaseSpend = purchases.reduce((sum, p) => sum + p.totalAmount, 0);

  res.json({
    productCount,
    categoryCount,
    supplierCount,
    inventoryValue,
    lowStockCount,
    outOfStockCount,
    totalRevenue,
    totalPurchaseSpend,
    salesCount: sales.length,
    purchaseCount: purchases.length,
  });
});

// GET /api/dashboard/top-selling
router.get('/top-selling', async (req, res) => {
  const result = await Sale.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        totalQty: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.unitPrice'] } },
      },
    },
    { $sort: { totalQty: -1 } },
    { $limit: 5 },
    {
      $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' },
    },
    { $unwind: '$product' },
    { $project: { name: '$product.name', sku: '$product.sku', totalQty: 1, totalRevenue: 1 } },
  ]);
  res.json(result);
});

// GET /api/dashboard/category-breakdown
router.get('/category-breakdown', async (req, res) => {
  const result = await Product.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        stockValue: { $sum: { $multiply: ['$costPrice', '$stockQuantity'] } },
      },
    },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { name: '$category.name', icon: '$category.icon', count: 1, stockValue: 1 } },
    { $sort: { count: -1 } },
  ]);
  res.json(result);
});

module.exports = router;
