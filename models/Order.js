const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: String, required: true },
  qty: { type: Number, default: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  userId: { type: String, default: null },
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, default: 'Surat' },
  pincode: { type: String, required: true },
  paymentMethod: { type: String, default: 'Cash on Delivery' },
  deliveryPartner: { type: String, default: 'Porter Express' },
  items: [orderItemSchema],
  totalAmount: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'packed', 'dispatched', 'delivered', 'cancelled'],
    default: 'pending' 
  },
  porterTracking: { type: String, default: () => 'PORTR-SURAT-' + Math.floor(1000 + Math.random() * 9000) },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
