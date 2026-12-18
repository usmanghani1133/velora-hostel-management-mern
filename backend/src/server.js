const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const roomRoutes = require('./routes/roomRoutes');
const allocationRoutes = require('./routes/allocationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const envFile = process.env.ENV_FILE || '.env';
dotenv.config({ path: envFile });

const app = express();

// Middleware
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

// Ensure MongoDB connection is ready before handling requests (for both local & serverless runs)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (error) {
    return next(error);
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'ok',
    service: 'Velora Hostel Management API',
    database: dbReady ? 'connected' : 'connecting',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 Handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.name, err.message);

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format provided.' });
  }

  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({ message: firstError });
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      message: `Duplicate value error: this ${duplicateField} already exists.`,
    });
  }

  const isDatabaseError =
    err.name?.startsWith('Mongo') ||
    Boolean(err.errorResponse) ||
    /bad auth|authentication failed|topology|server selection|econnrefused|etimedout/i.test(
      err.message || ''
    );

  if (isDatabaseError) {
    return res.status(503).json({
      message: 'Database service is temporarily unavailable. Please try again in a moment.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    return res.status(statusCode).json({
      message: 'Something went wrong on the server. Please try again later.',
    });
  }

  return res.status(statusCode).json({
    message: err.message || 'Request failed.',
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB().catch(() => process.exit(1));

  app.listen(PORT, () => {
    console.log(`Velora Backend Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
