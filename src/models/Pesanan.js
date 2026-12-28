const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'Pesanan',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      jadwal_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      kode_booking: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
      },
      jumlah_penumpang: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 }
      },
      data_penumpang: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      total_harga: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('menunggu_pembayaran', 'dibayar', 'dibatalkan'),
        allowNull: false,
        defaultValue: 'menunggu_pembayaran'
      }
    },
    {
      tableName: 'pesanan',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false
    }
  );
};
