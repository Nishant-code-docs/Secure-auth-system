import pool from "../config/db.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/**
 * Find a user by their email address.
 * @param {string} email
 * @returns {object|null} The user row, or null if not found.
 */
const findUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email = $1`;
  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
};

/**
 * Insert a new user with a hashed password.
 * @param {string} email
 * @param {string} password - Plain text password (will be hashed).
 * @returns {object} The newly created user row.
 */
const insertUser = async (email, password) => {
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const query = `INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *`;
  const result = await pool.query(query, [email, hashedPassword]);
  return result.rows[0];
};

export { findUserByEmail, insertUser };
