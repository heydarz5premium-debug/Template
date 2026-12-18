const { Sequelize } = require('sequelize');
require('dotenv').config();

// ایجاد اتصال به دیتابیس PostgreSQL
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// تست اتصال
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ اتصال به دیتابیس با موفقیت برقرار شد');
  } catch (error) {
    console.error('❌ خطا در اتصال به دیتابیس:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };
