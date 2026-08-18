-- CivicFix Master Database Schema - Layers 1, 2 & 3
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

-- 2. Departments Table
-- Campus administrative departments (e.g., Electrical, Sanitation, Plumbing, Civil)
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Categories Table
-- Issue categories mapped to responsible departments
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  department_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

-- 4. Issues Table
-- Stores reported civic/infrastructure issues with geolocation, images, priority, and status
CREATE TABLE IF NOT EXISTS issues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
  status ENUM('Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Verified') NOT NULL DEFAULT 'Reported',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 5. Issue Status History Table
-- Audit trail tracking status state changes over time
CREATE TABLE IF NOT EXISTS issue_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  old_status VARCHAR(50) NOT NULL,
  new_status VARCHAR(50) NOT NULL,
  changed_by INT NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Issue Assignments Table
-- Links assigned staff members to specific reported issues
CREATE TABLE IF NOT EXISTS issue_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  staff_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. Notifications Table
-- In-app notifications sent to citizens and staff regarding issue updates
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  issue_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE
);

-- Initial Seed Data for Departments & Categories
INSERT IGNORE INTO departments (id, name) VALUES
  (1, 'Electrical'),
  (2, 'Sanitation & Cleanliness'),
  (3, 'Plumbing & Water Supply'),
  (4, 'Civil & Infrastructure');

INSERT IGNORE INTO categories (id, name, department_id) VALUES
  (1, 'Broken Streetlight / Fan', 1),
  (2, 'Power Outage in Block', 1),
  (3, 'Garbage Overflow / Waste Collection', 2),
  (4, 'Washroom Sanitation', 2),
  (5, 'Water Leakage / Pipe Burst', 3),
  (6, 'No Water Supply in Hostel', 3),
  (7, 'Broken Window / Furniture', 4),
  (8, 'Pothole / Road Damage', 4);
