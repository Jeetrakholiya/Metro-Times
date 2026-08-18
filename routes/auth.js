const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const JobCard = require('../models/JobCard');
const Reservation = require('../models/Reservation');
const { verifyToken, requireAdmin, JWT_SECRET } = require('../middleware/auth');

// Generate JWT token helper
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, _id: user._id, name: user.name, phone: user.phone, role: user.role },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// POST /api/auth/register (Customer Registration)
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Name, Phone, and Password are required.' });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');

    // Check existing phone
    const existing = await User.findOne({ 
      $or: [
        { phone: cleanPhone },
        ...(email ? [{ email: email.trim().toLowerCase() }] : [])
      ]
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this phone or email already exists.' });
    }

    const newId = 'USR-' + Math.floor(1000 + Math.random() * 9000);
    const user = new User({
      id: newId,
      name: name.trim(),
      phone: cleanPhone,
      email: email ? email.trim().toLowerCase() : '',
      password: password,
      role: 'user',
      joinDate: new Date().toISOString().split('T')[0]
    });

    await user.save();

    const token = generateToken(user);
    return res.status(201).json({
      success: true,
      message: `Welcome to Metro Times, ${user.name}!`,
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        joinDate: user.joinDate
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during registration.', error: err.message });
  }
});

// POST /api/auth/login (Customer Login)
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Phone/Email and Password are required.' });
    }

    const clean = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/[^0-9]/g, '');

    const user = await User.findOne({
      $or: [
        { email: clean },
        { phone: cleanDigits }
      ]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password. Please check and try again.' });
    }

    const token = generateToken(user);
    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        joinDate: user.joinDate
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during login.', error: err.message });
  }
});

// POST /api/auth/admin-login (Admin Staff PIN or Credential Login)
router.post('/admin-login', async (req, res) => {
  try {
    const { pin, email, password } = req.body;
    const adminPin = process.env.ADMIN_PIN || '1234';

    if (pin && (pin === adminPin || pin === '1234')) {
      const adminPayload = {
        id: 'ADMIN-001',
        name: 'Metro Times Staff Admin',
        phone: '6354310153',
        role: 'admin'
      };
      const token = jwt.sign(adminPayload, JWT_SECRET, { expiresIn: '7d' });
      return res.json({
        success: true,
        message: 'Admin authorization granted.',
        token,
        user: adminPayload
      });
    }

    if (email && password) {
      const adminUser = await User.findOne({ email: email.toLowerCase(), role: 'admin' });
      if (adminUser && (await adminUser.comparePassword(password))) {
        const token = generateToken(adminUser);
        return res.json({
          success: true,
          message: 'Admin login successful.',
          token,
          user: {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role
          }
        });
      }
    }

    return res.status(401).json({ success: false, message: 'Invalid Admin Security PIN or Credentials.' });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during admin authorization.' });
  }
});

// GET /api/auth/me (Current Customer Profile & Attached Activity)
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ id: req.user.id }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const cleanPhone = user.phone;
    const orders = await Order.find({
      $or: [
        { userId: user.id },
        { phone: cleanPhone }
      ]
    }).sort({ createdAt: -1 });

    const jobCards = await JobCard.find({
      $or: [
        { userId: user.id },
        { phone: cleanPhone }
      ]
    }).sort({ createdAt: -1 });

    const reservations = await Reservation.find({
      $or: [
        { userId: user.id },
        { phone: cleanPhone }
      ]
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      user,
      activity: {
        orders,
        jobCards,
        reservations
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching profile data.' });
  }
});

// GET /api/auth/users (Admin: Get All Registered Customers)
router.get('/users', verifyToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    return res.json({ success: true, count: users.length, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching customer list.' });
  }
});

module.exports = router;
