const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pincode = sequelize.define(
  'Pincode',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    pincode: { type: DataTypes.STRING(10), allowNull: false, unique: true },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    city: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING(5), allowNull: true },
  },
  {
    tableName: 'pincodes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = Pincode;
