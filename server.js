const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const app = require('./app');
const seedDatabase = require('./models/seed');

// Добавляем CORS middleware
app.use(cors());

// Синхронизация с базой данных и запуск сервера
const PORT = process.env.PORT || 3000;

sequelize.sync().then(async () => {
    await seedDatabase();
    app.listen(PORT, () => {
        console.log(`Сервер запущен на порту ${PORT}`);
    });
}).catch(err => {
    console.error('Ошибка при синхронизации с базой данных:', err);
}); 