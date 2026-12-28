const { Op } = require('sequelize');
const { Jadwal, Rute, Pesanan } = require('../models');

function formatJadwal(j) {
  const obj = j.toJSON();
  return {
    ...obj,
    status_kursi: obj.sisa_kursi === 0 ? 'Habis' : 'Tersedia'
  };
}

exports.getAll = async (req, res, next) => {
  try {
    const data = await Jadwal.findAll({
      include: [{ model: Rute, as: 'rute' }],
      order: [['tanggal', 'ASC'], ['jam_berangkat', 'ASC']]
    });
    return res.json({ success: true, data: data.map(formatJadwal) });
  } catch (err) {
    return next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { asal, tujuan, tanggal, jenis, min_harga, max_harga } = req.query;
    const whereJadwal = {};
    const whereRute = {};

    if (tanggal) whereJadwal.tanggal = tanggal;
    if (min_harga || max_harga) {
      whereJadwal.harga = {};
      if (min_harga) whereJadwal.harga[Op.gte] = Number(min_harga);
      if (max_harga) whereJadwal.harga[Op.lte] = Number(max_harga);
    }
    if (asal) whereRute.asal = { [Op.iLike]: `%${asal}%` };
    if (tujuan) whereRute.tujuan = { [Op.iLike]: `%${tujuan}%` };
    if (jenis && ['bus', 'kereta'].includes(jenis)) whereRute.jenis = jenis;

    const data = await Jadwal.findAll({
      where: whereJadwal,
      include: [
        {
          model: Rute,
          as: 'rute',
          where: Object.keys(whereRute).length ? whereRute : undefined
        }
      ],
      order: [['tanggal', 'ASC'], ['jam_berangkat', 'ASC']]
    });

    return res.json({ success: true, data: data.map(formatJadwal) });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const jadwal = await Jadwal.findByPk(req.params.id, {
      include: [{ model: Rute, as: 'rute' }]
    });
    if (!jadwal) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }
    return res.json({ success: true, data: formatJadwal(jadwal) });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { rute_id, tanggal, jam_berangkat, jam_tiba, kelas, harga, kapasitas } = req.body;
    if (!rute_id || !tanggal || !jam_berangkat || !jam_tiba || !kelas || !harga || !kapasitas) {
      return res.status(400).json({ success: false, message: 'Semua field jadwal wajib diisi.' });
    }
    if (jam_tiba <= jam_berangkat) {
      return res.status(400).json({ success: false, message: 'Jam tiba harus setelah jam berangkat.' });
    }
    if (Number(harga) <= 0 || Number(kapasitas) <= 0) {
      return res.status(400).json({ success: false, message: 'Harga dan kapasitas harus lebih dari 0.' });
    }

    const rute = await Rute.findByPk(rute_id);
    if (!rute) {
      return res.status(404).json({ success: false, message: 'Rute tidak ditemukan.' });
    }

    const jadwal = await Jadwal.create({
      rute_id,
      tanggal,
      jam_berangkat,
      jam_tiba,
      kelas,
      harga,
      kapasitas,
      sisa_kursi: kapasitas
    });

    return res.status(201).json({ success: true, message: 'Jadwal berhasil ditambahkan.', data: formatJadwal(jadwal) });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const jadwal = await Jadwal.findByPk(req.params.id);
    if (!jadwal) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    const { rute_id, tanggal, jam_berangkat, jam_tiba, kelas, harga, kapasitas } = req.body;
    const nextBerangkat = jam_berangkat ?? jadwal.jam_berangkat;
    const nextTiba = jam_tiba ?? jadwal.jam_tiba;
    if (nextTiba <= nextBerangkat) {
      return res.status(400).json({ success: false, message: 'Jam tiba harus setelah jam berangkat.' });
    }

    let nextSisa = jadwal.sisa_kursi;
    if (kapasitas !== undefined) {
      const sudahDipesan = jadwal.kapasitas - jadwal.sisa_kursi;
      if (Number(kapasitas) < sudahDipesan) {
        return res.status(409).json({
          success: false,
          message: `Kapasitas baru tidak mencukupi. Kursi yang sudah dipesan: ${sudahDipesan}.`
        });
      }
      nextSisa = Number(kapasitas) - sudahDipesan;
    }

    await jadwal.update({
      rute_id: rute_id ?? jadwal.rute_id,
      tanggal: tanggal ?? jadwal.tanggal,
      jam_berangkat: nextBerangkat,
      jam_tiba: nextTiba,
      kelas: kelas ?? jadwal.kelas,
      harga: harga ?? jadwal.harga,
      kapasitas: kapasitas ?? jadwal.kapasitas,
      sisa_kursi: nextSisa
    });

    return res.json({ success: true, message: 'Jadwal berhasil diperbarui.', data: formatJadwal(jadwal) });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const jadwal = await Jadwal.findByPk(req.params.id);
    if (!jadwal) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    const activeOrders = await Pesanan.count({
      where: {
        jadwal_id: jadwal.id,
        status: { [Op.in]: ['menunggu_pembayaran', 'dibayar'] }
      }
    });
    if (activeOrders > 0) {
      return res.status(409).json({
        success: false,
        message: 'Jadwal tidak dapat dihapus karena masih memiliki pesanan aktif.'
      });
    }

    await jadwal.destroy();
    return res.json({ success: true, message: 'Jadwal berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
};
