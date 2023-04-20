const API_BASE_URL = '/api/todos';

function getAuthToken() {
  return localStorage.getItem('auth_token');
}

async function makeApiRequest(url, options = {}) {
  const token = getAuthToken();
  const requestOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };
  
  if (token) {
    requestOptions.headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, requestOptions);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Ошибка запроса');
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
}

export async function fetchAllTodos() {
  return makeApiRequest(API_BASE_URL);
}

export async function createNewTodo(title, description) {
  return makeApiRequest(API_BASE_URL, {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function updateExistingTodo(id, title, description, completed) {
  return makeApiRequest(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title, description, completed }),
  });
}

export async function deleteTodoById(id) {
  return makeApiRequest(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });
}

