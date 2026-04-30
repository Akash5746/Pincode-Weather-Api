const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WeatherRecord = sequelize.define(
  'WeatherRecord',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    pincode_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'pincodes', key: 'id' },
    },
    for_date: { type: DataTypes.DATEONLY, allowNull: false },
    temperature: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    feels_like: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    humidity: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.STRING, allowNull: true },
    wind_speed: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    raw_response: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const val = this.getDataValue('raw_response');
        return val ? JSON.parse(val) : null;
      },
      set(val) {
        this.setDataValue('raw_response', JSON.stringify(val));
      },
    },
  },
  {
    tableName: 'weather_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['pincode_id', 'for_date'] }],
  }
);

module.exports = WeatherRecord;
