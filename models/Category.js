const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true, default: '' },
    icon: { type: String, default: '📦' }, // small emoji/icon tag shown in UI
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
