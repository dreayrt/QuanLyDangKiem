const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Vehicle = sequelize.define('Vehicle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  plate_number: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: true
  },
  vehicle_type_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  manufacture_year: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  last_inspection_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  next_inspection_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('ACTIVE', 'EXPIRED'),
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'vehicles',
  timestamps: false
});

module.exports = Vehicle;
