const { Order, Tour } = require('../models');

// Получить форму заказа
exports.getOrderForm = async (req, res) => {
    try {
        const tourId = req.params.tourId;
        const tour = await Tour.findByPk(tourId);
        
        if (!tour) {
            return res.status(404).render('error', {
                message: 'Тур не найден'
            });
        }

        res.render('order-form', {
            tour,
            title: `Заказ тура: ${tour.name}`
        });
    } catch (error) {
        console.error('Ошибка при получении формы заказа:', error);
        res.status(500).render('error', {
            message: 'Произошла ошибка при загрузке формы заказа'
        });
    }
};

// Создать новый заказ
exports.createOrder = async (req, res) => {
    try {
        const {
            tourId,
            customerName,
            customerEmail,
            customerPhone,
            quantity
        } = req.body;

        // Получаем информацию о туре
        const tour = await Tour.findByPk(tourId);
        if (!tour) {
            return res.status(404).json({
                success: false,
                message: 'Тур не найден'
            });
        }

        // Проверяем доступность билетов
        if (tour.availableTickets < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Недостаточно доступных билетов'
            });
        }

        // Создаем заказ
        const order = await Order.create({
            tourId,
            customerName,
            customerEmail,
            customerPhone,
            quantity,
            totalPrice: tour.price * quantity,
            status: 'pending'
        });

        // Обновляем количество доступных билетов
        await tour.update({
            availableTickets: tour.availableTickets - quantity
        });

        res.json({
            success: true,
            message: 'Заказ успешно создан',
            orderId: order.id
        });
    } catch (error) {
        console.error('Ошибка при создании заказа:', error);
        res.status(500).json({
            success: false,
            message: 'Произошла ошибка при создании заказа'
        });
    }
};

// Получить список всех заказов (для админ-панели)
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [{
                model: Tour,
                attributes: ['name', 'price']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.render('admin/orders', {
            orders,
            title: 'Управление заказами'
        });
    } catch (error) {
        console.error('Ошибка при получении списка заказов:', error);
        res.status(500).render('error', {
            message: 'Произошла ошибка при загрузке списка заказов'
        });
    }
};

// Обновить статус заказа (для админ-панели)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const order = await Order.findByPk(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Заказ не найден'
            });
        }

        await order.update({ status });

        res.json({
            success: true,
            message: 'Статус заказа успешно обновлен'
        });
    } catch (error) {
        console.error('Ошибка при обновлении статуса заказа:', error);
        res.status(500).json({
            success: false,
            message: 'Произошла ошибка при обновлении статуса заказа'
        });
    }
}; 