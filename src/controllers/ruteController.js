const { Op } = require('sequelize');
const { Rute, Jadwal } = require('../models');

exports.getAll = async (req, res, next) => {
  try {
    const { q, jenis } = req.query;
    const where = {};

    if (jenis && ['bus', 'kereta'].includes(jenis)) {
      where.jenis = jenis;
    }
    if (q) {
      where[Op.or] = [
        { operator: { [Op.iLike]: `%${q}%` } },
        { asal: { [Op.iLike]: `%${q}%` } },
        { tujuan: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const data = await Rute.findAll({ where, order: [['id', 'ASC']] });
    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const rute = await Rute.findByPk(req.params.id);
    if (!rute) {
      return res.status(404).json({ success: false, message: 'Rute tidak ditemukan.' });
    }
    return res.json({ success: true, data: rute });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { jenis, operator, asal, tujuan, durasi_menit } = req.body;
    if (!jenis || !operator || !asal || !tujuan || !durasi_menit) {
      return res.status(400).json({ success: false, message: 'Semua field rute wajib diisi.' });
    }
    if (asal.trim().toLowerCase() === tujuan.trim().toLowerCase()) {
      return res.status(400).json({ success: false, message: 'Asal dan tujuan tidak boleh sama.' });
    }
    if (Number(durasi_menit) <= 0) {
      return res.status(400).json({ success: false, message: 'Durasi menit harus lebih dari 0.' });
    }

    const rute = await Rute.create({ jenis, operator, asal, tujuan, durasi_menit });
    return res.status(201).json({ success: true, message: 'Rute berhasil ditambahkan.', data: rute });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const rute = await Rute.findByPk(req.params.id);
    if (!rute) {
      return res.status(404).json({ success: false, message: 'Rute tidak ditemukan.' });
    }

    const { jenis, operator, asal, tujuan, durasi_menit } = req.body;
    const nextAsal = asal ?? rute.asal;
    const nextTujuan = tujuan ?? rute.tujuan;
    if (nextAsal.trim().toLowerCase() === nextTujuan.trim().toLowerCase()) {
      return res.status(400).json({ success: false, message: 'Asal dan tujuan tidak boleh sama.' });
    }

    await rute.update({
      jenis: jenis ?? rute.jenis,
      operator: operator ?? rute.operator,
      asal: nextAsal,
      tujuan: nextTujuan,
      durasi_menit: durasi_menit ?? rute.durasi_menit
    });

    return res.json({ success: true, message: 'Rute berhasil diperbarui.', data: rute });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const rute = await Rute.findByPk(req.params.id);
    if (!rute) {
      return res.status(404).json({ success: false, message: 'Rute tidak ditemukan.' });
    }

    const jumlahJadwal = await Jadwal.count({ where: { rute_id: rute.id } });
    if (jumlahJadwal > 0) {
      return res.status(409).json({
        success: false,
        message: 'Rute tidak dapat dihapus karena masih memiliki jadwal aktif.'
      });
    }

    await rute.destroy();
    return res.json({ success: true, message: 'Rute berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
};
