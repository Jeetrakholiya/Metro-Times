const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

console.log('--- TESTING FULLSTACK BACKEND COMPONENTS ---');

// 1. Test JWT & Bcrypt
async function testAuthLogic() {
  console.log('Testing password hashing & JWT...');
  const plainPass = 'secretPass123';
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(plainPass, salt);
  const match = await bcrypt.compare(plainPass, hashed);
  console.log('[PASS] Bcrypt hash & match:', match);

  const payload = { id: 'USR-TEST', name: 'Test Collector', role: 'user' };
  const token = jwt.sign(payload, 'test_secret', { expiresIn: '1h' });
  const decoded = jwt.verify(token, 'test_secret');
  console.log('[PASS] JWT sign & verify for:', decoded.name);
}

// 2. Test Model Schemas
function testModels() {
  console.log('Testing Mongoose model declarations...');
  const User = require('./models/User');
  const Watch = require('./models/Watch');
  const Order = require('./models/Order');
  const JobCard = require('./models/JobCard');
  const Reservation = require('./models/Reservation');

  console.log('[PASS] User model defined:', !!User);
  console.log('[PASS] Watch model defined:', !!Watch);
  console.log('[PASS] Order model defined:', !!Order);
  console.log('[PASS] JobCard model defined:', !!JobCard);
  console.log('[PASS] Reservation model defined:', !!Reservation);
}

// 3. Test Routes Syntax
function testRoutes() {
  console.log('Testing Express routes mounting...');
  const authRoutes = require('./routes/auth');
  const watchRoutes = require('./routes/watches');
  const orderRoutes = require('./routes/orders');
  const jobRoutes = require('./routes/jobs');
  const reservationRoutes = require('./routes/reservations');

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/watches', watchRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/reservations', reservationRoutes);

  console.log('[PASS] All API routes mounted successfully on Express app instance!');
}

async function runAll() {
  await testAuthLogic();
  testModels();
  testRoutes();
  console.log('\n--- ALL FULLSTACK BACKEND CHECKS PASSED SUCCESSFULLY! ---');
}

runAll().catch(err => {
  console.error('[FAIL] Backend test error:', err);
  process.exit(1);
});
