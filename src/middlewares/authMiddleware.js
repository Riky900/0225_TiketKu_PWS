const { verifyAccessToken } = require('../utils/token');

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak ditemukan.'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { id, role }
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Access Token tidak valid atau sudah kedaluwarsa.'
    });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki hak akses untuk endpoint ini.'
      });
    }
    return next();
  };
}

module.exports = { verifyToken, requireRole };
