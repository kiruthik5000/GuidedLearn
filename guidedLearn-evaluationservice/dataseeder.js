import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const snapshotsDir = path.join(__dirname, "snapshots");
if (!fs.existsSync(snapshotsDir)) {
    fs.mkdirSync(snapshotsDir, { recursive: true });
}

const dbPath = path.join(snapshotsDir, "test_v1.db");

// Remove existing snapshot database if it exists for a fresh seed
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// 1. Create Tables
db.exec(`
    CREATE TABLE departments (
        department_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        location TEXT NOT NULL,
        budget REAL NOT NULL
    );

    CREATE TABLE employees (
        employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        hire_date TEXT NOT NULL,
        salary REAL NOT NULL,
        department_id INTEGER,
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );

    CREATE TABLE projects (
        project_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        department_id INTEGER,
        budget REAL NOT NULL,
        status TEXT CHECK(status IN ('Planning', 'Active', 'Completed', 'On Hold')),
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );

    CREATE TABLE employee_projects (
        employee_id INTEGER,
        project_id INTEGER,
        role TEXT NOT NULL,
        hours_allocated INTEGER NOT NULL,
        PRIMARY KEY (employee_id, project_id),
        FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
        FOREIGN KEY (project_id) REFERENCES projects(project_id)
    );

    CREATE TABLE performance_reviews (
        review_id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        review_date TEXT NOT NULL,
        rating INTEGER CHECK(rating BETWEEN 1 AND 5),
        comments TEXT,
        FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
    );
`);

// 2. Seed Data

// Departments (5 rows)
const insertDepartment = db.prepare(`
    INSERT INTO departments (name, location, budget) VALUES (?, ?, ?)
`);
const departments = [
    ["Engineering", "Building A", 500000.00],
    ["Human Resources", "Building B", 150000.00],
    ["Marketing", "Building C", 250000.00],
    ["Finance", "Building B", 350000.00],
    ["Sales", "Building C", 400000.00]
];
departments.forEach(dept => insertDepartment.run(...dept));

// Employees (10 rows)
const insertEmployee = db.prepare(`
    INSERT INTO employees (first_name, last_name, email, hire_date, salary, department_id)
    VALUES (?, ?, ?, ?, ?, ?)
`);
const employees = [
    ["Kiruthik", "Rajan", "kiruthik@example.com", "2022-01-15", 85000.00, 1],
    ["Nadish", "Kumar", "nadish@example.com", "2021-03-10", 78000.00, 1],
    ["Kurunji", "Malar", "kurunji@example.com", "2023-05-20", 62000.00, 2],
    ["Sarah", "Connor", "sarah@example.com", "2020-11-01", 95000.00, 4],
    ["John", "Doe", "john.doe@example.com", "2019-07-12", 70000.00, 3],
    ["Jane", "Smith", "jane.smith@example.com", "2021-09-05", 82000.00, 5],
    ["Alex", "Mercer", "alex@example.com", "2022-04-18", 90000.00, 1],
    ["Emily", "Watson", "emily@example.com", "2023-02-14", 58000.00, 2],
    ["Michael", "Brown", "michael@example.com", "2018-06-30", 105000.00, 4],
    ["Jessica", "Taylor", "jessica@example.com", "2022-08-11", 75000.00, 3]
];
employees.forEach(emp => insertEmployee.run(...emp));

// Projects (5 rows)
const insertProject = db.prepare(`
    INSERT INTO projects (name, department_id, budget, status)
    VALUES (?, ?, ?, ?)
`);
const projects = [
    ["GuidedLearn Platform", 1, 150000.00, "Active"],
    ["HR Portal Redesign", 2, 40000.00, "Completed"],
    ["Q3 Marketing Campaign", 3, 75000.00, "Active"],
    ["Automated Auditing System", 4, 120000.00, "Planning"],
    ["Global Sales Expansion", 5, 200000.00, "Active"]
];
projects.forEach(proj => insertProject.run(...proj));

// Employee Projects (10 rows)
const insertEmpProject = db.prepare(`
    INSERT INTO employee_projects (employee_id, project_id, role, hours_allocated)
    VALUES (?, ?, ?, ?)
`);
const empProjects = [
    [1, 1, "Lead Developer", 40],
    [2, 1, "Backend Developer", 35],
    [7, 1, "DevOps Engineer", 20],
    [3, 2, "HR Specialist", 25],
    [8, 2, "Recruiter", 15],
    [5, 3, "Marketing Lead", 30],
    [10, 3, "Content Strategist", 20],
    [4, 4, "Financial Analyst", 40],
    [9, 4, "Finance Director", 10],
    [6, 5, "Sales Executive", 40]
];
empProjects.forEach(ep => insertEmpProject.run(...ep));

// Performance Reviews (5 rows)
const insertReview = db.prepare(`
    INSERT INTO performance_reviews (employee_id, review_date, rating, comments)
    VALUES (?, ?, ?, ?)
`);
const reviews = [
    [1, "2025-12-15", 5, "Exceptional performance in system architecture design."],
    [2, "2025-12-18", 4, "Strong coding skills and reliable project delivery."],
    [4, "2025-12-10", 5, "Outstanding financial management and compliance audit."],
    [6, "2025-12-20", 4, "Exceeded Q4 sales targets by 15%."],
    [9, "2025-12-05", 5, "Excellent leadership across financial operations."]
];
reviews.forEach(rev => insertReview.run(...rev));

db.close();

console.log("Database seeded successfully with 5 tables!");