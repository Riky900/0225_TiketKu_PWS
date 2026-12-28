const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const Rute = require('./Rute')(sequelize);
const Jadwal = require('./Jadwal')(sequelize);
const Pesanan = require('./Pesanan')(sequelize);
const RefreshToken = require('./RefreshToken')(sequelize);

// Associations (sesuai SRS Appendix B.2)
// Rute 1 - N Jadwal (RESTRICT)
Rute.hasMany(Jadwal, { foreignKey: 'rute_id', as: 'jadwal', onDelete: 'RESTRICT' });
Jadwal.belongsTo(Rute, { foreignKey: 'rute_id', as: 'rute' });

// Jadwal 1 - N Pesanan (RESTRICT)
Jadwal.hasMany(Pesanan, { foreignKey: 'jadwal_id', as: 'pesanan', onDelete: 'RESTRICT' });
Pesanan.belongsTo(Jadwal, { foreignKey: 'jadwal_id', as: 'jadwal' });

// User 1 - N Pesanan (CASCADE)
User.hasMany(Pesanan, { foreignKey: 'user_id', as: 'pesanan', onDelete: 'CASCADE' });
Pesanan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User 1 - N RefreshToken (CASCADE)
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refresh_tokens', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  User,
  Rute,
  Jadwal,
  Pesanan,
  RefreshToken
};
