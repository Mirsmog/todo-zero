import * as todosService from '../api/todos.js';
import { HTTP_STATUS, HTTP_METHODS, ROUTES, ERROR_MESSAGES } from '../constants/index.js';
import { sendJsonResponse, sendErrorResponse } from '../utils/response.js';
import { parseRequestBody, extractIdFromPath, parseUrl } from '../utils/http.js';
import { authenticateRequest } from './auth.js';

async function handleGetAllTodos(response, user) {
  try {
    const todos = await todosService.getAllTodosByUser(user.id);
    sendJsonResponse(response, HTTP_STATUS.OK, todos);
  } catch (error) {
    handleApiError(response, error);
  }
}

async function handleCreateTodo(request, response, user) {
  try {
    const requestBody = await parseRequestBody(request);
    
    if (!isValidTodoTitle(requestBody.title)) {
      sendErrorResponse(response, HTTP_STATUS.BAD_REQUEST, ERROR_MESSAGES.TITLE_REQUIRED);
      return;
    }
    
    const newTodo = await todosService.createTodo(
      user.id,
      requestBody.title,
      requestBody.description || ''
    );
    
    sendJsonResponse(response, HTTP_STATUS.CREATED, newTodo);
  } catch (error) {
    handleApiError(response, error);
  }
}

async function handleUpdateTodo(request, response, pathname, user) {
  try {
    const todoId = extractIdFromPath(pathname, ROUTES.API_TODO_BY_ID);
    
    if (!todoId) {
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.TODO_NOT_FOUND);
      return;
    }
    
    const requestBody = await parseRequestBody(request);
    const updatedTodo = await todosService.updateTodo(
      todoId,
      user.id,
      requestBody.title,
      requestBody.description,
      requestBody.completed
    );
    
    if (!updatedTodo) {
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.TODO_NOT_FOUND);
      return;
    }
    
    sendJsonResponse(response, HTTP_STATUS.OK, updatedTodo);
  } catch (error) {
    handleApiError(response, error);
  }
}

async function handleDeleteTodo(response, pathname, user) {
  try {
    const todoId = extractIdFromPath(pathname, ROUTES.API_TODO_BY_ID);
    
    if (!todoId) {
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.TODO_NOT_FOUND);
      return;
    }
    
    const deletedTodo = await todosService.deleteTodo(todoId, user.id);
    
    if (!deletedTodo) {
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.TODO_NOT_FOUND);
      return;
    }
    
    sendJsonResponse(response, HTTP_STATUS.OK, { message: 'Todo deleted successfully' });
  } catch (error) {
    handleApiError(response, error);
  }
}

export async function handleTodosApi(request, response) {
  const user = await authenticateRequest(request);
  
  if (!user) {
    sendErrorResponse(response, HTTP_STATUS.UNAUTHORIZED, 'Authentication required');
    return;
  }
  
  const { pathname } = parseUrl(request.url || '');
  const method = request.method;
  
  switch (method) {
    case HTTP_METHODS.GET:
      if (pathname === ROUTES.API_TODOS) {
        await handleGetAllTodos(response, user);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    case HTTP_METHODS.POST:
      if (pathname === ROUTES.API_TODOS) {
        await handleCreateTodo(request, response, user);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    case HTTP_METHODS.PUT:
      if (ROUTES.API_TODO_BY_ID.test(pathname)) {
        await handleUpdateTodo(request, response, pathname, user);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    case HTTP_METHODS.DELETE:
      if (ROUTES.API_TODO_BY_ID.test(pathname)) {
        await handleDeleteTodo(response, pathname, user);
      } else {
        sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
      }
      break;
      
    default:
      sendErrorResponse(response, HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND);
  }
}

function isValidTodoTitle(title) {
  return title && typeof title === 'string' && title.trim().length > 0;
}

function handleApiError(response, error) {
  console.error('API Error:', error);
  sendErrorResponse(response, HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
}
