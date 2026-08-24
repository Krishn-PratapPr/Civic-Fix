/**
 * Database Configuration (config/db.js)
 * 
 * Sets up a MySQL connection pool using `mysql2/promise`.
 * Using a connection pool ensures efficient reuse of database connections
 * rather than creating and destroying a connection on every request.
 */

const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Create a connection pool configured via environment variables
const isProduction = process.env.NODE_ENV === 'production';
const isRemoteHost = process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1';
const requireSSL = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1' || isProduction || isRemoteHost;

const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'civicfix_db',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,  // Active pool limit
  queueLimit: 0,                                                         // Unlimited queuing
  enableKeepAlive: true,                                                  // Prevent idle connection drops on cloud DBs
  keepAliveInitialDelay: 10000,                                          // Ping server after 10s idle
  connectTimeout: 10000                                                  // 10s connection timeout
};

// Cloud/Remote MySQL hosts (e.g. Aiven, Railway, PlanetScale, TiDB, Cleardb) require SSL
if (requireSSL && process.env.DB_SSL !== 'false') {
  poolConfig.ssl = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
  };
}

const pool = mysql.createPool(poolConfig);

// Handle idle pool connection drops gracefully
pool.on('error', (err) => {
  console.error('⚠️ Unexpected MySQL pool connection error:', err.message);
});

/**
 * Utility function to test database connectivity.
 * Useful during server boot to ensure MySQL server is reachable.
 */
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully.');
    connection.release(); // Release connection back to pool
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('👉 Tip: Ensure database host is reachable and credentials in environment variables are correct.');
  }
}

module.exports = {
  pool,
  testConnection
};

