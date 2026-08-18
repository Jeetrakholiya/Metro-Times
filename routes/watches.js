const express = require('express');
const router = express.Router();
const Watch = require('../models/Watch');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// GET /api/watches (Public: Fetch Watch Catalog)
router.get('/', async (req, res) => {
  try {
    const { category, brand, search, featured } = req.query;
    let query = {};

    if (category && category !== 'all') query.category = category;
    if (brand) query.brand = new RegExp(brand, 'i');
    if (featured) query.featured = (featured === 'true');
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { description: searchRegex },
        { movement: searchRegex },
        { dialSize: searchRegex }
      ];
    }

    const watches = await Watch.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: watches.length, watches });
  } catch (err) {
    console.error('Fetch watches error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve watches catalog.' });
  }
});

// GET /api/watches/:id (Public: Get Single Watch)
router.get('/:id', async (req, res) => {
  try {
    const watch = await Watch.findOne({ id: req.params.id });
    if (!watch) return res.status(404).json({ success: false, message: 'Timepiece not found.' });
    return res.json({ success: true, watch });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving timepiece.' });
  }
});

// POST /api/watches (Admin: Add Timepiece with Photo)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    if (!data.name || !data.price || !data.dialSize) {
      return res.status(400).json({ success: false, message: 'Name, Price, and Dial Size are required.' });
    }

    const rawPrice = parseInt(String(data.price).replace(/[^0-9]/g, '')) || 9999;
    const newId = data.id || ('MT-' + Math.floor(100 + Math.random() * 900));
    const imagesList = Array.isArray(data.images) && data.images.length > 0
      ? data.images
      : [data.image || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80'];

    const watch = new Watch({
      id: newId,
      name: data.name,
      brand: data.brand || 'Crony Watches',
      category: data.category || 'Men',
      price: String(data.price).startsWith('₹') ? data.price : `₹ ${data.price}`,
      rawPrice: rawPrice,
      movement: data.movement || 'Japanese Precision Caliber',
      dialSize: String(data.dialSize).endsWith('mm') ? data.dialSize : `${data.dialSize}mm`,
      caseThickness: data.caseThickness || '11mm',
      glass: data.glass || 'Sapphire Crystal Coated',
      strap: data.strap || 'Stainless Steel / IPG Gold',
      waterResistance: data.waterResistance || '50M (5 ATM)',
      tag: data.tag || 'New Collection',
      description: data.description || '',
      image: imagesList[0],
      images: imagesList,
      inStock: data.inStock !== false,
      featured: data.featured === true
    });

    await watch.save();
    return res.status(201).json({ success: true, message: 'Watch added to catalog.', watch });
  } catch (err) {
    console.error('Create watch error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create watch.', error: err.message });
  }
});

// PUT /api/watches/:id (Admin: Update Timepiece)
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const watch = await Watch.findOne({
      $or: [
        { id: req.params.id },
        { id: new RegExp('^' + req.params.id + '$', 'i') }
      ]
    });
    if (!watch) return res.status(404).json({ success: false, message: 'Watch not found.' });

    Object.assign(watch, req.body);
    if (req.body.price) {
      watch.rawPrice = parseInt(String(req.body.price).replace(/[^0-9]/g, '')) || watch.rawPrice;
    }
    if (Array.isArray(req.body.images) && req.body.images.length > 0) {
      watch.images = req.body.images;
      watch.image = req.body.images[0];
    }
    await watch.save();
    return res.json({ success: true, message: 'Watch updated.', watch });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update watch.' });
  }
});

// DELETE /api/watches/:id (Admin: Delete Timepiece)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const result = await Watch.findOneAndDelete({ id: req.params.id });
    if (!result) return res.status(404).json({ success: false, message: 'Watch not found.' });
    return res.json({ success: true, message: 'Watch removed from showcase.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete watch.' });
  }
});

module.exports = router;
