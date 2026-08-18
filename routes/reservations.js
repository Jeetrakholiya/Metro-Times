const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const { verifyToken, requireAdmin, optionalAuth } = require('../middleware/auth');

// GET /api/reservations (Fetch In-Store Leads: Admin or User)
router.get('/', optionalAuth, async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.role === 'admin') {
      query = {};
    } else if (req.user) {
      query = {
        $or: [
          { userId: req.user.id },
          { phone: req.user.phone }
        ]
      };
    }

    const reservations = await Reservation.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: reservations.length, reservations });
  } catch (err) {
    console.error('Fetch reservations error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve reservations.' });
  }
});

// POST /api/reservations (Create Velvet Tray VIP Pass)
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { passId, customerName, phone, visitDate, interest, notes, watches } = req.body;

    if (!customerName) {
      return res.status(400).json({ success: false, message: 'Customer Name is required.' });
    }

    const genPassId = passId || ('VIP-MT-' + Math.floor(100000 + Math.random() * 900000));
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, '') : '';

    const reservation = new Reservation({
      passId: genPassId,
      userId: req.user ? req.user.id : null,
      customerName: customerName.trim(),
      phone: cleanPhone,
      visitDate: visitDate || 'Tomorrow',
      interest: interest || '',
      notes: notes || '',
      watches: watches || [],
      timestamp: new Date()
    });

    await reservation.save();
    return res.status(201).json({
      success: true,
      message: `VIP Pass #${reservation.passId} reserved successfully!`,
      reservation
    });
  } catch (err) {
    console.error('Create reservation error:', err);
    return res.status(500).json({ success: false, message: 'Failed to record reservation.', error: err.message });
  }
});

module.exports = router;
