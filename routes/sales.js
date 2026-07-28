const express = require('express');
const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  const sales = await Sale.find().populate('items.product', 'name sku').sort({ createdAt: -1 });
  res.json(sales);
});

router.get('/:id', async (req, res) => {
  const sale = await Sale.findById(req.params.id).populate('items.product', 'name sku');
  if (!sale) return res.status(404).json({ message: 'Sale not found' });
  res.json(sale);
});

// POST /api/sales -> stock-out: validates and decrements product stockQuantity
router.post('/', async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const { customerName, customerPhone, items, invoiceNumber, paymentMethod } = req.body;

    if (!items || !items.length) {
      throw new Error('Sale must include at least one item');
    }

    let totalAmount = 0;
    for (const item of items) {
      const product = await Product.findById(item.product).session(session);
      if (!product) throw new Error('Product not found: ' + item.product);
      if (product.stockQuantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name} (available: ${product.stockQuantity})`);
      }
      totalAmount += item.quantity * item.unitPrice;
      product.stockQuantity -= item.quantity;
      await product.save({ session });
    }

    const sale = await Sale.create(
      [
        {
          invoiceNumber: invoiceNumber || `INV-${Date.now()}`,
          customerName,
          customerPhone,
          items,
          totalAmount,
          paymentMethod,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    res.status(201).json(sale[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
