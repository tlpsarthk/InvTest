const express = require('express');
const mongoose = require('mongoose');
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  const purchases = await Purchase.find()
    .populate('supplier', 'name')
    .populate('items.product', 'name sku')
    .sort({ createdAt: -1 });
  res.json(purchases);
});

router.get('/:id', async (req, res) => {
  const purchase = await Purchase.findById(req.params.id)
    .populate('supplier', 'name')
    .populate('items.product', 'name sku');
  if (!purchase) return res.status(404).json({ message: 'Purchase not found' });
  res.json(purchase);
});

// POST /api/purchases  -> stock-in: increments product stockQuantity
router.post('/', async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const { supplier, items, purchaseNumber, status } = req.body;

    if (!items || !items.length) {
      throw new Error('Purchase must include at least one item');
    }

    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.quantity * item.unitCost;
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stockQuantity: item.quantity } },
        { session }
      );
    }

    const purchase = await Purchase.create(
      [
        {
          purchaseNumber: purchaseNumber || `PO-${Date.now()}`,
          supplier,
          items,
          totalAmount,
          status: status || 'received',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    res.status(201).json(purchase[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
