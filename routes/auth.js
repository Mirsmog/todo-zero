import { parseRequestBody, parseUrl } from '../utils/http.js';
import { sendJsonResponse, sendErrorResponse } from '../utils/response.js';
import { HTTP_STATUS, HTTP_METHODS, ERROR_MESSAGES } from '../constants/index.js';
import * as authService from '../api/auth.js';
import { generateToken } from '../api/auth.js';

function extractToken(request) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function authenticateRequest(request) {
  const token = extractToken(request);
  
  if (!token) {
    return null;
  }
  
  const session = await authService.findSessionByToken(token);
  if (!session) {
    return null;
  }
  
  return {
    id: session.user_id,
    username: session.username,
    email: session.email,
  };
}

async function handleRegister(request, response) {
  try {
    const body = await parseRequestBody(request);
    const { username, email, password } = body;
    
    if (!username || !email || !password) {
      sendErrorResponse(response, HTTP_STATUS.BAD_REQUEST, 'Username, email and password are required');
      return;
    }
    
    if (password.length < 6) {
      sendErrorResponse(response, HTTP_STATUS.BAD_REQUEST, 'Password must be at least 6 characters');
      return;
    }
    
    const user = await authService.createUser(username, email, password);
    
    sendJsonResponse(response, HTTP_STATUS.CREATED, {
      message: 'User created successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.message.includes('already exists')) {
      sendErrorResponse(response, HTTP_STATUS.BAD_REQUEST, error.message);
    } else {
      handleAuthError(response, error);
    }
  }
}

async function handleLogin(request, response) {
  try {
    const body = await parseRequestBody(request);
    const { email, password } = body;
    
    if (!email || !password) {
      sendErrorResponse(response, HTTP_STATUS.BAD_REQUEST, 'Email and password are required');
      return;
    }
    
    const user = await authService.findUserByEmail(email);
    
    if (!user || !authService.validatePassword(password, user.password_hash)) {
      sendErrorResponse(response, HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
      return;
    }
    
    const token = generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    await authService.createSession(user.id, token, expiresAt);
    
    sendJsonResponse(response, HTTP_STATUS.OK, {
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    handleAuthError(response, error);
  }
}

async function handleLogout(request, response) {
  try {
    const token = extractToken(request);
    
    if (token) {
      await authService.deleteSession(token);
    }
    
    sendJsonResponse(response, HTTP_STATUS.OK, {
      message: 'Logout successful',
    });
  } catch (error) {
    handleAuthError(response, error);
  }
}

async function handleMe(request, response) {
  try {
    const user = await authenticateRequest(request);
    
    if (!user) {
      sendErrorResponse(response, HTTP_STATUS.UNAUTHORIZED, 'Not authenticated');
      return;
    }
    
    sendJsonResponse(response, HTTP_STATUS.OK, { user });
  } catch (error) {
    handleAuthError(response, error);
  }
}

export async function handleAuthApi(request, response) {
  const { pathname } = parseUrl(request.url || '');
  const method = request.method;
  
  switch (method) {
    case HTTP_METHODS.POST:
      if (pathname === '/api/auth/register') {
        await handleRegister(request, response);
      } else if (pathname === '/api/auth/login') {
        await handleLogin(request, response);
      } else if (pathname === '/api/auth/logout') {
        await handleLogout(request, response);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    case HTTP_METHODS.GET:
      if (pathname === '/api/auth/me') {
        await handleMe(request, response);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    default:
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
  }
}

function handleAuthError(response, error) {
  console.error('Auth Error:', error);
  sendErrorResponse(response, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
}

