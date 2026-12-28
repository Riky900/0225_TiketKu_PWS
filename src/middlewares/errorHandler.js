function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(err.name === 'SequelizeUniqueConstraintError' ? 409 : 400).json({
      success: false,
      message: err.errors?.map((e) => e.message).join(', ') || 'Validasi data gagal'
    });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Data tidak dapat dihapus atau diubah karena masih berelasi dengan data lain.'
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server'
  });
}

module.exports = errorHandler;
