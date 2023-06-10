import pool from '../db/connection.js';
import { createHash, randomBytes } from 'crypto';

const QUERIES = {
  CREATE_USER: 'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, created_at',
  FIND_USER_BY_EMAIL: 'SELECT * FROM users WHERE email = $1',
  FIND_USER_BY_USERNAME: 'SELECT * FROM users WHERE username = $1',
  FIND_USER_BY_ID: 'SELECT id, username, email, created_at FROM users WHERE id = $1',
  CREATE_SESSION: 'INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, $3) RETURNING *',
  FIND_SESSION_BY_TOKEN: `
    SELECT s.*, u.id as user_id, u.username, u.email 
    FROM sessions s 
    JOIN users u ON s.user_id = u.id 
    WHERE s.token = $1 AND s.expires_at > NOW()
  `,
  DELETE_SESSION: 'DELETE FROM sessions WHERE token = $1',
  DELETE_USER_SESSIONS: 'DELETE FROM sessions WHERE user_id = $1',
};

export function generateToken() {
  return randomBytes(32).toString('hex');
}

function hashPassword(password) {
  return createHash('sha256').update(password).digest('hex');
}

export async function createUser(username, email, password) {
  const passwordHash = hashPassword(password);
  
  try {
    const result = await pool.query(QUERIES.CREATE_USER, [username, email, passwordHash]);
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new Error('User with this email or username already exists');
    }
    throw error;
  }
}

export async function findUserByEmail(email) {
  const result = await pool.query(QUERIES.FIND_USER_BY_EMAIL, [email]);
  return result.rows[0] || null;
}

export async function findUserByUsername(username) {
  const result = await pool.query(QUERIES.FIND_USER_BY_USERNAME, [username]);
  return result.rows[0] || null;
}

export async function findUserById(id) {
  const result = await pool.query(QUERIES.FIND_USER_BY_ID, [id]);
  return result.rows[0] || null;
}

export function validatePassword(password, passwordHash) {
  return hashPassword(password) === passwordHash;
}

export async function createSession(userId, token, expiresAt) {
  const result = await pool.query(QUERIES.CREATE_SESSION, [userId, token, expiresAt]);
  return result.rows[0];
}

export async function findSessionByToken(token) {
  const result = await pool.query(QUERIES.FIND_SESSION_BY_TOKEN, [token]);
  return result.rows[0] || null;
}

export async function deleteSession(token) {
  await pool.query(QUERIES.DELETE_SESSION, [token]);
}

export async function deleteUserSessions(userId) {
  await pool.query(QUERIES.DELETE_USER_SESSIONS, [userId]);
}

