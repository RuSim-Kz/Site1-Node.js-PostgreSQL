const express = require('express');
const router = express.Router();

// Главная страница
router.get('/', (req, res) => {
    res.render('index', { title: 'Главная' });
});

// Страница контактов
router.get('/contacts', (req, res) => {
    res.render('contacts', { title: 'Контакты' });
});

module.exports = router; 