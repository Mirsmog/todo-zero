/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

/**
 * HTTP Methods
 */
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  OPTIONS: 'OPTIONS',
};

/**
 * API Routes
 */
export const ROUTES = {
  API_TODOS: '/api/todos',
  API_TODO_BY_ID: /^\/api\/todos\/(\d+)$/,
  INDEX: '/',
  INDEX_HTML: '/index.html',
  STYLES: '/styles.css',
  APP_JS: '/app.js',
};

/**
 * Content Types
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  HTML: 'text/html',
  CSS: 'text/css',
  JAVASCRIPT: 'application/javascript',
  PLAIN_TEXT: 'text/plain',
};

/**
 * CORS Headers
 */
export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  TITLE_REQUIRED: 'Title is required',
  TODO_NOT_FOUND: 'Todo not found',
  FILE_NOT_FOUND: 'File not found',
  NOT_FOUND: 'Not found',
};

/**
 * Default Configuration
 */
export const DEFAULT_CONFIG = {
  PORT: 3000,
  DB_HOST: 'localhost',
  DB_PORT: 5432,
  DB_NAME: 'todo_zero',
  DB_USER: 'postgres',
  ERROR_DISPLAY_DURATION: 5000, // milliseconds
};

