import { todoState } from './state/todoState.js';
import { renderTodoList, renderEditForm } from './ui/renderer.js';
import * as todoApi from './api/todoApi.js';
import { authUI } from './auth.js';
import { authState } from './state/authState.js';

const elements = {
  todoTitleInput: document.getElementById('todoTitle'),
  todoDescriptionInput: document.getElementById('todoDescription'),
  addTodoBtn: document.getElementById('addTodoBtn'),
  todoList: document.getElementById('todoList'),
  loading: document.getElementById('loading'),
  errorDiv: document.getElementById('error'),
  emptyState: document.getElementById('emptyState'),
  filterButtons: document.querySelectorAll('.filter-btn'),
};

const ERROR_DISPLAY_DURATION = 5000;

function showError(message) {
  elements.errorDiv.textContent = message;
  elements.errorDiv.style.display = 'block';
  
  setTimeout(() => {
    elements.errorDiv.style.display = 'none';
  }, ERROR_DISPLAY_DURATION);
}

function hideError() {
  elements.errorDiv.style.display = 'none';
}

function showLoading() {
  elements.loading.style.display = 'block';
}

function hideLoading() {
  elements.loading.style.display = 'none';
}

function updateUI() {
  const filteredTodos = todoState.getFilteredTodos();
  
  if (filteredTodos.length === 0) {
    elements.todoList.innerHTML = '';
    elements.emptyState.style.display = 'block';
    return;
  }
  
  elements.emptyState.style.display = 'none';
  renderTodoList(filteredTodos, elements.todoList);
  attachEventListeners();
}

function attachEventListeners() {
  document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', handleToggleComplete);
  });
  
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', handleEdit);
  });
  
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', handleDelete);
  });
}

async function handleAddTodo() {
  const title = elements.todoTitleInput.value.trim();
  const description = elements.todoDescriptionInput.value.trim();
  
  if (!title) {
    showError('Введите название задачи');
    return;
  }
  
  try {
    hideError();
    showLoading();
    
    const newTodo = await todoApi.createNewTodo(title, description);
    todoState.addTodo(newTodo);
    
    elements.todoTitleInput.value = '';
    elements.todoDescriptionInput.value = '';
    updateUI();
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

async function handleToggleComplete(event) {
  const id = parseInt(event.target.dataset.id);
  const todo = todoState.getTodoById(id);
  
  if (!todo) {
    return;
  }
  
  try {
    hideError();
    const updatedTodo = await todoApi.updateExistingTodo(
      id,
      todo.title,
      todo.description,
      !todo.completed
    );
    
    todoState.updateTodo(id, updatedTodo);
    updateUI();
  } catch (error) {
    showError(error.message);
    event.target.checked = !event.target.checked;
  }
}

function handleEdit(event) {
  const id = parseInt(event.target.dataset.id);
  const todo = todoState.getTodoById(id);
  
  if (!todo) {
    return;
  }
  
  const todoItem = event.target.closest('.todo-item');
  const todoContent = todoItem.querySelector('.todo-content');
  
  todoContent.innerHTML = renderEditForm(todo);
  
  const saveBtn = todoContent.querySelector('.btn-save');
  const cancelBtn = todoContent.querySelector('.btn-cancel');
  
  saveBtn.addEventListener('click', async () => {
    await handleSaveEdit(id);
  });
  
  cancelBtn.addEventListener('click', () => {
    updateUI();
  });
}

async function handleSaveEdit(id) {
  const titleInput = document.getElementById(`edit-title-${id}`);
  const descriptionInput = document.getElementById(`edit-description-${id}`);
  
  const newTitle = titleInput.value.trim();
  const newDescription = descriptionInput.value.trim();
  
  if (!newTitle) {
    showError('Название не может быть пустым');
    return;
  }
  
  const todo = todoState.getTodoById(id);
  
  try {
    hideError();
    const updatedTodo = await todoApi.updateExistingTodo(
      id,
      newTitle,
      newDescription,
      todo.completed
    );
    
    todoState.updateTodo(id, updatedTodo);
    updateUI();
  } catch (error) {
    showError(error.message);
  }
}

async function handleDelete(event) {
  const id = parseInt(event.target.dataset.id);
  
  if (!confirm('Удалить эту задачу?')) {
    return;
  }
  
  try {
    hideError();
    await todoApi.deleteTodoById(id);
    todoState.removeTodo(id);
    updateUI();
  } catch (error) {
    showError(error.message);
  }
}

async function loadTodos() {
  try {
    showLoading();
    const todos = await todoApi.fetchAllTodos();
    todoState.setTodos(todos);
    updateUI();
  } catch (error) {
    showError('Не удалось загрузить задачи: ' + error.message);
  } finally {
    hideLoading();
  }
}

function initTodoApp() {
  const newAddBtn = elements.addTodoBtn.cloneNode(true);
  elements.addTodoBtn.parentNode.replaceChild(newAddBtn, elements.addTodoBtn);
  elements.addTodoBtn = newAddBtn;
  
  elements.addTodoBtn.addEventListener('click', handleAddTodo);
  
  elements.todoTitleInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      handleAddTodo();
    }
  });
  
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      newBtn.classList.add('active');
      const filter = newBtn.dataset.filter;
      todoState.setFilter(filter);
      updateUI();
    });
  });
  
  const currentFilter = todoState.getCurrentFilter();
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === currentFilter) {
      btn.classList.add('active');
    }
  });
  
  loadTodos();
}

function clearTodoState() {
  todoState.setTodos([]);
  renderTodoList([], elements.todoList);
  elements.todoTitleInput.value = '';
  elements.todoDescriptionInput.value = '';
}

window.initTodoApp = initTodoApp;
window.clearTodoState = clearTodoState;

async function init() {
  const isAuthenticated = await authUI.checkAuth();
  
  if (isAuthenticated) {
    initTodoApp();
  }
}

init();
