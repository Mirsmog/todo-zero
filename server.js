import http from 'http';
import { parseUrl } from './utils/http.js';
import { handleCorsPreflight, sendFileResponse, sendErrorResponse, getPublicFilePath, getPublicDirectoryPath } from './utils/response.js';
import { handleTodosApi } from './routes/todos.js';
import { handleAuthApi } from './routes/auth.js';
import { HTTP_METHODS, ROUTES, CONTENT_TYPES, ERROR_MESSAGES, HTTP_STATUS } from './constants/index.js';
import { getEnv } from './utils/env.js';
import { DEFAULT_CONFIG } from './constants/index.js';
import { join } from 'path';

const PORT = parseInt(getEnv('PORT', DEFAULT_CONFIG.PORT));
const PUBLIC_DIR = getPublicDirectoryPath();

function handleStaticFiles(response, pathname) {
  if (pathname === ROUTES.INDEX || pathname === ROUTES.INDEX_HTML) {
    const filePath = join(PUBLIC_DIR, 'index.html');
    sendFileResponse(response, filePath, CONTENT_TYPES.HTML);
    return true;
  }
  
  const filePath = getPublicFilePath(pathname);
  if (filePath) {
    sendFileResponse(response, filePath);
    return true;
  }
  
  return false;
}

async function handleRequest(request, response) {
  const { pathname } = parseUrl(request.url || '/');
  const method = request.method;
  
  if (method === HTTP_METHODS.OPTIONS) {
    handleCorsPreflight(response);
    return;
  }
  
  if (handleStaticFiles(response, pathname)) {
    return;
  }
  
  if (pathname.startsWith('/api/auth')) {
    await handleAuthApi(request, response);
    return;
  }
  
  if (pathname.startsWith(ROUTES.API_TODOS)) {
    await handleTodosApi(request, response);
    return;
  }
  
  sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
}

function startServer() {
  const server = http.createServer(handleRequest);
  
  server.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📝 Откройте браузер и перейдите по адресу http://localhost:${PORT}`);
  });
  
  return server;
}

startServer();
