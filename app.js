const express = require('express');
const path = require('path');
const { Tour } = require('./models');
const app = express();

// Настройка шаблонизатора
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Маршруты
const toursRouter = require('./routes/tours');
const ordersRouter = require('./routes/orders');
const contactsRouter = require('./routes/contacts');
const bookingsRouter = require('./routes/bookings');

app.use('/api/tours', toursRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/contacts', contactsRouter);
app.use('/', bookingsRouter);

// Главная страница
app.get('/', (req, res) => {
    res.render('index');
});

// Страница туров
app.get('/tours', async (req, res) => {
    try {
        const tours = await Tour.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.render('tours', { 
            tours,
            success: req.query.success,
            error: req.query.error
        });
    } catch (error) {
        console.error('Ошибка при получении туров:', error);
        res.status(500).render('error', { 
            message: 'Произошла ошибка при загрузке туров',
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }
});

// Страница о нас
app.get('/about', (req, res) => {
    res.render('about');
});

// Страница контактов
app.get('/contacts', (req, res) => {
    res.render('contacts');
});

// Обработка 404
app.use((req, res) => {
    res.status(404).render('404');
});

module.exports = app; 