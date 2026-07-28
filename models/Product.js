const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    brand: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    costPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    reorderLevel: { type: Number, default: 5 },
    unit: { type: String, default: 'pcs' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

productSchema.virtual('stockStatus').get(function () {
  if (this.stockQuantity === 0) return 'Out of Stock';
  if (this.stockQuantity <= this.reorderLevel) return 'Low Stock';
  return 'In Stock';
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
