const { DataTypes } = require('sequelize');
const Tour = require('./Tour');
const Booking = require('./Booking');
const Order = require('./Order');
const sequelize = require('../config/database');

// Определяем связи между моделями
Tour.hasMany(Booking);
Booking.belongsTo(Tour);
Tour.hasMany(Order);
Order.belongsTo(Tour);

// Функция для полной очистки базы данных
async function dropAllTables() {
    try {
        // Отключаем все соединения с базой данных
        await sequelize.query(`
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = 'tours_db'
            AND pid <> pg_backend_pid();
        `);

        // Удаляем все таблицы, типы и последовательности
        await sequelize.query(`
            DROP SCHEMA public CASCADE;
            CREATE SCHEMA public;
            GRANT ALL ON SCHEMA public TO postgres;
            GRANT ALL ON SCHEMA public TO public;
        `);

        console.log('База данных успешно очищена');
    } catch (error) {
        console.error('Ошибка при очистке базы данных:', error);
        throw error;
    }
}

// Функция для создания enum типов
async function createEnumTypes() {
    try {
        await sequelize.query(`
            CREATE TYPE enum_Orders_status AS ENUM('pending', 'paid', 'cancelled');
            CREATE TYPE enum_Bookings_status AS ENUM('pending', 'confirmed', 'cancelled');
        `);
        console.log('Enum типы успешно созданы');
    } catch (error) {
        console.error('Ошибка при создании enum типов:', error);
        throw error;
    }
}

// Функция для получения SQL типа для колонки
function getColumnType(attr, modelName) {
    if (attr.type instanceof DataTypes.ENUM) {
        // Для enum типов используем созданные нами типы
        if (attr.field === 'status' && modelName === 'Order') {
            return 'enum_Orders_status';
        } else if (attr.field === 'status' && modelName === 'Booking') {
            return 'enum_Bookings_status';
        }
    }
    
    // Обработка специальных типов
    if (attr.type instanceof DataTypes.INTEGER) {
        if (attr.autoIncrement) {
            return 'SERIAL';
        }
        return 'INTEGER';
    }
    if (attr.type instanceof DataTypes.STRING) {
        return 'VARCHAR(255)';
    }
    if (attr.type instanceof DataTypes.TEXT) {
        return 'TEXT';
    }
    if (attr.type instanceof DataTypes.DECIMAL) {
        return 'DECIMAL(10,2)';
    }
    if (attr.type instanceof DataTypes.DATE) {
        return 'TIMESTAMP WITH TIME ZONE';
    }
    if (attr.type instanceof DataTypes.BOOLEAN) {
        return 'BOOLEAN';
    }
    
    return attr.type.toString();
}

// Функция для создания таблицы без внешних ключей
async function createTableWithoutForeignKeys(model, tableName) {
    try {
        // Получаем определение таблицы
        const attributes = model.rawAttributes;
        const modelName = model.name;
        
        // Создаем SQL для создания таблицы
        const columns = Object.entries(attributes)
            .filter(([key]) => !key.endsWith('Id') || key === 'id') // Оставляем только id и убираем дублирующиеся внешние ключи
            .map(([key, attr]) => {
                let columnDef = `"${key}" ${getColumnType(attr, modelName)}`;
                if (attr.allowNull === false) columnDef += ' NOT NULL';
                if (attr.defaultValue !== undefined) {
                    if (typeof attr.defaultValue === 'string') {
                        columnDef += ` DEFAULT '${attr.defaultValue}'`;
                    } else if (attr.defaultValue === DataTypes.NOW) {
                        columnDef += ` DEFAULT CURRENT_TIMESTAMP`;
                    } else if (typeof attr.defaultValue === 'boolean') {
                        columnDef += ` DEFAULT ${attr.defaultValue}`;
                    } else if (attr.defaultValue !== null) {
                        columnDef += ` DEFAULT ${attr.defaultValue}`;
                    }
                }
                return columnDef;
            });

        // Добавляем первичный ключ
        columns.push('PRIMARY KEY ("id")');

        // Создаем таблицу
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS "${tableName}" (
                ${columns.join(',\n')}
            );
        `;
        
        console.log(`Создаем таблицу ${tableName} со следующей структурой:`, createTableSQL);
        
        await sequelize.query(createTableSQL);

        // Проверяем существование таблицы
        const [results] = await sequelize.query(
            `SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = :tableName
            );`,
            {
                replacements: { tableName },
                type: sequelize.QueryTypes.SELECT
            }
        );

        if (!results.exists) {
            throw new Error(`Таблица ${tableName} не была создана`);
        }

        // Добавляем колонки для внешних ключей отдельно
        const foreignKeyColumns = Object.entries(attributes)
            .filter(([key]) => key.endsWith('Id') && key !== 'id')
            .map(([key]) => `"${key}" INTEGER`);

        if (foreignKeyColumns.length > 0) {
            const alterTableSQL = `
                ALTER TABLE "${tableName}"
                ADD COLUMN IF NOT EXISTS ${foreignKeyColumns.join(',\nADD COLUMN IF NOT EXISTS ')};
            `;
            
            console.log(`Добавляем колонки внешних ключей для таблицы ${tableName}:`, alterTableSQL);
            await sequelize.query(alterTableSQL);
        }

        console.log(`Таблица ${tableName} успешно создана`);
        return true;
    } catch (error) {
        console.error(`Ошибка при создании таблицы ${tableName}:`, error);
        throw error;
    }
}

// Функция для добавления внешних ключей
async function addForeignKeys() {
    try {
        // Добавляем внешние ключи
        await sequelize.query(`
            ALTER TABLE "bookings" 
            ADD CONSTRAINT "bookings_tourId_fkey" 
            FOREIGN KEY ("tourId") 
            REFERENCES "tours" ("id") 
            ON DELETE SET NULL 
            ON UPDATE CASCADE;

            ALTER TABLE "orders" 
            ADD CONSTRAINT "orders_tourId_fkey" 
            FOREIGN KEY ("tourId") 
            REFERENCES "tours" ("id") 
            ON DELETE SET NULL 
            ON UPDATE CASCADE;
        `);
        console.log('Внешние ключи успешно добавлены');
    } catch (error) {
        console.error('Ошибка при добавлении внешних ключей:', error);
        throw error;
    }
}

// Синхронизация базы данных
async function syncDatabase() {
    try {
        // Очищаем базу данных
        await dropAllTables();
        
        // Создаем enum типы
        await createEnumTypes();
        
        // Синхронизируем модели
        console.log('Синхронизируем модель Tour...');
        await Tour.sync({ force: true });
        
        console.log('Синхронизируем модель Booking...');
        await Booking.sync({ force: true });
        
        console.log('Синхронизируем модель Order...');
        await Order.sync({ force: true });
        
        console.log('База данных успешно синхронизирована');
        
        // Заполняем начальными данными
        console.log('Начинаем заполнение начальными данными...');
        const seedDatabase = require('./seed');
        await seedDatabase();
        
        console.log('База данных успешно заполнена начальными данными');
    } catch (error) {
        console.error('Ошибка синхронизации базы данных:', error);
        throw error;
    }
}

// Запускаем синхронизацию только если это основной модуль
if (require.main === module) {
    syncDatabase().catch(error => {
        console.error('Критическая ошибка при инициализации базы данных:', error);
        process.exit(1);
    });
}

module.exports = {
    Tour,
    Booking,
    Order,
    sequelize,
    syncDatabase
}; 