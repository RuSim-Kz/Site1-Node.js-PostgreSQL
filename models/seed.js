const { Tour, Booking, Order, sequelize } = require('./index');

async function seedDatabase() {
    try {
        // Проверяем, есть ли уже данные в таблице tours
        const tourCount = await Tour.count();
        if (tourCount > 0) {
            console.log('База данных уже содержит данные. Пропускаем заполнение.');
            return;
        }

        // Создаем начальные туры
        const tours = await Tour.bulkCreate([
            {
                name: 'Париж - Город Любви',
                description: 'Романтическое путешествие в столицу Франции',
                duration: 7,
                price: 1200.00,
                image: '/images/Франция.jpeg',
                availableTickets: 15
            },
            {
                name: 'Рим - Вечный Город',
                description: 'Историческое путешествие в сердце Италии',
                duration: 5,
                price: 950.00,
                image: '/images/Рим.jpeg',
                availableTickets: 12
            },
            {
                name: 'Токио - Город Будущего',
                description: 'Футуристическое путешествие в Японию',
                duration: 10,
                price: 2500.00,
                image: '/images/Китай.jpeg',
                availableTickets: 12
            }
        ]);

        console.log('Туры успешно созданы');

        // Создаем тестовые бронирования
        const bookings = await Booking.bulkCreate([
            {
                tourId: tours[0].id,
                customerName: 'Иван Петров',
                customerEmail: 'ivan@example.com',
                customerPhone: '+7 (999) 123-45-67',
                numberOfPeople: 2,
                totalPrice: 2400.00,
                bookingDate: new Date(),
                status: 'confirmed'
            },
            {
                tourId: tours[1].id,
                customerName: 'Мария Иванова',
                customerEmail: 'maria@example.com',
                customerPhone: '+7 (999) 765-43-21',
                numberOfPeople: 1,
                totalPrice: 950.00,
                bookingDate: new Date(),
                status: 'pending'
            }
        ]);

        console.log('Бронирования успешно созданы');

        // Создаем тестовые заказы
        const orders = await Order.bulkCreate([
            {
                tourId: tours[0].id,
                customerName: 'Алексей Сидоров',
                customerEmail: 'alexey@example.com',
                customerPhone: '+7 (999) 111-22-33',
                quantity: 2,
                totalPrice: 2400.00,
                status: 'paid',
                paymentDate: new Date()
            },
            {
                tourId: tours[2].id,
                customerName: 'Елена Смирнова',
                customerEmail: 'elena@example.com',
                customerPhone: '+7 (999) 444-55-66',
                quantity: 1,
                totalPrice: 2500.00,
                status: 'pending',
                paymentDate: null
            }
        ]);

        console.log('Заказы успешно созданы');
    } catch (error) {
        console.error('Ошибка при заполнении базы данных:', error);
        throw error;
    }
}

module.exports = seedDatabase; 