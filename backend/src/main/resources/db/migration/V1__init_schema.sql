-- V1__init_schema.sql

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
);

CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    location VARCHAR(200),
    status VARCHAR(20) NOT NULL,
    start_date DATE,
    end_date DATE,
    progress INT NOT NULL DEFAULT 0
);

CREATE TABLE budgets (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
    allocated NUMERIC(15, 2) NOT NULL,
    spent NUMERIC(15, 2) NOT NULL DEFAULT 0
);

CREATE TABLE expenses (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    date DATE NOT NULL,
    approved_by VARCHAR(150),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

CREATE TABLE materials (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    unit VARCHAR(30) NOT NULL,
    unit_price NUMERIC(15, 2) NOT NULL,
    minimum_stock INT NOT NULL DEFAULT 0,
    supplier VARCHAR(150)
);

-- Seed default users (passwords are BCrypt of 'password123')
INSERT INTO users (name, email, password, role) VALUES
    ('Admin User',       'admin@sda.com',      '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ADMIN'),
    ('John Engineer',    'engineer@sda.com',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ENGINEER'),
    ('Sarah Accountant', 'accountant@sda.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ACCOUNTANT'),
    ('Mike Leader',      'leader@sda.com',     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'LEADER');
