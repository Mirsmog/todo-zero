/**
 * Authentication API client
 */
const API_BASE = '/api/auth';

/**
 * Makes authenticated API request
 * 
 * @param {string} url - API endpoint
 * @param {Object} options - Fetch options
 * @param {string} token - Auth token
 * @returns {Promise<*>} Response data
 */
async function authRequest(url, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Ошибка запроса');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Auth API Error:', error);
    throw error;
  }
}

/**
 * Registers a new user
 * 
 * @param {string} username - Username
 * @param {string} email - Email
 * @param {string} password - Password
 * @returns {Promise<Object>} Registration response
 */
export async function register(username, email, password) {
  return authRequest(`${API_BASE}/register`, {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

/**
 * Logs in user
 * 
 * @param {string} email - Email
 * @param {string} password - Password
 * @returns {Promise<Object>} Login response with token
 */
export async function login(email, password) {
  return authRequest(`${API_BASE}/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Logs out user
 * 
 * @param {string} token - Auth token
 * @returns {Promise<Object>} Logout response
 */
export async function logout(token) {
  return authRequest(`${API_BASE}/logout`, {
    method: 'POST',
  }, token);
}

/**
 * Gets current user info
 * 
 * @param {string} token - Auth token
 * @returns {Promise<Object>} User info
 */
export async function getCurrentUser(token) {
  return authRequest(`${API_BASE}/me`, {
    method: 'GET',
  }, token);
}

