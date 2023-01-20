import pg from 'pg';
import { getEnv } from '../utils/env.js';
import { DEFAULT_CONFIG } from '../constants/index.js';

const { Pool } = pg;

/**
 * Creates PostgreSQL connection pool with configuration from environment
 */
const pool = new Pool({
  host: getEnv('DB_HOST', DEFAULT_CONFIG.DB_HOST),
  port: parseInt(getEnv('DB_PORT', DEFAULT_CONFIG.DB_PORT)),
  database: getEnv('DB_NAME', DEFAULT_CONFIG.DB_NAME),
  user: getEnv('DB_USER', DEFAULT_CONFIG.DB_USER),
  password: getEnv('DB_PASSWORD', ''),
});

/**
 * Handles pool errors
 */
pool.on('error', (error) => {
  console.error('Unexpected error on idle database client', error);
  process.exit(-1);
});

export default pool;

