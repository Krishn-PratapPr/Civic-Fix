-- CivicFix Master Database Schema - Layer 1
-- Database Creation
CREATE DATABASE IF NOT EXISTS civicfix_db;
USE civicfix_db;

-- 1. Users Table
-- Stores user accounts with role-based access control (citizen, staff, admin)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('citizen', 'staff', 'admin') NOT NULL DEFAULT 'citizen',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
