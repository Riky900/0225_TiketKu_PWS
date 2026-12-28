const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken
} = require('../utils/token');

exports.register = async (req, res, next) => {
  try {
    const { nama, email, no_hp, password } = req.body;
    if (!nama || !email || !no_hp || !password) {
      return res.status(400).json({
        success: false,
        message: 'Field nama, email, no_hp, dan password wajib diisi.'
      });
    }
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter.'
      });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nama,
      email: email.toLowerCase(),
      no_hp,
      password_hash,
      role: 'user'
    });

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        no_hp: user.no_hp,
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.'
      });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(refreshToken),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      revoked: false
    });

    return res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          no_hp: user.no_hp,
          role: user.role
        }
      }
    });
  } catch (err) {
    return next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'refreshToken wajib dikirim.'
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Refresh Token tidak valid atau kedaluwarsa.'
      });
    }

    const stored = await RefreshToken.findOne({
      where: {
        user_id: decoded.id,
        token_hash: hashToken(refreshToken),
        revoked: false,
        expires_at: { [Op.gt]: new Date() }
      }
    });

    if (!stored) {
      return res.status(401).json({
        success: false,
        message: 'Refresh Token sudah dicabut atau kedaluwarsa.'
      });
    }

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    const newAccessToken = generateAccessToken(user);
    return res.json({
      success: true,
      message: 'Access Token berhasil diperbarui.',
      data: { accessToken: newAccessToken }
    });
  } catch (err) {
    return next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'refreshToken wajib dikirim untuk logout.'
      });
    }

    await RefreshToken.update(
      { revoked: true },
      { where: { token_hash: hashToken(refreshToken) } }
    );

    return res.json({
      success: true,
      message: 'Logout berhasil. Refresh Token telah dicabut.'
    });
  } catch (err) {
    return next(err);
  }
};
