const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Configure CORS for the React frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Parse incoming JSON and URL-encoded payloads
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health-check endpoint to verify server availability
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusConnect API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);

// Centralized 404 and error handling middleware (must be registered after all routes)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
