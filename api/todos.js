import pool from '../db/connection.js';

const QUERIES = {
  SELECT_ALL_BY_USER: 'SELECT * FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
  SELECT_BY_ID_AND_USER: 'SELECT * FROM todos WHERE id = $1 AND user_id = $2',
  INSERT: 'INSERT INTO todos (user_id, title, description) VALUES ($1, $2, $3) RETURNING *',
  UPDATE: `
    UPDATE todos 
    SET title = $1, description = $2, completed = $3 
    WHERE id = $4 AND user_id = $5
    RETURNING *
  `,
  DELETE: 'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING *',
};

export async function getAllTodosByUser(userId) {
  const result = await pool.query(QUERIES.SELECT_ALL_BY_USER, [userId]);
  return result.rows;
}

export async function getTodoByIdAndUser(id, userId) {
  const result = await pool.query(QUERIES.SELECT_BY_ID_AND_USER, [id, userId]);
  return result.rows[0] || null;
}

export async function createTodo(userId, title, description = '') {
  const result = await pool.query(QUERIES.INSERT, [userId, title, description]);
  return result.rows[0];
}

export async function updateTodo(id, userId, title, description, completed) {
  const result = await pool.query(QUERIES.UPDATE, [title, description, completed, id, userId]);
  return result.rows[0] || null;
}

export async function deleteTodo(id, userId) {
  const result = await pool.query(QUERIES.DELETE, [id, userId]);
  return result.rows[0] || null;
}
