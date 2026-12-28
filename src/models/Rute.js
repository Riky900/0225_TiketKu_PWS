const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'Rute',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      jenis: {
        type: DataTypes.ENUM('bus', 'kereta'),
        allowNull: false
      },
      operator: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      asal: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      tujuan: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      durasi_menit: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 }
      }
    },
    {
      tableName: 'rute',
      timestamps: false
    }
  );
};
