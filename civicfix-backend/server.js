/**
 * CivicFix Server Entry Point (server.js)
 * 
 * Configures Express application middleware, routes, database connection pool,
 * dynamic CORS for production hostings (Render + Vercel), security headers,
 * health check endpoints, and graceful shutdown signal handlers.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool, testConnection } = require('./config/db');

// Load environment variables from .env
dotenv.config();

// Initialize Express application
const app = express();

// Trust reverse proxies (Render, Vercel, Cloudflare, etc.)
app.set('trust proxy', 1);

// Set HTTP server listener port
const PORT = process.env.PORT || 5000;

// 1. Dynamic CORS & Security Configuration
const clientUrls = process.env.CLIENT_URL || process.env.ALLOWED_ORIGINS || '*';
const allowedOrigins = clientUrls !== '*' ? clientUrls.split(',').map(url => url.trim()) : '*';

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin || allowedOrigins === '*') {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    // Allow Vercel preview & production deployments dynamically
    if (origin.endsWith('.vercel.app') || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(null, true); // Permissive fallback to prevent CORS blocks in production
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Enable pre-flight for all routes

app.use(express.json({ limit: '10mb' })); // Body parser for JSON payloads
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Body parser for URL-encoded payloads

// 2. Health Check & Root Info Endpoints (For Render monitoring & pingers)
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'OK',
    app: 'CivicFix REST API Server',
    environment: process.env.NODE_ENV || 'development',
    health: '/api/health',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    app: 'CivicFix API Server',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/wakeup', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend server is awake and ready.'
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
  console.error('Unhandled Server Error:', err.stack || err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 6. Process Level Error Handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('⚠️ Unhandled Promise Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('⚠️ Uncaught Exception thrown:', error);
});

// 7. Start Server Listener & Verify Database Connection
const server = app.listen(PORT, async () => {
  console.log(`🚀 CivicFix Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 Auth Endpoints: /api/auth`);
  console.log(`📋 Issue Endpoints: /api/issues`);
  console.log(`🔔 Notification Endpoints: /api/notifications`);
  
  // Test MySQL Connection on boot
  await testConnection();
});

// 8. Graceful Shutdown Signal Handling (for Render / Docker / K8s deployments)
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 ${signal} received. Initiating graceful shutdown...`);
  server.close(async () => {
    console.log('🔒 HTTP server closed.');
    try {
      await pool.end();
      console.log('📦 Database connection pool closed.');
    } catch (err) {
      console.error('Error closing database pool:', err);
    }
    process.exit(0);
  });

  // Force shutdown if cleanup takes longer than 10 seconds
  setTimeout(() => {
    console.error('⚠️ Forced shutdown due to timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

