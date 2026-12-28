require('pg');
const app = require('../src/app');
const { sequelize } = require('../src/models');

let isDbSynced = false;

module.exports = async (req, res) => {
  try {
    if (!isDbSynced) {
      await sequelize.authenticate();
      isDbSynced = true;
    }
    return app(req, res);
  } catch (err) {
    console.error('Database connection error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal terhubung ke database server',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};
