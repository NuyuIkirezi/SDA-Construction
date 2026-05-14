-- V2__seed_demo_data.sql
-- Demo users use the password: password

INSERT INTO users (name, email, password, role) VALUES
    ('Grace Site Admin', 'grace.admin@sda.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ADMIN'),
    ('David Site Engineer', 'david.engineer@sda.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ENGINEER'),
    ('Linda Finance Lead', 'linda.finance@sda.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'ACCOUNTANT'),
    ('Peter Project Leader', 'peter.leader@sda.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'LEADER')
ON CONFLICT (email) DO NOTHING;

INSERT INTO projects (name, description, location, status, start_date, end_date, progress) VALUES
    ('Kigali Heights Office Fit-Out', 'Interior partitioning, electrical works, HVAC balancing, and final finishes for a 12-floor office tower.', 'Kigali, Rwanda', 'IN_PROGRESS', '2026-01-12', '2026-09-30', 64),
    ('Nyamata Affordable Housing Phase 2', 'Construction of 84 residential units with shared parking, drainage, and community utility blocks.', 'Nyamata, Rwanda', 'IN_PROGRESS', '2025-11-03', '2026-12-18', 42),
    ('Remera School Classroom Block', 'New classroom wing with science lab, sanitation facilities, and paved student courtyard.', 'Remera, Kigali', 'PLANNING', '2026-06-01', '2027-02-20', 8),
    ('Musanze District Health Center Upgrade', 'Renovation of outpatient rooms, pharmacy storage, maternity ward, and backup water system.', 'Musanze, Rwanda', 'ON_HOLD', '2025-08-18', '2026-07-15', 57),
    ('Rubavu Lakeside Retail Plaza', 'Two-level retail plaza with steel canopy, drainage upgrades, and lake-facing public walkway.', 'Rubavu, Rwanda', 'COMPLETED', '2025-02-10', '2026-01-25', 100),
    ('Bugesera Logistics Warehouse', 'Pre-engineered warehouse, loading bays, fire suppression, and external hardstand works.', 'Bugesera, Rwanda', 'IN_PROGRESS', '2026-02-01', '2026-11-28', 31);

INSERT INTO budgets (project_id, allocated, spent)
SELECT id, allocated, spent
FROM (
    VALUES
        ('Kigali Heights Office Fit-Out', 185000000.00, 121350000.00),
        ('Nyamata Affordable Housing Phase 2', 620000000.00, 246700000.00),
        ('Remera School Classroom Block', 148000000.00, 9500000.00),
        ('Musanze District Health Center Upgrade', 97000000.00, 90300000.00),
        ('Rubavu Lakeside Retail Plaza', 255000000.00, 248900000.00),
        ('Bugesera Logistics Warehouse', 410000000.00, 118250000.00)
) AS seed(project_name, allocated, spent)
JOIN projects p ON p.name = seed.project_name;

INSERT INTO expenses (project_id, category, description, amount, date, approved_by, status)
SELECT p.id, seed.category, seed.description, seed.amount, seed.date, seed.approved_by, seed.status
FROM (
    VALUES
        ('Kigali Heights Office Fit-Out', 'Labor', 'January electrical subcontractor invoice', 28500000.00, '2026-02-03'::date, 'Grace Site Admin', 'APPROVED'),
        ('Kigali Heights Office Fit-Out', 'Materials', 'Gypsum boards, studs, insulation, and joint compound', 36750000.00, '2026-02-18'::date, 'Grace Site Admin', 'APPROVED'),
        ('Kigali Heights Office Fit-Out', 'Equipment', 'Scissor lift rental for atrium ceiling works', 7350000.00, '2026-03-06'::date, 'Peter Project Leader', 'APPROVED'),
        ('Kigali Heights Office Fit-Out', 'Permits', 'Fire safety inspection and compliance certificates', 1800000.00, '2026-03-21'::date, 'Pending', 'PENDING'),
        ('Nyamata Affordable Housing Phase 2', 'Materials', 'Cement, rebar, masonry blocks, and waterproofing', 126400000.00, '2026-01-25'::date, 'Linda Finance Lead', 'APPROVED'),
        ('Nyamata Affordable Housing Phase 2', 'Labor', 'Masonry crew payroll for blocks A to D', 58800000.00, '2026-02-28'::date, 'Linda Finance Lead', 'APPROVED'),
        ('Nyamata Affordable Housing Phase 2', 'Transport', 'Aggregate haulage from quarry to site', 18400000.00, '2026-03-14'::date, 'Peter Project Leader', 'APPROVED'),
        ('Nyamata Affordable Housing Phase 2', 'Equipment', 'Tower crane monthly service package', 9900000.00, '2026-04-08'::date, 'Pending', 'PENDING'),
        ('Remera School Classroom Block', 'Design', 'Architectural and structural design package', 7200000.00, '2026-04-02'::date, 'Grace Site Admin', 'APPROVED'),
        ('Remera School Classroom Block', 'Permits', 'District planning submission fees', 2300000.00, '2026-04-12'::date, 'Linda Finance Lead', 'APPROVED'),
        ('Remera School Classroom Block', 'Materials', 'Advance order for roofing sheets', 6100000.00, '2026-04-22'::date, 'Pending', 'PENDING'),
        ('Musanze District Health Center Upgrade', 'Materials', 'Medical-grade vinyl flooring and wall panels', 31200000.00, '2025-11-16'::date, 'Grace Site Admin', 'APPROVED'),
        ('Musanze District Health Center Upgrade', 'Labor', 'Renovation crew payroll and overtime', 42100000.00, '2026-01-30'::date, 'Peter Project Leader', 'APPROVED'),
        ('Musanze District Health Center Upgrade', 'Equipment', 'Temporary generator and site lighting rental', 17000000.00, '2026-02-19'::date, 'Linda Finance Lead', 'APPROVED'),
        ('Musanze District Health Center Upgrade', 'Materials', 'Duplicate plumbing fittings order', 4200000.00, '2026-03-01'::date, 'Linda Finance Lead', 'REJECTED'),
        ('Rubavu Lakeside Retail Plaza', 'Labor', 'Final finishing and punch-list labor', 55750000.00, '2025-12-15'::date, 'Grace Site Admin', 'APPROVED'),
        ('Rubavu Lakeside Retail Plaza', 'Materials', 'Facade panels, glazing, and steel canopy package', 139200000.00, '2025-12-23'::date, 'Grace Site Admin', 'APPROVED'),
        ('Rubavu Lakeside Retail Plaza', 'Landscaping', 'Walkway paving, benches, and planting', 53950000.00, '2026-01-18'::date, 'Peter Project Leader', 'APPROVED'),
        ('Bugesera Logistics Warehouse', 'Materials', 'Steel frame fabrication deposit', 84250000.00, '2026-03-05'::date, 'Linda Finance Lead', 'APPROVED'),
        ('Bugesera Logistics Warehouse', 'Equipment', 'Earthmoving equipment mobilization', 34000000.00, '2026-03-20'::date, 'Peter Project Leader', 'APPROVED'),
        ('Bugesera Logistics Warehouse', 'Safety', 'PPE, barriers, and site signage restock', 5200000.00, '2026-04-01'::date, 'Pending', 'PENDING')
) AS seed(project_name, category, description, amount, date, approved_by, status)
JOIN projects p ON p.name = seed.project_name;

INSERT INTO materials (name, category, quantity, unit, unit_price, minimum_stock, supplier) VALUES
    ('Portland Cement 42.5N', 'Cement', 840, 'bags', 12500.00, 200, 'Rwanda Cement Supply'),
    ('Reinforcement Steel Y12', 'Steel', 26, 'tons', 1320000.00, 8, 'Kigali Steel Traders'),
    ('Reinforcement Steel Y16', 'Steel', 11, 'tons', 1450000.00, 6, 'Kigali Steel Traders'),
    ('Concrete Blocks 200mm', 'Masonry', 18500, 'pieces', 780.00, 5000, 'Nyamata Block Works'),
    ('Washed Sand', 'Aggregates', 92, 'm3', 28500.00, 40, 'Eastern Quarry Ltd'),
    ('Crushed Stone 20mm', 'Aggregates', 37, 'm3', 33000.00, 45, 'Eastern Quarry Ltd'),
    ('Marine Plywood 18mm', 'Formwork', 145, 'sheets', 36500.00, 60, 'BuildMart Rwanda'),
    ('Gypsum Board 12mm', 'Finishes', 64, 'sheets', 18500.00, 120, 'Interior Systems Ltd'),
    ('Ceramic Floor Tiles', 'Finishes', 1180, 'm2', 14500.00, 350, 'Prime Tiles Rwanda'),
    ('PVC Conduit 25mm', 'Electrical', 910, 'meters', 1150.00, 300, 'ElectroServe Ltd'),
    ('Copper Cable 6mm', 'Electrical', 225, 'meters', 5200.00, 250, 'ElectroServe Ltd'),
    ('HDPE Pipe 63mm', 'Plumbing', 76, 'meters', 7800.00, 100, 'AquaFlow Supplies'),
    ('Roofing Sheets Gauge 28', 'Roofing', 340, 'sheets', 29500.00, 180, 'RoofLine Rwanda'),
    ('Safety Helmets', 'Safety', 43, 'pieces', 8500.00, 50, 'SafeSite Suppliers'),
    ('Reflective Vests', 'Safety', 28, 'pieces', 6500.00, 75, 'SafeSite Suppliers');
