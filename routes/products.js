const express = require('express');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/products?search=&category=&stock=low
router.get('/', async (req, res) => {
  const { search, category, stock } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
    ];
  }
  if (category) query.category = category;

  let products = await Product.find(query)
    .populate('category', 'name icon')
    .populate('supplier', 'name')
    .sort({ createdAt: -1 });

  if (stock === 'low') {
    products = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.reorderLevel);
  } else if (stock === 'out') {
    products = products.filter((p) => p.stockQuantity === 0);
  }

  res.json(products);
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name icon')
    .populate('supplier', 'name');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

module.exports = router;
