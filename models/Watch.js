const mongoose = require('mongoose');

const watchSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  brand: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: String, required: true },
  rawPrice: { type: Number, required: true },
  movement: { type: String, default: 'Japanese Precision Caliber' },
  dialSize: { type: String, required: true },
  caseThickness: { type: String, default: '11mm' },
  glass: { type: String, default: 'Sapphire Crystal Coated' },
  strap: { type: String, default: 'Solid Stainless Steel' },
  waterResistance: { type: String, default: '50M (5 ATM)' },
  tag: { type: String, default: 'Vault Selection' },
  description: { type: String, default: '' },
  image: { type: String, required: true },
  images: [{ type: String }],
  inStock: { type: Boolean, default: true },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Watch', watchSchema);
