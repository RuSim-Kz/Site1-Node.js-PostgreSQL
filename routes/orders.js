const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Tour = require('../models/Tour');

// Создать новый заказ
router.post('/', async (req, res) => {
  try {
    const { tourId, customerName, customerEmail, customerPhone, quantity } = req.body;
    
    const tour = await Tour.findByPk(tourId);
    if (!tour) {
      return res.status(404).json({ message: 'Тур не найден' });
    }

    if (tour.availableTickets < quantity) {
      return res.status(400).json({ message: 'Недостаточно билетов' });
    }

    const totalPrice = tour.price * quantity;
    const order = await Order.create({
      tourId,
      customerName,
      customerEmail,
      customerPhone,
      quantity,
      totalPrice
    });

    // Обновляем количество доступных билетов
    await tour.update({
      availableTickets: tour.availableTickets - quantity
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Подтвердить оплату
router.put('/:id/pay', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Заказ не найден' });
    }

    await order.update({
      status: 'paid',
      paymentDate: new Date()
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить все заказы
router.get('/', async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{
        model: Tour,
        attributes: ['name', 'price']
      }]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 