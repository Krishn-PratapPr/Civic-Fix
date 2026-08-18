/**
 * CivicFix Server Entry Point (server.js)
 * 
 * Configures Express application middleware, routes, database connection pool,
 * and starts the HTTP server listener.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection } = require('./config/db');

// Load environment variables from .env
dotenv.config();

// Initialize Express application
const app = express();

// Set HTTP server listener port
const PORT = process.env.PORT || 5000;

// 1. Core Global Middlewares
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Body parser for JSON payloads
app.use(express.urlencoded({ extended: true })); // Body parser for URL-encoded payloads

// 2. Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    app: 'CivicFix API Server',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 3. Mount Application Routes
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/notifications', notificationRoutes);

// 4. Catch-all for Undefined Routes (404 Handler)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}. Route not found.`
  });
});

// 5. Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 6. Start Server Listener & Verify Database Connection
app.listen(PORT, async () => {
  console.log(`🚀 CivicFix Server running on port ${PORT}`);
  console.log(`📡 Base URL: http://localhost:${PORT}`);
  console.log(`🔑 Auth Endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`📋 Issue Endpoints: http://localhost:${PORT}/api/issues`);
  console.log(`🔔 Notification Endpoints: http://localhost:${PORT}/api/notifications`);
  
  // Test MySQL Connection on boot
  await testConnection();
});
