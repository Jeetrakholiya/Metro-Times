const express = require('express');
const router = express.Router();
const JobCard = require('../models/JobCard');
const { verifyToken, requireAdmin, optionalAuth } = require('../middleware/auth');

// GET /api/jobs (Search Job Card by Token ID or Phone Number)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { token, phone } = req.query;
    let query = {};

    if (token) {
      query.id = new RegExp('^' + token.trim(), 'i');
    } else if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      query.phone = new RegExp(cleanPhone + '$');
    } else if (req.user && req.user.role === 'admin') {
      query = {};
    } else {
      // Default: Return all cards for tracking list
      query = {};
    }

    const jobCards = await JobCard.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: jobCards.length, jobCards });
  } catch (err) {
    console.error('Fetch job cards error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve repair job cards.' });
  }
});

// POST /api/jobs (Admin: Create New Repair Job Card)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { customerName, phone, watchModel, serviceType, status, statusNotes, estimatedReady } = req.body;

    if (!customerName || !phone || !watchModel) {
      return res.status(400).json({ success: false, message: 'Customer Name, Phone, and Watch Model are required.' });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const newId = req.body.id || ('MT-' + Math.floor(1000 + Math.random() * 9000));
    const now = new Date();
    const est = estimatedReady || new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const currentStatus = status || 'received';
    const progressPct = currentStatus === 'ready' ? 100 : currentStatus === 'calibrating' ? 75 : currentStatus === 'in-progress' ? 40 : 15;

    const jobCard = new JobCard({
      id: newId,
      customerName: customerName.trim(),
      phone: cleanPhone,
      watchModel: watchModel.trim(),
      serviceType: serviceType || 'General Movement Service & Calibration',
      dropDate: now.toISOString().split('T')[0],
      estimatedReady: est,
      status: currentStatus,
      statusNotes: statusNotes || 'Watch logged into bench queue.',
      progressPct
    });

    await jobCard.save();
    return res.status(201).json({ success: true, message: `Job Card #${newId} created!`, jobCard });
  } catch (err) {
    console.error('Create job card error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create job card.' });
  }
});

// PUT /api/jobs/:id/status (Admin: Update Job Status)
router.put('/:id/status', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status, statusNotes } = req.body;
    const jobCard = await JobCard.findOne({ id: req.params.id });

    if (!jobCard) return res.status(404).json({ success: false, message: 'Job Card not found.' });

    if (status) {
      jobCard.status = status;
      jobCard.progressPct = status === 'ready' ? 100 : status === 'calibrating' ? 75 : status === 'in-progress' ? 40 : 15;
    }
    if (statusNotes) {
      jobCard.statusNotes = statusNotes;
    } else if (status === 'ready') {
      jobCard.statusNotes = 'Repair & quality checks 100% completed. Ready for collection at Surat boutique!';
    }

    await jobCard.save();
    return res.json({ success: true, message: `Job Card #${jobCard.id} updated to ${jobCard.status.toUpperCase()}`, jobCard });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update job card.' });
  }
});

module.exports = router;
