const express = require('express');
const path = require('path');
const pool = require('./db/db');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

app.post('/api/register', async (req, res) => {
    try {

        const {
            login,
            password,
            first_name,
            last_name,
            phone,
            email
        } = req.body;

        if (
            !login ||
            !password ||
            !first_name ||
            !last_name ||
            !phone ||
            !email
        ) {
            return res.status(400).json({
                message: 'Заполните все поля'
            });
        }

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE login = $1',
            [login]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                message: 'Логин уже существует'
            });
        }

        const hashedPassword =
            await bcrypt.hash(password, 10);

        await pool.query(
            `
            INSERT INTO users
            (
                login,
                password,
                first_name,
                last_name,
                phone,
                email
            )
            VALUES
            ($1,$2,$3,$4,$5,$6)
            `,
            [
                login,
                hashedPassword,
                first_name,
                last_name,
                phone,
                email
            ]
        );

        res.json({
            success: true
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: 'Ошибка сервера'
        });

    }
});

app.post('/api/login', async (req, res) => {
    try {

        const { login, password } = req.body;

        if (!login || !password) {
            return res.status(400).json({
                message: 'Введите логин и пароль'
            });
        }

        const result = await pool.query(
            'SELECT * FROM users WHERE login = $1',
            [login]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: 'Неверный логин или пароль'
            });
        }

        const user = result.rows[0];

        const passwordMatch =
            await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(400).json({
                message: 'Неверный логин или пароль'
            });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                login: user.login,
                first_name: user.first_name,
                last_name: user.last_name,
                phone: user.phone,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

app.post('/api/bookings', async (req, res) => {
    try {

        const {
            user_id,
            booking_date,
            booking_time,
            guests,
            phone
        } = req.body;

        if (
            !user_id ||
            !booking_date ||
            !booking_time ||
            !guests ||
            !phone
        ) {
            return res.status(400).json({
                message: 'Заполните все поля'
            });
        }

        if (guests < 1 || guests > 10) {
            return res.status(400).json({
                message: 'Количество гостей от 1 до 10'
            });
        }

        // Проверка даты
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(booking_date)) {
            return res.status(400).json({
                message: 'Неверный формат даты'
            });
        }

        const year = parseInt(booking_date.split('-')[0]);
        if (year < 2025 || year > 2030) {
            return res.status(400).json({
                message: 'Укажите корректный год (2025–2030)'
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selected = new Date(booking_date);
        if (selected < today) {
            return res.status(400).json({
                message: 'Нельзя забронировать прошедшую дату'
            });
        }

        await pool.query(
            `INSERT INTO bookings
            (user_id, booking_date, booking_time, guests, phone)
            VALUES ($1, $2, $3, $4, $5)`,
            [user_id, booking_date, booking_time, guests, phone]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

// Получить бронирования пользователя
app.get('/api/bookings/:user_id', async (req, res) => {
    try {

        const { user_id } = req.params;

        const result = await pool.query(
            `SELECT * FROM bookings
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [user_id]
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

// Оставить отзыв
app.post('/api/bookings/:id/review', async (req, res) => {
    try {

        const { id } = req.params;
        const { review } = req.body;

        if (!review || review.trim() === '') {
            return res.status(400).json({
                message: 'Напишите отзыв'
            });
        }

        // Проверяем что статус "Посещение состоялось"
        const booking = await pool.query(
            'SELECT * FROM bookings WHERE id = $1',
            [id]
        );

        if (booking.rows.length === 0) {
            return res.status(404).json({
                message: 'Бронирование не найдено'
            });
        }

        if (booking.rows[0].status !== 'Посещение состоялось') {
            return res.status(400).json({
                message: 'Отзыв можно оставить только после посещения'
            });
        }

        await pool.query(
            'UPDATE bookings SET review = $1 WHERE id = $2',
            [review.trim(), id]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

// Получить все бронирования (для админа)
app.get('/api/admin/bookings', async (req, res) => {
    try {

        const result = await pool.query(
            `SELECT 
                bookings.id,
                bookings.booking_date,
                bookings.booking_time,
                bookings.guests,
                bookings.phone,
                bookings.status,
                bookings.review,
                bookings.created_at,
                users.login,
                users.first_name,
                users.last_name
             FROM bookings
             JOIN users ON bookings.user_id = users.id
             ORDER BY bookings.created_at DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

// Изменить статус бронирования
app.patch('/api/admin/bookings/:id', async (req, res) => {
    try {

        const { id } = req.params;
        const { status } = req.body;

        const allowed = [
            'Новое',
            'Посещение состоялось',
            'Отменено'
        ];

        if (!allowed.includes(status)) {
            return res.status(400).json({
                message: 'Недопустимый статус'
            });
        }

        await pool.query(
            'UPDATE bookings SET status = $1 WHERE id = $2',
            [status, id]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Ошибка сервера'
        });
    }
});

pool.query('SELECT NOW()')
    .then(res => {
        console.log('PostgreSQL подключен');
        console.log(res.rows[0]);
    })
    .catch(err => {
        console.error(err);
    });

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});