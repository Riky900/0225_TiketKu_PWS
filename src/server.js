require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi PostgreSQL berhasil.');
    await sequelize.sync({ alter: true });
    console.log('✅ Sinkronisasi model Sequelize selesai.');

    app.listen(PORT, () => {
      console.log(`🚀 Server TiketKu API berjalan di http://localhost:${PORT}`);
      console.log(`📚 Swagger UI tersedia di http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('❌ Gagal menjalankan server:', err.message);
    process.exit(1);
  }
}

start();
