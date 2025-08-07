const express = require('express');
const router = express.Router();
const { Booking, Tour } = require('../models');

router.post('/bookings', async (req, res) => {
  try {
    console.log('Получен запрос на бронирование:', req.body); // Логируем входящие данные

    const { tourId, name, email, phone, quantity } = req.body;
    const tour = await Tour.findByPk(tourId);
    if (!tour) {
      console.error('Тур не найден:', tourId);
      return res.status(404).send('Тур не найден');
    }
    if (tour.availableTickets < quantity) {
      console.error('Недостаточно билетов:', { available: tour.availableTickets, requested: quantity });
      return res.status(400).send('Недостаточно билетов');
    }

    const totalPrice = tour.price * quantity;
    const booking = await Booking.create({
      tourId,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      numberOfPeople: quantity,
      totalPrice
    });

    await tour.update({ availableTickets: tour.availableTickets - quantity });

    console.log('Бронирование успешно создано:', booking.toJSON()); // Логируем результат

    res.redirect('/tours?success=1');
  } catch (e) {
    console.error('Ошибка при бронировании:', e); // Логируем ошибку
    res.redirect('/tours?error=1');
  }
});

module.exports = router; 