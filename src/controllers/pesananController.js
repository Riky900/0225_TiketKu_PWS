const { Op } = require('sequelize');
const crypto = require('crypto');
const { sequelize, Pesanan, Jadwal, Rute, User } = require('../models');

function generateKodeBooking() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TKT-${Date.now().toString().slice(-6)}-${rand}`;
}

exports.getAll = async (req, res, next) => {
  try {
    const { q, status, tanggal } = req.query;
    const wherePesanan = {};
    const whereJadwal = {};
    const whereRute = {};

    if (req.user.role !== 'admin') {
      wherePesanan.user_id = req.user.id;
    }
    if (status && ['menunggu_pembayaran', 'dibayar', 'dibatalkan'].includes(status)) {
      wherePesanan.status = status;
    }
    if (tanggal) {
      whereJadwal.tanggal = tanggal;
    }
    if (q) {
      wherePesanan.kode_booking = { [Op.iLike]: `%${q}%` };
    }

    const data = await Pesanan.findAll({
      where: wherePesanan,
      include: [
        {
          model: Jadwal,
          as: 'jadwal',
          where: Object.keys(whereJadwal).length ? whereJadwal : undefined,
          include: [
            {
              model: Rute,
              as: 'rute',
              where: Object.keys(whereRute).length ? whereRute : undefined
            }
          ]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'nama', 'email', 'no_hp']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const pesanan = await Pesanan.findByPk(req.params.id, {
      include: [
        { model: Jadwal, as: 'jadwal', include: [{ model: Rute, as: 'rute' }] },
        { model: User, as: 'user', attributes: ['id', 'nama', 'email', 'no_hp'] }
      ]
    });

    if (!pesanan) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
    }
    if (req.user.role !== 'admin' && pesanan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak berwenang melihat pesanan ini.' });
    }

    return res.json({ success: true, data: pesanan });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { jadwal_id, jumlah_penumpang, data_penumpang } = req.body;
    if (!jadwal_id || !jumlah_penumpang || !data_penumpang) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Field jadwal_id, jumlah_penumpang, dan data_penumpang wajib diisi.'
      });
    }

    const jml = Number(jumlah_penumpang);
    const penumpangArr = Array.isArray(data_penumpang) ? data_penumpang : JSON.parse(data_penumpang);
    if (!Array.isArray(penumpangArr) || penumpangArr.length !== jml) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Jumlah elemen data_penumpang harus sama dengan jumlah_penumpang.'
      });
    }

    // Lock baris jadwal untuk mencegah overbooking
    const jadwal = await Jadwal.findByPk(jadwal_id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    if (!jadwal) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }
    if (jadwal.sisa_kursi < jml) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: `Sisa kursi tidak mencukupi. Tersisa: ${jadwal.sisa_kursi}.`
      });
    }

    await jadwal.update({ sisa_kursi: jadwal.sisa_kursi - jml }, { transaction: t });

    const total_harga = Number(jadwal.harga) * jml;
    const pesanan = await Pesanan.create(
      {
        user_id: req.user.id,
        jadwal_id: jadwal.id,
        kode_booking: generateKodeBooking(),
        jumlah_penumpang: jml,
        data_penumpang: JSON.stringify(penumpangArr),
        total_harga,
        status: 'menunggu_pembayaran'
      },
      { transaction: t }
    );

    await t.commit();
    return res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat.',
      data: pesanan
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const pesanan = await Pesanan.findByPk(req.params.id);
    if (!pesanan) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
    }
    if (req.user.role !== 'admin' && pesanan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak berwenang mengubah pesanan ini.' });
    }
    if (pesanan.status !== 'menunggu_pembayaran') {
      return res.status(409).json({
        success: false,
        message: 'Data penumpang hanya dapat diubah saat status menunggu_pembayaran.'
      });
    }

    const { data_penumpang } = req.body;
    const penumpangArr = Array.isArray(data_penumpang) ? data_penumpang : JSON.parse(data_penumpang);
    if (!Array.isArray(penumpangArr) || penumpangArr.length !== pesanan.jumlah_penumpang) {
      return res.status(400).json({
        success: false,
        message: 'Jumlah elemen data_penumpang harus sama dengan jumlah_penumpang.'
      });
    }

    await pesanan.update({ data_penumpang: JSON.stringify(penumpangArr) });
    return res.json({ success: true, message: 'Data penumpang berhasil diperbarui.', data: pesanan });
  } catch (err) {
    return next(err);
  }
};

exports.bayar = async (req, res, next) => {
  try {
    const pesanan = await Pesanan.findByPk(req.params.id);
    if (!pesanan) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
    }
    if (req.user.role !== 'admin' && pesanan.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Anda tidak berwenang membayar pesanan ini.' });
    }
    if (pesanan.status !== 'menunggu_pembayaran') {
      return res.status(409).json({
        success: false,
        message: 'Pesanan tidak dapat dibayar karena status bukan menunggu_pembayaran.'
      });
    }

    await pesanan.update({ status: 'dibayar' });
    return res.json({
      success: true,
      message: 'Pembayaran simulasi berhasil. Status pesanan menjadi dibayar.',
      data: pesanan
    });
  } catch (err) {
    return next(err);
  }
};

exports.cancel = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const pesanan = await Pesanan.findByPk(req.params.id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!pesanan) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
    }
    if (req.user.role !== 'admin' && pesanan.user_id !== req.user.id) {
      await t.rollback();
      return res.status(403).json({ success: false, message: 'Anda tidak berwenang membatalkan pesanan ini.' });
    }
    if (pesanan.status !== 'menunggu_pembayaran') {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: 'Hanya pesanan berstatus menunggu_pembayaran yang dapat dibatalkan.'
      });
    }

    const jadwal = await Jadwal.findByPk(pesanan.jadwal_id, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (jadwal) {
      await jadwal.update({ sisa_kursi: jadwal.sisa_kursi + pesanan.jumlah_penumpang }, { transaction: t });
    }

    await pesanan.update({ status: 'dibatalkan' }, { transaction: t });
    await t.commit();
    return res.json({
      success: true,
      message: 'Pesanan berhasil dibatalkan dan kursi telah dikembalikan.',
      data: pesanan
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
};
