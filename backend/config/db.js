const sequelize = require('./sequelize');

const connectDB = async () => {
  try {
    require('../models');
    await sequelize.authenticate();
    if (process.env.DB_SYNC !== 'false') {
      await sequelize.sync();
    }
    console.log('PostgreSQL Connected');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
