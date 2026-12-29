-- ==========================================================
-- SMART LIVESTOCK FARM MANAGEMENT SYSTEM
-- MySQL Relational Database Schema & Initial Data
-- Academic Final Year Project / Lab Defense
-- ==========================================================

DROP DATABASE IF EXISTS smart_livestock_db;
CREATE DATABASE smart_livestock_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_livestock_db;

-- ----------------------------------------------------------
-- 1. Table: users (System authentication & Role-Based Access)
-- ----------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Farm Worker', -- 'Farm Owner', 'Farm Worker', 'Veterinary Officer', 'Feed & Operations Lead'
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, password, full_name, role, email) VALUES
('owner', 'owner123', 'Engr. Rafiqul Islam', 'Farm Owner', 'rafiq@greenvalleyagro.com'),
('worker', 'worker123', 'Md. Sujon Mia', 'Farm Worker', 'sujon@greenvalleyagro.com'),
('vet', 'vet123', 'Dr. Nusrat Jahan, DVM', 'Veterinary Officer', 'dr.nusrat@greenvalleyagro.com'),
('manager', 'manager123', 'Md. Kamal Hossain', 'Feed & Operations Lead', 'kamal@greenvalleyagro.com');

-- ----------------------------------------------------------
-- 2. Table: animals (Livestock Master Record)
-- ----------------------------------------------------------
CREATE TABLE animals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tag_id VARCHAR(50) NOT NULL UNIQUE,
    rfid_code VARCHAR(100),
    name VARCHAR(100) NOT NULL,
    species VARCHAR(50) NOT NULL, -- 'Cattle', 'Goat', 'Sheep', 'Poultry'
    breed VARCHAR(100),
    gender VARCHAR(20) NOT NULL, -- 'Female', 'Male'
    dob DATE,
    weight_kg DOUBLE DEFAULT 0.0,
    bcs DOUBLE DEFAULT 3.0, -- Body Condition Score 1.0 - 5.0
    status VARCHAR(50) NOT NULL DEFAULT 'Healthy', -- 'Healthy', 'Lactating', 'Pregnant', 'Under Treatment', 'Quarantined', 'Dry'
    shed_location VARCHAR(100),
    daily_milk_yield DOUBLE DEFAULT 0.0,
    daily_feed_intake DOUBLE DEFAULT 0.0,
    image_url TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO animals (tag_id, rfid_code, name, species, breed, gender, dob, weight_kg, bcs, status, shed_location, daily_milk_yield, daily_feed_intake, image_url, notes) VALUES
('BD-COW-101', '982000418291001', 'Shurabhi', 'Cattle', 'Holstein-Friesian Cross', 'Female', '2022-04-15', 465.0, 3.25, 'Lactating', 'Dairy Barn A - Stall 04', 24.5, 38.0, 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80', 'High producer. Peak yield above 24L. In 2nd lactation cycle.'),
('BD-COW-104', '982000418291004', 'Padma', 'Cattle', 'Sahiwal Dairy', 'Female', '2021-11-20', 420.0, 3.50, 'Lactating', 'Dairy Barn A - Stall 07', 16.2, 32.0, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80', 'High heat tolerance, produces A2 beta-casein rich 4.6% butterfat milk.'),
('BD-COW-108', '982000418291008', 'Rupomoti', 'Cattle', 'Red Chittagong', 'Female', '2023-02-14', 310.0, 3.00, 'Under Treatment', 'Clinic Pen 02', 7.5, 22.0, 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80', 'Subclinical mastitis in left front quarter. Intramammary antibiotic active. Milk withholding.'),
('BD-COW-112', '982000418291012', 'Bijli', 'Cattle', 'Jersey Cross', 'Female', '2022-08-01', 390.0, 3.25, 'Pregnant', 'Dry Cow Shed - Pen 01', 0.0, 26.0, 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=600&q=80', 'Artificial Insemination confirmed pregnant. Expected calving in 60 days.'),
('BD-COW-115', '982000418291015', 'Sultan', 'Cattle', 'Brahman Cross', 'Male', '2022-01-10', 580.0, 4.00, 'Healthy', 'Breeding Stall 01', 0.0, 42.0, 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80', 'Breeding stud bull with excellent muscular conformation.'),
('BD-GT-201', '982000418292201', 'Kajoli', 'Goat', 'Black Bengal', 'Female', '2023-06-12', 28.5, 3.20, 'Pregnant', 'Goat Shed B - Pen 03', 1.4, 3.2, 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80', 'Twin gestation confirmed via ultrasound on Day 45.'),
('BD-GT-205', '982000418292205', 'Titas', 'Goat', 'Jamnapari Buck', 'Male', '2022-09-05', 45.0, 3.50, 'Healthy', 'Goat Shed B - Pen 01', 0.0, 4.5, 'https://images.unsplash.com/photo-1563281577-a7be47e20db9?auto=format&fit=crop&w=600&q=80', 'Pedigree sire for crossbreeding program.'),
('BD-SH-301', '982000418293301', 'Meghna', 'Sheep', 'Garole Native', 'Female', '2023-01-20', 22.0, 3.00, 'Healthy', 'Sheep Paddock C', 0.8, 2.5, 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80', 'High prolificacy indigenous mutton sheep.');

-- ----------------------------------------------------------
-- 3. Table: health_records (Clinical Diagnoses & Treatment)
-- ----------------------------------------------------------
CREATE TABLE health_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    animal_tag VARCHAR(50) NOT NULL,
    diagnosis VARCHAR(200) NOT NULL,
    symptoms TEXT,
    treatment TEXT,
    medication VARCHAR(200),
    withdrawal_ends DATE,
    veterinarian VARCHAR(100),
    severity VARCHAR(20) DEFAULT 'moderate', -- 'mild', 'moderate', 'severe'
    treatment_cost DOUBLE DEFAULT 0.0,
    record_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (animal_tag) REFERENCES animals(tag_id) ON DELETE CASCADE
);

INSERT INTO health_records (animal_tag, diagnosis, symptoms, treatment, medication, withdrawal_ends, veterinarian, severity, treatment_cost, record_date) VALUES
('BD-COW-108', 'Subclinical Mastitis (Streptococcus)', 'High somatic cell count, mild swelling in left front quarter', 'Intramammary antibiotic infusion & anti-inflammatory', 'Cloxacillin + Meloxicam', '2026-10-12', 'Dr. Nusrat Jahan', 'severe', 5400.0, '2026-10-04'),
('BD-COW-101', 'Subacute Ruminal Acidosis (SARA)', 'Reduced rumination rate, loose manure consistency', 'Sodium bicarbonate buffer drench & high roughage diet', 'Oral Rumen Buffer 250g', NULL, 'Dr. Nusrat Jahan', 'moderate', 2200.0, '2026-09-22'),
('BD-GT-201', 'Gastrointestinal Nematode Infection', 'Pale mucous membranes, mild lethargy, rough hair coat', 'Broad spectrum anthelmintic drench', 'Albendazole 10% drench', NULL, 'Dr. Nusrat Jahan', 'mild', 1000.0, '2026-09-15');

-- ----------------------------------------------------------
-- 4. Table: vaccinations (Immunization Schedule & Status)
-- ----------------------------------------------------------
CREATE TABLE vaccinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    animal_tag VARCHAR(50) NOT NULL,
    vaccine_name VARCHAR(100) NOT NULL,
    disease_target VARCHAR(150) NOT NULL,
    dose_number INT DEFAULT 1,
    administered_date DATE NOT NULL,
    next_due_date DATE NOT NULL,
    batch_number VARCHAR(50),
    veterinarian VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Completed', -- 'Completed', 'Upcoming', 'Overdue'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (animal_tag) REFERENCES animals(tag_id) ON DELETE CASCADE
);

INSERT INTO vaccinations (animal_tag, vaccine_name, disease_target, dose_number, administered_date, next_due_date, batch_number, veterinarian, status) VALUES
('BD-COW-101', 'Aftovaxpur (Trivalent)', 'Foot and Mouth Disease (FMD)', 3, '2026-08-10', '2027-02-10', 'FMD-2026-B88', 'Dr. Nusrat Jahan', 'Completed'),
('BD-COW-104', 'Aftovaxpur (Trivalent)', 'Foot and Mouth Disease (FMD)', 2, '2026-08-10', '2027-02-10', 'FMD-2026-B88', 'Dr. Nusrat Jahan', 'Completed'),
('BD-COW-108', 'Anthravax Live Spore', 'Anthrax (Bacillus anthracis)', 1, '2026-05-15', '2027-05-15', 'ANT-9041', 'Dr. Nusrat Jahan', 'Completed'),
('BD-GT-201', 'PPR-VAC Live Attenuated', 'Peste des Petits Ruminants (PPR)', 1, '2026-07-20', '2027-07-20', 'PPR-2026-03', 'Dr. Nusrat Jahan', 'Completed'),
('BD-COW-112', 'Bovilis BVD', 'Bovine Viral Diarrhea (BVD)', 1, '2026-09-01', '2026-10-15', 'BVD-4412', 'Dr. Nusrat Jahan', 'Upcoming');

-- ----------------------------------------------------------
-- 5. Table: feed_inventory (Feed Warehouse & Cost Tracking)
-- ----------------------------------------------------------
CREATE TABLE feed_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Roughage', 'Concentrate', 'Silage', 'Supplement'
    current_stock_kg DOUBLE NOT NULL,
    min_threshold_kg DOUBLE NOT NULL,
    cost_per_kg DOUBLE NOT NULL, -- in BDT (৳)
    daily_consumption_kg DOUBLE NOT NULL,
    supplier VARCHAR(100),
    last_restocked DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO feed_inventory (name, category, current_stock_kg, min_threshold_kg, cost_per_kg, daily_consumption_kg, supplier, last_restocked) VALUES
('Super Napier Grass (Fresh Green)', 'Roughage', 1250.0, 500.0, 5.0, 180.0, 'Farm Fodder Plot 01', '2026-10-04'),
('Whole Plant Corn / Maize Silage', 'Silage', 3400.0, 1000.0, 10.0, 120.0, 'Agro Feeds Ltd.', '2026-09-28'),
('High-Lactation Compound Dairy Mash (18% CP)', 'Concentrate', 420.0, 500.0, 46.0, 75.0, 'Mega Feeds Bangladesh', '2026-09-25'),
('De-oiled Rice Bran (DORB)', 'Concentrate', 850.0, 300.0, 26.0, 45.0, 'Sultana Rice Mills', '2026-10-01'),
('Chelated Multi-Mineral & Vitamin Pre-mix', 'Supplement', 35.0, 40.0, 250.0, 3.5, 'Square Pharmaceuticals Agro', '2026-09-18');

-- ----------------------------------------------------------
-- 6. Table: production_logs (Milk, Egg & Yield Records)
-- ----------------------------------------------------------
CREATE TABLE production_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    animal_tag VARCHAR(50) NOT NULL,
    species VARCHAR(50) NOT NULL,
    session VARCHAR(20) NOT NULL, -- 'Morning', 'Evening', 'Daily Total'
    yield_quantity DOUBLE NOT NULL, -- Liters for milk, pcs for eggs
    fat_percentage DOUBLE DEFAULT 0.0,
    snf_percentage DOUBLE DEFAULT 0.0, -- Solids Not Fat
    milker VARCHAR(100),
    log_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (animal_tag) REFERENCES animals(tag_id) ON DELETE CASCADE
);

INSERT INTO production_logs (animal_tag, species, session, yield_quantity, fat_percentage, snf_percentage, milker, log_date) VALUES
('BD-COW-101', 'Cattle', 'Morning', 14.2, 3.9, 8.6, 'Sujon Mia', CURDATE()),
('BD-COW-101', 'Cattle', 'Evening', 10.3, 4.1, 8.7, 'Sujon Mia', CURDATE()),
('BD-COW-104', 'Cattle', 'Morning', 9.5, 4.6, 8.9, 'Sujon Mia', CURDATE()),
('BD-COW-104', 'Cattle', 'Evening', 6.7, 4.7, 9.0, 'Sujon Mia', CURDATE()),
('BD-COW-108', 'Cattle', 'Morning', 4.5, 3.2, 8.0, 'Harun Rashid', CURDATE()),
('BD-GT-201', 'Goat', 'Morning', 0.9, 4.2, 8.5, 'Harun Rashid', CURDATE()),
('BD-COW-101', 'Cattle', 'Morning', 13.8, 3.9, 8.5, 'Sujon Mia', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
('BD-COW-101', 'Cattle', 'Evening', 10.1, 4.0, 8.6, 'Sujon Mia', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
('BD-COW-104', 'Cattle', 'Morning', 9.2, 4.5, 8.8, 'Sujon Mia', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
('BD-COW-104', 'Cattle', 'Evening', 6.8, 4.6, 8.9, 'Sujon Mia', DATE_SUB(CURDATE(), INTERVAL 1 DAY));

-- ----------------------------------------------------------
-- 7. Table: alerts (Automated Notification & Reminders)
-- ----------------------------------------------------------
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Health', 'Feed', 'Production', 'Vaccination', 'Environment'
    severity VARCHAR(20) NOT NULL, -- 'critical', 'warning', 'info'
    related_tag VARCHAR(50),
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO alerts (title, message, category, severity, related_tag, is_resolved) VALUES
('Antibiotic Milk Withholding Active', 'BD-COW-108 undergoing Cloxacillin treatment. Discard all milk until 2026-10-12.', 'Health', 'critical', 'BD-COW-108', FALSE),
('Feed Inventory Low: Dairy Compound Mash', 'Stock at 420 kg (safety buffer threshold 500 kg). Order restock within 48 hours.', 'Feed', 'warning', NULL, FALSE),
('Vaccination Booster Due in 9 Days', 'BD-COW-112 Bovine Viral Diarrhea (BVD) Booster due on 2026-10-15.', 'Vaccination', 'info', 'BD-COW-112', FALSE),
('Barn THI Heat Stress Warning', 'Temperature-Humidity Index at 74.2. Turn on cooling exhaust fans and misters.', 'Environment', 'warning', NULL, FALSE);
