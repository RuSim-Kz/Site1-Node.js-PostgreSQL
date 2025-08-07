const express = require('express');
const router = express.Router();
const Tour = require('../models/Tour');
const { Op } = require('sequelize');

// Получить все туры с фильтрацией
router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice, duration } = req.query;
    const where = {};

    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = minPrice;
      if (maxPrice) where.price[Op.lte] = maxPrice;
    }

    if (duration) {
      where.duration = duration;
    }

    const tours = await Tour.findAll({ where });
    res.json(tours);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить тур по ID
router.get('/:id', async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);
    if (!tour) {
      return res.status(404).json({ message: 'Тур не найден' });
    }
    res.json(tour);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 