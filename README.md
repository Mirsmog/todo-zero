# TODO Zero

Простое TODO приложение, написанное без использования библиотек и фреймворков. Проект создан для практики работы с базами данных и демонстрации навыков работы с нативными технологиями.

## Технологии

- **Backend**: Node.js (нативный `http` модуль)
- **Frontend**: Чистый HTML/CSS/JavaScript (ES6 модули)
- **Database**: PostgreSQL
- **Dependencies**: Только `pg` драйвер для PostgreSQL

## Особенности

- Полностью нативный код без фреймворков
- RESTful API на нативном Node.js
- Аутентификация пользователей с сессиями
- Минималистичный современный UI
- Работа с PostgreSQL через пул соединений
- Модульная архитектура кода

## Установка

### Требования

- Node.js 18+
- PostgreSQL 14+ (или Docker)

### Быстрый старт с Docker

1. Установите зависимости:
```bash
npm install
```

2. Запустите PostgreSQL через Docker Compose:
```bash
docker-compose up -d
```

3. Создайте файл `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_zero
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
```

4. Инициализируйте базу данных:
```bash
npm run init-db
```

5. Запустите сервер:
```bash
npm start
```

6. Откройте `http://localhost:3000` в браузере

### Локальная установка PostgreSQL

1. Установите PostgreSQL и создайте базу данных:
```bash
createdb todo_zero
```

2. Установите зависимости:
```bash
npm install
```

3. Создайте файл `.env` с настройками подключения к БД

4. Инициализируйте базу данных:
```bash
npm run init-db
```

5. Запустите сервер:
```bash
npm start
```

## Структура проекта

```
todo-zero/
├── server.js              # HTTP сервер на нативном Node.js
├── docker-compose.yml     # Docker Compose конфигурация
├── db/
│   └── connection.js      # Подключение к PostgreSQL
├── api/
│   ├── todos.js           # CRUD операции для TODO
│   └── auth.js            # Аутентификация пользователей
├── routes/
│   ├── todos.js           # Роутинг для TODO API
│   └── auth.js            # Роутинг для Auth API
├── utils/                 # Утилиты
│   ├── env.js
│   ├── http.js
│   └── response.js
├── constants/
│   └── index.js           # Константы приложения
├── scripts/
│   └── init-db.js         # Инициализация БД
└── public/                # Frontend
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── auth.js
    ├── api/
    ├── state/
    ├── ui/
    └── utils/
```

## API Endpoints

### Аутентификация

- `POST /api/auth/register` - Регистрация пользователя
- `POST /api/auth/login` - Вход в систему
- `POST /api/auth/logout` - Выход из системы
- `GET /api/auth/me` - Получить текущего пользователя

### TODO

- `GET /api/todos` - Получить все TODO текущего пользователя
- `POST /api/todos` - Создать новый TODO
- `PUT /api/todos/:id` - Обновить TODO
- `DELETE /api/todos/:id` - Удалить TODO

Все эндпоинты TODO требуют аутентификации (Bearer token в заголовке Authorization).

## Скрипты

- `npm start` - Запустить сервер
- `npm run dev` - Запустить сервер с автоперезагрузкой
- `npm run init-db` - Инициализировать базу данных

## Лицензия

MIT
