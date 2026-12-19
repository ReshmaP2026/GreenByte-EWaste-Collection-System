USE ewaste_dbb;

CREATE TABLE IF NOT EXISTS users(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(15),
    password VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS pickup_requests(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(100),
    waste_type VARCHAR(100),
    quantity VARCHAR(50),
    pickup_date DATE,
    address TEXT,
    status VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS rewards(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(100),
    points INT
);

CREATE TABLE IF NOT EXISTS admin(
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50),
    password VARCHAR(50)
);

INSERT INTO admin(username,password)
SELECT 'admin','admin123'
WHERE NOT EXISTS (
    SELECT * FROM admin WHERE username='admin'
);

SHOW TABLES;
use ewaste_dbb;
select * from admin;