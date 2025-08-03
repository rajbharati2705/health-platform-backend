CREATE TABLE organizations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organization_id INT NOT NULL,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  role ENUM('admin', 'doctor', 'nurse', 'care_coordinator') DEFAULT 'doctor',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

CREATE TABLE refresh_tokens (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  token TEXT NOT NULL,
  user_agent TEXT,
  ip_address VARCHAR(45),
  expires_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE patients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organization_id INT NOT NULL,
  full_name VARCHAR(255),
  dob DATE,
  gender ENUM('male', 'female', 'other'),
  phone VARCHAR(20),
  email VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

CREATE TABLE patient_care_team (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  user_id INT,
  role ENUM('doctor', 'nurse', 'coordinator'),
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE vitals_readings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  reading_type ENUM('bp', 'glucose', 'oxygen', 'temperature'),
  reading_value VARCHAR(50),
  reading_time DATETIME,
  source_device_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);

CREATE TABLE billing_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  provider_id INT,
  service_type ENUM('rpm', 'ccm', 'acpm'),
  amount DECIMAL(10, 2),
  status ENUM('pending', 'submitted', 'failed', 'paid'),
  billing_period_start DATETIME,
  billing_period_end DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (provider_id) REFERENCES users(id)
);

CREATE TABLE notifications_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  notification_type ENUM('sms', 'email', 'app'),
  message TEXT,
  status ENUM('sent', 'failed'),
  sent_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);

CREATE TABLE audit_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  action VARCHAR(255),
  entity VARCHAR(255),
  entity_id INT,
  actor_id INT,
  meta JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE TABLE feature_flags (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organization_id INT,
  flag_key VARCHAR(100),
  is_enabled BOOLEAN,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);
