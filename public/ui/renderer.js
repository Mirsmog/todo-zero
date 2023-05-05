import { escapeHtml } from './dom.js';
import { formatRelativeDate } from '../utils/date.js';

function formatDateForDisplay(dateString) {
  if (!dateString) {
    return 'недавно';
  }
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'недавно';
    }
    
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    const now = new Date();
    const timeDifference = now.getTime() - date.getTime();
    
    if (timeDifference < 0) {
      return timeStr;
    }
    
    const minutesDiff = Math.floor(timeDifference / 60000);
    const hoursDiff = Math.floor(timeDifference / 3600000);
    
    if (minutesDiff < 1) {
      return `только что (${timeStr})`;
    }
    
    if (minutesDiff < 60) {
      return `${minutesDiff} мин. назад (${timeStr})`;
    }
    
    if (hoursDiff < 24) {
      return `${hoursDiff} ч. назад (${timeStr})`;
    }
    
    const dateStr = date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
    
    return `${dateStr}, ${timeStr}`;
  } catch (error) {
    return 'недавно';
  }
}

function renderTodoItem(todo) {
  const completedClass = todo.completed ? 'completed' : '';
  const descriptionHtml = todo.description 
    ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` 
    : '';
  
  return `
    <li class="todo-item ${completedClass}" data-id="${todo.id}">
      <input 
        type="checkbox" 
        class="todo-checkbox" 
        ${todo.completed ? 'checked' : ''}
        data-id="${todo.id}"
      >
      <div class="todo-content">
        <div class="todo-title">${escapeHtml(todo.title)}</div>
        ${descriptionHtml}
        <div class="todo-meta">Создано: ${formatDateForDisplay(todo.created_at)}</div>
      </div>
      <div class="todo-actions">
        <button class="btn-small btn-edit" data-id="${todo.id}">✏️</button>
        <button class="btn-small btn-delete" data-id="${todo.id}">🗑️</button>
      </div>
    </li>
  `;
}

export function renderEditForm(todo) {
  return `
    <div class="edit-form">
      <input 
        type="text" 
        class="edit-input" 
        value="${escapeHtml(todo.title)}"
        id="edit-title-${todo.id}"
      >
      <textarea 
        class="edit-textarea" 
        id="edit-description-${todo.id}"
      >${escapeHtml(todo.description || '')}</textarea>
      <div class="edit-actions">
        <button class="btn-small btn-save" data-id="${todo.id}">Сохранить</button>
        <button class="btn-small btn-cancel" data-id="${todo.id}">Отмена</button>
      </div>
    </div>
  `;
}

export function renderTodoList(todos, container) {
  if (todos.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  container.innerHTML = todos.map(renderTodoItem).join('');
}

