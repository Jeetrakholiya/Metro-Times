const mongoose = require('mongoose');

const jobCardSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, default: null },
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  watchModel: { type: String, required: true },
  serviceType: { type: String, required: true },
  dropDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
  estimatedReady: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['received', 'in-progress', 'calibrating', 'ready', 'delivered'],
    default: 'received' 
  },
  statusNotes: { type: String, default: 'Watch logged into bench queue.' },
  progressPct: { type: Number, default: 15 }
}, { timestamps: true });

module.exports = mongoose.model('JobCard', jobCardSchema);
