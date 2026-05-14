-- V3__set_demo_account_passwords.sql
-- Demo users use the password: password123

UPDATE users
SET password = '$2a$10$7UqpFtaIQg44Q0PMlNN9E.sPvoijYV.Wlt8eSZDP6/yFBoLmmMTxm'
WHERE email IN (
    'admin@sda.com',
    'engineer@sda.com',
    'accountant@sda.com',
    'leader@sda.com',
    'grace.admin@sda.com',
    'david.engineer@sda.com',
    'linda.finance@sda.com',
    'peter.leader@sda.com'
);
