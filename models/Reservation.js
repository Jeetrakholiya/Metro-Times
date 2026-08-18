const mongoose = require('mongoose');

const reservationWatchSchema = new mongoose.Schema({
  id: { type: String },
  name: { type: String },
  price: { type: String }
}, { _id: false });

const reservationSchema = new mongoose.Schema({
  passId: { type: String, required: true, unique: true },
  userId: { type: String, default: null },
  customerName: { type: String, required: true },
  phone: { type: String, default: '' },
  visitDate: { type: String, default: 'Tomorrow' },
  interest: { type: String, default: '' },
  notes: { type: String, default: '' },
  watches: [reservationWatchSchema],
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);
