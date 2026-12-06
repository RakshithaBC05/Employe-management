-- Optional: Hibernate (ddl-auto=update) creates this automatically.
CREATE DATABASE IF NOT EXISTS employee_db;
USE employee_db;

CREATE TABLE IF NOT EXISTS Employee (
    Empno   INT           NOT NULL AUTO_INCREMENT,
    EmpName VARCHAR(100)  NOT NULL,
    DoJ     DATE          NOT NULL,
    Gender  VARCHAR(10)   NOT NULL,
    Bsalary DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (Empno)
);

-- Sample data (optional)
INSERT INTO Employee (EmpName, DoJ, Gender, Bsalary) VALUES
('Anil Kumar',  '2015-06-15', 'Male',   55000.00),
('Asha Rao',    '2019-01-10', 'Female', 62000.50),
('Bharath Shetty','2022-03-01','Male',  38000.00),
('Divya Nayak', '2010-09-20', 'Female', 85000.00);
