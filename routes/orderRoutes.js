const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Маршруты для заказов
router.get('/tour/:tourId', orderController.getOrderForm);
router.post('/create', orderController.createOrder);

// Маршруты для админ-панели
router.get('/admin/orders', orderController.getAllOrders);
router.put('/admin/orders/:orderId/status', orderController.updateOrderStatus);

module.exports = router; 