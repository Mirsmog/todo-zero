/**
 * Parses request body as JSON
 * 
 * @param {http.IncomingMessage} request - HTTP request object
 * @returns {Promise<Object>} Parsed JSON body
 * @throws {Error} If JSON parsing fails
 */
export function parseRequestBody(request) {
  return new Promise((resolve, reject) => {
    let bodyContent = '';
    
    request.on('data', chunk => {
      bodyContent += chunk.toString();
    });
    
    request.on('end', () => {
      try {
        const parsedBody = bodyContent ? JSON.parse(bodyContent) : {};
        resolve(parsedBody);
      } catch (parseError) {
        reject(new Error('Invalid JSON in request body'));
      }
    });
    
    request.on('error', reject);
  });
}

/**
 * Parses URL and extracts pathname and query parameters
 * 
 * @param {string} url - Full URL string
 * @returns {{pathname: string, params: Object}} Parsed URL parts
 */
export function parseUrl(url) {
  const [pathname, queryString] = url.split('?');
  const queryParams = parseQueryString(queryString);
  
  return { pathname, params: queryParams };
}

/**
 * Parses query string into object
 * 
 * @param {string} queryString - Query string (without ?)
 * @returns {Object} Parsed query parameters
 */
function parseQueryString(queryString) {
  const params = {};
  
  if (!queryString) {
    return params;
  }
  
  queryString.split('&').forEach(param => {
    const [key, value] = param.split('=');
    if (key) {
      params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    }
  });
  
  return params;
}

/**
 * Escapes HTML special characters to prevent XSS
 * Uses DOM API for better performance and reliability
 * 
 * @param {string} text - Text to escape
 * @returns {string} Escaped HTML string
 */
export function escapeHtml(text) {
  if (typeof text !== 'string') {
    return '';
  }
  
  const htmlEscapes = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  
  return text.replace(/[&<>"']/g, match => htmlEscapes[match]);
}

/**
 * Extracts ID from URL path using regex pattern
 * 
 * @param {string} pathname - URL pathname
 * @param {RegExp} pattern - Regex pattern to match
 * @returns {number|null} Extracted ID or null
 */
export function extractIdFromPath(pathname, pattern) {
  const match = pathname.match(pattern);
  return match ? parseInt(match[1], 10) : null;
}

