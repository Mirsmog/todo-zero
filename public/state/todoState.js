class TodoState {
  constructor() {
    this.todos = [];
    this.currentFilter = 'all';
  }
  
  setTodos(todos) {
    this.todos = todos;
  }
  
  addTodo(todo) {
    this.todos.unshift(todo);
  }
  
  updateTodo(id, updatedTodo) {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index !== -1) {
      this.todos[index] = updatedTodo;
    }
  }
  
  removeTodo(id) {
    this.todos = this.todos.filter(todo => todo.id !== id);
  }
  
  getTodoById(id) {
    return this.todos.find(todo => todo.id === id);
  }
  
  setFilter(filter) {
    this.currentFilter = filter;
  }
  
  getCurrentFilter() {
    return this.currentFilter;
  }
  
  getFilteredTodos() {
    switch (this.currentFilter) {
      case 'active':
        return this.todos.filter(todo => !todo.completed);
      case 'completed':
        return this.todos.filter(todo => todo.completed);
      default:
        return this.todos;
    }
  }
  
  getAllTodos() {
    return this.todos;
  }
}

export const todoState = new TodoState();

