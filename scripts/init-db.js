import pool from '../db/connection.js';

async function initDatabase() {
  try {
    console.log('Подключение к базе данных...');
    
    // Создаем таблицу users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Создаем таблицу sessions
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(255) UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Создаем индекс для быстрого поиска по токену
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token)
    `);

    // Создаем индекс для быстрого поиска по user_id
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)
    `);
    
    // Обновляем таблицу todos - добавляем user_id
    await pool.query(`
      ALTER TABLE todos 
      ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE
    `);
    
    // Исправляем тип колонок created_at и updated_at на TIMESTAMPTZ
    await pool.query(`
      ALTER TABLE todos 
      ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC',
      ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC'
    `).catch(() => {
      // Игнорируем ошибку, если колонки уже имеют правильный тип или таблица не существует
    });
    
    // Исправляем тип колонок в таблице users
    await pool.query(`
      ALTER TABLE users 
      ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC'
    `).catch(() => {
      // Игнорируем ошибку, если колонки уже имеют правильный тип или таблица не существует
    });
    
    // Исправляем тип колонок в таблице sessions
    await pool.query(`
      ALTER TABLE sessions 
      ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC',
      ALTER COLUMN expires_at TYPE TIMESTAMPTZ USING expires_at AT TIME ZONE 'UTC'
    `).catch(() => {
      // Игнорируем ошибку, если колонки уже имеют правильный тип или таблица не существует
    });

    // Создаем индекс для быстрого поиска по user_id в todos
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos(user_id)
    `);
    
    // Создаем таблицу todos (если не существует)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Создаем функцию для автоматического обновления updated_at
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    // Создаем триггер для автоматического обновления updated_at
    await pool.query(`
      DROP TRIGGER IF EXISTS update_todos_updated_at ON todos;
      CREATE TRIGGER update_todos_updated_at
      BEFORE UPDATE ON todos
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    `);

    console.log('База данных успешно инициализирована!');
    
    // Проверяем, есть ли данные
    const todosResult = await pool.query('SELECT COUNT(*) FROM todos');
    const usersResult = await pool.query('SELECT COUNT(*) FROM users');
    console.log(`Текущее количество TODO: ${todosResult.rows[0].count}`);
    console.log(`Текущее количество пользователей: ${usersResult.rows[0].count}`);
    
  } catch (error) {
    console.error('Ошибка при инициализации базы данных:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

initDatabase();

