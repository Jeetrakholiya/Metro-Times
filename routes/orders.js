const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { verifyToken, requireAdmin, optionalAuth } = require('../middleware/auth');

// GET /api/orders (Fetch Orders: Admin sees all, User sees their own)
router.get('/', optionalAuth, async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.role === 'admin') {
      // Admin sees all
      query = {};
    } else if (req.user) {
      // User sees their own
      query = {
        $or: [
          { userId: req.user.id },
          { phone: req.user.phone }
        ]
      };
    } else if (req.query.phone) {
      query = { phone: req.query.phone.replace(/[^0-9]/g, '') };
    } else {
      // Default: Return public list if requested, or empty for non-auth
      const phoneParam = req.query.phone;
      if (phoneParam) query = { phone: phoneParam };
      else {
        // Return latest public orders for admin view fallback
        const orders = await Order.find().sort({ createdAt: -1 });
        return res.json({ success: true, count: orders.length, orders });
      }
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    console.error('Fetch orders error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve orders.' });
  }
});

// POST /api/orders (Place Porter Home Delivery Order)
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { orderId, customerName, phone, address, city, pincode, paymentMethod, items, totalAmount } = req.body;

    if (!customerName || !phone || !address || !pincode || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Missing required order details.' });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const genOrderId = orderId || ('ORD-MT-' + Math.floor(1000 + Math.random() * 9000));

    const order = new Order({
      orderId: genOrderId,
      userId: req.user ? req.user.id : null,
      customerName: customerName.trim(),
      phone: cleanPhone,
      address: address.trim(),
      city: city ? city.trim() : 'Surat',
      pincode: pincode.trim(),
      paymentMethod: paymentMethod || 'Cash on Delivery',
      deliveryPartner: 'Porter Express',
      items: items,
      totalAmount: totalAmount,
      status: 'pending',
      porterTracking: 'PORTR-SURAT-' + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date()
    });

    await order.save();
    return res.status(201).json({
      success: true,
      message: `Order #${order.orderId} registered successfully for Porter dispatch!`,
      order
    });
  } catch (err) {
    console.error('Place order error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process delivery order.', error: err.message });
  }
});

// PUT /api/orders/:orderId/status (Admin: Update Fulfillment Status)
router.put('/:orderId/status', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status, porterTracking } = req.body;
    const order = await Order.findOne({ orderId: req.params.orderId });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    if (status) order.status = status;
    if (porterTracking) order.porterTracking = porterTracking;

    await order.save();
    return res.json({ success: true, message: `Order status updated to ${order.status.toUpperCase()}`, order });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
});

module.exports = router;
