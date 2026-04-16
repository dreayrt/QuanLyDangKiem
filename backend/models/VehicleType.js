const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const VehicleType = sequelize.define('VehicleType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  inspection_cycle_months: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'vehicle_types',
  timestamps: false
});

module.exports = VehicleType;
