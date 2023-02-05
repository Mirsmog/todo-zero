import { readFileSync, existsSync } from 'fs';
import { join, dirname, extname } from 'path';
import { fileURLToPath } from 'url';
import { HTTP_STATUS, CONTENT_TYPES, CORS_HEADERS, ERROR_MESSAGES } from '../constants/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Maps file extensions to content types
 */
const CONTENT_TYPE_MAP = {
  '.html': CONTENT_TYPES.HTML,
  '.css': CONTENT_TYPES.CSS,
  '.js': CONTENT_TYPES.JAVASCRIPT,
  '.json': CONTENT_TYPES.JSON,
  '.txt': CONTENT_TYPES.PLAIN_TEXT,
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/**
 * Gets content type by file extension
 * 
 * @param {string} filePath - File path
 * @returns {string} Content type
 */
function getContentTypeByExtension(filePath) {
  const extension = extname(filePath).toLowerCase();
  return CONTENT_TYPE_MAP[extension] || CONTENT_TYPES.PLAIN_TEXT;
}

/**
 * Sends JSON response with appropriate headers
 * 
 * @param {http.ServerResponse} response - HTTP response object
 * @param {number} statusCode - HTTP status code
 * @param {*} data - Data to send as JSON
 */
export function sendJsonResponse(response, statusCode, data) {
  const headers = {
    'Content-Type': CONTENT_TYPES.JSON,
    ...CORS_HEADERS,
  };
  
  response.writeHead(statusCode, headers);
  response.end(JSON.stringify(data));
}

/**
 * Sends file response
 * 
 * @param {http.ServerResponse} response - HTTP response object
 * @param {string} filePath - Path to file
 * @param {string} contentType - Content-Type header value (optional, auto-detected if not provided)
 */
export function sendFileResponse(response, filePath, contentType = null) {
  try {
    if (!existsSync(filePath)) {
      response.writeHead(HTTP_STATUS.NOT_FOUND);
      response.end(ERROR_MESSAGES.FILE_NOT_FOUND);
      return;
    }
    
    const fileContent = readFileSync(filePath);
    const finalContentType = contentType || getContentTypeByExtension(filePath);
    
    response.writeHead(HTTP_STATUS.OK, { 'Content-Type': finalContentType });
    response.end(fileContent);
  } catch (error) {
    console.error('Error reading file:', error);
    response.writeHead(HTTP_STATUS.NOT_FOUND);
    response.end(ERROR_MESSAGES.FILE_NOT_FOUND);
  }
}

/**
 * Handles CORS preflight requests
 * 
 * @param {http.ServerResponse} response - HTTP response object
 */
export function handleCorsPreflight(response) {
  response.writeHead(HTTP_STATUS.OK, CORS_HEADERS);
  response.end();
}

/**
 * Sends error response
 * 
 * @param {http.ServerResponse} response - HTTP response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 */
export function sendErrorResponse(response, statusCode, message) {
  sendJsonResponse(response, statusCode, { error: message });
}

/**
 * Gets public directory path
 * 
 * @returns {string} Path to public directory
 */
export function getPublicDirectoryPath() {
  return join(__dirname, '..', 'public');
}

/**
 * Checks if file exists in public directory
 * 
 * @param {string} pathname - Requested pathname (e.g., '/state/todoState.js')
 * @returns {string|null} Full file path or null if not found
 */
export function getPublicFilePath(pathname) {
  const publicDir = getPublicDirectoryPath();
  
  // Remove leading slash if present
  const cleanPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
  const filePath = join(publicDir, cleanPath);
  
  // Security: prevent directory traversal
  // Normalize paths to ensure they stay within public directory
  const normalizedPublicDir = join(publicDir, '');
  const normalizedFilePath = join(filePath, '');
  
  if (!normalizedFilePath.startsWith(normalizedPublicDir)) {
    return null;
  }
  
  if (existsSync(filePath)) {
    return filePath;
  }
  
  return null;
}

