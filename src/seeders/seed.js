require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Rute, Jadwal } = require('../models');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    const adminPass = await bcrypt.hash('admin1234', 10);
    const userPass = await bcrypt.hash('user1234', 10);

    await User.findOrCreate({
      where: { email: 'admin@tiketku.com' },
      defaults: {
        nama: 'Admin TiketKu',
        email: 'admin@tiketku.com',
        no_hp: '081200000001',
        password_hash: adminPass,
        role: 'admin'
      }
    });

    await User.findOrCreate({
      where: { email: 'user@tiketku.com' },
      defaults: {
        nama: 'Penumpang Demo',
        email: 'user@tiketku.com',
        no_hp: '081200000002',
        password_hash: userPass,
        role: 'user'
      }
    });

    const [rute1] = await Rute.findOrCreate({
      where: { operator: 'KAI Argo Lawu', asal: 'Solo Balapan', tujuan: 'Gambir' },
      defaults: { jenis: 'kereta', durasi_menit: 420 }
    });

    const [rute2] = await Rute.findOrCreate({
      where: { operator: 'PO Rosalia Indah', asal: 'Yogyakarta', tujuan: 'Jakarta' },
      defaults: { jenis: 'bus', durasi_menit: 540 }
    });

    await Jadwal.findOrCreate({
      where: { rute_id: rute1.id, tanggal: '2026-12-30', jam_berangkat: '08:00:00' },
      defaults: {
        jam_tiba: '15:00:00',
        kelas: 'Eksekutif',
        harga: 350000,
        kapasitas: 40,
        sisa_kursi: 40
      }
    });

    await Jadwal.findOrCreate({
      where: { rute_id: rute2.id, tanggal: '2026-12-31', jam_berangkat: '19:00:00' },
      defaults: {
        jam_tiba: '04:00:00',
        kelas: 'Super Top',
        harga: 280000,
        kapasitas: 32,
        sisa_kursi: 32
      }
    });

    console.log('✅ Seed data TiketKu berhasil!');
    console.log('   Admin: admin@tiketku.com / admin1234');
    console.log('   User : user@tiketku.com  / user1234');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal menjalankan seed:', err);
    process.exit(1);
  }
}

seed();
