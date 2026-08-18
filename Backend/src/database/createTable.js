import pool from "../config/db.js";

const createTable = async () => {
    try {
        await pool.query(`CREATE TABLE IF NOT EXISTS users(
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`); 
        console.log("Database initialized successfully");
    } catch (error) {
        console.log("Database initialization failed", error.stack);
    }
}

export default createTable;
