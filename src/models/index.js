const sequelize = require('../config/database');
const Pincode = require('./Pincode');
const WeatherRecord = require('./WeatherRecord');

Pincode.hasMany(WeatherRecord, { foreignKey: 'pincode_id', as: 'weatherRecords' });
WeatherRecord.belongsTo(Pincode, { foreignKey: 'pincode_id', as: 'pincode' });

module.exports = { sequelize, Pincode, WeatherRecord };
