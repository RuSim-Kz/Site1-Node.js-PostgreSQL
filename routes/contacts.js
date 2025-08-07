const express = require('express');
const router = express.Router();
const { Contact } = require('../models');

// Создание новой контактной формы
router.post('/', async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        
        const contact = await Contact.create({
            name,
            email,
            phone,
            message,
            status: 'new'
        });

        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Получение всех контактных форм (для админ-панели)
router.get('/', async (req, res) => {
    try {
        const contacts = await Contact.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router; 