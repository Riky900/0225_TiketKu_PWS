const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User } = require('../models');

const safeAttributes = ['id', 'nama', 'email', 'no_hp', 'role', 'created_at'];

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: safeAttributes });
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    return res.json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });

    const { nama, no_hp, email } = req.body;
    await user.update({
      nama: nama ?? user.nama,
      no_hp: no_hp ?? user.no_hp,
      email: email ? email.toLowerCase() : user.email
    });

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: { id: user.id, nama: user.nama, email: user.email, no_hp: user.no_hp, role: user.role }
    });
  } catch (err) {
    return next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { q } = req.query;
    const where = q
      ? {
          [Op.or]: [
            { nama: { [Op.iLike]: `%${q}%` } },
            { email: { [Op.iLike]: `%${q}%` } }
          ]
        }
      : {};

    const users = await User.findAll({ where, attributes: safeAttributes, order: [['id', 'ASC']] });
    return res.json({ success: true, data: users });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: safeAttributes });
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    return res.json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { nama, email, no_hp, password, role } = req.body;
    if (!nama || !email || !no_hp || !password) {
      return res.status(400).json({ success: false, message: 'Field wajib harus diisi.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password minimal 8 karakter.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nama,
      email: email.toLowerCase(),
      no_hp,
      password_hash,
      role: role === 'admin' ? 'admin' : 'user'
    });

    return res.status(201).json({
      success: true,
      message: 'Pengguna berhasil ditambahkan.',
      data: { id: user.id, nama: user.nama, email: user.email, no_hp: user.no_hp, role: user.role }
    });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });

    const { nama, email, no_hp, role } = req.body;
    await user.update({
      nama: nama ?? user.nama,
      email: email ? email.toLowerCase() : user.email,
      no_hp: no_hp ?? user.no_hp,
      role: role && ['admin', 'user'].includes(role) ? role : user.role
    });

    return res.json({
      success: true,
      message: 'Pengguna berhasil diperbarui.',
      data: { id: user.id, nama: user.nama, email: user.email, no_hp: user.no_hp, role: user.role }
    });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Admin tidak dapat menghapus akunnya sendiri.'
      });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });

    await user.destroy();
    return res.json({ success: true, message: 'Pengguna berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
};
