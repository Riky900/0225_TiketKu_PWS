const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'Jadwal',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      rute_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      tanggal: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      jam_berangkat: {
        type: DataTypes.TIME,
        allowNull: false
      },
      jam_tiba: {
        type: DataTypes.TIME,
        allowNull: false
      },
      kelas: {
        type: DataTypes.STRING(30),
        allowNull: false
      },
      harga: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 1 }
      },
      kapasitas: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 }
      },
      sisa_kursi: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 0 }
      }
    },
    {
      tableName: 'jadwal',
      timestamps: false
    }
  );
};
