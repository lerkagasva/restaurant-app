# Я буду кушац — Система бронирования столиков

Веб-приложение для бронирования столиков в ресторане. Разработано на Node.js + Express + PostgreSQL.

---

## Содержание

1. [Структура проекта](#структура-проекта)
2. [Что нужно установить](#что-нужно-установить)
3. [Настройка базы данных](#настройка-базы-данных)
4. [Настройка и запуск](#настройка-и-запуск)
5. [Как пользоваться](#как-пользоваться)

---

## Структура проекта

```
restaurant-app/
├── app.js              ← Сервер (маршруты, API, подключение к БД)
├── db/
│   └── db.js           ← Настройки подключения к PostgreSQL
├── public/
│   ├── index.html      ← Главная HTML-страница
│   ├── css/
│   │   └── style.css   ← Все стили
│   └── js/
│       └── app.js      ← Вся клиентская логика (SPA)
├── package.json        ← Зависимости Node.js
├── .env                ← Переменные окружения (создать вручную!)
└── README.md           ← Эта инструкция
```

---

## Что нужно установить

### 1. Node.js
Скачать с сайта: https://nodejs.org  
Выбрать версию **LTS** (рекомендуется 18 или 20).

Проверить установку:
```bash
node --version
npm --version
```

### 2. PostgreSQL
Скачать с сайта: https://www.postgresql.org/download/  
При установке запомнить пароль пользователя `postgres` — он понадобится.

Проверить установку:
```bash
psql --version
```

---

## Настройка базы данных

### Шаг 1 — Создать базу данных

Открыть терминал и войти в PostgreSQL:
```bash
psql -U postgres
```

Создать базу:
```sql
CREATE DATABASE restaurant;
```

Подключиться к ней:
```sql
\c restaurant
```

### Шаг 2 — Создать таблицы

Выполнить по очереди:

```sql
-- Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    login VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Таблица бронирований
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    guests INTEGER NOT NULL,
    phone VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'Новое',
    review TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

> `ON DELETE CASCADE` — при удалении пользователя его бронирования удаляются автоматически.

### Шаг 3 — Полезные команды psql

```sql
-- Посмотреть все таблицы
\dt

-- Посмотреть структуру таблицы
\d users
\d bookings

-- Посмотреть всех пользователей
SELECT * FROM users;

-- Посмотреть все бронирования
SELECT * FROM bookings;

-- Удалить конкретного пользователя (бронирования удалятся сами)
DELETE FROM users WHERE id = 5;

-- Удалить всё и сбросить счётчики id
TRUNCATE TABLE bookings RESTART IDENTITY CASCADE;
TRUNCATE TABLE users RESTART IDENTITY CASCADE;

-- Выйти из psql
\q
```

---

## Настройка и запуск

### Шаг 1 — Создать файл `.env`

В корне проекта (рядом с `app.js`) создать файл `.env` со следующим содержимым:

```
DB_USER=postgres
DB_PASSWORD=твой_пароль_от_postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=restaurant
```

Заменить `твой_пароль_от_postgres` на реальный пароль.

### Шаг 2 — Установить зависимости

Открыть терминал в папке проекта и выполнить:
```bash
npm install
```

### Шаг 3 — Запустить сервер

```bash
node app.js
```

Или с автоперезапуском при изменениях (для разработки):
```bash
npm run dev
```

### Шаг 4 — Открыть в браузере

Перейти по адресу: **http://localhost:3000**

---

## Как пользоваться

### Пользователь
1. Зарегистрироваться — логин кириллицей (мин. 6 символов), пароль мин. 6 символов, телефон в формате `+7(XXX)XXX-XX-XX`
2. Войти в аккаунт
3. Забронировать столик — выбрать дату, время, количество гостей (1–10)
4. Просмотреть свои бронирования и оставить отзыв после посещения

### Администратор
- Логин: `admin`
- Пароль: `restaurant`

Администратор видит все бронирования и может менять статус:
- **Новое** → начальный статус
- **Посещение состоялось** → пользователь может оставить отзыв
- **Отменено** → бронирование отменено

---

## Частые ошибки

| Ошибка | Причина | Решение |
|--------|---------|---------|
| `ECONNREFUSED` при запуске | PostgreSQL не запущен | Запустить PostgreSQL |
| `password authentication failed` | Неверный пароль в `.env` | Проверить `DB_PASSWORD` в `.env` |
| `relation "users" does not exist` | Таблицы не созданы | Выполнить SQL из Шага 2 |
| `Cannot find module 'bcrypt'` | Не установлены зависимости | Запустить `npm install` |
| Белый экран в браузере | Ошибка в JS | Открыть F12 → Console и посмотреть ошибку |
| Нарушение внешнего ключа при удалении | Бронирования ссылаются на пользователя | Сначала `DELETE FROM bookings WHERE user_id = X` |
