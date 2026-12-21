CREATE DATABASE job_tracker;
USE job_tracker;

CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  status ENUM('Applied','Interview','Offer','Rejected') DEFAULT 'Applied',
  applied_on DATE
);