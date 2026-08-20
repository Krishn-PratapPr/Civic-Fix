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
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'civicfix_db',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,  // Maximum number of active connections in pool
  queueLimit: 0         // Unlimited queuing for connection requests
};

// Cloud/Remote MySQL hosts (e.g. Aiven, Railway, PlanetScale, TiDB) require SSL
if (process.env.DB_SSL === 'true' || (process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1')) {
  poolConfig.ssl = {
    rejectUnauthorized: false
  };
}

const pool = mysql.createPool(poolConfig);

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
    console.error('👉 Tip: Ensure MySQL is running and credentials in .env are correct.');
  }
}

module.exports = {
  pool,
  testConnection
};
